// AquaAlert - página Reportar
// Reporte em 3 passos: o que viu, onde é e (se quiser) detalhes.
// O reporte aparece na hora para a comunidade, e cada cartão
// mostra em que etapa ele está.
// A validação é toda feita aqui no JavaScript.

const mapaReporte = document.getElementById("mapa-reporte");
const localEscolhido = document.getElementById("local-escolhido");
const formulario = document.getElementById("form-reporte");
const campoBairro = document.getElementById("bairro");
const campoReferencia = document.getElementById("referencia");
const campoDescricao = document.getElementById("descricao");
const contador = document.getElementById("contador-descricao");
const campoFoto = document.getElementById("foto");
const previaFoto = document.getElementById("previa-foto");
const campoUrgente = document.getElementById("urgente");
const mensagemForm = document.getElementById("mensagem-formulario");
const listaRecentes = document.getElementById("lista-recentes");
const filtroTipo = document.getElementById("filtro-tipo");
const avisoConfirmacao = document.getElementById("aviso-confirmacao");

let quadraEscolhida = null;
let enderecoFoto = ""; // endereço temporário da foto escolhida, para a prévia
const confirmados = []; // ids dos reportes que este morador já confirmou
const fotos = {}; // fotos dos reportes enviados nesta visita: { id: endereço }

// Opções do formulário a partir dos arrays
for (let i = 0; i < bairros.length; i++) {
  const opcao = document.createElement("option");
  opcao.value = bairros[i].id;
  opcao.textContent = bairros[i].nome;
  campoBairro.appendChild(opcao);
}

const grupoTipos = document.getElementById("opcoes-tipo");
for (let i = 0; i < tiposReporte.length; i++) {
  const t = tiposReporte[i];
  grupoTipos.innerHTML += `
    <label class="opcao-tipo">
      <input type="radio" name="tipo" value="${t.id}">
      <img src="${t.icone}" alt="">
      <span>${t.nome}</span>
    </label>`;

  const opcaoFiltro = document.createElement("option");
  opcaoFiltro.value = t.id;
  opcaoFiltro.textContent = t.nome;
  filtroTipo.appendChild(opcaoFiltro);
}

// Mapa
function escolherQuadra(linha, coluna, bairro) {
  quadraEscolhida = { linha: linha, coluna: coluna };
  campoBairro.value = bairro.id;
  limparErro(campoBairro);
  localEscolhido.textContent = `Local marcado: ${bairro.nome}, quadra da linha ${linha + 1}, coluna ${coluna + 1}.`;
  atualizarMapa();
  // depois de redesenhar, devolve o foco para a quadra marcada
  const marcado = mapaReporte.querySelector('button[data-linha="' + linha + '"][data-coluna="' + coluna + '"]');
  if (marcado) {
    marcado.focus();
  }
}

function atualizarMapa() {
  desenharMapa(mapaReporte, {
    escolher: true,
    destacar: campoBairro.value,
    selecionada: quadraEscolhida,
    aoEscolher: escolherQuadra,
  });
}

// Se escolher o bairro na lista, marca a quadra do centro do bairro
campoBairro.addEventListener("change", function () {
  if (campoBairro.value === "") {
    quadraEscolhida = null;
    localEscolhido.textContent = "Nenhum local marcado ainda.";
  } else {
    quadraEscolhida = quadraCentral(campoBairro.value);
    limparErro(campoBairro);
    localEscolhido.textContent = `Local marcado: ${buscarBairro(campoBairro.value).nome}. Clique no mapa para ajustar a quadra exata.`;
  }
  atualizarMapa();
});

// Conferir o endereço no Google Maps
const botaoMapsReal = document.getElementById("ver-google-maps");
const caixaMapsReal = document.getElementById("caixa-google-maps");
const iframeMaps = document.getElementById("iframe-google-maps");
const linkMaps = document.getElementById("link-google-maps");

botaoMapsReal.addEventListener("click", function () {
  const endereco = campoReferencia.value.trim();
  if (endereco.length < 5) {
    mostrarErro(campoReferencia, "Digite um endereço ou ponto de referência para ver no mapa.");
    campoReferencia.focus();
    return;
  }
  limparErro(campoReferencia);
  const busca = encodeURIComponent(endereco);
  iframeMaps.src = "https://maps.google.com/maps?q=" + busca + "&z=16&output=embed";
  linkMaps.href = "https://www.google.com/maps/search/?api=1&query=" + busca;
  caixaMapsReal.classList.remove("escondido");
});

// Contador da descrição
campoDescricao.addEventListener("input", function () {
  contador.textContent = campoDescricao.value.length + "/300";
});

// Foto: confere o tipo e o tamanho e mostra uma prévia
const TAMANHO_MAXIMO = 5 * 1024 * 1024; // 5 MB

campoFoto.addEventListener("change", function () {
  validarFoto();
});

