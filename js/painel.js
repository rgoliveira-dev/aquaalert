// AquaAlert - Painel da Defesa Civil
// A equipe vê o nível de cada bairro, verifica os reportes,
// envia o alerta e acompanha quem respondeu.

const campoChuvaPainel = document.getElementById("painel-chuva");
const valorChuvaPainel = document.getElementById("painel-valor-chuva");
const mapaPainel = document.getElementById("mapa-painel");
const tabelaBairros = document.getElementById("tabela-bairros");
const filaReportes = document.getElementById("fila-reportes");
const listaPrioritarios = document.getElementById("lista-prioritarios");
const mensagemPainel = document.getElementById("mensagem-painel");

// Ordem dos níveis, para comparar qual é mais grave
const ordemNiveis = ["normal", "atencao", "alerta", "emergencia"];

// Alertas enviados: { A: { total, seguros, ajuda, semResposta, terminou } }
const alertasEnviados = {};

// O que a equipe já fez com cada morador prioritário: { id: "texto" }
const atendimentos = {};

// Nível de todos os bairros
function niveisDaCidade() {
  const resultado = {};
  const chuva = Number(campoChuvaPainel.value);
  for (let i = 0; i < bairros.length; i++) {
    resultado[bairros[i].id] = calcularNivel(bairros[i], chuva).nivel;
  }
  return resultado;
}

function atualizarTudo() {
  // as listas são redesenhadas; guarda qual botão estava com o foco
  // para devolver o foco a ele depois (importante para quem usa teclado)
  const focado = document.activeElement;
  let seletorFoco = "";
  if (focado && focado.tagName === "BUTTON" && focado.closest("#tabela-bairros, #fila-reportes, #lista-prioritarios")) {
    seletorFoco = focado.dataset.alertar ? '[data-alertar="' + focado.dataset.alertar + '"]' : "";
    if (focado.dataset.morador) {
      seletorFoco = '[data-morador="' + focado.dataset.morador + '"]';
    }
    if (focado.dataset.acao) {
      seletorFoco = '[data-id="' + focado.dataset.id + '"]';
    }
  }

  desenharPainel();

  if (seletorFoco !== "") {
    const mesmo = document.querySelector(seletorFoco);
    if (mesmo) {
      mesmo.focus();
    } else {
      mensagemPainel.focus();
    }
  }
}

function desenharPainel() {
  valorChuvaPainel.textContent = campoChuvaPainel.value + " mm";
  const niveisAgora = niveisDaCidade();
  desenharMapa(mapaPainel, { niveis: niveisAgora });
  mostrarBairros(niveisAgora);
  mostrarFila();
  mostrarPrioritarios();
  mostrarAbrigosPainel(niveisAgora);
  mostrarNumeros(niveisAgora);
}

// arredonda para o múltiplo de 5 mais perto (ex.: 72 vira 70)
function arredondar5(numero) {
  return Math.round(numero / 5) * 5;
}

// Tabela de bairros
function mostrarBairros(niveisAgora) {
  // mais graves primeiro
  const lista = bairros.slice();
  lista.sort(function (a, b) {
    return ordemNiveis.indexOf(niveisAgora[b.id]) - ordemNiveis.indexOf(niveisAgora[a.id]);
  });

  tabelaBairros.innerHTML = "";
  for (let i = 0; i < lista.length; i++) {
    const b = lista[i];
    const nivel = niveisAgora[b.id];
    const enviado = alertasEnviados[b.id];

    let respostas = '<span class="detalhe">Alerta ainda não enviado</span>';
    if (enviado) {
      const pSeg = Math.round((enviado.seguros / enviado.total) * 100);
      const pAju = Math.round((enviado.ajuda / enviado.total) * 100);
      // a largura vem de uma classe do CSS (largura-0 até largura-100, de 5 em 5)
      respostas = `
        <div class="barra-respostas" aria-hidden="true">
          <span class="parte-seguro largura-${arredondar5(pSeg)}"></span><span class="parte-ajuda largura-${arredondar5(pAju)}"></span>
        </div>
        <span class="detalhe">${formatarNumero(enviado.seguros)} seguros · ${formatarNumero(enviado.ajuda)} pedem ajuda · ${formatarNumero(enviado.semResposta)} sem resposta</span>`;
    }

    let acao = "";
    if (nivel === "normal") {
      acao = '<span class="detalhe">Sem alerta</span>';
    } else if (enviado) {
      acao = '<span class="selo selo-baixa">Enviado</span>';
    } else if (nivel === "atencao") {
      // Atenção é um aviso para se preparar, não para sair de casa
      acao = `<button type="button" class="botao botao-pequeno botao-contorno" data-alertar="${b.id}">Enviar aviso</button>`;
    } else {
      acao = `<button type="button" class="botao botao-pequeno botao-alerta" data-alertar="${b.id}">Enviar alerta</button>`;
    }

    const linha = document.createElement("tr");
    linha.innerHTML = `
      <th scope="row">${b.nome}<br><span class="detalhe">${formatarNumero(b.cadastrados)} no app</span></th>
      <td><span class="selo selo-nivel-${nivel}">${niveis[nivel].nome}</span></td>
      <td>${respostas}</td>
      <td>${acao}</td>`;
    tabelaBairros.appendChild(linha);
  }

}

