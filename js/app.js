// AquaAlert - simulador do app (página Testar o app)
// O celular desenhado tem várias "telas" (sections).
// Só uma aparece por vez, como num app de verdade.

// Estado do app: quem é o morador e o que está acontecendo
const estado = {
  cadastrado: false,
  nome: "",
  bairro: "",
  precisaAjuda: false,
  necessidades: [],
  compartilhar: "todos", // "todos" = Defesa Civil e voluntário; "defesa" = só a Defesa Civil
  contato: "",
  canais: [],
  chuva: 0,
  mochila: [], // índices dos itens já marcados
};

const idsCriadosNoApp = []; // reportes enviados pelo celular, para apagar no "recomeçar"

const telas = document.querySelectorAll(".tela-app");
const telaCelular = document.getElementById("tela-celular");
const barraApp = document.getElementById("barra-app");
const statusDemo = document.getElementById("status-demo");

// Trocar de tela
function irPara(id, semFoco) {
  // telas que precisam do cadastro feito
  const livres = ["tela-boas-vindas", "tela-cadastro"];
  if (!estado.cadastrado && livres.indexOf(id) === -1) {
    id = "tela-boas-vindas";
  }

  for (let i = 0; i < telas.length; i++) {
    telas[i].classList.toggle("escondido", telas[i].id !== id);
  }

  // menu de baixo só aparece depois do cadastro e fora da tela de alerta
  barraApp.classList.toggle("escondido", !estado.cadastrado || id === "tela-alerta");
  const botoesBarra = barraApp.querySelectorAll("button");
  for (let i = 0; i < botoesBarra.length; i++) {
    if (botoesBarra[i].dataset.ir === id) {
      botoesBarra[i].setAttribute("aria-current", "page");
    } else {
      botoesBarra[i].removeAttribute("aria-current");
    }
  }

  // cada tela se atualiza quando abre
  if (id === "tela-inicio") {
    mostrarInicio();
  } else if (id === "tela-alerta") {
    mostrarAlerta();
  } else if (id === "tela-rota") {
    mostrarRota();
  } else if (id === "tela-reportar") {
    comecarReporte();
  } else if (id === "tela-preparar") {
    mostrarMochila();
  } else if (id === "tela-abrigos") {
    mostrarAbrigos();
  }

  // quando só atualiza a tela (mudou a chuva), não mexe na rolagem nem no foco
  if (semFoco) {
    return;
  }
  telaCelular.scrollTop = 0;
  // leva o foco para o título da tela nova (ajuda quem usa leitor de tela)
  const titulo = document.getElementById(id).querySelector("h2");
  if (titulo) {
    titulo.focus({ preventScroll: true });
  }
}

// Qualquer botão com data-ir="id-da-tela" troca de tela
document.getElementById("celular").addEventListener("click", function (evento) {
  const botao = evento.target.closest("[data-ir]");
  if (botao) {
    irPara(botao.dataset.ir);
  }
});

// Funções de apoio
function bairroDoMorador() {
  return buscarBairro(estado.bairro);
}

function nivelAtual() {
  return calcularNivel(bairroDoMorador(), estado.chuva).nivel;
}

function abrigoDoMorador() {
  return melhorAbrigo(quadraCentral(estado.bairro), nivelAtual(), estado.precisaAjuda);
}

// minutos a pé, andando devagar (3 km por hora)
function minutosAPe(km) {
  return Math.max(2, Math.round((km / 3) * 60));
}

function formatarKm(km) {
  return km.toFixed(1).replace(".", ",") + " km";
}

// Texto principal do alerta, o mesmo no app, no SMS e na ligação
function textoInstrucao(nivel, rota) {
  if (rota === null) {
    return "Seu bairro pode ficar ilhado pela água. Não tente atravessar. Toque em Preciso de ajuda ou ligue 193 para pedir resgate.";
  }
  const destino = rota.abrigo.nome + " (" + formatarKm(rota.km) + ", cerca de " + minutosAPe(rota.km) + " min a pé)";
  if (nivel === "emergencia") {
    return "Saia agora para " + destino + ".";
  }
  if (nivel === "alerta") {
    return "Prepare a saída. Deixe a mochila perto da porta. Seu abrigo: " + destino + ".";
  }
  if (nivel === "atencao") {
    return "Separe documentos e remédios. Se piorar, seu abrigo é " + destino + ".";
  }
  return "Sem risco agora. Seu abrigo mais perto é " + destino + ".";
}

