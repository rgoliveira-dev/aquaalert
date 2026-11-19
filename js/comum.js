// AquaAlert - comportamentos que valem para todas as páginas
// Menu do celular, tamanho da fonte e alto contraste

// Menu do celular
const botaoMenu = document.getElementById("botao-menu");
const menu = document.getElementById("menu-principal");

botaoMenu.addEventListener("click", function () {
  const aberto = menu.classList.toggle("aberto");
  botaoMenu.setAttribute("aria-expanded", aberto);
  botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});

// Fecha o menu com a tecla Esc
document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape" && menu.classList.contains("aberto")) {
    menu.classList.remove("aberto");
    botaoMenu.setAttribute("aria-expanded", "false");
    botaoMenu.setAttribute("aria-label", "Abrir menu");
    botaoMenu.focus();
  }
});

// Tamanho da fonte
// São 3 tamanhos: normal (0), grande (1) e maior (2)
const raiz = document.documentElement;
const botaoDiminuir = document.getElementById("fonte-menor");
const botaoAumentar = document.getElementById("fonte-maior");
let tamanhoFonte = 0;

function aplicarFonte() {
  raiz.classList.remove("fonte-1", "fonte-2");
  if (tamanhoFonte > 0) {
    raiz.classList.add("fonte-" + tamanhoFonte);
  }
  botaoDiminuir.disabled = tamanhoFonte === 0;
  botaoAumentar.disabled = tamanhoFonte === 2;
}

botaoAumentar.addEventListener("click", function () {
  if (tamanhoFonte < 2) {
    tamanhoFonte++;
    aplicarFonte();
  }
});

botaoDiminuir.addEventListener("click", function () {
  if (tamanhoFonte > 0) {
    tamanhoFonte--;
    aplicarFonte();
  }
});

aplicarFonte();

// Alto contraste
const botaoContraste = document.getElementById("alto-contraste");

botaoContraste.addEventListener("click", function () {
  const ativo = raiz.classList.toggle("alto-contraste");
  botaoContraste.setAttribute("aria-pressed", ativo);
});

// Ano no rodapé
document.getElementById("ano").textContent = new Date().getFullYear();

// Botão "Assista ao pitch" (página Equipe)
// O link fica no dados.js (LINK_PITCH). Sem link, o botão não aparece.
const botaoPitch = document.getElementById("botao-pitch");
if (botaoPitch && LINK_PITCH !== "") {
  botaoPitch.href = LINK_PITCH;
  botaoPitch.classList.remove("escondido");
  document.getElementById("pitch-em-breve").classList.add("escondido");
}
