// Link público do vídeo pitch (YouTube, Google Drive ou Vimeo).
// Se ficar vazio, a página Equipe mostra "O vídeo entra aqui em breve".
// Com o link preenchido, aparece o botão "Assista ao pitch".
const LINK_PITCH = "https://www.youtube.com/watch?v=-1qhXfkg5fI";

// AquaAlert - dados do protótipo
// Tudo aqui é SIMULADO. A cidade "Rio Sereno" não existe,
// serve só para demonstrar como o sistema funciona.

// Mapa da cidade em grade: cada letra é um bairro e "~" é o rio.
// São 8 linhas com 12 quadras cada.
const MAPA = [
  "LLLKKKKJJJJJ",
  "LLLKKKKJJJJJ",
  "GGGFFFFEEEDD",
  "AAAAFFEEDDDD",
  "~~~~~~~~~~~~",
  "CC~BB~IIIHHH",
  "CCC~~~IIIHHH",
  "CCCCIIIIHHHH",
];

// Bairros (12 registros)
// riscoBase: 1 = baixo, 2 = médio, 3 = alto
// precisamAjuda: moradores cadastrados que não conseguem sair sozinhos
// cadastrados: moradores do bairro que já usam o app
const bairros = [
  { id: "A", nome: "Beira-Rio", tipoRisco: "inundacao", riscoBase: 3, populacao: 8400, precisamAjuda: 37, voluntarios: 12, cadastrados: 1200 },
  { id: "B", nome: "Ilha das Garças", tipoRisco: "inundacao", riscoBase: 3, populacao: 2100, precisamAjuda: 14, voluntarios: 3, cadastrados: 310 },
  { id: "C", nome: "Baixada do Sul", tipoRisco: "inundacao", riscoBase: 3, populacao: 9600, precisamAjuda: 52, voluntarios: 18, cadastrados: 1350 },
  { id: "D", nome: "Jardim das Águas", tipoRisco: "inundacao", riscoBase: 2, populacao: 7300, precisamAjuda: 28, voluntarios: 15, cadastrados: 980 },
  { id: "E", nome: "Vila Esperança", tipoRisco: "inundacao", riscoBase: 2, populacao: 11200, precisamAjuda: 41, voluntarios: 22, cadastrados: 1500 },
  { id: "F", nome: "Centro", tipoRisco: "inundacao", riscoBase: 1, populacao: 6800, precisamAjuda: 19, voluntarios: 25, cadastrados: 900 },
  { id: "G", nome: "Vila Nova", tipoRisco: "inundacao", riscoBase: 1, populacao: 5900, precisamAjuda: 16, voluntarios: 9, cadastrados: 760 },
  { id: "H", nome: "Parque das Palmeiras", tipoRisco: "inundacao", riscoBase: 1, populacao: 8800, precisamAjuda: 20, voluntarios: 30, cadastrados: 1100 },
  { id: "I", nome: "Recanto Verde", tipoRisco: "inundacao", riscoBase: 2, populacao: 7600, precisamAjuda: 26, voluntarios: 14, cadastrados: 1020 },
  { id: "J", nome: "São Jorge", tipoRisco: "deslizamento", riscoBase: 2, populacao: 6100, precisamAjuda: 22, voluntarios: 10, cadastrados: 800 },
  { id: "K", nome: "Alto da Colina", tipoRisco: "deslizamento", riscoBase: 3, populacao: 4700, precisamAjuda: 31, voluntarios: 6, cadastrados: 640 },
  { id: "L", nome: "Morro do Cruzeiro", tipoRisco: "deslizamento", riscoBase: 3, populacao: 5200, precisamAjuda: 44, voluntarios: 4, cadastrados: 700 },
];

// Abrigos (12 registros)
// linha e coluna = posição no MAPA
// areaDeRisco: abrigo que fecha quando o nível chega em Alerta ou Emergência
const abrigos = [
  { nome: "Escola Estadual Monte Alto", bairro: "K", linha: 1, coluna: 5, acessivel: true, vagas: 220, areaDeRisco: false },
  { nome: "Ginásio Municipal do Cruzeiro", bairro: "L", linha: 0, coluna: 1, acessivel: false, vagas: 300, areaDeRisco: false },
  { nome: "Centro Comunitário São Jorge", bairro: "J", linha: 1, coluna: 9, acessivel: true, vagas: 120, areaDeRisco: false },
  { nome: "Escola Municipal do Centro", bairro: "F", linha: 2, coluna: 4, acessivel: true, vagas: 260, areaDeRisco: false },
  { nome: "Salão da Igreja Matriz", bairro: "F", linha: 3, coluna: 5, acessivel: false, vagas: 150, areaDeRisco: false },
  { nome: "Ginásio Vila Esperança", bairro: "E", linha: 2, coluna: 8, acessivel: true, vagas: 280, areaDeRisco: false },
  { nome: "Escola Jardim das Águas", bairro: "D", linha: 2, coluna: 11, acessivel: true, vagas: 180, areaDeRisco: false },
  { nome: "Clube Recreativo Vila Nova", bairro: "G", linha: 2, coluna: 1, acessivel: false, vagas: 100, areaDeRisco: false },
  { nome: "Unidade de Saúde Palmeiras", bairro: "H", linha: 7, coluna: 11, acessivel: true, vagas: 60, areaDeRisco: false },
  { nome: "Escola Recanto Verde", bairro: "I", linha: 7, coluna: 5, acessivel: true, vagas: 200, areaDeRisco: false },
  { nome: "Associação de Moradores da Baixada", bairro: "C", linha: 7, coluna: 1, acessivel: false, vagas: 90, areaDeRisco: true },
  { nome: "Salão Paroquial Beira-Rio", bairro: "A", linha: 3, coluna: 0, acessivel: true, vagas: 80, areaDeRisco: true },
];