tabelaBairros.addEventListener("click", function (evento) {
  const botao = evento.target.closest("button[data-alertar]");
  if (botao) {
    enviarAlerta(botao.dataset.alertar);
  }
});

document.getElementById("alertar-todos").addEventListener("click", function () {
  const niveisAgora = niveisDaCidade();
  let quantos = 0;
  for (let i = 0; i < bairros.length; i++) {
    const nivel = niveisAgora[bairros[i].id];
    if ((nivel === "alerta" || nivel === "emergencia") && !alertasEnviados[bairros[i].id]) {
      enviarAlerta(bairros[i].id, true);
      quantos++;
    }
  }
  if (quantos === 0) {
    avisar("Nenhum bairro novo em Alerta ou Emergência com essa chuva.", "erro");
  } else {
    avisar("Alerta enviado para " + quantos + (quantos === 1 ? " bairro" : " bairros") + ". As respostas estão chegando.", "sucesso");
  }
});

// Enviar alerta e simular as respostas chegando
function enviarAlerta(id, silencioso) {
  const b = buscarBairro(id);
  const total = b.cadastrados;
  // resultado final da simulação: a maioria confirma que está segura,
  // parte de quem precisa de ajuda pede, e o resto ainda não respondeu
  const finalSeguros = Math.round(total * 0.72);
  const finalAjuda = Math.round(b.precisamAjuda * 0.6);

  alertasEnviados[id] = { total: total, seguros: 0, ajuda: 0, semResposta: total, terminou: false };
  if (!silencioso) {
    avisar("Alerta enviado para " + formatarNumero(total) + " moradores do bairro " + b.nome + " por app, SMS, WhatsApp e ligação. As respostas estão chegando.", "sucesso");
  }
  atualizarTudo();

  // a cada meio segundo chega mais um pedaço das respostas
  let passo = 0;
  const totalPassos = 10;
  const relogio = setInterval(function () {
    passo++;
    const a = alertasEnviados[id];
    a.seguros = Math.round((finalSeguros * passo) / totalPassos);
    a.ajuda = Math.round((finalAjuda * passo) / totalPassos);
    a.semResposta = a.total - a.seguros - a.ajuda;
    if (passo === totalPassos) {
      a.terminou = true;
      clearInterval(relogio);
    }
    atualizarTudo();
  }, 500);
}

// Fila de reportes
function prioridade(r) {
  const tipo = buscarTipo(r.tipo);
  let pontos = r.confirmacoes;
  if (tipo.grave) {
    pontos += 10;
  }
  if (r.gravidade === "alta") {
    pontos += 5;
  }
  return pontos;
}

function etapasHtml(status) {
  const atual = etapasReporte.findIndex(function (e) {
    return e.id === status;
  });
  let html = '<ol class="etapas" aria-label="Andamento do reporte">';
  for (let i = 0; i < etapasReporte.length; i++) {
    const classe = i < atual ? "feito" : i === atual ? "atual" : "";
    const marca = i === atual ? ' aria-current="step"' : "";
    html += `<li class="${classe}"${marca}>${etapasReporte[i].nome}</li>`;
  }
  return html + "</ol>";
}

