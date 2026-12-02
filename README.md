# AquaAlert

**O alerta que chega antes da água.**

Protótipo de site do grupo **CoreForge** para a Global Solution 2026 da FIAP (Engenharia de Software, 1º ano, turma 1ESOR).

- **Site publicado:** https://rgoliveira-dev.github.io/aquaalert/
- **Vídeo pitch:** https://www.youtube.com/watch?v=-1qhXfkg5fI
- **Repositório:** https://github.com/rgoliveira-dev/aquaalert

## O problema

Enchentes e deslizamentos fazem vítimas todo ano no Brasil. O alerta por SMS e por celular da Defesa Civil já existe, mas ainda falha em pontos importantes:

- a mensagem é genérica e não diz para onde ir;
- não sabe se a pessoa recebeu nem se está segura;
- não chega bem em quem tem celular simples, está sem sinal ou não consegue ler;
- não ajuda quem não consegue sair de casa sozinho (idosos, pessoas com deficiência, gestantes).

## A solução

O AquaAlert junta a previsão de chuva, o risco de cada bairro e os avisos dos próprios moradores para:

1. **Prever** o nível de risco do bairro (Normal, Atenção, Alerta ou Emergência).
2. **Avisar** o morador com instruções claras do que fazer.
3. **Orientar** até o abrigo mais perto, com opção de abrigo acessível.
4. **Conectar** quem precisa de ajuda com vizinhos voluntários.

Uma ideia da Rafaela virou a página **Reportar risco**: como no Waze, quem está na rua vê primeiro. O morador escolhe o que viu (rio acima do nível, alagamento, deslizamento, desmoronamento, árvore caída, bueiro entupido ou pessoa precisando de ajuda), marca no mapa e envia. Os vizinhos confirmam, a Defesa Civil verifica, e só então o reporte pesa no nível de alerta do bairro.

O sistema tem dois lados:

- **App do morador** (grátis): alerta com o que fazer, caminho até o abrigo, botões "Estou seguro" e "Preciso de ajuda", reporte em 3 toques e preparação da família.
- **Painel da Defesa Civil** (o que a prefeitura contrata): nível de cada bairro, fila de reportes para verificar, envio do alerta e lista de quem precisa de ajuda e ainda não respondeu.

Como os bueiros, árvores e muros também são reportados, o app é usado o ano todo e já está no celular das pessoas quando a chuva forte chega.

## Páginas

| Página | O que tem |
|---|---|
| `index.html` | Problema, números, persona, falhas dos alertas atuais e como o AquaAlert funciona |
| `solucao.html` | Simulação: escolha o bairro e a chuva prevista e veja o nível, o que fazer e os abrigos indicados |
| `app.html` | Simulador do app num celular desenhado: cadastro em 3 passos, alerta, ouvir o alerta em voz alta, caminho até o abrigo, pedido de ajuda, reporte em 3 toques e mochila de emergência. Ao lado, os controles da demonstração e o roteiro do pitch |
| `reportar.html` | Reporte em 3 passos (o que viu, onde é e detalhes opcionais com foto) e lista de reportes com as etapas de cada um |
| `painel.html` | Painel da Defesa Civil: mapa por nível, envio de alertas, respostas chegando, fila de reportes e moradores que precisam de ajuda |
| `impacto.html` | Números da cidade, cobertura de voluntários, indicadores, modelo de negócio, riscos e ODS |
| `equipe.html` | Integrantes, funções, tecnologias e fontes |

## Como abrir

1. Baixe ou clone este repositório.
2. Abra o arquivo `index.html` no navegador (Chrome, Edge ou Firefox).

Não precisa instalar nada nem rodar servidor. Ou acesse direto o site publicado: https://rgoliveira-dev.github.io/aquaalert/

## Tecnologias

- **HTML5** semântico (`header`, `nav`, `main`, `section`, `footer`), com `alt` nas imagens e `label` em todos os campos.
- **CSS3** com variáveis, Flexbox, Grid e media queries (celular, tablet e computador).
- **JavaScript** puro: arrays de objetos, funções, eventos e alterações na página pelo DOM.
- Sem frameworks e sem bibliotecas.

