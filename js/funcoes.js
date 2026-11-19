// AquaAlert - funções usadas em mais de uma página
// Precisa ser carregado depois do dados.js

// Procura um bairro pela letra (id)
function buscarBairro(id) {
  for (let i = 0; i < bairros.length; i++) {
    if (bairros[i].id === id) {
      return bairros[i];
    }
  }
  return null;
}

// Procura um tipo de reporte pelo id
function buscarTipo(id) {
  for (let i = 0; i < tiposReporte.length; i++) {
    if (tiposReporte[i].id === id) {
      return tiposReporte[i];
    }
  }
  return null;
}

// Encontra o centro do bairro no mapa: média das linhas e colunas
// de todas as quadras que pertencem a ele
function centroDoBairro(id) {
  let somaLinhas = 0;
  let somaColunas = 0;
  let total = 0;

  for (let linha = 0; linha < MAPA.length; linha++) {
    for (let coluna = 0; coluna < MAPA[linha].length; coluna++) {
      if (MAPA[linha][coluna] === id) {
        somaLinhas += linha;
        somaColunas += coluna;
        total++;
      }
    }
  }

  return { linha: somaLinhas / total, coluna: somaColunas / total };
}

// Distância aproximada em km entre dois pontos do mapa.
// Cada quadra da grade representa uns 300 metros.
function distanciaKm(pontoA, pontoB) {
  const quadras = Math.abs(pontoA.linha - pontoB.linha) + Math.abs(pontoA.coluna - pontoB.coluna);
  return quadras * 0.3;
}

// Um reporte só conta enquanto o problema existe:
// resolvido ou descartado pela Defesa Civil sai da conta
function reporteAtivo(r) {
  return r.status !== "resolvido" && r.status !== "descartado";
}

// Reportes graves do bairro: tipos de risco, ainda ativos, que foram
// confirmados por 3 vizinhos ou verificados pela Defesa Civil.
// Um reporte sozinho não muda o nível: isso evita alarme falso.
function reportesGravesDoBairro(id) {
  const lista = [];
  for (let i = 0; i < reportes.length; i++) {
    const r = reportes[i];
    const tipo = buscarTipo(r.tipo);
    const pesa = r.confirmacoes >= 3 || r.status === "verificado";
    if (r.bairro === id && tipo.grave && reporteAtivo(r) && pesa) {
      lista.push(r);
    }
  }
  return lista;
}

// Regra principal do AquaAlert: junta previsão de chuva,
// risco do bairro e o que os moradores estão reportando
function calcularNivel(bairro, chuvaMm) {
  let pontosChuva = 0;
  if (chuvaMm >= 80) {
    pontosChuva = 3;
  } else if (chuvaMm >= 50) {
    pontosChuva = 2;
  } else if (chuvaMm >= 20) {
    pontosChuva = 1;
  }

  // O risco do bairro só pesa quando tem chuva prevista
  let pontosBairro = 0;
  if (pontosChuva > 0) {
    pontosBairro = bairro.riscoBase - 1;
  }

  // Cada reporte grave soma 1 ponto, no máximo 2
  const graves = reportesGravesDoBairro(bairro.id).length;
  const pontosReportes = Math.min(graves, 2);

  const total = pontosChuva + pontosBairro + pontosReportes;

  let nivel = "normal";
  if (total >= 6) {
    nivel = "emergencia";
  } else if (total >= 4) {
    nivel = "alerta";
  } else if (total >= 2) {
    nivel = "atencao";
  }

  return { nivel: nivel, pontos: total, pontosChuva: pontosChuva, pontosBairro: pontosBairro, pontosReportes: pontosReportes };
}

// Escreve "há 12 min" ou "há 2 h"
function tempoAtras(minutos) {
  if (minutos < 1) {
    return "agora";
  }
  if (minutos < 60) {
    return "há " + minutos + " min";
  }
  const horas = Math.floor(minutos / 60);
  return "há " + horas + " h";
}

// Formata número no padrão brasileiro (8.400)
function formatarNumero(valor) {
  return valor.toLocaleString("pt-BR");
}

