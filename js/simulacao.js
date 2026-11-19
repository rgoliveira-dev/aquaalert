// AquaAlert - simulação "Meu bairro em alerta" (página Simulação)
// O morador escolhe o bairro e a chuva prevista e a página
// mostra o nível de alerta, o que fazer e para onde ir.

const campoBairro = document.getElementById("bairro");
const campoChuva = document.getElementById("chuva");
const saidaChuva = document.getElementById("valor-chuva");
const campoAjuda = document.getElementById("precisa-ajuda");

const cartaoNivel = document.getElementById("resultado-nivel");
const nomeNivel = document.getElementById("nivel-nome");
const resumoNivel = document.getElementById("nivel-resumo");
const motivos = document.getElementById("motivos");
const listaAcoes = document.getElementById("lista-acoes");
const listaAbrigos = document.getElementById("lista-abrigos");
const listaReportes = document.getElementById("lista-reportes-bairro");
const painelAjuda = document.getElementById("painel-ajuda");
const textoVoluntarios = document.getElementById("texto-voluntarios");
const mensagem = document.getElementById("mensagem-confirmacao");
const mapaSolucao = document.getElementById("mapa-solucao");

// Preenche a lista de bairros a partir do array
for (let i = 0; i < bairros.length; i++) {
  const opcao = document.createElement("option");
  opcao.value = bairros[i].id;
  opcao.textContent = bairros[i].nome;
  campoBairro.appendChild(opcao);
}
campoBairro.value = "A";

function atualizar() {
  const bairro = buscarBairro(campoBairro.value);
  const chuva = Number(campoChuva.value);
  const precisaAjuda = campoAjuda.checked;
  const resultado = calcularNivel(bairro, chuva);
  const nivel = niveis[resultado.nivel];

  saidaChuva.textContent = chuva + " mm";
  mensagem.textContent = "";
  mensagem.className = "mensagem";

  // Cartão do nível
  cartaoNivel.className = "cartao-nivel nivel-" + resultado.nivel;
  nomeNivel.textContent = nivel.nome;
  resumoNivel.textContent = nivel.resumo;

  // Por que deu esse nível
  const textoRisco = ["", "baixo", "médio", "alto"];
  motivos.innerHTML = `
    <li>Chuva prevista de ${chuva} mm: <strong>+${resultado.pontosChuva}</strong></li>
    <li>Bairro com risco ${textoRisco[bairro.riscoBase]} de ${bairro.tipoRisco === "deslizamento" ? "deslizamento" : "inundação"}: <strong>+${resultado.pontosBairro}</strong></li>
    <li>Reportes graves dos moradores: <strong>+${resultado.pontosReportes}</strong></li>`;

  // O que fazer agora
  listaAcoes.innerHTML = "";
  const acoes = nivel.acoes.slice();
  if (bairro.tipoRisco === "deslizamento" && resultado.nivel !== "normal") {
    acoes.push("Observe rachaduras nas paredes, portas que emperram e água barrenta descendo o morro.");
  }
  for (let i = 0; i < acoes.length; i++) {
    const item = document.createElement("li");
    item.textContent = acoes[i];
    listaAcoes.appendChild(item);
  }

  mostrarAbrigos(bairro, resultado.nivel, precisaAjuda);
  mostrarReportes(bairro);

  // Painel de ajuda para quem não consegue sair sozinho
  if (precisaAjuda) {
    painelAjuda.classList.remove("escondido");
    textoVoluntarios.textContent = `${bairro.voluntarios} vizinhos voluntários do bairro ${bairro.nome} podem ser avisados para ajudar você a chegar ao abrigo.`;
  } else {
    painelAjuda.classList.add("escondido");
  }

  desenharMapa(mapaSolucao, { destacar: bairro.id, escolher: false });
}

function mostrarAbrigos(bairro, nivel, precisaAjuda) {
  const centro = centroDoBairro(bairro.id);
  const perigoso = nivel === "alerta" || nivel === "emergencia";
  const opcoes = [];

  for (let i = 0; i < abrigos.length; i++) {
    const abrigo = abrigos[i];
    // Em alerta, abrigo em área de risco não serve
    if (perigoso && abrigo.areaDeRisco) {
      continue;
    }
    // Quem precisa de ajuda vê só os acessíveis
    if (precisaAjuda && !abrigo.acessivel) {
      continue;
    }
    opcoes.push({ abrigo: abrigo, distancia: distanciaKm(centro, abrigo) });
  }

  // Do mais perto para o mais longe
  opcoes.sort(function (a, b) {
    return a.distancia - b.distancia;
  });

  listaAbrigos.innerHTML = "";
  const quantidade = Math.min(3, opcoes.length);

  for (let i = 0; i < quantidade; i++) {
    const a = opcoes[i].abrigo;
    const bairroAbrigo = buscarBairro(a.bairro);
    const item = document.createElement("li");
    item.className = "cartao-abrigo";
    item.innerHTML = `
      <img src="img/icones/abrigo.svg" alt="" class="icone-cartao">
      <div>
        <h4>${a.nome}</h4>
        <p>${bairroAbrigo.nome} · ${opcoes[i].distancia.toFixed(1).replace(".", ",")} km · ${a.vagas} vagas</p>
        ${a.acessivel ? '<span class="selo selo-acessivel">Acessível</span>' : '<span class="selo">Sem acessibilidade</span>'}
        ${i === 0 ? '<span class="selo selo-indicado">Mais perto</span>' : ""}
      </div>`;
    listaAbrigos.appendChild(item);
  }
}

function mostrarReportes(bairro) {
  listaReportes.innerHTML = "";
  let encontrou = false;

  for (let i = 0; i < reportes.length; i++) {
    const r = reportes[i];
    if (r.bairro !== bairro.id || !reporteAtivo(r)) {
      continue;
    }
    encontrou = true;
    const tipo = buscarTipo(r.tipo);
    const item = document.createElement("li");
    item.innerHTML = `<img src="${tipo.icone}" alt="" class="icone-lista"> <span><strong>${tipo.nome}</strong> ${tempoAtras(r.minutos)}: ${escaparTexto(r.descricao)}</span>`;
    listaReportes.appendChild(item);
  }

  if (!encontrou) {
    listaReportes.innerHTML = "<li>Nenhum reporte dos moradores neste bairro.</li>";
  }
}

// Botões de resposta ao alerta
document.getElementById("estou-seguro").addEventListener("click", function () {
  mensagem.className = "mensagem sucesso";
  mensagem.textContent = "Confirmado. Sua família e a Defesa Civil sabem que você está seguro. (simulação)";
});

document.getElementById("pedir-ajuda").addEventListener("click", function () {
  const bairro = buscarBairro(campoBairro.value);
  mensagem.className = "mensagem aviso";
  mensagem.textContent = `Pedido enviado. ${bairro.voluntarios} voluntários do bairro ${bairro.nome} foram avisados. Fique perto do telefone. (simulação)`;
});

campoBairro.addEventListener("change", atualizar);
campoChuva.addEventListener("input", atualizar);
campoAjuda.addEventListener("change", atualizar);

atualizar();