## O que o JavaScript faz

- `js/dados.js`: arrays com os 12 bairros, 12 abrigos, 10 reportes, 12 moradores que precisam de ajuda, 7 tipos de reporte, 8 itens da mochila e os 4 níveis de alerta.
- `js/funcoes.js`: funções usadas em mais de uma página: cálculo do nível, caminho até o abrigo sem atravessar o rio, máscara de telefone e mensagens de erro dos formulários.
- `js/comum.js`: menu do celular, botões de tamanho da fonte e alto contraste.
- `js/mapa.js`: desenha o mapa da cidade a partir do array, pinta por risco ou por nível, mostra o caminho e permite navegar pelas quadras com as setas do teclado.
- `js/simulacao.js`: simulação da página Simulação.
- `js/app.js`: troca de telas do simulador, cadastro com validação em 3 passos, alerta, leitura em voz alta, caminho, reporte e mochila.
- `js/reportar.js`: reporte em 3 passos, validação (inclusive da foto) e lista com as etapas.
- `js/painel.js`: painel da Defesa Civil, envio de alertas e respostas chegando, verificação de reportes.
- `js/impacto.js`: soma os dados dos bairros, monta a tabela e mostra os relatos das entrevistas.

### Regra do nível de alerta

| O que conta | Pontos |
|---|---|
| Chuva prevista: 20 mm ou mais / 50 mm ou mais / 80 mm ou mais | 1 / 2 / 3 |
| Risco do bairro (só conta se estiver chovendo) | 0 a 2 |
| Reportes de risco confirmados por 3 vizinhos ou verificados pela Defesa Civil | até 2 |

0 a 1 ponto: **Normal** · 2 a 3: **Atenção** · 4 a 5: **Alerta** · 6 ou mais: **Emergência**

Um reporte sozinho não muda o nível, para evitar alarme falso. Reportes resolvidos ou descartados saem da conta.

### Caminho até o abrigo

A função `calcularRota` (em `funcoes.js`) parte da quadra do morador e vai visitando as quadras vizinhas, depois as vizinhas delas, como uma mancha de água se espalhando, até chegar no abrigo. As quadras do rio nunca entram no caminho, e as quadras com reporte de risco são evitadas quando existe outra opção. Se não houver caminho (o bairro Ilha das Garças fica cercado pelo rio), o app orienta a pedir resgate.

### Ouvir o alerta

O botão "Ouvir o alerta" usa a voz do próprio navegador (`speechSynthesis`, da Web Speech API), sem biblioteca. Funciona no Chrome e no Edge.

## Mapa e Google Maps

O mapa de Rio Sereno é feito com CSS Grid a partir de um array no `dados.js`, sem biblioteca. No formulário, o botão **Ver no Google Maps** abre o endereço digitado em um mapa do Google incorporado na página (iframe), sem precisar de chave de API.

## Acessibilidade

- Link "Pular para o conteúdo".
- Alerta que pode ser ouvido em voz alta, para quem não lê ou não enxerga bem.
- Botões para aumentar a fonte e ativar alto contraste.
- Tudo funciona só com o teclado, inclusive o mapa.
- Mensagens de erro na própria página, ligadas aos campos.
- Contraste das cores conferido (texto em pelo menos 4,5:1).

## Paleta de cores

Criada no Coolors: https://coolors.co/023047-126782-219ebc-8ecae6-52b788-d62839

| Cor | Hex | Uso |
|---|---|---|
| Deep Space Blue | `#023047` | Textos e cabeçalho |
| Cerulean | `#126782` | Botões e links |
| Blue Green | `#219EBC` | Água e destaques |
| Sky Blue | `#8ECAE6` | Fundos claros |
| Mint Leaf | `#52B788` | Segurança e abrigos |
| Classic Crimson | `#D62839` | Alerta e emergência |

## Estrutura de pastas