// Cadastro em 3 passos
const formCadastro = document.getElementById("form-cadastro");
const passos = [document.getElementById("passo-1"), document.getElementById("passo-2"), document.getElementById("passo-3")];
const progressoCadastro = document.getElementById("progresso-cadastro");
const textoPasso = document.getElementById("passo-atual");
const botaoContinuar = document.getElementById("cadastro-continuar");
const campoCadBairro = document.getElementById("cad-bairro");
const caixaNecessidades = document.getElementById("cad-necessidades");
const caixaCompartilhar = document.getElementById("cad-compartilhar");
const campoContato = document.getElementById("cad-contato");
const campoNome = document.getElementById("cad-nome");
const campoCelular = document.getElementById("cad-celular");
const campoConsentimento = document.getElementById("cad-consentimento");
const mensagemCadastro = document.getElementById("mensagem-cadastro");
let passoAtual = 0;

for (let i = 0; i < bairros.length; i++) {
  const opcao = document.createElement("option");
  opcao.value = bairros[i].id;
  opcao.textContent = bairros[i].nome;
  campoCadBairro.appendChild(opcao);
}

aplicarMascaraTelefone(campoContato);
aplicarMascaraTelefone(campoCelular);

function mostrarPasso(numero) {
  passoAtual = numero;
  for (let i = 0; i < passos.length; i++) {
    passos[i].classList.toggle("escondido", i !== numero);
  }
  progressoCadastro.value = numero + 1;
  progressoCadastro.textContent = "Passo " + (numero + 1) + " de 3";
  textoPasso.textContent = numero + 1 + " de 3";
  botaoContinuar.textContent = numero === 2 ? "Concluir cadastro" : "Continuar";
  mensagemCadastro.textContent = "";
  mensagemCadastro.className = "mensagem";
}

function marcados(nome) {
  const lista = [];
  const caixas = formCadastro.querySelectorAll('input[name="' + nome + '"]:checked');
  for (let i = 0; i < caixas.length; i++) {
    lista.push(caixas[i].value);
  }
  return lista;
}

// Mostra a lista de necessidades só para quem respondeu "Sim"
formCadastro.addEventListener("change", function (evento) {
  if (evento.target.name === "ajuda") {
    caixaNecessidades.classList.toggle("escondido", evento.target.value !== "sim");
    caixaCompartilhar.classList.toggle("escondido", evento.target.value !== "sim");
    limparErro(document.getElementById("cad-ajuda"));
  }
});

