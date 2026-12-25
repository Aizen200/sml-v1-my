import type { ProductCategory } from '@/data/products'

/**
 * Every piece of visible copy on the site, in English.
 *
 * This file is the source of truth for the shape: the other languages are typed
 * as `Dictionary`, so a key added here is a compile error in each of them until
 * it is translated. Placeholders in braces (`{name}`) are filled by `fmt()`.
 *
 * Lists that line up with data in data/site.ts (presence stats, divisions,
 * FAQs) are matched by position — keep the order in step with that file.
 */
const en = {
  meta: {
    title: 'SML Limited | Advanced Solutions for Agriculture',
    description:
      'SML Limited (formerly Sulphur Mills Limited) is a leader in soil health, crop nutrition, ' +
      'crop protection and biologicals, driven by research and serving farmers across 80+ countries since 1971.',
    productsTitle: 'Our Products | SML Limited',
    productsDescription:
      'Browse the complete SML catalogue — insecticides, fungicides, herbicides, ' +
      'crop nutrition, biologicals and PGR, from five decades of research.',
    productNotFoundTitle: 'Product not found | SML Limited',
    productTitle: '{name} — {category} | SML Limited',
    productDescriptionWithComposition: '{name}: {composition}. {category} from SML Limited.',
    productDescription: '{name}, a {category} from SML Limited.',
  },

  language: {
    label: 'Language',
    choose: 'Choose your language',
  },

  region: {
    label: 'Region',
    choose: 'Choose your region',
    hint: 'Sets the currency and contact details you see',
    international: 'International',
    localSite: 'Visit the local website',
  },

  price: {
    title: 'Price in your region',
    pack: 'Pack size',
    note: 'Indicative prices. Taxes and delivery are extra — our team will confirm the final price for your area.',
  },

  header: {
    nav: {
      about: 'About Us',
      business: 'Our Business',
      solutions: 'Our Solutions',
      contact: 'Contact',
    },
    india: 'India',
    brazil: 'Brazil',
    downloadCatalogue: 'Download Catalogue',
    catalogue: 'Catalogue',
    homeLabel: 'SML Limited home',
    exploreProducts: 'Explore Products',
    enquiry: 'Enquiry',
    mobileNavLabel: 'Mobile navigation',
    tabs: {
      about: 'About',
      products: 'Products',
      footprint: 'Global footprint',
      presence: 'Presence',
      brochure: 'Brochure',
    },
  },

  hero: {
    imageAlt:
      'A farmer checking crop data on a tablet at sunrise, standing in rows of young crop',
    eyebrow: 'Transforming Agriculture Since 1971',
    titleStart: 'What we eat matters, then ',
    titleEm: 'how we grow',
    titleEnd: ' matters even more',
    sub:
      'SML Limited is a leader in advanced agricultural solutions, grounded in research: ' +
      'soil health, crop nutrition, crop protection and biologicals, grown from ' +
      'five decades of science.',
    explore: 'Explore Products',
    brochure: 'Download Brochure',
  },

  why: {
    eyebrow: 'Why SML',
    titleStart: 'A complete partner for the ',
    titleEm: 'modern farmer',
    titleEnd: '.',
    body:
      'SML delivers everything a modern farmer needs under one roof, grown from five ' +
      'decades of research and trusted by growers across 80+ countries.',
    rowLabel: 'What SML offers',
    cardLabel: '{title} — see the range in Our Solutions',
    cards: {
      'crop-nutrition': {
        title: 'Crop Nutrition',
        body: 'Balanced nutrition for every crop stage, backed by science.',
      },
      'crop-protection': {
        title: 'Crop Protection',
        body: 'Effective, responsible protection from seed to yield.',
      },
      'other-insecticides': {
        title: 'Other Insecticides',
        body: 'Broad spectrum pest control across every major crop.',
      },
      pgr: {
        title: 'PGR',
        body: 'Plant growth regulators that time and shape the yield.',
      },
      biologicals: {
        title: 'Biologicals',
        body: 'Sustainable biological crop inputs, gentle on the environment.',
      },
    } as Record<string, { title: string; body: string }>,
  },

  about: {
    eyebrow: 'About SML',
    title: 'Rooted in the soil, driven by research',
    intro:
      'SML Limited, formerly Sulphur Mills Limited, is a global leader in advanced ' +
      'agricultural solutions, bringing science and passion together across soil ' +
      'health, nutrition, biologicals and crop protection.',
    points: [
      {
        lead: 'Global Reach:',
        body: 'Trusted by growers across 80+ countries with offices in India, Brazil, and beyond.',
      },
      {
        lead: 'Research & Innovation:',
        body: 'Pioneering state-of-the-art formulations driven by 50+ years of dedicated research.',
      },
      {
        lead: 'Soil Health & Protection:',
        body: 'Comprehensive portfolio spanning biologicals, crop nutrition, and crop protection.',
      },
    ],
    cta: 'Our Story',
    imageAlt: 'Hands planting a seedling in a nursery tray',
  },

  presence: {
    label: 'SML at a glance',
    stats: [
      'Manufacturing units across our plants',
      'Countries reached on every continent',
      'Products in the comprehensive portfolio',
      'Global patents from pioneering R&D',
      'Channel partners in the network',
      'Growers connected to SML',
    ],
  },

  solutions: {
    eyebrow: 'Our Solutions',
    title: 'Our complete product solution',
    sub: 'Nutrition, protection, biologicals and growth regulation, developed and manufactured in our own facilities.',
    subCategories: 'Sub-categories',
    productCount: '{count} products',
    onRequest: 'On request',
    browseAll: 'Browse full catalogue',
    availableTitle: 'Available on request',
    availableBody:
      'Our team can share the full specification and packaging options for this ' +
      'range, along with registration details for your market.',
    enquireRange: 'Enquire about this range',
    defaultNote:
      'Pioneering agricultural solution formulated for optimal plant efficiency and crop health.',
    viewSpec: 'View spec',
    viewSpecLabel: 'View spec for {name}',
    enquire: 'Enquire',
    enquireLabel: 'Enquire about {name}',
    showMore: 'Show more',
    left: '{count} left',
  },

  brand: {
    eyebrow: 'Our Brand',
    title: 'One name. One leaf.',
    taglineStart: 'From our science to your soil, ',
    taglineEm: 'a harvest worth reaping.',
    markAlt: 'Reap brand mark',
    bodyStart: 'The ',
    bodyName: 'Reap',
    bodyEnd:
      ' brand is recognised for quality that helps nourish, shield and increase growth ' +
      'and yield: the word sits intertwined within a leaf, a visual ode to our agricultural mission.',
    pillars: [
      { title: 'Nourish', body: 'Balanced nutrition for every stage of the crop.' },
      { title: 'Shield', body: 'Responsible protection from seed to yield.' },
      { title: 'Grow', body: 'More yield, more quality, more income for the farmer.' },
    ],
    film: {
      label: 'SML brand film',
      mute: 'Mute video',
      unmute: 'Unmute video',
      volume: 'Video volume',
    },
  },

  mantra: {
    eyebrow: 'Our Mantra',
    titleStart: 'Growing ',
    titleEm: 'more',
    titleEnd: ' from less',
    paragraphs: [
      'Our products offer better efficacy, efficiency and speed of nutrient uptake, and stay ' +
        'available over a greater period of the crop cycle. That improves productivity and ' +
        'quality, and helps farmers earn sustainable profits.',
      'We always aim to optimise dosage, reduce cost per acre, residues and toxicity, and ' +
        'restrict adverse environmental impacts. Our efficient formulations are largely ' +
        'free of solvents, making them environmentally friendly and sustainable.',
      'Sustainable business growth has been our aim, and we work toward it tirelessly. In ' +
        'doing so, SML is creating a long and significant impact on soil health, farmer ' +
        'incomes and food security, reversing climate change and improving quality of life ' +
        'worldwide.',
    ],
    quote: '“More from less, for the farmer and the planet alike.”',
    artAlt: 'More from less',
    parts: [
      {
        word: 'More',
        body:
          'Better efficacy, faster nutrient uptake, and availability across a greater share of ' +
          'the crop cycle: more yield, more quality, more income for the farmer.',
      },
      {
        word: 'Less',
        body:
          'Lower dosage per acre, less residue and toxicity, and formulations largely ' +
          'free of solvents: less cost, and less load on the land around the crop.',
      },
    ],
    interpretationTitle: 'Interpretation',
    interpretation:
      '“More From Less” means getting more out of every input a farmer applies, while ' +
      'leaving less behind in the soil, the water and the air.',
  },

  footprint: {
    eyebrow: 'Global Footprint',
    title: 'A global agri solution company',
    sub:
      'We are a global agri solution company in the USA, Europe, Australia, the Middle East, ' +
      'South America, Asia, and New Zealand.',
    mapAlt: 'SML global customer reach across 80+ countries',
    legend: {
      plant: 'Manufacturing Unit',
      reach: 'SML global customer reach',
      hq: 'National Headquarters',
    },
    tooltip: {
      hq: 'National Headquarters',
      hqNote: 'Country head office',
      plant: 'Manufacturing Unit',
      plantNote: 'One of 6+ SML plants',
      reach: 'SML customer reach',
      reachNote: 'One of 80+ countries served',
      none: 'Outside current reach',
      noneNote: 'Not supplied by SML yet',
    },
  },

  divisions: {
    eyebrow: 'Our Business',
    titleStart: 'Comprehensive agricultural solutions designed to ',
    titleEm: 'support',
    titleEnd: ' soil health, crop protection, and growers worldwide.',
    items: [
      {
        name: 'SML Limited',
        body: 'Advanced solutions across nutrients, soil health, crop protection and biologicals.',
        facts: ['WDG, SC and EW formulations', '100,000 MT WDG capacity', '6M+ litres SC / EW'],
      },
      {
        name: 'Sumil Chemical Industries',
        body: 'Innovative crop protection formulations for major agrochemical actives.',
        facts: ['30+ years of production', 'Marketing and export', 'Regional and export markets'],
      },
      {
        name: 'R3 Crop Care',
        body: 'Synthesis of agrochemical active ingredients and finished formulations.',
        facts: ['Established 1996', 'Vapi, Gujarat', '7,000 MT annual capacity'],
      },
      {
        name: 'NourishAg',
        body: 'Balanced crop nutrition that improves both yield and soil structure.',
        facts: [
          'Retains soil organic matter',
          'Reduces greenhouse emissions',
          'Improves produce quality',
        ],
      },
      {
        name: 'Krishinnova',
        body: 'Farm technology centres offering education and advisory direct to growers.',
        facts: [
          'Two advisory centres',
          'Soil analysis and weather forecasting',
          'Drone spraying and GAP training',
        ],
      },
      {
        name: 'International Business',
        body: 'Three decades of exports through alliances and subsidiary distribution networks.',
        facts: [
          '80+ countries across all continents',
          'Brazil office in Campinas, since 2023',
          'Formulations protected by IP, bulk and retail',
        ],
      },
    ],
  },

  faq: {
    eyebrow: 'FAQ',
    titleStart: 'Frequently',
    titleEnd: 'Asked Questions',
    stillTitle: 'Still have a question?',
    stillBody:
      'Our team is here to help. Reach out any time for a free ' +
      'conversation about your soil, your crop or your market.',
    cta: 'Get started',
    /* answers are rendered as HTML so they can carry inline links */
    items: [
      {
        q: 'What does SML manufacture?',
        a:
          'SML produces formulations across four families: crop protection (insecticides, fungicides ' +
          'and herbicides), crop nutrition, biologicals and plant growth regulators. Manufacturing ' +
          'covers water dispersible granules (WDG), suspension concentrates (SC) and emulsifiable ' +
          'solutions (EW), with 100,000 MT of WDG capacity, the largest in the world.',
      },
      {
        q: 'Which countries do you supply?',
        a:
          'More than 80 countries across every continent: the USA, Europe, Australia, the Middle East, ' +
          'South America, Asia and New Zealand. Exports began around three decades ago and now run ' +
          'through strategic alliances, contractual sales arrangements and subsidiary distribution ' +
          'networks. Our most recent expansion was a Brazil office in Campinas, S&atilde;o Paulo, ' +
          'opened in December 2023.',
      },
      {
        q: 'How do your products support sustainability?',
        a:
          'Our formulations are designed to raise nutrient use efficiency, which reduces dependence on ' +
          'synthetic fertiliser and helps retain soil organic matter and texture. They are also largely ' +
          'free of solvents. SML reports greenhouse gas emission reductions of 18 to 84% from these ' +
          'solutions, work recognised by the FICCI Sustainable Agriculture Award for decarbonization ' +
          'in agriculture.',
      },
      {
        q: 'Do you offer advisory services to farmers?',
        a:
          'Yes. Our Krishinnova farm technology centres provide guidance from seed to harvest, Good ' +
          'Agricultural Practices training, soil analysis, weather forecasting, drone spraying and ' +
          'general farm advisory, offered as standalone support alongside the product range.',
      },
      {
        q: 'How can I become a distributor or partner?',
        a:
          'We work with over 10,000 channel partners through strategic alliances, contractual sales ' +
          'arrangements and subsidiary distribution networks, supplying both bulk and retail packages. ' +
          'Call us on +91 22 43452222, or get in touch through the contact section below, to ' +
          'discuss your market.',
      },
      {
        q: 'Where can I find technical and registration data?',
        a:
          'Our product catalogue carries composition and application details. For registration data ' +
          'in a particular market, our own GLP and NABL accredited laboratories generate ' +
          'dossiers for each country. Contact us with the market and product in question.',
      },
    ],
  },

  cta: {
    eyebrow: 'Get in touch',
    title: 'Let’s grow more from less',
    body:
      'Whether you are a farmer, a distributor or an international partner, our team is ' +
      'ready to help you find the right solution for your soil and your crop.',
    email: 'Email Our Team',
    imageAlt: 'Farmers reviewing a crop in the field',
  },

  footer: {
    about:
      'Formerly Sulphur Mills Limited. An organisation driven by research, creating advanced ' +
      'solutions for soil health, nutrition, biologicals and crop protection since 1971.',
    columns: {
      about: {
        heading: 'About Us',
        purpose: 'Our Purpose & Value',
        business: 'Our Business',
        careers: 'Careers',
      },
      solutions: {
        heading: 'Our Solutions',
        nutrition: 'Crop Nutrition',
        insecticides: 'Insecticides',
        fungicides: 'Fungicides',
        herbicides: 'Herbicides',
        biologicals: 'Biologicals',
        pgr: 'PGR',
      },
    },
    contact: 'Contact Us',
    copyright: 'Copyright © {year} SML Limited (Formerly Sulphur Mills Limited).',
    serving: 'Serving 80+ countries',
  },

  whatsapp: 'Chat on WhatsApp',

  /** singular — the label on a card or spec sheet */
  categories: {
    insecticide: 'Insecticide',
    'other-insecticide': 'Other Insecticide',
    fungicide: 'Fungicide',
    herbicide: 'Herbicide',
    fertiliser: 'Fertiliser',
    biological: 'Biological',
    pgr: 'PGR',
  } as Record<ProductCategory, string>,

  /** keyed by PRODUCT_FAMILIES id and sub-range id */
  families: {
    'crop-nutrition': 'Crop Nutrition',
    'crop-protection': 'Crop Protection',
    'other-insecticides': 'Other Insecticides',
    pgr: 'PGR',
    biologicals: 'Biologicals',
  } as Record<string, string>,
  subRanges: {
    fertiliser: 'Fertiliser',
    insecticide: 'Insecticide',
    fungicide: 'Fungicide',
    herbicide: 'Herbicide',
    'other-insecticide': 'Our Other Insecticides',
    pgr: 'PGR',
    biological: 'Biologicals',
  } as Record<string, string>,

  catalogue: {
    eyebrow: 'Our Products',
    title: 'The complete SML catalogue',
    sub:
      'Every formulation we take to growers, across all six categories. ' +
      'Pick a category or browse the full range.',
    tabs: {
      all: 'All Products',
      insecticide: 'Insecticides',
      'other-insecticide': 'Other Insecticides',
      fungicide: 'Fungicides',
      herbicide: 'Herbicides',
      fertiliser: 'Crop Nutrition',
      biological: 'Biologicals',
      pgr: 'PGR',
    } as Record<'all' | ProductCategory, string>,
    noImage: 'No Image',
    defaultNote: 'Premium SML formulation',
    viewDetails: 'View details',
  },

  product: {
    notFound: 'Product not found',
    backToCatalogue: 'Back to catalogue',
    backToTheCatalogue: 'Back to the catalogue',
    packShotAlt: '{name} pack shot',
    packShotSoon: 'Pack shot coming soon',
    packSizes: 'Available pack sizes',
    sendEnquiry: 'Send enquiry',
    brochure: 'Brochure',
    composition: 'Composition',
    keyBenefits: 'Key benefits',
    reasons: '{count} reasons',
    specifications: 'Specifications',
    spec: {
      name: 'Product name',
      category: 'Category',
      composition: 'Composition',
      packs: 'Available packs',
      manufacturer: 'Manufactured by',
      manufacturerValue: 'SML Limited (formerly Sulphur Mills Limited)',
    },
    usageTitle: 'Usage guidance',
    usageBody:
      'Apply as per the recommended agronomic practice for your crop. Dosage and ' +
      'timing vary by crop stage, and by local soil and weather conditions — our ' +
      'agronomy team can confirm the right programme for your field before you spray.',
    fitTitle: 'Not sure this is the right fit?',
    fitBody:
      'Tell us your crop, acreage and the problem you are seeing. Our agronomists will ' +
      'point you to the product and dose that suits your field.',
    expert: 'Speak with an expert',
    moreFrom: 'More from {category}',
    viewAll: 'View all',
    noImage: 'No image',
    viewSpec: 'View spec',
    benefitsMore: 'Further benefits',
    viewLess: 'View less',
    viewMore: 'View {count} more',
  },

  enquiry: {
    roles: [
      'Farmer / Grower',
      'Distributor / Dealer',
      'Agronomist / Consultant',
      'International partner',
      'Other',
    ],
    errors: {
      name: 'Please tell us your name.',
      email: 'Please enter a valid email address.',
      phone: 'Please enter a number we can reach you on.',
    },
    kindProduct: 'Product enquiry',
    kindRange: 'Range enquiry',
    kindGeneral: 'Get in touch',
    headingForm: 'Send an enquiry',
    headingSent: 'Enquiry ready to send',
    close: 'Close the enquiry form',
    closeShort: 'Close',
    thanks: 'Thank you, {name}',
    sentBody:
      'Your details have been written into an email addressed to our team{about}. Send it from ' +
      'your mail client and we will come back to you within one working day.',
    sentAbout: ' about {product}',
    openAgain: 'Open the email again',
    whatsappInstead: 'WhatsApp instead',
    intro:
      'A few details and our agronomy desk will get back to you with specification, ' +
      'pack sizes and pricing for your area.',
    fields: {
      name: 'Your name',
      namePlaceholder: 'Full name',
      email: 'Email',
      phone: 'Phone',
      country: 'Country / region',
      countryPlaceholder: 'India',
      role: 'I am a',
      message: 'Your message',
      messagePlaceholder:
        'Crop, acreage, quantity needed, or anything else that helps us answer properly.',
      optional: 'optional',
    },
    submit: 'Send enquiry',
    orReach: 'Or reach us at',
    /* the email the visitor's mail client opens with, addressed to the SML team */
    mail: {
      subjectProduct: 'Enquiry: SML {product}',
      subjectRange: 'Enquiry: SML {range}',
      subjectGeneral: 'Enquiry from the SML website',
      greeting: 'Hello SML Team,',
      askProduct:
        'I would like more information about {product}{category} — specification, pack sizes, ' +
        'pricing and availability in my area.',
      askRange:
        'I would like more information about your {range} range — the products in it, ' +
        'pack sizes and availability in my market.',
      askGeneral: 'I would like to know more about SML products and how they suit my crop.',
      details: 'MY DETAILS',
      name: 'Name',
      email: 'Email',
      phone: 'Phone',
      country: 'Country / region',
      role: 'I am a',
      product: 'Product',
      range: 'Range',
      message: 'MESSAGE',
      thanks: 'Thank you.',
    },
  },
}

export type Dictionary = typeof en

export default en
