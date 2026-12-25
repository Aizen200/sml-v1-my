import type { Dictionary } from './en'

/** Português (Brasil) — see en.ts for the shape and notes on each key. */
const pt: Dictionary = {
  meta: {
    title: 'SML Limited | Soluções Avançadas para a Agricultura',
    description:
      'A SML Limited (antiga Sulphur Mills Limited) é líder em saúde do solo, nutrição de culturas, ' +
      'proteção de cultivos e biológicos, movida pela pesquisa e atendendo agricultores em mais de 80 países desde 1971.',
    productsTitle: 'Nossos Produtos | SML Limited',
    productsDescription:
      'Conheça o catálogo completo da SML — inseticidas, fungicidas, herbicidas, nutrição ' +
      'de culturas, biológicos e reguladores de crescimento, fruto de cinco décadas de pesquisa.',
    productNotFoundTitle: 'Produto não encontrado | SML Limited',
    productTitle: '{name} — {category} | SML Limited',
    productDescriptionWithComposition: '{name}: {composition}. {category} da SML Limited.',
    productDescription: '{name}, {category} da SML Limited.',
  },

  language: {
    label: 'Idioma',
    choose: 'Escolha seu idioma',
  },

  region: {
    label: 'Região',
    choose: 'Escolha sua região',
    hint: 'Define a moeda e os contatos exibidos',
    international: 'Internacional',
    localSite: 'Visitar o site local',
  },

  price: {
    title: 'Preço na sua região',
    pack: 'Embalagem',
    note: 'Preços indicativos. Impostos e frete à parte — nossa equipe confirmará o preço final para a sua região.',
  },

  header: {
    nav: {
      about: 'Sobre Nós',
      business: 'Nossos Negócios',
      solutions: 'Nossas Soluções',
      contact: 'Contato',
    },
    india: 'Índia',
    brazil: 'Brasil',
    downloadCatalogue: 'Baixar Catálogo',
    catalogue: 'Catálogo',
    homeLabel: 'Página inicial da SML Limited',
    exploreProducts: 'Ver Produtos',
    enquiry: 'Contato',
    mobileNavLabel: 'Navegação móvel',
    tabs: {
      about: 'Sobre',
      products: 'Produtos',
      footprint: 'Presença global',
      presence: 'Presença',
      brochure: 'Folheto',
    },
  },

  hero: {
    imageAlt:
      'Um agricultor consultando dados da lavoura em um tablet ao amanhecer, entre fileiras de plantas jovens',
    eyebrow: 'Transformando a Agricultura desde 1971',
    titleStart: 'O que comemos importa, mas ',
    titleEm: 'como cultivamos',
    titleEnd: ' importa ainda mais',
    sub:
      'A SML Limited é líder em soluções agrícolas avançadas, baseadas em pesquisa: ' +
      'saúde do solo, nutrição de culturas, proteção de cultivos e biológicos, frutos de ' +
      'cinco décadas de ciência.',
    explore: 'Ver Produtos',
    brochure: 'Baixar Folheto',
  },

  why: {
    eyebrow: 'Por que a SML',
    titleStart: 'Um parceiro completo para o ',
    titleEm: 'agricultor moderno',
    titleEnd: '.',
    body:
      'A SML oferece tudo o que o agricultor moderno precisa em um só lugar, fruto de cinco ' +
      'décadas de pesquisa e com a confiança de produtores em mais de 80 países.',
    rowLabel: 'O que a SML oferece',
    cardLabel: '{title} — veja a linha em Nossas Soluções',
    cards: {
      'crop-nutrition': {
        title: 'Nutrição de Culturas',
        body: 'Nutrição equilibrada para cada fase da cultura, com base científica.',
      },
      'crop-protection': {
        title: 'Proteção de Cultivos',
        body: 'Proteção eficaz e responsável, da semente à colheita.',
      },
      'other-insecticides': {
        title: 'Outros Inseticidas',
        body: 'Controle de pragas de amplo espectro nas principais culturas.',
      },
      pgr: {
        title: 'Reguladores',
        body: 'Reguladores de crescimento que definem o ritmo e a forma da produção.',
      },
      biologicals: {
        title: 'Biológicos',
        body: 'Insumos biológicos sustentáveis, suaves com o meio ambiente.',
      },
    },
  },

  about: {
    eyebrow: 'Sobre a SML',
    title: 'Enraizada no solo, movida pela pesquisa',
    intro:
      'A SML Limited, antiga Sulphur Mills Limited, é líder global em soluções agrícolas ' +
      'avançadas, unindo ciência e paixão em saúde do solo, nutrição, biológicos e proteção de cultivos.',
    points: [
      {
        lead: 'Alcance Global:',
        body: 'A confiança de produtores em mais de 80 países, com escritórios na Índia, no Brasil e além.',
      },
      {
        lead: 'Pesquisa e Inovação:',
        body: 'Formulações de ponta, resultado de mais de 50 anos de pesquisa dedicada.',
      },
      {
        lead: 'Saúde e Proteção do Solo:',
        body: 'Portfólio completo de biológicos, nutrição de culturas e proteção de cultivos.',
      },
    ],
    cta: 'Nossa História',
    imageAlt: 'Mãos plantando uma muda em uma bandeja de viveiro',
  },

  presence: {
    label: 'A SML em números',
    stats: [
      'Unidades fabris em nossas plantas',
      'Países alcançados em todos os continentes',
      'Produtos em um portfólio abrangente',
      'Patentes globais de P&D pioneiro',
      'Parceiros de canal na rede',
      'Produtores conectados à SML',
    ],
  },

  solutions: {
    eyebrow: 'Nossas Soluções',
    title: 'Nossa linha completa de produtos',
    sub: 'Nutrição, proteção, biológicos e regulação de crescimento, desenvolvidos e fabricados em nossas próprias unidades.',
    subCategories: 'Subcategorias',
    productCount: '{count} produtos',
    onRequest: 'Sob consulta',
    browseAll: 'Ver catálogo completo',
    availableTitle: 'Disponível sob consulta',
    availableBody:
      'Nossa equipe pode compartilhar as especificações completas e opções de embalagem ' +
      'desta linha, além dos dados de registro para o seu mercado.',
    enquireRange: 'Consultar esta linha',
    defaultNote:
      'Solução agrícola pioneira, formulada para máxima eficiência da planta e saúde da lavoura.',
    viewSpec: 'Ver ficha',
    viewSpecLabel: 'Ver ficha de {name}',
    enquire: 'Consultar',
    enquireLabel: 'Consultar sobre {name}',
    showMore: 'Mostrar mais',
    left: 'faltam {count}',
  },

  brand: {
    eyebrow: 'Nossa Marca',
    title: 'Um nome. Uma folha.',
    taglineStart: 'Da nossa ciência para o seu solo, ',
    taglineEm: 'uma colheita que vale a pena.',
    markAlt: 'Marca Reap',
    bodyStart: 'A marca ',
    bodyName: 'Reap',
    bodyEnd:
      ' é reconhecida pela qualidade que ajuda a nutrir, proteger e aumentar o crescimento e a ' +
      'produtividade: a palavra aparece entrelaçada em uma folha, uma homenagem visual à nossa missão agrícola.',
    pillars: [
      { title: 'Nutrir', body: 'Nutrição equilibrada para cada fase da cultura.' },
      { title: 'Proteger', body: 'Proteção responsável, da semente à colheita.' },
      { title: 'Crescer', body: 'Mais produtividade, mais qualidade, mais renda para o agricultor.' },
    ],
    film: {
      label: 'Filme da marca SML',
      mute: 'Silenciar vídeo',
      unmute: 'Ativar som do vídeo',
      volume: 'Volume do vídeo',
    },
  },

  mantra: {
    eyebrow: 'Nosso Mantra',
    titleStart: 'Produzir ',
    titleEm: 'mais',
    titleEnd: ' com menos',
    paragraphs: [
      'Nossos produtos oferecem mais eficácia, eficiência e velocidade de absorção de nutrientes, e ' +
        'permanecem disponíveis por mais tempo no ciclo da cultura. Isso melhora a produtividade e a ' +
        'qualidade e ajuda os agricultores a obter lucros sustentáveis.',
      'Buscamos sempre otimizar a dose, reduzir o custo por hectare, os resíduos e a toxicidade, e ' +
        'limitar os impactos ambientais adversos. Nossas formulações eficientes são em grande parte ' +
        'livres de solventes, o que as torna ecológicas e sustentáveis.',
      'O crescimento sustentável dos negócios é o nosso objetivo, e trabalhamos por ele incansavelmente. ' +
        'Com isso, a SML gera um impacto duradouro e significativo na saúde do solo, na renda dos ' +
        'agricultores e na segurança alimentar, ajudando a reverter as mudanças climáticas e a melhorar ' +
        'a qualidade de vida em todo o mundo.',
    ],
    quote: '“Mais com menos, para o agricultor e para o planeta.”',
    artAlt: 'Mais com menos',
    parts: [
      {
        word: 'Mais',
        body:
          'Mais eficácia, absorção de nutrientes mais rápida e disponibilidade por mais tempo no ' +
          'ciclo da cultura: mais produtividade, mais qualidade, mais renda para o agricultor.',
      },
      {
        word: 'Menos',
        body:
          'Menor dose por hectare, menos resíduos e toxicidade, e formulações em grande parte ' +
          'livres de solventes: menos custo e menos carga sobre a terra ao redor da lavoura.',
      },
    ],
    interpretationTitle: 'Significado',
    interpretation:
      '“Mais com menos” significa tirar mais de cada insumo que o agricultor aplica, ' +
      'deixando menos para trás no solo, na água e no ar.',
  },

  footprint: {
    eyebrow: 'Presença Global',
    title: 'Uma empresa global de soluções agrícolas',
    sub:
      'Somos uma empresa global de soluções agrícolas presente nos EUA, Europa, Austrália, ' +
      'Oriente Médio, América do Sul, Ásia e Nova Zelândia.',
    mapAlt: 'Alcance global de clientes da SML em mais de 80 países',
    legend: {
      plant: 'Unidade Fabril',
      reach: 'Alcance global de clientes SML',
      hq: 'Sede Nacional',
    },
    tooltip: {
      hq: 'Sede Nacional',
      hqNote: 'Escritório central no país',
      plant: 'Unidade Fabril',
      plantNote: 'Uma das 6+ plantas da SML',
      reach: 'Alcance de clientes SML',
      reachNote: 'Um dos 80+ países atendidos',
      none: 'Fora do alcance atual',
      noneNote: 'Ainda não atendido pela SML',
    },
  },

  divisions: {
    eyebrow: 'Nossos Negócios',
    titleStart: 'Soluções agrícolas completas, criadas para ',
    titleEm: 'apoiar',
    titleEnd: ' a saúde do solo, a proteção de cultivos e os produtores do mundo todo.',
    items: [
      {
        name: 'SML Limited',
        body: 'Soluções avançadas em nutrientes, saúde do solo, proteção de cultivos e biológicos.',
        facts: ['Formulações WDG, SC e EW', 'Capacidade de 100.000 t de WDG', 'Mais de 6 milhões de litros SC / EW'],
      },
      {
        name: 'Sumil Chemical Industries',
        body: 'Formulações inovadoras de proteção de cultivos para os principais ativos agroquímicos.',
        facts: ['Mais de 30 anos de produção', 'Comercialização e exportação', 'Mercados regionais e de exportação'],
      },
      {
        name: 'R3 Crop Care',
        body: 'Síntese de ingredientes ativos agroquímicos e formulações acabadas.',
        facts: ['Fundada em 1996', 'Vapi, Gujarat', 'Capacidade anual de 7.000 t'],
      },
      {
        name: 'NourishAg',
        body: 'Nutrição equilibrada que melhora a produtividade e a estrutura do solo.',
        facts: [
          'Preserva a matéria orgânica do solo',
          'Reduz as emissões de gases de efeito estufa',
          'Melhora a qualidade da produção',
        ],
      },
      {
        name: 'Krishinnova',
        body: 'Centros de tecnologia agrícola que oferecem capacitação e assistência técnica direto ao produtor.',
        facts: [
          'Dois centros de assistência',
          'Análise de solo e previsão do tempo',
          'Pulverização com drones e treinamento em BPA',
        ],
      },
      {
        name: 'Negócios Internacionais',
        body: 'Três décadas de exportação por meio de alianças e redes de distribuição subsidiárias.',
        facts: [
          'Mais de 80 países em todos os continentes',
          'Escritório no Brasil, em Campinas, desde 2023',
          'Formulações protegidas por PI, a granel e no varejo',
        ],
      },
    ],
  },

  faq: {
    eyebrow: 'Perguntas',
    titleStart: 'Perguntas',
    titleEnd: 'Frequentes',
    stillTitle: 'Ainda tem dúvidas?',
    stillBody:
      'Nossa equipe está aqui para ajudar. Fale conosco a qualquer momento para uma conversa ' +
      'gratuita sobre o seu solo, a sua cultura ou o seu mercado.',
    cta: 'Começar',
    items: [
      {
        q: 'O que a SML fabrica?',
        a:
          'A SML produz formulações em quatro famílias: proteção de cultivos (inseticidas, fungicidas ' +
          'e herbicidas), nutrição de culturas, biológicos e reguladores de crescimento. A fabricação ' +
          'abrange grânulos dispersíveis em água (WDG), suspensões concentradas (SC) e emulsões ' +
          '(EW), com capacidade de 100.000 t de WDG, a maior do mundo.',
      },
      {
        q: 'Para quais países vocês fornecem?',
        a:
          'Mais de 80 países em todos os continentes: EUA, Europa, Austrália, Oriente Médio, América ' +
          'do Sul, Ásia e Nova Zelândia. As exportações começaram há cerca de três décadas e hoje ' +
          'acontecem por meio de alianças estratégicas, acordos contratuais de venda e redes de ' +
          'distribuição subsidiárias. Nossa expansão mais recente foi o escritório no Brasil, em ' +
          'Campinas, S&atilde;o Paulo, inaugurado em dezembro de 2023.',
      },
      {
        q: 'Como seus produtos contribuem para a sustentabilidade?',
        a:
          'Nossas formulações são desenvolvidas para aumentar a eficiência no uso de nutrientes, o que ' +
          'reduz a dependência de fertilizantes sintéticos e ajuda a preservar a matéria orgânica e a ' +
          'textura do solo. Elas também são, em grande parte, livres de solventes. A SML relata reduções ' +
          'de 18 a 84% nas emissões de gases de efeito estufa com essas soluções, trabalho reconhecido ' +
          'pelo FICCI Sustainable Agriculture Award por descarbonização na agricultura.',
      },
      {
        q: 'Vocês oferecem assistência técnica aos agricultores?',
        a:
          'Sim. Nossos centros de tecnologia agrícola Krishinnova oferecem orientação da semente à ' +
          'colheita, treinamento em Boas Práticas Agrícolas, análise de solo, previsão do tempo, ' +
          'pulverização com drones e assistência técnica geral, como apoio independente da linha de produtos.',
      },
      {
        q: 'Como posso me tornar distribuidor ou parceiro?',
        a:
          'Trabalhamos com mais de 10.000 parceiros de canal por meio de alianças estratégicas, acordos ' +
          'contratuais de venda e redes de distribuição subsidiárias, fornecendo embalagens a granel e ' +
          'de varejo. Ligue para +91 22 43452222 ou fale conosco pela seção de contato abaixo para ' +
          'conversar sobre o seu mercado.',
      },
      {
        q: 'Onde encontro dados técnicos e de registro?',
        a:
          'Nosso catálogo de produtos traz detalhes de composição e aplicação. Para dados de registro em ' +
          'um mercado específico, nossos laboratórios próprios, com certificação BPL (GLP) e acreditação ' +
          'NABL, elaboram dossiês para cada país. Entre em contato informando o mercado e o produto.',
      },
    ],
  },

  cta: {
    eyebrow: 'Fale conosco',
    title: 'Vamos produzir mais com menos',
    body:
      'Seja você agricultor, distribuidor ou parceiro internacional, nossa equipe está ' +
      'pronta para ajudar a encontrar a solução certa para o seu solo e a sua cultura.',
    email: 'Enviar e-mail à equipe',
    imageAlt: 'Agricultores avaliando uma lavoura no campo',
  },

  footer: {
    about:
      'Antiga Sulphur Mills Limited. Uma organização movida pela pesquisa, criando soluções ' +
      'avançadas para saúde do solo, nutrição, biológicos e proteção de cultivos desde 1971.',
    columns: {
      about: {
        heading: 'Sobre Nós',
        purpose: 'Propósito e Valores',
        business: 'Nossos Negócios',
        careers: 'Carreiras',
      },
      solutions: {
        heading: 'Nossas Soluções',
        nutrition: 'Nutrição de Culturas',
        insecticides: 'Inseticidas',
        fungicides: 'Fungicidas',
        herbicides: 'Herbicidas',
        biologicals: 'Biológicos',
        pgr: 'Reguladores de Crescimento',
      },
    },
    contact: 'Contato',
    copyright: 'Copyright © {year} SML Limited (antiga Sulphur Mills Limited).',
    serving: 'Presente em mais de 80 países',
  },

  whatsapp: 'Conversar no WhatsApp',

  categories: {
    insecticide: 'Inseticida',
    'other-insecticide': 'Outro Inseticida',
    fungicide: 'Fungicida',
    herbicide: 'Herbicida',
    fertiliser: 'Fertilizante',
    biological: 'Biológico',
    pgr: 'Regulador de Crescimento',
  },

  families: {
    'crop-nutrition': 'Nutrição de Culturas',
    'crop-protection': 'Proteção de Cultivos',
    'other-insecticides': 'Outros Inseticidas',
    pgr: 'Reguladores',
    biologicals: 'Biológicos',
  },
  subRanges: {
    fertiliser: 'Fertilizante',
    insecticide: 'Inseticida',
    fungicide: 'Fungicida',
    herbicide: 'Herbicida',
    'other-insecticide': 'Nossos Outros Inseticidas',
    pgr: 'Reguladores de Crescimento',
    biological: 'Biológicos',
  },

  catalogue: {
    eyebrow: 'Nossos Produtos',
    title: 'O catálogo completo da SML',
    sub:
      'Todas as formulações que levamos aos produtores, nas seis categorias. ' +
      'Escolha uma categoria ou veja a linha completa.',
    tabs: {
      all: 'Todos os Produtos',
      insecticide: 'Inseticidas',
      'other-insecticide': 'Outros Inseticidas',
      fungicide: 'Fungicidas',
      herbicide: 'Herbicidas',
      fertiliser: 'Nutrição de Culturas',
      biological: 'Biológicos',
      pgr: 'Reguladores',
    },
    noImage: 'Sem imagem',
    defaultNote: 'Formulação premium SML',
    viewDetails: 'Ver detalhes',
  },

  product: {
    notFound: 'Produto não encontrado',
    backToCatalogue: 'Voltar ao catálogo',
    backToTheCatalogue: 'Voltar ao catálogo',
    packShotAlt: 'Embalagem de {name}',
    packShotSoon: 'Imagem da embalagem em breve',
    packSizes: 'Embalagens disponíveis',
    sendEnquiry: 'Enviar consulta',
    brochure: 'Folheto',
    composition: 'Composição',
    keyBenefits: 'Principais benefícios',
    reasons: '{count} motivos',
    specifications: 'Especificações',
    spec: {
      name: 'Nome do produto',
      category: 'Categoria',
      composition: 'Composição',
      packs: 'Embalagens disponíveis',
      manufacturer: 'Fabricado por',
      manufacturerValue: 'SML Limited (antiga Sulphur Mills Limited)',
    },
    usageTitle: 'Orientações de uso',
    usageBody:
      'Aplique conforme a prática agronômica recomendada para a sua cultura. A dose e o ' +
      'momento variam conforme o estádio da cultura e as condições locais de solo e clima — nossa ' +
      'equipe agronômica pode confirmar o programa certo para a sua lavoura antes da aplicação.',
    fitTitle: 'Não tem certeza se é o produto certo?',
    fitBody:
      'Conte-nos sua cultura, área e o problema que está enfrentando. Nossos agrônomos ' +
      'indicarão o produto e a dose ideais para a sua lavoura.',
    expert: 'Falar com um especialista',
    moreFrom: 'Mais em {category}',
    viewAll: 'Ver todos',
    noImage: 'Sem imagem',
    viewSpec: 'Ver ficha',
    benefitsMore: 'Outros benefícios',
    viewLess: 'Ver menos',
    viewMore: 'Ver mais {count}',
  },

  enquiry: {
    roles: [
      'Agricultor / Produtor',
      'Distribuidor / Revendedor',
      'Agrônomo / Consultor',
      'Parceiro internacional',
      'Outro',
    ],
    errors: {
      name: 'Por favor, informe seu nome.',
      email: 'Por favor, informe um e-mail válido.',
      phone: 'Por favor, informe um número pelo qual possamos contatá-lo.',
    },
    kindProduct: 'Consulta de produto',
    kindRange: 'Consulta de linha',
    kindGeneral: 'Fale conosco',
    headingForm: 'Enviar uma consulta',
    headingSent: 'Consulta pronta para envio',
    close: 'Fechar o formulário de consulta',
    closeShort: 'Fechar',
    thanks: 'Obrigado, {name}',
    sentBody:
      'Seus dados foram escritos em um e-mail endereçado à nossa equipe{about}. Envie-o pelo seu ' +
      'aplicativo de e-mail e retornaremos em até um dia útil.',
    sentAbout: ' sobre {product}',
    openAgain: 'Abrir o e-mail novamente',
    whatsappInstead: 'Usar o WhatsApp',
    intro:
      'Alguns dados e nossa equipe agronômica retornará com especificações, embalagens ' +
      'e preços para a sua região.',
    fields: {
      name: 'Seu nome',
      namePlaceholder: 'Nome completo',
      email: 'E-mail',
      phone: 'Telefone',
      country: 'País / região',
      countryPlaceholder: 'Brasil',
      role: 'Eu sou',
      message: 'Sua mensagem',
      messagePlaceholder:
        'Cultura, área, quantidade necessária ou qualquer outra informação que nos ajude a responder.',
      optional: 'opcional',
    },
    submit: 'Enviar consulta',
    orReach: 'Ou fale conosco pelo',
    mail: {
      subjectProduct: 'Consulta: SML {product}',
      subjectRange: 'Consulta: SML {range}',
      subjectGeneral: 'Consulta pelo site da SML',
      greeting: 'Olá, equipe SML,',
      askProduct:
        'Gostaria de mais informações sobre {product}{category} — especificações, embalagens, ' +
        'preços e disponibilidade na minha região.',
      askRange:
        'Gostaria de mais informações sobre a linha {range} — os produtos, embalagens ' +
        'e disponibilidade no meu mercado.',
      askGeneral: 'Gostaria de saber mais sobre os produtos da SML e como se adequam à minha cultura.',
      details: 'MEUS DADOS',
      name: 'Nome',
      email: 'E-mail',
      phone: 'Telefone',
      country: 'País / região',
      role: 'Eu sou',
      product: 'Produto',
      range: 'Linha',
      message: 'MENSAGEM',
      thanks: 'Obrigado.',
    },
  },
}

export default pt