// Valida só o passo que está na tela. Devolve os campos com erro.
function validarPasso(numero) {
  const invalidos = [];

  if (numero === 0) {
    if (campoCadBairro.value === "") {
      mostrarErro(campoCadBairro, "Escolha o seu bairro.");
      invalidos.push(campoCadBairro);
    } else {
      limparErro(campoCadBairro);
    }
  }

  if (numero === 1) {
    const caixaAjuda = document.getElementById("cad-ajuda");
    const ajuda = marcados("ajuda");
    if (ajuda.length === 0) {
      mostrarErro(caixaAjuda, "Responda sim ou não.");
      invalidos.push(caixaAjuda.querySelector("input"));
    } else {
      limparErro(caixaAjuda);
    }

    if (ajuda[0] === "sim" && marcados("necessidade[]").length === 0) {
      mostrarErro(caixaNecessidades, "Marque pelo menos uma opção. Assim o voluntário sabe como ajudar.");
      invalidos.push(caixaNecessidades.querySelector("input"));
    } else {
      limparErro(caixaNecessidades);
    }

    // essa pergunta entrou depois da pesquisa com moradores:
    // 2 de 8 pessoas preferem que só a Defesa Civil saiba
    if (ajuda[0] === "sim" && marcados("compartilhar").length === 0) {
      mostrarErro(caixaCompartilhar, "Escolha quem pode saber que você precisa de ajuda.");
      invalidos.push(caixaCompartilhar.querySelector("input"));
    } else {
      limparErro(caixaCompartilhar);
    }

    const contato = campoContato.value.trim();
    if (contato !== "" && !telefoneValido(contato)) {
      mostrarErro(campoContato, "Telefone incompleto. Use o formato (11) 98765-4321.");
      invalidos.push(campoContato);
    } else {
      limparErro(campoContato);
    }
  }

  if (numero === 2) {
    const nome = campoNome.value.trim();
    if (nome.length < 3) {
      mostrarErro(campoNome, "Digite seu nome (pelo menos 3 letras).");
      invalidos.push(campoNome);
    } else if (!nomeValido(nome)) {
      mostrarErro(campoNome, "Use apenas letras no nome.");
      invalidos.push(campoNome);
    } else {
      limparErro(campoNome);
    }

    if (!telefoneValido(campoCelular.value.trim())) {
      mostrarErro(campoCelular, "Digite o celular completo, com DDD.");
      invalidos.push(campoCelular);
    } else {
      limparErro(campoCelular);
    }

    const caixaCanais = document.getElementById("cad-canais");
    if (marcados("canal[]").length === 0) {
      mostrarErro(caixaCanais, "Escolha pelo menos um jeito de receber os alertas.");
      invalidos.push(caixaCanais.querySelector("input"));
    } else {
      limparErro(caixaCanais);
    }

    if (!campoConsentimento.checked) {
      mostrarErro(campoConsentimento, "Precisamos da sua autorização para avisar quem pode ajudar.");
      invalidos.push(campoConsentimento);
    } else {
      limparErro(campoConsentimento);
    }
  }

  return invalidos;
}

formCadastro.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const invalidos = validarPasso(passoAtual);

  if (invalidos.length > 0) {
    mensagemCadastro.className = "mensagem erro";
    mensagemCadastro.textContent = invalidos.length === 1 ? "Falta corrigir 1 campo." : "Faltam corrigir " + invalidos.length + " campos.";
    invalidos[0].focus();
    return;
  }

  if (passoAtual < 2) {
    mostrarPasso(passoAtual + 1);
    passos[passoAtual].querySelector("input, select").focus();
    return;
  }

  // último passo ok: guarda os dados e entra no app
  entrar({
    nome: campoNome.value.trim().split(" ")[0],
    bairro: campoCadBairro.value,
    precisaAjuda: marcados("ajuda")[0] === "sim",
    necessidades: marcados("necessidade[]"),
    compartilhar: marcados("compartilhar")[0] || "todos",
    contato: campoContato.value.trim(),
    canais: marcados("canal[]"),
  });
});

document.getElementById("cadastro-voltar").addEventListener("click", function () {
  if (passoAtual > 0) {
    mostrarPasso(passoAtual - 1);
  } else {
    irPara("tela-boas-vindas");
  }
});

function entrar(dados) {
  estado.cadastrado = true;
  estado.nome = dados.nome;
  estado.bairro = dados.bairro;
  estado.precisaAjuda = dados.precisaAjuda;
  estado.necessidades = dados.necessidades;
  estado.compartilhar = dados.compartilhar;
  estado.contato = dados.contato;
  estado.canais = dados.canais;
  preencherPlano();
  atualizarCanais();
  irPara("tela-inicio");
  mostrarCelularNaTela();
  avisarDemo("Cadastro feito. Agora use os botões de chuva para ver o alerta chegar.", "sucesso");
}

// Atalho para o pitch: entra direto com a persona do projeto
document.getElementById("entrar-lucia").addEventListener("click", function () {
  entrar({
    nome: "Lúcia",
    bairro: "A",
    precisaAjuda: true,
    necessidades: ["andador"],
    compartilhar: "todos",
    contato: "(11) 98888-7777",
    canais: ["App", "SMS", "Ligação"],
  });
});