// Tipos de reporte que o morador pode enviar
const tiposReporte = [
  { id: "rio", nome: "Rio acima do nível", icone: "img/icones/rio.svg", grave: true },
  { id: "alagamento", nome: "Alagamento", icone: "img/icones/alagamento.svg", grave: true },
  { id: "deslizamento", nome: "Deslizamento de terra", icone: "img/icones/deslizamento.svg", grave: true },
  { id: "desmoronamento", nome: "Desmoronamento ou rachadura", icone: "img/icones/desmoronamento.svg", grave: true },
  { id: "arvore", nome: "Árvore ou fio caído", icone: "img/icones/arvore.svg", grave: false },
  { id: "bueiro", nome: "Bueiro entupido", icone: "img/icones/bueiro.svg", grave: false },
  { id: "ajuda", nome: "Pessoa precisa de ajuda", icone: "img/icones/ajuda.svg", grave: false },
];

// Reportes já enviados pela comunidade (10 registros)
// minutos = há quantos minutos o reporte foi feito
// status: recebido > confirmado (3 vizinhos) > verificado (Defesa Civil) > resolvido
const reportes = [
  { id: 1, tipo: "rio", bairro: "A", linha: 3, coluna: 1, gravidade: "alta", descricao: "Rio subiu perto da ponte da Rua do Porto e já passou da marca da escada.", minutos: 12, confirmacoes: 5, status: "verificado" },
  { id: 2, tipo: "alagamento", bairro: "C", linha: 6, coluna: 1, gravidade: "media", descricao: "Rua alagada na altura do mercado, água cobrindo a calçada.", minutos: 25, confirmacoes: 3, status: "confirmado" },
  { id: 3, tipo: "deslizamento", bairro: "L", linha: 0, coluna: 0, gravidade: "alta", descricao: "Terra descendo no barranco atrás do ginásio.", minutos: 40, confirmacoes: 2, status: "recebido" },
  { id: 4, tipo: "arvore", bairro: "F", linha: 2, coluna: 5, gravidade: "media", descricao: "Árvore caída com fio de energia em cima da calçada.", minutos: 55, confirmacoes: 4, status: "confirmado" },
  { id: 5, tipo: "ajuda", bairro: "B", linha: 5, coluna: 3, gravidade: "alta", descricao: "Senhora cadeirante sozinha em casa, precisa de ajuda para sair.", minutos: 8, confirmacoes: 1, status: "recebido" },
  { id: 6, tipo: "bueiro", bairro: "E", linha: 3, coluna: 6, gravidade: "baixa", descricao: "Bueiro entupido acumulando água na esquina da escola.", minutos: 90, confirmacoes: 2, status: "resolvido" },
  { id: 7, tipo: "rio", bairro: "D", linha: 3, coluna: 9, gravidade: "media", descricao: "Córrego subindo rápido desde o fim da tarde.", minutos: 30, confirmacoes: 3, status: "confirmado" },
  { id: 8, tipo: "desmoronamento", bairro: "K", linha: 1, coluna: 4, gravidade: "alta", descricao: "Muro de contenção com uma rachadura grande e aumentando.", minutos: 70, confirmacoes: 1, status: "recebido" },
  { id: 9, tipo: "alagamento", bairro: "I", linha: 5, coluna: 7, gravidade: "baixa", descricao: "Poça grande na avenida, mas ainda dá para passar.", minutos: 120, confirmacoes: 0, status: "recebido" },
  { id: 10, tipo: "rio", bairro: "H", linha: 5, coluna: 10, gravidade: "baixa", descricao: "Rio cheio, mas ainda abaixo da margem.", minutos: 150, confirmacoes: 1, status: "recebido" },
];

