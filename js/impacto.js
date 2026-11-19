// AquaAlert - painel de impacto (página Impacto)
// Os números são calculados a partir dos arrays do dados.js

// Cada voluntário consegue acompanhar até 2 pessoas até o abrigo
const PESSOAS_POR_VOLUNTARIO = 2;

let totalPopulacao = 0;
let totalPrecisam = 0;
let totalVoluntarios = 0;
let totalAtendidos = 0;

const tabela = document.getElementById("tabela-cobertura");

for (let i = 0; i < bairros.length; i++) {
  const b = bairros[i];
  const atendidos = Math.min(b.precisamAjuda, b.voluntarios * PESSOAS_POR_VOLUNTARIO);
  const cobertura = Math.round((atendidos / b.precisamAjuda) * 100);

  totalPopulacao += b.populacao;
  totalPrecisam += b.precisamAjuda;
  totalVoluntarios += b.voluntarios;
  totalAtendidos += atendidos;

  let situacao = "Coberto";
  let classe = "situacao-ok";
  if (cobertura < 50) {
    situacao = "Precisa de voluntários";
    classe = "situacao-critica";
  } else if (cobertura < 100) {
    situacao = "Quase lá";
    classe = "situacao-media";
  }

  const linha = document.createElement("tr");
  linha.innerHTML = `
    <th scope="row">${b.nome}</th>
    <td>${b.precisamAjuda}</td>
    <td>${b.voluntarios}</td>
    <td>
      <progress max="100" value="${cobertura}" aria-label="Cobertura de ${cobertura}% no bairro ${b.nome}"></progress>
      <span class="porcentagem">${cobertura}%</span>
    </td>
    <td><span class="situacao ${classe}">${situacao}</span></td>`;
  tabela.appendChild(linha);
}

// Abrigos acessíveis fora de área de risco
let abrigosSeguros = 0;
for (let i = 0; i < abrigos.length; i++) {
  if (abrigos[i].acessivel && !abrigos[i].areaDeRisco) {
    abrigosSeguros++;
  }
}

// Reportes confirmados por 3 pessoas ou mais
let reportesConfirmados = 0;
for (let i = 0; i < reportes.length; i++) {
  if (reportes[i].confirmacoes >= 3) {
    reportesConfirmados++;
  }
}

const coberturaGeral = Math.round((totalAtendidos / totalPrecisam) * 100);

document.getElementById("kpi-populacao").textContent = formatarNumero(totalPopulacao);
document.getElementById("kpi-precisam").textContent = formatarNumero(totalPrecisam);
document.getElementById("kpi-cobertura").textContent = coberturaGeral + "%";
document.getElementById("kpi-abrigos").textContent = abrigosSeguros + " de " + abrigos.length;
document.getElementById("kpi-reportes").textContent = reportesConfirmados;
document.getElementById("kpi-voluntarios").textContent = formatarNumero(totalVoluntarios);

// Relatos da pesquisa com moradores (lista "relatos" do dados.js)
// Se a lista estiver vazia, mostra que a pesquisa está em andamento.
const caixaRelatos = document.getElementById("relatos");

if (relatos.length === 0) {
  caixaRelatos.innerHTML = '<p class="cartao relato-vazio"><strong>Entrevistas em andamento.</strong> Os relatos dos moradores entram aqui assim que a pesquisa terminar.</p>';
} else {
  let html = '<ul class="grade grade-3 lista-relatos">';
  for (let i = 0; i < relatos.length; i++) {
    html += `<li class="cartao"><p class="citacao">"${escaparTexto(relatos[i].texto)}"</p>
      <p class="fonte">${escaparTexto(relatos[i].quem)}, ${escaparTexto(relatos[i].bairro)}</p></li>`;
  }
  caixaRelatos.innerHTML = html + "</ul>";
}