// Tela inicial
const cartaoNivelApp = document.getElementById("nivel-app");
const botaoVerAlerta = document.getElementById("ver-alerta");

function mostrarInicio() {
  const bairro = bairroDoMorador();
  const nivel = nivelAtual();

  document.getElementById("nome-usuario").textContent = estado.nome;
  document.getElementById("bairro-usuario").textContent = bairro.nome;
  document.getElementById("nivel-app-nome").textContent = niveis[nivel].nome;
  document.getElementById("nivel-app-resumo").textContent = niveis[nivel].resumo;
  document.getElementById("previsao-app").textContent = "Chuva prevista: " + estado.chuva + " mm nas próximas 24 h";
  cartaoNivelApp.className = "nivel-app nivel-app-" + nivel;
  botaoVerAlerta.classList.toggle("escondido", nivel === "normal");
  document.getElementById("atalho-mochila").textContent = estado.mochila.length + " de " + itensMochila.length;

  // reportes ativos no bairro do morador e nos vizinhos mais perto
  const perto = document.getElementById("perto-app");
  const origem = quadraCentral(estado.bairro);
  const lista = [];
  for (let i = 0; i < reportes.length; i++) {
    if (reporteAtivo(reportes[i])) {
      lista.push({ r: reportes[i], d: distanciaKm(origem, reportes[i]) });
    }
  }
  lista.sort(function (a, b) {
    return a.d - b.d;
  });

  perto.innerHTML = "";
  for (let i = 0; i < Math.min(3, lista.length); i++) {
    const r = lista[i].r;
    const tipo = buscarTipo(r.tipo);
    const item = document.createElement("li");
    item.innerHTML = `<img src="${tipo.icone}" alt="" class="icone-lista">
      <span><strong>${tipo.nome}</strong><br>${buscarBairro(r.bairro).nome} · ${lista[i].d < 0.3 ? "bem perto" : formatarKm(lista[i].d)} · ${tempoAtras(r.minutos)}</span>`;
    perto.appendChild(item);
  }
}

botaoVerAlerta.addEventListener("click", function () {
  irPara("tela-alerta");
});

// Chuva e notificação
const notificacao = document.getElementById("notificacao");
const botoesChuva = document.querySelectorAll("[data-chuva]");

for (let i = 0; i < botoesChuva.length; i++) {
  botoesChuva[i].addEventListener("click", function () {
    mudarChuva(Number(botoesChuva[i].dataset.chuva));
  });
}

function mudarChuva(mm) {
  estado.chuva = mm;
  for (let i = 0; i < botoesChuva.length; i++) {
    botoesChuva[i].setAttribute("aria-pressed", Number(botoesChuva[i].dataset.chuva) === mm ? "true" : "false");
  }

  if (!estado.cadastrado) {
    avisarDemo("Primeiro faça o cadastro no celular ou clique em Entrar como Dona Lúcia.", "erro");
    return;
  }

  const nivel = nivelAtual();
  const bairro = bairroDoMorador();
  notificacao.classList.add("escondido");

  if (nivel === "normal") {
    avisarDemo("Com " + mm + " mm, o bairro " + bairro.nome + " fica em nível Normal. Nenhum alerta enviado.", "sucesso");
  } else {
    // a notificação "chega" depois de um instante, como num celular
    setTimeout(function () {
      document.getElementById("notificacao-titulo").textContent = niveis[nivel].nome + " · " + bairro.nome;
      document.getElementById("notificacao-texto").textContent = niveis[nivel].resumo + " Toque para ver o que fazer.";
      notificacao.className = "notificacao notificacao-" + nivel;
    }, 600);
    mostrarCelularNaTela();
    avisarDemo("Com " + mm + " mm, o bairro " + bairro.nome + " vai para " + niveis[nivel].nome + ". Toque na notificação que chegou no celular.", "sucesso");
  }

  // atualiza a tela que estiver aberta
  const aberta = document.querySelector(".tela-app:not(.escondido)");
  if (aberta && aberta.id !== "tela-cadastro" && aberta.id !== "tela-boas-vindas" && aberta.id !== "tela-reportar") {
    irPara(aberta.id, true);
  }
  atualizarCanais();
}