function validarFoto() {
  const arquivo = campoFoto.files[0];
  previaFoto.classList.add("escondido");
  enderecoFoto = "";

  if (!arquivo) {
    limparErro(campoFoto);
    return true;
  }
  if (arquivo.type.indexOf("image/") !== 0) {
    mostrarErro(campoFoto, "Escolha um arquivo de imagem (foto JPG ou PNG).");
    return false;
  }
  if (arquivo.size > TAMANHO_MAXIMO) {
    mostrarErro(campoFoto, "A foto passou de 5 MB. Escolha uma foto menor.");
    return false;
  }
  limparErro(campoFoto);
  // cria um endereço temporário só para mostrar a foto na página
  enderecoFoto = URL.createObjectURL(arquivo);
  previaFoto.src = enderecoFoto;
  previaFoto.classList.remove("escondido");
  return true;
}

function valorMarcado(nome) {
  const marcado = formulario.querySelector('input[name="' + nome + '"]:checked');
  return marcado ? marcado.value : "";
}

// Confere os campos. Devolve a lista de campos com erro.
// Só o tipo e o local são obrigatórios; o resto é opcional,
// mas se a pessoa preencher, tem que estar certo.
function validar() {
  const invalidos = [];

  const caixaTipo = document.getElementById("grupo-tipo");
  if (valorMarcado("tipo") === "") {
    mostrarErro(caixaTipo, "Escolha o que você está vendo.");
    invalidos.push(grupoTipos.querySelector("input"));
  } else {
    limparErro(caixaTipo);
  }

  if (campoBairro.value === "") {
    mostrarErro(campoBairro, "Marque o local no mapa ou escolha o bairro.");
    invalidos.push(campoBairro);
  } else {
    limparErro(campoBairro);
  }

  const referencia = campoReferencia.value.trim();
  if (referencia !== "" && referencia.length < 5) {
    mostrarErro(campoReferencia, "Escreva pelo menos 5 letras ou deixe em branco.");
    invalidos.push(campoReferencia);
  } else {
    limparErro(campoReferencia);
  }

  const descricao = campoDescricao.value.trim();
  if (descricao !== "" && descricao.length < 10) {
    mostrarErro(campoDescricao, "Escreva pelo menos 10 letras ou deixe em branco.");
    invalidos.push(campoDescricao);
  } else {
    limparErro(campoDescricao);
  }

  if (!validarFoto()) {
    invalidos.push(campoFoto);
  }

  return invalidos;
}

// Revalida o campo quando a pessoa sai dele, se ele já estava com erro
const camposTexto = [campoReferencia, campoDescricao];
for (let i = 0; i < camposTexto.length; i++) {
  camposTexto[i].addEventListener("blur", function () {
    if (camposTexto[i].classList.contains("campo-invalido")) {
      validar();
    }
  });
}

// Ao escolher o tipo, o erro some na hora
grupoTipos.addEventListener("change", function () {
  limparErro(document.getElementById("grupo-tipo"));
});

// Envio
formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const invalidos = validar();

  if (invalidos.length > 0) {
    mensagemForm.className = "mensagem erro";
    mensagemForm.textContent = invalidos.length === 1 ? "Falta corrigir 1 campo." : "Faltam corrigir " + invalidos.length + " campos.";
    invalidos[0].focus();
    return;
  }

  // Se escolheu só o bairro na lista, usa a quadra do centro do bairro
  if (quadraEscolhida === null) {
    quadraEscolhida = quadraCentral(campoBairro.value);
  }

  const tipo = buscarTipo(valorMarcado("tipo"));
  // gravidade: pessoa em perigo é sempre grave; senão depende do tipo
  let gravidade = tipo.grave ? "media" : "baixa";
  if (campoUrgente.checked || tipo.id === "ajuda") {
    gravidade = "alta";
  }

  let descricao = campoDescricao.value.trim();
  if (descricao === "") {
    descricao = campoUrgente.checked ? "Pessoas em perigo no local." : "";
  }
  if (campoReferencia.value.trim() !== "") {
    descricao = (descricao + " Referência: " + campoReferencia.value.trim() + ".").trim();
  }

  const novo = {
    id: reportes.length + 1,
    tipo: tipo.id,
    bairro: campoBairro.value,
    linha: quadraEscolhida.linha,
    coluna: quadraEscolhida.coluna,
    gravidade: gravidade,
    descricao: descricao,
    minutos: 0,
    confirmacoes: 0,
    status: "recebido",
  };
  reportes.push(novo);
  if (enderecoFoto !== "") {
    fotos[novo.id] = enderecoFoto;
  }

  const bairro = buscarBairro(novo.bairro);
  mensagemForm.className = "mensagem sucesso";
  mensagemForm.textContent = `Obrigado! Seu reporte de "${tipo.nome}" no bairro ${bairro.nome} já aparece no mapa e na lista abaixo. Quando 3 vizinhos confirmarem, ele vai para a Defesa Civil verificar. (simulação)`;

  formulario.reset();
  contador.textContent = "0/300";
  quadraEscolhida = null;
  enderecoFoto = "";
  previaFoto.classList.add("escondido");
  localEscolhido.textContent = "Nenhum local marcado ainda.";
  caixaMapsReal.classList.add("escondido");
  atualizarMapa();
  filtroTipo.value = "todos";
  mostrarRecentes();
  mensagemForm.focus();
});