// Níveis de alerta, do mais leve ao mais grave
const niveis = {
  normal: {
    nome: "Normal",
    resumo: "Sem risco no momento. Vale ficar de olho na previsão.",
    acoes: [
      "Acompanhe a previsão do tempo para o seu bairro.",
      "Combine com a família um ponto de encontro seguro.",
      "Salve os números 199 (Defesa Civil) e 193 (Bombeiros).",
    ],
  },
  atencao: {
    nome: "Atenção",
    resumo: "A chuva pode causar problemas. Hora de se preparar.",
    acoes: [
      "Separe documentos, remédios e carregador em uma mochila.",
      "Avise quem depende de você e combine como vão sair.",
      "Tire do chão objetos de valor e produtos de limpeza.",
    ],
  },
  alerta: {
    nome: "Alerta",
    resumo: "Risco alto nas próximas horas. Prepare a saída.",
    acoes: [
      "Fique pronto para sair. Deixe a mochila perto da porta.",
      "Se precisa de ajuda para se deslocar, peça agora pela rede de voluntários.",
      "Não atravesse ruas alagadas, nem a pé nem de carro.",
    ],
  },
  emergencia: {
    nome: "Emergência",
    resumo: "Perigo agora. Saia para o abrigo indicado.",
    acoes: [
      "Saia agora para o abrigo indicado abaixo.",
      "Desligue a energia e o gás antes de sair, se for seguro.",
      "Em perigo imediato, ligue 193 (Bombeiros) ou 199 (Defesa Civil).",
    ],
  },
};

// Etapas de um reporte, na ordem
// Confirmado = 3 vizinhos confirmaram; Verificado = a Defesa Civil conferiu
const etapasReporte = [
  { id: "recebido", nome: "Recebido" },
  { id: "confirmado", nome: "Confirmado" },
  { id: "verificado", nome: "Verificado" },
  { id: "resolvido", nome: "Resolvido" },
];

// Moradores que precisam de ajuda para sair de casa (12 registros)
// Usado no painel da Defesa Civil depois que o alerta é enviado.
// Nomes fictícios.
const moradoresPrioritarios = [
  { id: 1, nome: "Lúcia M.", idade: 72, bairro: "A", necessidade: "Usa andador, mora sozinha", voluntario: "Ana P.", metros: 300 },
  { id: 2, nome: "Seu Antônio R.", idade: 81, bairro: "A", necessidade: "Acamado, mora com a esposa", voluntario: "Carlos S.", metros: 450 },
  { id: 3, nome: "Joana F.", idade: 34, bairro: "A", necessidade: "Gestante de 8 meses", voluntario: "Ana P.", metros: 600 },
  { id: 4, nome: "Pedro H.", idade: 19, bairro: "B", necessidade: "Cadeirante", voluntario: "Marcos T.", metros: 250 },
  { id: 5, nome: "Dona Cida L.", idade: 77, bairro: "B", necessidade: "Baixa visão", voluntario: "", metros: 0 },
  { id: 6, nome: "Rosa A.", idade: 68, bairro: "C", necessidade: "Usa cadeira de rodas", voluntario: "Bruno K.", metros: 350 },
  { id: 7, nome: "Família Souza", idade: 0, bairro: "C", necessidade: "Mãe com 3 crianças pequenas", voluntario: "Bruno K.", metros: 500 },
  { id: 8, nome: "Sr. Jorge N.", idade: 85, bairro: "C", necessidade: "Usa oxigênio em casa", voluntario: "", metros: 0 },
  { id: 9, nome: "Helena V.", idade: 70, bairro: "K", necessidade: "Usa bengala, mora em escadaria", voluntario: "Rita O.", metros: 200 },
  { id: 10, nome: "Tiago M.", idade: 27, bairro: "L", necessidade: "Pessoa surda", voluntario: "Rita O.", metros: 700 },
  { id: 11, nome: "Dona Neusa P.", idade: 79, bairro: "L", necessidade: "Mora sozinha no alto do morro", voluntario: "", metros: 0 },
  { id: 12, nome: "Ivone C.", idade: 66, bairro: "D", necessidade: "Cuida do marido acamado", voluntario: "Felipe D.", metros: 400 },
];

// Itens da mochila de emergência (tela Preparar do app)
const itensMochila = [
  "Documentos em saco plástico",
  "Remédios de uso contínuo e receitas",
  "Carregador e bateria extra do celular",
  "Lanterna e pilhas",
  "Água e comida que não estraga",
  "Uma muda de roupa e agasalho",
  "Itens de higiene e fraldas, se precisar",
  "Lista com telefones importantes no papel",
];

// Relatos da pesquisa com moradores (Google Forms, 17 a 19/11/2026).
// Frases copiadas das respostas, sem nome. Só a idade e a cidade.
const relatos = [
  {
    texto: "Com as mudanças climáticas se acentuando cada vez mais, acho importante um aplicativo que dê mais informações que um simples SMS.",
    quem: "45 a 59 anos, sobre instalar o app",
    bairro: "Fernandópolis (SP)",
  },
  {
    texto: "Informações claras sobre o que fazer.",
    quem: "18 a 29 anos, sobre o que mais fez falta (a família já teve que sair de casa)",
    bairro: "São Paulo (SP)",
  },
  {
    texto: "Depende, na região onde moro não tem problemas com alagamento ou deslizamento, então provavelmente não.",
    quem: "18 a 29 anos, sobre instalar o app",
    bairro: "Fernandópolis (SP)",
  },
];
