// AquaAlert - mapa da cidade em grade
// Usado na Simulação, no Reportar, no app e no Painel.
// Em algumas páginas é só para ver, em outras o morador clica para marcar o local.

// opcoes:
//   destacar: id do bairro que deve ficar em destaque
//   escolher: true quando o morador pode clicar para marcar o local
//   selecionada: { linha, coluna } da quadra marcada
//   aoEscolher: função chamada quando o morador escolhe uma quadra
//   niveis: { A: "alerta", B: "normal", ... } pinta pelo nível de alerta
//           em vez do risco fixo (usado no painel da Defesa Civil)
//   rota: lista de quadras do caminho até o abrigo
//   voce: { linha, coluna } onde o morador está
function desenharMapa(elemento, opcoes) {
  elemento.innerHTML = "";
  if (opcoes.destacar) {
    elemento.classList.add("com-destaque");
  } else {
    elemento.classList.remove("com-destaque");
  }

  for (let linha = 0; linha < MAPA.length; linha++) {
    for (let coluna = 0; coluna < MAPA[linha].length; coluna++) {
      const letra = MAPA[linha][coluna];
      let celula;

      if (letra === "~") {
        celula = document.createElement("div");
        celula.className = "celula rio";
        celula.setAttribute("aria-hidden", "true");
      } else {
        const bairro = buscarBairro(letra);
        celula = document.createElement(opcoes.escolher ? "button" : "div");
        if (opcoes.niveis) {
          celula.className = "celula nivel-" + opcoes.niveis[letra] + "-mapa";
        } else {
          celula.className = "celula risco-" + bairro.riscoBase;
        }

        if (opcoes.rota && estaNaLista(opcoes.rota, linha, coluna)) {
          celula.classList.add("na-rota");
        }
        if (opcoes.voce && opcoes.voce.linha === linha && opcoes.voce.coluna === coluna) {
          celula.classList.add("voce-aqui");
        }

        if (opcoes.destacar === letra) {
          celula.classList.add("destaque");
        }
        if (opcoes.selecionada && opcoes.selecionada.linha === linha && opcoes.selecionada.coluna === coluna) {
          celula.classList.add("selecionada");
        }

        if (opcoes.escolher) {
          celula.type = "button";
          celula.tabIndex = -1;
          celula.dataset.linha = linha;
          celula.dataset.coluna = coluna;
          celula.setAttribute("aria-label", bairro.nome + ", quadra da linha " + (linha + 1) + ", coluna " + (coluna + 1));
          celula.addEventListener("click", function () {
            opcoes.aoEscolher(linha, coluna, bairro);
          });
        } else {
          celula.setAttribute("aria-hidden", "true");
        }

        // Abrigo nessa quadra?
        for (let i = 0; i < abrigos.length; i++) {
          if (abrigos[i].linha === linha && abrigos[i].coluna === coluna) {
            celula.appendChild(criarIcone("img/icones/abrigo.svg", "icone-mapa icone-abrigo"));
            celula.classList.add("tem-abrigo");
          }
        }

        // Reportes nessa quadra
        for (let i = 0; i < reportes.length; i++) {
          if (reportes[i].linha === linha && reportes[i].coluna === coluna && reporteAtivo(reportes[i])) {
            const tipo = buscarTipo(reportes[i].tipo);
            celula.appendChild(criarIcone(tipo.icone, "icone-mapa icone-reporte"));
            celula.classList.add("tem-reporte");
          }
        }
      }

      elemento.appendChild(celula);
    }
  }

  if (opcoes.escolher) {
    ativarTeclado(elemento, opcoes.selecionada);
  }
}

function estaNaLista(lista, linha, coluna) {
  for (let i = 0; i < lista.length; i++) {
    if (lista[i].linha === linha && lista[i].coluna === coluna) {
      return true;
    }
  }
  return false;
}

function criarIcone(caminho, classe) {
  const img = document.createElement("img");
  img.src = caminho;
  img.alt = "";
  img.className = classe;
  return img;
}

// Navegação pelo teclado: o mapa recebe o foco uma vez (Tab)
// e as setas andam entre as quadras
function ativarTeclado(elemento, selecionada) {
  const botoes = elemento.querySelectorAll("button.celula");
  let atual = botoes[0];

  if (selecionada) {
    const marcado = elemento.querySelector('button[data-linha="' + selecionada.linha + '"][data-coluna="' + selecionada.coluna + '"]');
    if (marcado) {
      atual = marcado;
    }
  }
  atual.tabIndex = 0;

  elemento.onkeydown = function (evento) {
    const setas = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    const passo = setas[evento.key];
    if (!passo || !evento.target.dataset.linha) {
      return;
    }
    evento.preventDefault();

    let linha = Number(evento.target.dataset.linha);
    let coluna = Number(evento.target.dataset.coluna);

    // anda na direção da seta, pulando o rio
    while (true) {
      linha += passo[0];
      coluna += passo[1];
      if (linha < 0 || linha >= MAPA.length || coluna < 0 || coluna >= MAPA[0].length) {
        return;
      }
      const proximo = elemento.querySelector('button[data-linha="' + linha + '"][data-coluna="' + coluna + '"]');
      if (proximo) {
        evento.target.tabIndex = -1;
        proximo.tabIndex = 0;
        proximo.focus();
        return;
      }
    }
  };
}