// Lista de reportes recentes
function etapasDoReporte(status) {
  if (status === "descartado") {
    return '<p class="detalhe">Descartado pela Defesa Civil.</p>';
  }
  let atual = 0;
  for (let i = 0; i < etapasReporte.length; i++) {
    if (etapasReporte[i].id === status) {
      atual = i;
    }
  }
  let html = '<ol class="etapas" aria-label="Andamento do reporte">';
  for (let i = 0; i < etapasReporte.length; i++) {
    let classe = "";
    let marca = "";
    if (i < atual) {
      classe = "feito";
    } else if (i === atual) {
      classe = "atual";
      marca = ' aria-current="step"';
    }
    html += `<li class="${classe}"${marca}>${etapasReporte[i].nome}</li>`;
  }
  return html + "</ol>";
}

function mostrarRecentes() {
  const filtro = filtroTipo.value;
  const lista = [];

  for (let i = 0; i < reportes.length; i++) {
    if (filtro === "todos" || reportes[i].tipo === filtro) {
      lista.push(reportes[i]);
    }
  }

  // mais recentes primeiro
  lista.sort(function (a, b) {
    return a.minutos - b.minutos;
  });

  listaRecentes.innerHTML = "";
  if (lista.length === 0) {
    listaRecentes.innerHTML = '<li class="vazio">Nenhum reporte deste tipo por enquanto.</li>';
    return;
  }

  const textoGravidade = { baixa: "Leve", media: "Preocupante", alta: "Grave" };

  for (let i = 0; i < lista.length; i++) {
    const r = lista[i];
    const tipo = buscarTipo(r.tipo);
    const bairro = buscarBairro(r.bairro);
    const jaConfirmou = confirmados.indexOf(r.id) !== -1;
    const aberto = r.status === "recebido" || r.status === "confirmado";

    let botao = "";
    if (aberto) {
      botao = `<button type="button" class="botao botao-pequeno" data-id="${r.id}" ${jaConfirmou ? "disabled" : ""}>${jaConfirmou ? "Confirmado" : "Ainda está lá"}</button>`;
    }
    const foto = fotos[r.id] ? `<img src="${fotos[r.id]}" alt="Foto enviada com o reporte" class="foto-reporte">` : "";

    const item = document.createElement("li");
    item.className = "cartao-reporte gravidade-" + r.gravidade;
    item.innerHTML = `
      <img src="${tipo.icone}" alt="" class="icone-cartao">
      <div class="conteudo-reporte">
        <p class="topo-reporte"><strong>${tipo.nome}</strong> <span class="selo selo-${r.gravidade}">${textoGravidade[r.gravidade]}</span></p>
        ${r.descricao !== "" ? "<p>" + escaparTexto(r.descricao) + "</p>" : ""}
        ${foto}
        <p class="detalhe">${bairro.nome} · ${tempoAtras(r.minutos)} · ${r.confirmacoes} ${r.confirmacoes === 1 ? "confirmação" : "confirmações"}</p>
        ${etapasDoReporte(r.status)}
      </div>
      ${botao}`;
    listaRecentes.appendChild(item);
  }
}

// Confirmar um reporte, como no Waze: "ainda está lá?"
// Com 3 confirmações, o reporte passa para a etapa "Confirmado"
listaRecentes.addEventListener("click", function (evento) {
  const botao = evento.target.closest("button[data-id]");
  if (!botao) {
    return;
  }
  const id = Number(botao.dataset.id);
  let texto = "Obrigado! Sua confirmação foi registrada.";
  for (let i = 0; i < reportes.length; i++) {
    if (reportes[i].id === id) {
      reportes[i].confirmacoes++;
      if (reportes[i].confirmacoes >= 3 && reportes[i].status === "recebido") {
        reportes[i].status = "confirmado";
        texto += " Com 3 confirmações, o reporte foi para a Defesa Civil verificar.";
      }
    }
  }
  confirmados.push(id);
  mostrarRecentes();
  // o botão vira "Confirmado" e fica desativado, então o foco vai para o aviso
  avisoConfirmacao.className = "mensagem sucesso";
  avisoConfirmacao.textContent = texto;
  avisoConfirmacao.focus();
});

filtroTipo.addEventListener("change", mostrarRecentes);

atualizarMapa();
mostrarRecentes();