function mostrarFila() {
  const ativos = [];
  let fechados = 0;
  for (let i = 0; i < reportes.length; i++) {
    if (reporteAtivo(reportes[i])) {
      ativos.push(reportes[i]);
    } else {
      fechados++;
    }
  }
  ativos.sort(function (a, b) {
    return prioridade(b) - prioridade(a);
  });

  filaReportes.innerHTML = "";
  for (let i = 0; i < ativos.length; i++) {
    const r = ativos[i];
    const tipo = buscarTipo(r.tipo);
    let botoes = "";
    if (r.status === "verificado") {
      botoes = `<button type="button" class="botao botao-pequeno botao-seguro" data-acao="resolvido" data-id="${r.id}">Marcar resolvido</button>`;
    } else {
      botoes = `<button type="button" class="botao botao-pequeno" data-acao="verificado" data-id="${r.id}">Verificar</button>
        <button type="button" class="botao botao-pequeno botao-contorno" data-acao="descartado" data-id="${r.id}">Descartar</button>`;
    }

    const item = document.createElement("li");
    item.className = "cartao-reporte gravidade-" + r.gravidade;
    item.innerHTML = `
      <img src="${tipo.icone}" alt="" class="icone-cartao">
      <div class="conteudo-reporte">
        <p class="topo-reporte"><strong>${tipo.nome}</strong> ${tipo.grave ? '<span class="selo selo-alta">Risco</span>' : ""}</p>
        <p>${escaparTexto(r.descricao)}</p>
        <p class="detalhe">${buscarBairro(r.bairro).nome} · ${tempoAtras(r.minutos)} · ${r.confirmacoes} ${r.confirmacoes === 1 ? "confirmação" : "confirmações"}</p>
        ${etapasHtml(r.status)}
        <div class="grupo-botoes">${botoes}</div>
      </div>`;
    filaReportes.appendChild(item);
  }
  document.getElementById("resumo-fila").textContent = fechados + (fechados === 1 ? " reporte resolvido ou descartado." : " reportes resolvidos ou descartados.");
}

filaReportes.addEventListener("click", function (evento) {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) {
    return;
  }
  const id = Number(botao.dataset.id);
  const r = reportes.find(function (item) {
    return item.id === id;
  });
  const bairro = buscarBairro(r.bairro);
  const chuva = Number(campoChuvaPainel.value);
  const antes = calcularNivel(bairro, chuva).nivel;

  r.status = botao.dataset.acao;
  const depois = calcularNivel(bairro, chuva).nivel;

  const nomes = { verificado: "verificado", descartado: "descartado", resolvido: "marcado como resolvido" };
  let texto = buscarTipo(r.tipo).nome + " no bairro " + bairro.nome + " " + nomes[r.status] + ".";
  if (antes !== depois) {
    texto += " O nível do bairro mudou de " + niveis[antes].nome + " para " + niveis[depois].nome + ".";
  }
  avisar(texto, "sucesso");
  atualizarTudo();
});

// Moradores prioritários sem resposta
function mostrarPrioritarios() {
  listaPrioritarios.innerHTML = "";
  let algum = false;

  for (let i = 0; i < moradoresPrioritarios.length; i++) {
    const m = moradoresPrioritarios[i];
    if (!alertasEnviados[m.bairro]) {
      continue;
    }
    algum = true;
    const feito = atendimentos[m.id];
    let acoes = "";
    if (feito) {
      acoes = `<p class="atendido">${feito}</p>`;
    } else if (m.voluntario !== "") {
      acoes = `<button type="button" class="botao botao-pequeno botao-seguro" data-morador="${m.id}" data-tipo="voluntario">Avisar ${m.voluntario} (${m.metros} m)</button>
        <button type="button" class="botao botao-pequeno botao-contorno" data-morador="${m.id}" data-tipo="ligar">Ligar</button>`;
    } else {
      acoes = `<button type="button" class="botao botao-pequeno botao-alerta" data-morador="${m.id}" data-tipo="equipe">Enviar equipe</button>
        <button type="button" class="botao botao-pequeno botao-contorno" data-morador="${m.id}" data-tipo="ligar">Ligar</button>`;
    }

    const idade = m.idade > 0 ? ", " + m.idade + " anos" : "";
    const item = document.createElement("li");
    item.className = "cartao-reporte" + (feito ? " gravidade-baixa" : " gravidade-alta");
    item.innerHTML = `
      <img src="img/icones/ajuda.svg" alt="" class="icone-cartao">
      <div class="conteudo-reporte">
        <p class="topo-reporte"><strong>${m.nome}${idade}</strong></p>
        <p>${m.necessidade}</p>
        <p class="detalhe">${buscarBairro(m.bairro).nome}${m.voluntario === "" ? " · sem voluntário perto" : ""}</p>
        <div class="grupo-botoes">${acoes}</div>
      </div>`;
    listaPrioritarios.appendChild(item);
  }

  if (!algum) {
    listaPrioritarios.innerHTML = '<li class="vazio">Envie o alerta para um bairro e esta lista mostra quem precisa de ajuda e ainda não respondeu.</li>';
  }
}