// Troca < > & " ' por códigos HTML antes de colocar o texto do morador
// na página. Assim, se alguém digitar uma tag no formulário, ela aparece
// como texto e não vira código.
function escaparTexto(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Quadra do bairro mais perto do centro dele.
// Serve como "localização" do morador no protótipo.
function quadraCentral(id) {
  const centro = centroDoBairro(id);
  let melhor = null;
  for (let linha = 0; linha < MAPA.length; linha++) {
    for (let coluna = 0; coluna < MAPA[linha].length; coluna++) {
      if (MAPA[linha][coluna] === id) {
        const d = distanciaKm(centro, { linha: linha, coluna: coluna });
        if (melhor === null || d < melhor.d) {
          melhor = { linha: linha, coluna: coluna, d: d };
        }
      }
    }
  }
  return { linha: melhor.linha, coluna: melhor.coluna };
}

// Caminho a pé de uma quadra até outra, sem passar pelo rio.
// Funciona como uma mancha de água que se espalha a partir da origem:
// primeiro as quadras vizinhas, depois as vizinhas delas, e assim por diante.
// A primeira vez que a mancha chega no destino é o caminho mais curto.
// "evitar" é uma lista de quadras bloqueadas (ex.: rua alagada).
// Devolve a lista de quadras do caminho ou null se não tiver como chegar.
function calcularRota(origem, destino, evitar) {
  const chave = function (l, c) {
    return l + "," + c;
  };
  const bloqueadas = {};
  for (let i = 0; i < evitar.length; i++) {
    bloqueadas[chave(evitar[i].linha, evitar[i].coluna)] = true;
  }

  const veioDe = {};
  veioDe[chave(origem.linha, origem.coluna)] = null;
  const fila = [origem];
  const direcoes = [[-1, 0], [1, 0], [0, -1], [0, 1]];

  while (fila.length > 0) {
    const atual = fila.shift();
    if (atual.linha === destino.linha && atual.coluna === destino.coluna) {
      // volta do destino até a origem para montar o caminho
      const caminho = [];
      let passo = atual;
      while (passo !== null) {
        caminho.unshift(passo);
        passo = veioDe[chave(passo.linha, passo.coluna)];
      }
      return caminho;
    }
    for (let i = 0; i < direcoes.length; i++) {
      const l = atual.linha + direcoes[i][0];
      const c = atual.coluna + direcoes[i][1];
      const k = chave(l, c);
      const dentro = l >= 0 && l < MAPA.length && c >= 0 && c < MAPA[0].length;
      if (dentro && MAPA[l][c] !== "~" && !(k in veioDe) && !bloqueadas[k]) {
        veioDe[k] = atual;
        fila.push({ linha: l, coluna: c });
      }
    }
  }
  return null;
}

// Quadras com reporte grave ativo (rio, alagamento, deslizamento...).
// A rota tenta desviar delas.
function quadrasPerigosas() {
  const lista = [];
  for (let i = 0; i < reportes.length; i++) {
    const r = reportes[i];
    if (buscarTipo(r.tipo).grave && reporteAtivo(r)) {
      lista.push({ linha: r.linha, coluna: r.coluna });
    }
  }
  return lista;
}

// Melhor abrigo para quem está na quadra "origem", pelo caminho a pé.
// Em Alerta ou Emergência, abrigos em área de risco ficam de fora.
// Se a pessoa precisa de ajuda, só entram os acessíveis.
// Devolve { abrigo, caminho, km, desviou } ou null se ficou ilhado.
function melhorAbrigo(origem, nivel, precisaAcessivel) {
  const perigo = quadrasPerigosas();
  let melhor = null;

  for (let i = 0; i < abrigos.length; i++) {
    const a = abrigos[i];
    const fechado = a.areaDeRisco && (nivel === "alerta" || nivel === "emergencia");
    if (fechado || (precisaAcessivel && !a.acessivel)) {
      continue;
    }
    const destino = { linha: a.linha, coluna: a.coluna };
    // caminho mais curto sem se preocupar com os reportes
    const direto = calcularRota(origem, destino, []);
    // tenta desviar dos pontos de perigo; se não der, usa o direto
    let caminho = calcularRota(origem, destino, perigo);
    if (caminho === null) {
      caminho = direto;
    }
    // "desviou" quando o caminho direto passaria por um ponto de perigo
    let desviou = false;
    if (direto !== null && caminho !== direto) {
      for (let j = 1; j < direto.length; j++) {
        if (estaNaListaDeQuadras(perigo, direto[j])) {
          desviou = true;
        }
      }
    }
    if (caminho !== null && (melhor === null || caminho.length < melhor.caminho.length)) {
      melhor = { abrigo: a, caminho: caminho, km: (caminho.length - 1) * 0.3, desviou: desviou };
    }
  }
  return melhor;
}

function estaNaListaDeQuadras(lista, quadra) {
  for (let i = 0; i < lista.length; i++) {
    if (lista[i].linha === quadra.linha && lista[i].coluna === quadra.coluna) {
      return true;
    }
  }
  return false;
}

// Máscara de telefone (00) 00000-0000 enquanto a pessoa digita
function aplicarMascaraTelefone(campo) {
  campo.addEventListener("input", function () {
    const numeros = campo.value.replace(/\D/g, "").slice(0, 11);
    let texto = numeros;
    if (numeros.length > 2) {
      texto = "(" + numeros.slice(0, 2) + ") " + numeros.slice(2);
    }
    if (numeros.length > 7) {
      texto = "(" + numeros.slice(0, 2) + ") " + numeros.slice(2, 7) + "-" + numeros.slice(7);
    }
    campo.value = texto;
  });
}

// Erros de formulário: a mensagem fica num <p id="erro-ID_DO_CAMPO">
function mostrarErro(campo, texto) {
  const erro = document.getElementById("erro-" + campo.id);
  erro.textContent = texto;
  campo.classList.add("campo-invalido");
  if (campo.tagName !== "FIELDSET") {
    campo.setAttribute("aria-invalid", "true");
  }
}

function limparErro(campo) {
  const erro = document.getElementById("erro-" + campo.id);
  erro.textContent = "";
  campo.classList.remove("campo-invalido");
  campo.removeAttribute("aria-invalid");
}

// Nome completo com só letras, espaços e apóstrofo
function nomeValido(nome) {
  return nome.length >= 3 && /^[A-Za-zÀ-ÿ\s']+$/.test(nome);
}

function telefoneValido(telefone) {
  return /^\(\d{2}\) \d{5}-\d{4}$/.test(telefone);
}
