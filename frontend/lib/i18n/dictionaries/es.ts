import type { Dictionary } from './en'

/** Español (neutral, for Spain and Latin America) — see en.ts for the shape. */
const es: Dictionary = {
  meta: {
    title: 'SML Limited | Soluciones Avanzadas para la Agricultura',
    description:
      'SML Limited (antes Sulphur Mills Limited) es líder en salud del suelo, nutrición de cultivos, ' +
      'protección de cultivos y biológicos, impulsada por la investigación y al servicio de agricultores en más de 80 países desde 1971.',
    productsTitle: 'Nuestros Productos | SML Limited',
    productsDescription:
      'Explore el catálogo completo de SML — insecticidas, fungicidas, herbicidas, nutrición ' +
      'de cultivos, biológicos y reguladores de crecimiento, fruto de cinco décadas de investigación.',
    productNotFoundTitle: 'Producto no encontrado | SML Limited',
    productTitle: '{name} — {category} | SML Limited',
    productDescriptionWithComposition: '{name}: {composition}. {category} de SML Limited.',
    productDescription: '{name}, {category} de SML Limited.',
  },

  language: {
    label: 'Idioma',
    choose: 'Elija su idioma',
  },

  region: {
    label: 'Región',
    choose: 'Elija su región',
    hint: 'Define la moneda y los datos de contacto que ve',
    international: 'Internacional',
    localSite: 'Visitar el sitio local',
  },

  price: {
    title: 'Precio en su región',
    pack: 'Presentación',
    note: 'Precios orientativos. Impuestos y envío aparte — nuestro equipo confirmará el precio final para su zona.',
  },

  header: {
    nav: {
      about: 'Nosotros',
      business: 'Nuestro Negocio',
      solutions: 'Nuestras Soluciones',
      contact: 'Contacto',
    },
    india: 'India',
    brazil: 'Brasil',
    downloadCatalogue: 'Descargar Catálogo',
    catalogue: 'Catálogo',
    homeLabel: 'Inicio de SML Limited',
    exploreProducts: 'Ver Productos',
    enquiry: 'Consulta',
    mobileNavLabel: 'Navegación móvil',
    tabs: {
      about: 'Nosotros',
      products: 'Productos',
      footprint: 'Presencia global',
      presence: 'Presencia',
      brochure: 'Folleto',
    },
  },

  hero: {
    imageAlt:
      'Un agricultor revisa datos del cultivo en una tableta al amanecer, entre hileras de plantas jóvenes',
    eyebrow: 'Transformando la Agricultura desde 1971',
    titleStart: 'Lo que comemos importa, pero ',
    titleEm: 'cómo cultivamos',
    titleEnd: ' importa aún más',
    sub:
      'SML Limited es líder en soluciones agrícolas avanzadas, basadas en la investigación: ' +
      'salud del suelo, nutrición de cultivos, protección de cultivos y biológicos, fruto de ' +
      'cinco décadas de ciencia.',
    explore: 'Ver Productos',
    brochure: 'Descargar Folleto',
  },

  why: {
    eyebrow: 'Por qué SML',
    titleStart: 'Un socio integral para el ',
    titleEm: 'agricultor moderno',
    titleEnd: '.',
    body:
      'SML ofrece todo lo que el agricultor moderno necesita bajo un mismo techo, fruto de cinco ' +
      'décadas de investigación y con la confianza de productores en más de 80 países.',
    rowLabel: 'Lo que ofrece SML',
    cardLabel: '{title} — vea la línea en Nuestras Soluciones',
    cards: {
      'crop-nutrition': {
        title: 'Nutrición de Cultivos',
        body: 'Nutrición equilibrada para cada etapa del cultivo, respaldada por la ciencia.',
      },
      'crop-protection': {
        title: 'Protección de Cultivos',
        body: 'Protección eficaz y responsable, de la semilla a la cosecha.',
      },
      'other-insecticides': {
        title: 'Otros Insecticidas',
        body: 'Control de plagas de amplio espectro en los principales cultivos.',
      },
      pgr: {
        title: 'Reguladores',
        body: 'Reguladores de crecimiento que marcan el ritmo y la forma del rendimiento.',
      },
      biologicals: {
        title: 'Biológicos',
        body: 'Insumos biológicos sostenibles, amables con el medio ambiente.',
      },
    },
  },

  about: {
    eyebrow: 'Sobre SML',
    title: 'Arraigados en el suelo, impulsados por la investigación',
    intro:
      'SML Limited, antes Sulphur Mills Limited, es líder mundial en soluciones agrícolas ' +
      'avanzadas, uniendo ciencia y pasión en salud del suelo, nutrición, biológicos y protección de cultivos.',
    points: [
      {
        lead: 'Alcance Global:',
        body: 'La confianza de productores en más de 80 países, con oficinas en India, Brasil y más allá.',
      },
      {
        lead: 'Investigación e Innovación:',
        body: 'Formulaciones de vanguardia, fruto de más de 50 años de investigación dedicada.',
      },
      {
        lead: 'Salud y Protección del Suelo:',
        body: 'Un portafolio completo de biológicos, nutrición de cultivos y protección de cultivos.',
      },
    ],
    cta: 'Nuestra Historia',
    imageAlt: 'Manos plantando una plántula en una bandeja de vivero',
  },

  presence: {
    label: 'SML en cifras',
    stats: [
      'Unidades de fabricación en nuestras plantas',
      'Países alcanzados en todos los continentes',
      'Productos en un portafolio integral',
      'Patentes globales de I+D pionera',
      'Socios de canal en la red',
      'Productores conectados con SML',
    ],
  },

  solutions: {
    eyebrow: 'Nuestras Soluciones',
    title: 'Nuestra línea completa de productos',
    sub: 'Nutrición, protección, biológicos y regulación del crecimiento, desarrollados y fabricados en nuestras propias instalaciones.',
    subCategories: 'Subcategorías',
    productCount: '{count} productos',
    onRequest: 'Bajo pedido',
    browseAll: 'Ver catálogo completo',
    availableTitle: 'Disponible bajo pedido',
    availableBody:
      'Nuestro equipo puede compartir la especificación completa y las opciones de envase de ' +
      'esta línea, junto con los datos de registro para su mercado.',
    enquireRange: 'Consultar sobre esta línea',
    defaultNote:
      'Solución agrícola pionera, formulada para una eficiencia óptima de la planta y la salud del cultivo.',
    viewSpec: 'Ver ficha',
    viewSpecLabel: 'Ver ficha de {name}',
    enquire: 'Consultar',
    enquireLabel: 'Consultar sobre {name}',
    showMore: 'Ver más',
    left: 'quedan {count}',
  },

  brand: {
    eyebrow: 'Nuestra Marca',
    title: 'Un nombre. Una hoja.',
    taglineStart: 'De nuestra ciencia a su suelo, ',
    taglineEm: 'una cosecha que vale la pena.',
    markAlt: 'Marca Reap',
    bodyStart: 'La marca ',
    bodyName: 'Reap',
    bodyEnd:
      ' es reconocida por una calidad que ayuda a nutrir, proteger y aumentar el crecimiento y el ' +
      'rendimiento: la palabra aparece entrelazada en una hoja, un homenaje visual a nuestra misión agrícola.',
    pillars: [
      { title: 'Nutrir', body: 'Nutrición equilibrada para cada etapa del cultivo.' },
      { title: 'Proteger', body: 'Protección responsable, de la semilla a la cosecha.' },
      { title: 'Crecer', body: 'Más rendimiento, más calidad, más ingresos para el agricultor.' },
    ],
    film: {
      label: 'Película de marca de SML',
      mute: 'Silenciar video',
      unmute: 'Activar sonido del video',
      volume: 'Volumen del video',
    },
  },

  mantra: {
    eyebrow: 'Nuestro Lema',
    titleStart: 'Producir ',
    titleEm: 'más',
    titleEnd: ' con menos',
    paragraphs: [
      'Nuestros productos ofrecen mayor eficacia, eficiencia y velocidad de absorción de nutrientes, y ' +
        'permanecen disponibles durante más tiempo en el ciclo del cultivo. Eso mejora la productividad y ' +
        'la calidad, y ayuda a los agricultores a obtener ganancias sostenibles.',
      'Siempre buscamos optimizar la dosis, reducir el costo por hectárea, los residuos y la toxicidad, y ' +
        'limitar los impactos ambientales adversos. Nuestras formulaciones eficientes están en gran parte ' +
        'libres de solventes, lo que las hace respetuosas con el medio ambiente y sostenibles.',
      'El crecimiento sostenible del negocio ha sido nuestro objetivo, y trabajamos por él sin descanso. ' +
        'Así, SML genera un impacto duradero y significativo en la salud del suelo, los ingresos de los ' +
        'agricultores y la seguridad alimentaria, ayudando a revertir el cambio climático y a mejorar la ' +
        'calidad de vida en todo el mundo.',
    ],
    quote: '“Más con menos, para el agricultor y para el planeta.”',
    artAlt: 'Más con menos',
    parts: [
      {
        word: 'Más',
        body:
          'Mayor eficacia, absorción de nutrientes más rápida y disponibilidad durante más tiempo del ' +
          'ciclo del cultivo: más rendimiento, más calidad, más ingresos para el agricultor.',
      },
      {
        word: 'Menos',
        body:
          'Menor dosis por hectárea, menos residuos y toxicidad, y formulaciones en gran parte ' +
          'libres de solventes: menos costo y menos carga sobre la tierra que rodea al cultivo.',
      },
    ],
    interpretationTitle: 'Significado',
    interpretation:
      '“Más con menos” significa obtener más de cada insumo que aplica el agricultor, ' +
      'dejando menos en el suelo, el agua y el aire.',
  },

  footprint: {
    eyebrow: 'Presencia Global',
    title: 'Una empresa global de soluciones agrícolas',
    sub:
      'Somos una empresa global de soluciones agrícolas presente en EE. UU., Europa, Australia, ' +
      'Oriente Medio, Sudamérica, Asia y Nueva Zelanda.',
    mapAlt: 'Alcance global de clientes de SML en más de 80 países',
    legend: {
      plant: 'Unidad de Fabricación',
      reach: 'Alcance global de clientes SML',
      hq: 'Sede Nacional',
    },
    tooltip: {
      hq: 'Sede Nacional',
      hqNote: 'Oficina central en el país',
      plant: 'Unidad de Fabricación',
      plantNote: 'Una de las 6+ plantas de SML',
      reach: 'Alcance de clientes SML',
      reachNote: 'Uno de los 80+ países atendidos',
      none: 'Fuera del alcance actual',
      noneNote: 'Aún sin suministro de SML',
    },
  },

  divisions: {
    eyebrow: 'Nuestro Negocio',
    titleStart: 'Soluciones agrícolas integrales diseñadas para ',
    titleEm: 'apoyar',
    titleEnd: ' la salud del suelo, la protección de cultivos y a los productores de todo el mundo.',
    items: [
      {
        name: 'SML Limited',
        body: 'Soluciones avanzadas en nutrientes, salud del suelo, protección de cultivos y biológicos.',
        facts: ['Formulaciones WDG, SC y EW', 'Capacidad de 100.000 t de WDG', 'Más de 6 millones de litros SC / EW'],
      },
      {
        name: 'Sumil Chemical Industries',
        body: 'Formulaciones innovadoras de protección de cultivos para los principales activos agroquímicos.',
        facts: ['Más de 30 años de producción', 'Comercialización y exportación', 'Mercados regionales y de exportación'],
      },
      {
        name: 'R3 Crop Care',
        body: 'Síntesis de ingredientes activos agroquímicos y formulaciones terminadas.',
        facts: ['Fundada en 1996', 'Vapi, Gujarat', 'Capacidad anual de 7.000 t'],
      },
      {
        name: 'NourishAg',
        body: 'Nutrición equilibrada que mejora tanto el rendimiento como la estructura del suelo.',
        facts: [
          'Conserva la materia orgánica del suelo',
          'Reduce las emisiones de efecto invernadero',
          'Mejora la calidad de la producción',
        ],
      },
      {
        name: 'Krishinnova',
        body: 'Centros de tecnología agrícola que ofrecen capacitación y asesoría directa a los productores.',
        facts: [
          'Dos centros de asesoría',
          'Análisis de suelo y pronóstico del tiempo',
          'Aspersión con drones y capacitación en BPA',
        ],
      },
      {
        name: 'Negocio Internacional',
        body: 'Tres décadas de exportaciones a través de alianzas y redes de distribución subsidiarias.',
        facts: [
          'Más de 80 países en todos los continentes',
          'Oficina en Brasil, en Campinas, desde 2023',
          'Formulaciones protegidas por PI, a granel y al por menor',
        ],
      },
    ],
  },

  faq: {
    eyebrow: 'Preguntas',
    titleStart: 'Preguntas',
    titleEnd: 'Frecuentes',
    stillTitle: '¿Aún tiene alguna pregunta?',
    stillBody:
      'Nuestro equipo está aquí para ayudarle. Contáctenos en cualquier momento para una conversación ' +
      'gratuita sobre su suelo, su cultivo o su mercado.',
    cta: 'Comenzar',
    items: [
      {
        q: '¿Qué fabrica SML?',
        a:
          'SML produce formulaciones en cuatro familias: protección de cultivos (insecticidas, fungicidas ' +
          'y herbicidas), nutrición de cultivos, biológicos y reguladores de crecimiento. La fabricación ' +
          'abarca gránulos dispersables en agua (WDG), suspensiones concentradas (SC) y emulsiones ' +
          '(EW), con una capacidad de 100.000 t de WDG, la mayor del mundo.',
      },
      {
        q: '¿A qué países suministran?',
        a:
          'A más de 80 países en todos los continentes: EE. UU., Europa, Australia, Oriente Medio, ' +
          'Sudamérica, Asia y Nueva Zelanda. Las exportaciones comenzaron hace unas tres décadas y hoy se ' +
          'realizan mediante alianzas estratégicas, acuerdos contractuales de venta y redes de distribución ' +
          'subsidiarias. Nuestra expansión más reciente fue una oficina en Brasil, en Campinas, ' +
          'S&atilde;o Paulo, inaugurada en diciembre de 2023.',
      },
      {
        q: '¿Cómo contribuyen sus productos a la sostenibilidad?',
        a:
          'Nuestras formulaciones están diseñadas para aumentar la eficiencia en el uso de nutrientes, lo ' +
          'que reduce la dependencia de fertilizantes sintéticos y ayuda a conservar la materia orgánica y ' +
          'la textura del suelo. Además, están en gran parte libres de solventes. SML reporta reducciones ' +
          'de emisiones de gases de efecto invernadero del 18 al 84% con estas soluciones, un trabajo ' +
          'reconocido con el FICCI Sustainable Agriculture Award por la descarbonización de la agricultura.',
      },
      {
        q: '¿Ofrecen asesoría a los agricultores?',
        a:
          'Sí. Nuestros centros de tecnología agrícola Krishinnova ofrecen orientación de la siembra a la ' +
          'cosecha, capacitación en Buenas Prácticas Agrícolas, análisis de suelo, pronóstico del tiempo, ' +
          'aspersión con drones y asesoría agrícola general, como apoyo independiente junto a la línea de productos.',
      },
      {
        q: '¿Cómo puedo ser distribuidor o socio?',
        a:
          'Trabajamos con más de 10.000 socios de canal mediante alianzas estratégicas, acuerdos ' +
          'contractuales de venta y redes de distribución subsidiarias, con envases a granel y al por ' +
          'menor. Llámenos al +91 22 43452222 o contáctenos a través de la sección de contacto más abajo ' +
          'para hablar de su mercado.',
      },
      {
        q: '¿Dónde encuentro datos técnicos y de registro?',
        a:
          'Nuestro catálogo de productos incluye detalles de composición y aplicación. Para datos de ' +
          'registro en un mercado concreto, nuestros propios laboratorios con certificación BPL (GLP) y ' +
          'acreditación NABL elaboran expedientes para cada país. Contáctenos indicando el mercado y el producto.',
      },
    ],
  },

  cta: {
    eyebrow: 'Contáctenos',
    title: 'Produzcamos más con menos',
    body:
      'Ya sea agricultor, distribuidor o socio internacional, nuestro equipo está listo ' +
      'para ayudarle a encontrar la solución adecuada para su suelo y su cultivo.',
    email: 'Escribir al equipo',
    imageAlt: 'Agricultores revisando un cultivo en el campo',
  },

  footer: {
    about:
      'Antes Sulphur Mills Limited. Una organización impulsada por la investigación, que crea ' +
      'soluciones avanzadas para la salud del suelo, la nutrición, los biológicos y la protección de cultivos desde 1971.',
    columns: {
      about: {
        heading: 'Nosotros',
        purpose: 'Propósito y Valores',
        business: 'Nuestro Negocio',
        careers: 'Empleo',
      },
      solutions: {
        heading: 'Nuestras Soluciones',
        nutrition: 'Nutrición de Cultivos',
        insecticides: 'Insecticidas',
        fungicides: 'Fungicidas',
        herbicides: 'Herbicidas',
        biologicals: 'Biológicos',
        pgr: 'Reguladores de Crecimiento',
      },
    },
    contact: 'Contacto',
    copyright: 'Copyright © {year} SML Limited (antes Sulphur Mills Limited).',
    serving: 'Presentes en más de 80 países',
  },

  whatsapp: 'Chatear por WhatsApp',

  categories: {
    insecticide: 'Insecticida',
    'other-insecticide': 'Otro Insecticida',
    fungicide: 'Fungicida',
    herbicide: 'Herbicida',
    fertiliser: 'Fertilizante',
    biological: 'Biológico',
    pgr: 'Regulador de Crecimiento',
  },

  families: {
    'crop-nutrition': 'Nutrición de Cultivos',
    'crop-protection': 'Protección de Cultivos',
    'other-insecticides': 'Otros Insecticidas',
    pgr: 'Reguladores',
    biologicals: 'Biológicos',
  },
  subRanges: {
    fertiliser: 'Fertilizante',
    insecticide: 'Insecticida',
    fungicide: 'Fungicida',
    herbicide: 'Herbicida',
    'other-insecticide': 'Nuestros Otros Insecticidas',
    pgr: 'Reguladores de Crecimiento',
    biological: 'Biológicos',
  },

  catalogue: {
    eyebrow: 'Nuestros Productos',
    title: 'El catálogo completo de SML',
    sub:
      'Cada formulación que llevamos a los productores, en las seis categorías. ' +
      'Elija una categoría o explore la línea completa.',
    tabs: {
      all: 'Todos los Productos',
      insecticide: 'Insecticidas',
      'other-insecticide': 'Otros Insecticidas',
      fungicide: 'Fungicidas',
      herbicide: 'Herbicidas',
      fertiliser: 'Nutrición de Cultivos',
      biological: 'Biológicos',
      pgr: 'Reguladores',
    },
    noImage: 'Sin imagen',
    defaultNote: 'Formulación premium de SML',
    viewDetails: 'Ver detalles',
  },

  product: {
    notFound: 'Producto no encontrado',
    backToCatalogue: 'Volver al catálogo',
    backToTheCatalogue: 'Volver al catálogo',
    packShotAlt: 'Envase de {name}',
    packShotSoon: 'Imagen del envase próximamente',
    packSizes: 'Presentaciones disponibles',
    sendEnquiry: 'Enviar consulta',
    brochure: 'Folleto',
    composition: 'Composición',
    keyBenefits: 'Beneficios clave',
    reasons: '{count} razones',
    specifications: 'Especificaciones',
    spec: {
      name: 'Nombre del producto',
      category: 'Categoría',
      composition: 'Composición',
      packs: 'Presentaciones disponibles',
      manufacturer: 'Fabricado por',
      manufacturerValue: 'SML Limited (antes Sulphur Mills Limited)',
    },
    usageTitle: 'Recomendaciones de uso',
    usageBody:
      'Aplique según la práctica agronómica recomendada para su cultivo. La dosis y el momento ' +
      'varían según la etapa del cultivo y las condiciones locales de suelo y clima — nuestro equipo ' +
      'agronómico puede confirmar el programa adecuado para su campo antes de aplicar.',
    fitTitle: '¿No está seguro de que sea el adecuado?',
    fitBody:
      'Cuéntenos su cultivo, superficie y el problema que observa. Nuestros agrónomos le ' +
      'indicarán el producto y la dosis adecuados para su campo.',
    expert: 'Hablar con un experto',
    moreFrom: 'Más en {category}',
    viewAll: 'Ver todos',
    noImage: 'Sin imagen',
    viewSpec: 'Ver ficha',
    benefitsMore: 'Más beneficios',
    viewLess: 'Ver menos',
    viewMore: 'Ver {count} más',
  },

  enquiry: {
    roles: [
      'Agricultor / Productor',
      'Distribuidor / Comerciante',
      'Agrónomo / Consultor',
      'Socio internacional',
      'Otro',
    ],
    errors: {
      name: 'Por favor, indique su nombre.',
      email: 'Por favor, introduzca un correo electrónico válido.',
      phone: 'Por favor, introduzca un número en el que podamos contactarle.',
    },
    kindProduct: 'Consulta de producto',
    kindRange: 'Consulta de línea',
    kindGeneral: 'Contáctenos',
    headingForm: 'Enviar una consulta',
    headingSent: 'Consulta lista para enviar',
    close: 'Cerrar el formulario de consulta',
    closeShort: 'Cerrar',
    thanks: 'Gracias, {name}',
    sentBody:
      'Sus datos se han escrito en un correo dirigido a nuestro equipo{about}. Envíelo desde su ' +
      'aplicación de correo y le responderemos en un día hábil.',
    sentAbout: ' sobre {product}',
    openAgain: 'Abrir el correo de nuevo',
    whatsappInstead: 'Usar WhatsApp',
    intro:
      'Unos pocos datos y nuestro equipo agronómico le responderá con especificaciones, ' +
      'presentaciones y precios para su zona.',
    fields: {
      name: 'Su nombre',
      namePlaceholder: 'Nombre completo',
      email: 'Correo electrónico',
      phone: 'Teléfono',
      country: 'País / región',
      countryPlaceholder: 'México',
      role: 'Soy',
      message: 'Su mensaje',
      messagePlaceholder:
        'Cultivo, superficie, cantidad necesaria o cualquier dato que nos ayude a responder bien.',
      optional: 'opcional',
    },
    submit: 'Enviar consulta',
    orReach: 'O contáctenos al',
    mail: {
      subjectProduct: 'Consulta: SML {product}',
      subjectRange: 'Consulta: SML {range}',
      subjectGeneral: 'Consulta desde el sitio web de SML',
      greeting: 'Hola, equipo de SML:',
      askProduct:
        'Me gustaría recibir más información sobre {product}{category} — especificación, ' +
        'presentaciones, precios y disponibilidad en mi zona.',
      askRange:
        'Me gustaría recibir más información sobre su línea {range} — sus productos, ' +
        'presentaciones y disponibilidad en mi mercado.',
      askGeneral: 'Me gustaría saber más sobre los productos de SML y cómo se adaptan a mi cultivo.',
      details: 'MIS DATOS',
      name: 'Nombre',
      email: 'Correo',
      phone: 'Teléfono',
      country: 'País / región',
      role: 'Soy',
      product: 'Producto',
      range: 'Línea',
      message: 'MENSAJE',
      thanks: 'Gracias.',
    },
  },
}

export default es