```
aquaalert/
├── README.md
├── integrantes.txt
├── index.html
├── solucao.html
├── app.html
├── reportar.html
├── painel.html
├── impacto.html
├── equipe.html
├── css/
│   └── style.css
├── js/
│   ├── dados.js
│   ├── funcoes.js
│   ├── comum.js
│   ├── mapa.js
│   ├── simulacao.js
│   ├── app.js
│   ├── reportar.js
│   ├── painel.js
│   └── impacto.js
└── img/
    ├── logo.svg
    ├── favicon.svg
    ├── hero.svg
    └── icones/
```

## Dados e fontes

A cidade de Rio Sereno, os bairros, os abrigos, os reportes e os moradores são **fictícios**, criados para a simulação. Os números da página inicial vêm de fontes reais:

- Defesa Civil do Rio Grande do Sul. Balanço das enchentes no RS, 08/07/2024.
- IBGE e Cemaden. População em Áreas de Risco no Brasil, 2018.
- IBGE. PNAD Contínua: Pessoas com Deficiência, 2022.
- Agência Gov. Um ano do Defesa Civil Alerta, 08/08/2025.
- ONU Brasil. Objetivos de Desenvolvimento Sustentável 3, 10, 11 e 13.
- Brasil. Lei Complementar nº 182/2021 (Marco Legal das Startups), capítulo VI: Contrato Público para Solução Inovadora.
- Grupo CoreForge. Pesquisa com moradores no Google Forms, 17 a 19/11/2026, 8 respostas.

## Integrantes

| Nome | RM | Função |
|---|---|---|
| Daniel Amaral | RM574751 | Páginas, formulários e reporte de risco |
| Lorenzo Ribeiro Almeida | RM574999 | Simulação e painel da Defesa Civil |
| Rafaela Bello Amicucci | RM575136 | Dona do produto e pesquisa com moradores |
| Rodrigo Guimarães Oliveira | RM574300 | Líder técnico, simulador do app e integração |
| Tommaso Valverde Carvalho | RM574922 | Acessibilidade, design e vídeo pitch |

## Validação com moradores

Entre 17 e 19/11/2026, 8 pessoas de 6 cidades responderam a nossa pesquisa no Google Forms. Principais resultados:

- 8 de 8 já receberam alerta da Defesa Civil no celular, mas a nota média de quanto ele ajudou foi **2,4 de 5**.
- 7 de 8 não saberiam com certeza para onde ir se tivessem que sair de casa.
- O alerta que diz o abrigo e a distância foi a função mais votada (5 de 8 marcaram "muito importante").
- 7 de 8 topariam ser voluntários (4 sim e 3 talvez).

O que mudou no projeto por causa disso:

- Nova escolha no cadastro: quem precisa de ajuda decide se a Defesa Civil e um voluntário podem saber, ou só a Defesa Civil (2 de 8 preferiram assim).
- A tela de boas-vindas do app passou a mostrar o uso no dia a dia (bueiro, árvore, buraco), porque os "talvez" para instalar vieram de quem mora onde não alaga.

Limite: a amostra é pequena e jovem (5 de 8 têm 18 a 29 anos). O próximo passo é ouvir idosos, pessoas com deficiência e cuidadores. Os detalhes estão na página Impacto.

## Vídeo pitch

https://www.youtube.com/watch?v=-1qhXfkg5fI

O mesmo link está no botão "Assista ao pitch", na página Equipe (constante `LINK_PITCH` no começo do `js/dados.js`).

## Uso de IA

Conforme as regras da Global Solution, declaramos o uso de IA generativa como ferramenta de apoio.

- **Ferramenta:** Claude, da Anthropic.
- **Para que usamos:** apoio para pesquisa de dados e fontes, revisão de texto, explicação de erros e sugestões de código.
- **Como usamos:** todo o conteúdo e todo o código foram revisados, testados no navegador e ajustados pelo grupo. Cada integrante entende e sabe explicar a parte do projeto pela qual é responsável.
- **O que é do grupo:** a escolha do tema e da solução, a ideia do reporte colaborativo (sugestão da Rafaela), a pesquisa com moradores, a direção da paleta de cores, a gravação e a edição do vídeo.