listaPrioritarios.addEventListener("click", function (evento) {
  const botao = evento.target.closest("button[data-morador]");
  if (!botao) {
    return;
  }
  const m = moradoresPrioritarios.find(function (item) {
    return item.id === Number(botao.dataset.morador);
  });
  const textos = {
    voluntario: m.voluntario + " recebeu o pedido e está a caminho.",
    equipe: "Equipe da Defesa Civil enviada ao endereço.",
    ligar: "Ligação feita. " + m.nome + " atendeu e vai esperar o apoio.",
  };
  atendimentos[m.id] = textos[botao.dataset.tipo];
  avisar(m.nome + ": " + textos[botao.dataset.tipo], "sucesso");
  atualizarTudo();
});

// Abrigos
function mostrarAbrigosPainel(niveisAgora) {
  const lista = document.getElementById("abrigos-painel");
  lista.innerHTML = "";
  for (let i = 0; i < abrigos.length; i++) {
    const a = abrigos[i];
    const nivel = niveisAgora[a.bairro];
    const fechado = a.areaDeRisco && (nivel === "alerta" || nivel === "emergencia");
    const item = document.createElement("li");
    item.className = "cartao-abrigo";
    item.innerHTML = `
      <img src="img/icones/abrigo.svg" alt="" class="icone-cartao">
      <div>
        <h3>${a.nome}</h3>
        <p class="detalhe">${buscarBairro(a.bairro).nome} · ${a.vagas} vagas</p>
        <span class="selo ${fechado ? "selo-alta" : "selo-baixa"}">${fechado ? "Fechado: área de risco" : "Aberto"}</span>
        ${a.acessivel ? '<span class="selo selo-media">Acessível</span>' : ""}
      </div>`;
    lista.appendChild(item);
  }
}

// Números do topo
function mostrarNumeros(niveisAgora) {
  let cadastrados = 0;
  let emRisco = 0;
  for (let i = 0; i < bairros.length; i++) {
    cadastrados += bairros[i].cadastrados;
    const nivel = niveisAgora[bairros[i].id];
    if (nivel === "alerta" || nivel === "emergencia") {
      emRisco++;
    }
  }

  let paraVerificar = 0;
  for (let i = 0; i < reportes.length; i++) {
    if (reportes[i].status === "recebido" || reportes[i].status === "confirmado") {
      paraVerificar++;
    }
  }

  let seguros = 0;
  let ajuda = 0;
  let semResposta = 0;
  for (const id in alertasEnviados) {
    seguros += alertasEnviados[id].seguros;
    ajuda += alertasEnviados[id].ajuda;
    semResposta += alertasEnviados[id].semResposta;
  }

  document.getElementById("p-cadastrados").textContent = formatarNumero(cadastrados);
  document.getElementById("p-bairros-risco").textContent = emRisco;
  document.getElementById("p-verificar").textContent = paraVerificar;
  document.getElementById("p-seguros").textContent = formatarNumero(seguros);
  document.getElementById("p-ajuda").textContent = formatarNumero(ajuda);
  document.getElementById("p-sem-resposta").textContent = formatarNumero(semResposta);
}

function avisar(texto, tipo) {
  mensagemPainel.className = "mensagem " + tipo;
  mensagemPainel.textContent = texto;
}

campoChuvaPainel.addEventListener("input", atualizarTudo);
atualizarTudo();