document.getElementById("abrir-notificacao").addEventListener("click", function () {
  notificacao.classList.add("escondido");
  irPara("tela-alerta");
});

// No celular de verdade (tela estreita) os controles ficam embaixo do
// simulador, então rola a página até ele para a pessoa ver o que mudou
function mostrarCelularNaTela() {
  if (window.innerWidth < 1024) {
    document.getElementById("celular").scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

function avisarDemo(texto, tipo) {
  statusDemo.className = "mensagem " + tipo;
  statusDemo.textContent = texto;
}

// Tela de alerta (modo emergência)
const telaAlerta = document.getElementById("tela-alerta");
const respostaAlerta = document.getElementById("alerta-resposta");

function mostrarAlerta() {
  const nivel = nivelAtual();
  const rota = abrigoDoMorador();
  telaAlerta.className = "tela-app tela-alerta tela-alerta-" + nivel;
  document.getElementById("alerta-nivel").textContent = niveis[nivel].nome;
  document.getElementById("alerta-bairro").textContent = bairroDoMorador().nome + " · chuva de " + estado.chuva + " mm";
  document.getElementById("alerta-instrucao").textContent = textoInstrucao(nivel, rota);
  respostaAlerta.textContent = "";
}

// Voluntário mais perto: procura na lista de moradores prioritários
// do mesmo bairro alguém que já tenha voluntário ligado
function voluntarioDoBairro() {
  for (let i = 0; i < moradoresPrioritarios.length; i++) {
    const m = moradoresPrioritarios[i];
    if (m.bairro === estado.bairro && m.voluntario !== "") {
      return m;
    }
  }
  return null;
}

document.getElementById("app-seguro").addEventListener("click", function () {
  const quem = estado.contato !== "" ? "seu familiar no " + estado.contato : "a Defesa Civil";
  respostaAlerta.textContent = "Que bom! Avisamos " + quem + " que você está seguro. Você já conta como seguro no painel da Defesa Civil.";
});

document.getElementById("app-ajuda").addEventListener("click", function () {
  // quem escolheu "só a Defesa Civil" não tem voluntário avisado
  const ajuda = estado.compartilhar === "todos" ? voluntarioDoBairro() : null;
  let texto = "Pedido recebido. ";
  if (ajuda) {
    texto += ajuda.voluntario + " (rede de voluntários, a " + ajuda.metros + " m) recebeu seu pedido e está a caminho. ";
  } else {
    texto += "Uma equipe da Defesa Civil foi chamada até o seu endereço. ";
  }
  texto += "Fique onde está, se for seguro, e mantenha o celular com você.";
  if (estado.contato !== "") {
    texto += " Seu familiar também recebeu o aviso.";
  }
  respostaAlerta.textContent = texto;
});

// Ouvir o alerta em voz alta
// Usa a voz do próprio navegador (Web Speech API), sem biblioteca.
function falar(texto, ondeAvisar) {
  if (!("speechSynthesis" in window)) {
    ondeAvisar.textContent = "Este navegador não tem leitura em voz alta. Tente no Chrome ou no Edge.";
    return;
  }
  window.speechSynthesis.cancel();
  const fala = new SpeechSynthesisUtterance(texto);
  fala.lang = "pt-BR";
  fala.rate = 0.95;
  window.speechSynthesis.speak(fala);
  ondeAvisar.textContent = "Lendo o alerta em voz alta...";
}

function textoParaVoz() {
  const nivel = nivelAtual();
  return "Alerta da Defesa Civil para o bairro " + bairroDoMorador().nome + ". Nível " + niveis[nivel].nome + ". " + textoInstrucao(nivel, abrigoDoMorador()) + " Se precisar de ajuda, ligue 193.";
}

document.getElementById("app-ouvir").addEventListener("click", function () {
  falar(textoParaVoz(), respostaAlerta);
});

// Caminho até o abrigo
function mostrarRota() {
  const origem = quadraCentral(estado.bairro);
  const rota = abrigoDoMorador();
  const info = document.getElementById("info-rota");

  desenharMapa(document.getElementById("mapa-rota"), {
    rota: rota ? rota.caminho : [],
    voce: origem,
  });

  if (rota === null) {
    info.innerHTML = `<p class="alerta-ilhado"><strong>Não há caminho seguro a pé.</strong> O bairro ${bairroDoMorador().nome} fica cercado pelo rio. Não atravesse a água. Ligue 193 ou toque em Preciso de ajuda para pedir resgate de barco.</p>`;
    return;
  }

  let selos = rota.abrigo.acessivel ? '<span class="selo selo-acessivel">Acessível</span>' : "";
  if (rota.desviou) {
    selos += '<span class="selo selo-media">Desvia de um ponto de perigo</span>';
  }
  info.innerHTML = `
    <h3>${rota.abrigo.nome}</h3>
    <p>${formatarKm(rota.km)} · cerca de ${minutosAPe(rota.km)} min a pé · ${rota.abrigo.vagas} vagas</p>
    <p>${selos}</p>
    <p class="ajuda">O caminho não atravessa o rio e evita as quadras com reportes graves dos vizinhos.</p>`;
}

// Reporte em 3 toques
const gradeTiposApp = document.getElementById("grade-tipos-app");
const etapaTipos = document.getElementById("reporte-app-tipos");
const etapaLocal = document.getElementById("reporte-app-local");
const etapaOk = document.getElementById("reporte-app-ok");
const textoToques = document.getElementById("toques-reporte");
const mapaReporteApp = document.getElementById("mapa-reporte-app");
let reporteApp = { tipo: "", quadra: null, toques: 0 };

for (let i = 0; i < tiposReporte.length; i++) {
  const t = tiposReporte[i];
  const botao = document.createElement("button");
  botao.type = "button";
  botao.dataset.tipo = t.id;
  botao.innerHTML = `<img src="${t.icone}" alt=""> <span>${t.nome}</span>`;
  gradeTiposApp.appendChild(botao);
}

function comecarReporte() {
  reporteApp = { tipo: "", quadra: quadraCentral(estado.bairro), toques: 0 };
  etapaTipos.classList.remove("escondido");
  etapaLocal.classList.add("escondido");
  etapaOk.classList.add("escondido");
  textoToques.textContent = "Toque 1 de 3";
}

gradeTiposApp.addEventListener("click", function (evento) {
  const botao = evento.target.closest("button[data-tipo]");
  if (!botao) {
    return;
  }
  reporteApp.tipo = botao.dataset.tipo;
  reporteApp.toques = 1;
  etapaTipos.classList.add("escondido");
  etapaLocal.classList.remove("escondido");
  textoToques.textContent = "Toque 2 de 3";
  document.getElementById("pergunta-local-app").textContent = buscarTipo(reporteApp.tipo).nome + ": onde?";
  desenharMapaReporteApp();
  mapaReporteApp.querySelector('button[tabindex="0"]').focus();
});

function desenharMapaReporteApp() {
  desenharMapa(mapaReporteApp, {
    escolher: true,
    selecionada: reporteApp.quadra,
    aoEscolher: function (linha, coluna) {
      reporteApp.quadra = { linha: linha, coluna: coluna };
      reporteApp.toques = 2;
      textoToques.textContent = "Toque 3 de 3";
      desenharMapaReporteApp();
      mapaReporteApp.querySelector('button[data-linha="' + linha + '"][data-coluna="' + coluna + '"]').focus();
    },
  });
}

document.getElementById("reporte-app-enviar").addEventListener("click", function () {
  const q = reporteApp.quadra;
  const tipo = buscarTipo(reporteApp.tipo);
  const novo = {
    id: reportes.length + 1,
    tipo: tipo.id,
    bairro: MAPA[q.linha][q.coluna],
    linha: q.linha,
    coluna: q.coluna,
    gravidade: tipo.grave ? "media" : "baixa",
    descricao: "Enviado pelo app.",
    minutos: 0,
    confirmacoes: 0,
    status: "recebido",
  };
  reportes.push(novo);
  idsCriadosNoApp.push(novo.id);

  // se só confirmou o local já marcado, foram 2 toques no total + enviar
  const toques = reporteApp.toques + 1;
  etapaLocal.classList.add("escondido");
  etapaOk.classList.remove("escondido");
  textoToques.textContent = "Enviado";
  document.getElementById("texto-reporte-ok").textContent =
    "Pronto! " + tipo.nome + " no bairro " + buscarBairro(novo.bairro).nome + " foi enviado em " + toques + " toques. Os vizinhos já veem no mapa e podem confirmar.";
  etapaOk.querySelector("button").focus();
});

// Preparar a família
const listaMochila = document.getElementById("lista-mochila");
const progressoMochila = document.getElementById("progresso-mochila");
const textoMochila = document.getElementById("texto-mochila");

for (let i = 0; i < itensMochila.length; i++) {
  const rotulo = document.createElement("label");
  rotulo.className = "caixa-check";
  rotulo.innerHTML = `<input type="checkbox" value="${i}"> <span>${itensMochila[i]}</span>`;
  listaMochila.appendChild(rotulo);
}

listaMochila.addEventListener("change", function () {
  estado.mochila = [];
  const caixas = listaMochila.querySelectorAll("input:checked");
  for (let i = 0; i < caixas.length; i++) {
    estado.mochila.push(Number(caixas[i].value));
  }
  mostrarMochila();
});

function mostrarMochila() {
  const feitos = estado.mochila.length;
  progressoMochila.value = feitos;
  progressoMochila.textContent = feitos + " de " + itensMochila.length;
  textoMochila.textContent = feitos === itensMochila.length ? "Mochila pronta! Deixe perto da porta." : feitos + " de " + itensMochila.length + " itens prontos";
}

const selectEncontro = document.getElementById("plano-encontro");
const mensagemPlano = document.getElementById("mensagem-plano");

// O ponto de encontro sugerido é o abrigo do morador
function preencherPlano() {
  selectEncontro.innerHTML = "";
  const sugerido = melhorAbrigo(quadraCentral(estado.bairro), "normal", estado.precisaAjuda);
  for (let i = 0; i < abrigos.length; i++) {
    const opcao = document.createElement("option");
    opcao.value = abrigos[i].nome;
    opcao.textContent = abrigos[i].nome;
    if (sugerido && sugerido.abrigo === abrigos[i]) {
      opcao.selected = true;
      opcao.textContent += " (sugerido)";
    }
    selectEncontro.appendChild(opcao);
  }
  mensagemPlano.textContent = "";
}

document.getElementById("enviar-plano").addEventListener("click", function () {
  if (estado.contato === "") {
    mensagemPlano.className = "mensagem erro";
    mensagemPlano.textContent = "Cadastre o telefone de um familiar para enviar o plano.";
    return;
  }
  mensagemPlano.className = "mensagem sucesso";
  mensagemPlano.textContent = "Plano enviado para " + estado.contato + ": ponto de encontro em " + selectEncontro.value + ".";
  mensagemPlano.scrollIntoView({ block: "nearest" });
});

// Abrigos perto
function mostrarAbrigos() {
  const nivel = nivelAtual();
  const origem = quadraCentral(estado.bairro);
  const lista = document.getElementById("lista-abrigos-app");
  const opcoes = [];

  for (let i = 0; i < abrigos.length; i++) {
    const a = abrigos[i];
    const caminho = calcularRota(origem, { linha: a.linha, coluna: a.coluna }, []);
    if (caminho !== null) {
      opcoes.push({ abrigo: a, km: (caminho.length - 1) * 0.3 });
    }
  }
  opcoes.sort(function (x, y) {
    return x.km - y.km;
  });

  lista.innerHTML = "";
  if (opcoes.length === 0) {
    lista.innerHTML = '<li class="vazio">Nenhum abrigo alcançável a pé. Ligue 193.</li>';
    return;
  }
  for (let i = 0; i < Math.min(4, opcoes.length); i++) {
    const a = opcoes[i].abrigo;
    const fechado = a.areaDeRisco && (nivel === "alerta" || nivel === "emergencia");
    const item = document.createElement("li");
    item.innerHTML = `<img src="img/icones/abrigo.svg" alt="" class="icone-lista">
      <span><strong>${a.nome}</strong><br>${formatarKm(opcoes[i].km)} · ${a.vagas} vagas<br>
      ${a.acessivel ? '<span class="selo selo-acessivel">Acessível</span>' : '<span class="selo">Sem acessibilidade</span>'}
      ${fechado ? '<span class="selo selo-alta">Fechado: área de risco</span>' : ""}</span>`;
    lista.appendChild(item);
  }
}

// Canais: app, SMS, WhatsApp e ligação
// Mostra o exemplo de um temporal de 100 mm para o morador do simulador
// (ou para a Dona Lúcia, se ninguém entrou ainda)
function atualizarCanais() {
  const bairroId = estado.cadastrado ? estado.bairro : "A";
  const precisa = estado.cadastrado ? estado.precisaAjuda : true;
  const bairro = buscarBairro(bairroId);
  const nivel = calcularNivel(bairro, 100).nivel;
  const rota = melhorAbrigo(quadraCentral(bairroId), nivel, precisa);
  const instrucao = textoInstrucao(nivel, rota);
  const titulo = niveis[nivel].nome.toUpperCase() + " no bairro " + bairro.nome + ".";

  document.getElementById("msg-app").textContent = titulo + " " + instrucao + " [Estou seguro] [Preciso de ajuda]";
  document.getElementById("msg-sms").textContent = "AquaAlert/Defesa Civil: " + titulo + " " + instrucao + " Responda 1 se esta seguro ou 2 se precisa de ajuda.";
  document.getElementById("msg-whats").textContent = titulo + " " + instrucao + " Responda: 1 Estou seguro, 2 Preciso de ajuda, 3 Ver caminho no mapa.";
}

document.getElementById("ouvir-ligacao").addEventListener("click", function () {
  falar("Olá. Esta é uma ligação automática do AquaAlert e da Defesa Civil. " + document.getElementById("msg-app").textContent.replace("[Estou seguro] [Preciso de ajuda]", "") + " Para dizer que está seguro, digite 1. Para pedir ajuda, digite 2.", document.getElementById("aviso-voz"));
});

// Recomeçar a demonstração
document.getElementById("recomecar").addEventListener("click", function () {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  estado.cadastrado = false;
  estado.mochila = [];
  formCadastro.reset();
  caixaNecessidades.classList.add("escondido");
  caixaCompartilhar.classList.add("escondido");
  const comErro = formCadastro.querySelectorAll(".campo-invalido");
  for (let i = 0; i < comErro.length; i++) {
    limparErro(comErro[i]);
  }
  const caixasMochila = listaMochila.querySelectorAll("input");
  for (let i = 0; i < caixasMochila.length; i++) {
    caixasMochila[i].checked = false;
  }
  // apaga os reportes que foram enviados pelo celular
  for (let i = reportes.length - 1; i >= 0; i--) {
    if (idsCriadosNoApp.indexOf(reportes[i].id) !== -1) {
      reportes.splice(i, 1);
    }
  }
  idsCriadosNoApp.length = 0;
  notificacao.classList.add("escondido");
  mostrarPasso(0);
  mudarChuva(0);
  atualizarCanais();
  irPara("tela-boas-vindas");
  avisarDemo("Demonstração reiniciada.", "sucesso");
});

// Relógio do celular
function atualizarHora() {
  const agora = new Date();
  document.getElementById("hora-celular").textContent = agora.getHours() + ":" + String(agora.getMinutes()).padStart(2, "0");
}
atualizarHora();
setInterval(atualizarHora, 30000);

// Começo
mostrarPasso(0);
atualizarCanais();
