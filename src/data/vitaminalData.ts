export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategoryKey;
  categoryLabel: string;
  description: string;
  priceLabel: string;
  image?: string;
  imageAlt?: string;
  dietaryNote?: string;
}

export type MenuCategoryKey =
  | 'todos'
  | 'cafetaria-pastelaria'
  | 'petiscos-salgados'
  | 'pratos-casa'
  | 'hamburgueres-pizzas'
  | 'bar-bebidas';

export interface GalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption: string;
  category: string;
  objectPosition?: string;
}

export const OFFICIAL_ASSETS = {
  logo: '/assets/vitaminal-logo.png',
  tourVideo: '/assets/vitaminal-tour.mp4',
  tourVideoFallback:
    '/assets/aistudio/VidSaver.App_AQNQHdfMP6-l8OnymL6dlRDTPizqTas2SrSooqjKDY9qo29oBPEKZa8UdkTyepEBkBQqUQFE5VJ3It7A14kaHlUtkazoNq9Kyd0uWfQ_0949f008.mp4',
  videoPoster: '/assets/video-frames/prato-leitao-destaque.jpg',
  signFrame: '/assets/video-frames/letreiro-vitaminal.jpg',
  loungeCounter: '/assets/aistudio/IMG_61bf9409-f0e1-4cca-901e-9714eecd6026_bf71cd3f.jpg',
  loungeWoodSlats: '/assets/video-frames/salao-madeira.jpg',
  terraceEntrance:
    '/assets/aistudio/VidSaver.App_655217516_18110696437746271_7868598451557980823_n_da9eaa84.jpg',
  terraceWindow:
    '/assets/aistudio/VidSaver.App_658848760_18101067235746154_2130216697102958643_n_2a02570f.jpg',
  kitchenTeam:
    '/assets/aistudio/VidSaver.App_621090353_18093548866941252_5552392378301405894_n_26506cc8.jpg',
  kitchenChef:
    '/assets/aistudio/VidSaver.App_621210899_18054427778397049_1463010468958027751_n_ac8f949d.jpg',
  guestsTable:
    '/assets/aistudio/VidSaver.App_621208127_18054876614392526_4396413492273376389_n_44743510.jpg',
  buffetTable:
    '/assets/aistudio/VidSaver.App_641169570_18561225838008695_4784394664356124205_n_87c55030.jpg',
  chocolateCake:
    '/assets/aistudio/VidSaver.App_628418821_18324361294220344_6873060023807137918_n_3ca682a4.jpg',
  empadaoArroz:
    '/assets/aistudio/VidSaver.App_656085824_18103250530916719_6190355893089991866_n_b4ac3f25.jpg',
  assadosForno:
    '/assets/aistudio/VidSaver.App_651376645_18043384616765565_1258765679946948185_n_2877cd2d.jpg',
  ngolaChips:
    '/assets/aistudio/IMG_31928d86-390d-44e3-bc00-d35e091f2af2_6f78470c.jpg',
  leitaoDestaque: '/assets/video-frames/prato-leitao-destaque.jpg',
  leitaoSabado: '/assets/video-frames/leitao-sabado.jpg',
  rissoisCasa: '/assets/video-frames/rissois-casa.jpg',
  paesArtesanais: '/assets/video-frames/paes-artesanais.jpg',
  cafeDelta: '/assets/video-frames/cafe-delta.jpg',
  bolosVitrina: '/assets/video-frames/bolos-vitrina.jpg',
  cervejaPressao: '/assets/video-frames/cerveja-pressao.jpg',
  cocktailBar: '/assets/video-frames/cocktail-bar.jpg',
  bifePanado: '/assets/video-frames/prato-bife-panado.jpg',
};

export const RESTAURANT_INFO = {
  name: 'Vitaminal',
  subtitle: 'Restaurante · Snack',
  legalAltName: 'Vitamina L',
  instagramHandle: '@_vitaminal',
  instagramUrl: 'https://www.instagram.com/_vitaminal?gwpx=NGRtYmprbmF3ODlj',
  googleMapsShareUrl: 'https://share.google/SYZtij7ndGgZoRxQZ',
  phoneDisplay: '+244 923 728 885',
  phoneHref: 'tel:+244923728885',
  whatsappNumber: '244923728885',
  defaultWhatsappMessage:
    'Olá! Gostaria de fazer uma reserva no restaurante Vitaminal. Podem ajudar-me?',
  address: 'Avenida Comandante Hoji-ya-Henda, Prédio do Jinga — Lubango',
  addressDetail: 'Em frente à ANFRA · Centro da Cidade, Huíla, Angola',
  hoursSummary: 'Todos os dias · 07:30 – 22:30',
  hoursShort: '07:30 – 22:30',
  ratingScore: '4,1 / 5',
  ratingSource: 'Avaliações no Google',
  amenities: [
    'Sala intimista climatizada',
    'Esplanada no centro pedonal',
    'Wi-Fi gratuito & Serviço familiar',
  ],
};

export function buildWhatsappUrl(customMessage?: string): string {
  const message =
    customMessage?.trim() || RESTAURANT_INFO.defaultWhatsappMessage;
  return `https://wa.me/${RESTAURANT_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const MENU_CATEGORIES: { key: MenuCategoryKey; label: string }[] = [
  { key: 'todos', label: 'Todos' },
  { key: 'cafetaria-pastelaria', label: 'Cafetaria & Pastelaria' },
  { key: 'petiscos-salgados', label: 'Rissóis & Petiscos' },
  { key: 'pratos-casa', label: 'Pratos da Casa' },
  { key: 'hamburgueres-pizzas', label: 'Hambúrgueres & Pizzas' },
  { key: 'bar-bebidas', label: 'Bar, Cerveja & Sumos' },
];

export const MENU_ITEMS: MenuItem[] = [
  {
    id: 'cafe-delta',
    name: 'Café Delta & Pequeno-Almoço',
    category: 'cafetaria-pastelaria',
    categoryLabel: 'Cafetaria & Pastelaria',
    description:
      'Um dos melhores sítios do centro do Lubango para começar a manhã com café expresso Delta tirado na hora, tostas e pequeno-almoço completo.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.cafeDelta,
    imageAlt: 'Máquina de café Delta a preparar expresso no balcão do Vitaminal',
    dietaryNote: 'Servido desde as 07:30',
  },
  {
    id: 'bolos-pastelaria',
    name: 'Pastelaria & Bolos Frescos do Dia',
    category: 'cafetaria-pastelaria',
    categoryLabel: 'Cafetaria & Pastelaria',
    description:
      'Bolos fresquinhos preparados todos os dias na casa: muffins dourados, doces com cobertura de chocolate e bolos artesanais de celebração.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.chocolateCake,
    imageAlt: 'Bolo artesanal de chocolate decorado com waffles e profiteroles no Vitaminal',
    dietaryNote: 'Produção própria diária',
  },
  {
    id: 'paes-artesanais',
    name: 'Pães & Folhados Acabados de Cozer',
    category: 'cafetaria-pastelaria',
    categoryLabel: 'Cafetaria & Pastelaria',
    description:
      'Pão macio com sementes de sésamo e fornadas frescas de pastelaria saídas diretamente da nossa cozinha.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.paesArtesanais,
    imageAlt: 'Tabuleiro de pães dourados com sementes acabados de sair do forno no Vitaminal',
    dietaryNote: 'Fornada diária',
  },
  {
    id: 'rissois-casa',
    name: 'Rissóis Graúdos da Casa',
    category: 'petiscos-salgados',
    categoryLabel: 'Rissóis & Petiscos',
    description:
      'Os famosos rissóis bem recheados e crocantes do Vitaminal — escolha certa para acompanhar um café ou uma bebida fresca.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.rissoisCasa,
    imageAlt: 'Rissóis dourados e crocantes servidos no Vitaminal',
    dietaryNote: 'Clássico da casa',
  },
  {
    id: 'buffet-salgados',
    name: 'Salgadinhos, Tábuas & Catering',
    category: 'petiscos-salgados',
    categoryLabel: 'Rissóis & Petiscos',
    description:
      'Sortido de croquetes, rissóis, pãezinhos recheados, tábuas de queijos e enchidos e travessas preparadas para convívios e eventos.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.buffetTable,
    imageAlt: 'Mesa de salgadinhos, tábuas de queijos e travessas preparadas pelo Vitaminal',
    dietaryNote: 'Encomendas & Eventos',
  },
  {
    id: 'leitao-sabado',
    name: 'Leitão Crocante (Especial de Sábado)',
    category: 'pratos-casa',
    categoryLabel: 'Pratos da Casa',
    description:
      'Aos sábados, leitão assado com pele crocante e carne suculenta, servido com arroz de feijão, batata chips, salada fresca e laranja.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.leitaoSabado,
    imageAlt: 'Prato de leitão crocante com arroz de feijão, batata chips, salada e laranja no Vitaminal',
    dietaryNote: 'Destaque de Sábado',
  },
  {
    id: 'bife-panado',
    name: 'Bife Panado & Pratos do Dia',
    category: 'pratos-casa',
    categoryLabel: 'Pratos da Casa',
    description:
      'Refeições familiares com sabor a casa: bife panado dourado com arroz de legumes, frango da casa, fish and chips e sopas de legumes.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.bifePanado,
    imageAlt: 'Prato de bife panado com arroz colorido e salada fresca no Vitaminal',
    dietaryNote: 'Almoço e Jantar',
  },
  {
    id: 'empadao-assados',
    name: 'Empadão de Forno & Assados Tradicionais',
    category: 'pratos-casa',
    categoryLabel: 'Pratos da Casa',
    description:
      'Travessas generosas de empadão gratinado, arroz amarelo aromático com passas e assados no forno com batatas douradas.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.empadaoArroz,
    imageAlt: 'Empadão dourado no forno e arroz amarelo com passas preparados na cozinha do Vitaminal',
    dietaryNote: 'Cozinha tradicional',
  },
  {
    id: 'hamburgueres-pizzas',
    name: 'Hambúrgueres com Pão Próprio & Pizzas',
    category: 'hamburgueres-pizzas',
    categoryLabel: 'Hambúrgueres & Pizzas',
    description:
      'Hambúrgueres artesanais servidos no pão macio feito todos os dias na nossa cozinha, além de pizzas variadas e snacks rápidos.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.assadosForno,
    imageAlt: 'Preparação artesanal na cozinha do restaurante Vitaminal',
    dietaryNote: 'Pão assado na casa',
  },
  {
    id: 'cerveja-ngola',
    name: "Cerveja N'Gola de Pressão & Petiscos",
    category: 'bar-bebidas',
    categoryLabel: 'Bar, Cerveja & Sumos',
    description:
      "Cerveja N'Gola tirada à pressão em caneca congelada, perfeita com as nossas batatas fritas crocantes em rodelas.",
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.cervejaPressao,
    imageAlt: "Caneca congelada a receber cerveja N'Gola de pressão no bar do Vitaminal",
    dietaryNote: 'Bem gelada',
  },
  {
    id: 'cocktails-sumos',
    name: 'Cocktails, Sumos Naturais & Bubble Tea',
    category: 'bar-bebidas',
    categoryLabel: 'Bar, Cerveja & Sumos',
    description:
      'Gin e cocktails preparados na hora com lima fresca e especiarias, carta de vinhos, sumos naturais e bubble tea refrescante.',
    priceLabel: 'Sob consulta no espaço',
    image: OFFICIAL_ASSETS.cocktailBar,
    imageAlt: 'Preparação de cocktail fresco com gelo e lima no bar do Vitaminal',
    dietaryNote: 'Bar completo',
  },
];

export const GALLERY_PHOTOS: GalleryPhoto[] = [
  {
    id: 'salao-balcao',
    src: OFFICIAL_ASSETS.loungeCounter,
    alt: 'Balcão moderno e sala interior do restaurante Vitaminal com poltronas em tom vinho',
    caption: 'Salão & Balcão · Design moderno com poltronas vinho e madeira quente',
    category: 'Interior',
  },
  {
    id: 'esplanada-rua',
    src: OFFICIAL_ASSETS.terraceWindow,
    alt: 'Esplanada exterior do Vitaminal voltada para a rua pedonal no centro do Lubango',
    caption: 'Esplanada · No coração pedonal do centro do Lubango',
    category: 'Esplanada',
  },
  {
    id: 'equipa-cozinha',
    src: OFFICIAL_ASSETS.kitchenTeam,
    alt: 'Equipa da cozinha do Vitaminal com uniformes e pratos preparados com cuidado',
    caption: 'A Nossa Equipa · Dedicação, higiene e hospitalidade diária',
    category: 'Equipa',
    objectPosition: 'object-top',
  },
  {
    id: 'empratamento',
    src: OFFICIAL_ASSETS.kitchenChef,
    alt: 'Chef do Vitaminal a preparar pratos frescos na cozinha',
    caption: 'Na Cozinha · Cada prato preparado e empratado na hora',
    category: 'Cozinha',
    objectPosition: 'object-top',
  },
  {
    id: 'convivio-clientes',
    src: OFFICIAL_ASSETS.guestsTable,
    alt: 'Grupo de amigos a conviver à mesa no salão do Vitaminal',
    caption: 'Convívio · Momentos em família e com amigos no Vitaminal',
    category: 'Ambiente',
    objectPosition: 'object-top',
  },
  {
    id: 'leitao-prato',
    src: OFFICIAL_ASSETS.leitaoSabado,
    alt: 'Prato de leitão crocante servido com arroz, batatas chips e salada',
    caption: 'Sábados Especiais · Leitão crocante e suculento',
    category: 'Gastronomia',
  },
  {
    id: 'pastelaria-bolo',
    src: OFFICIAL_ASSETS.chocolateCake,
    alt: 'Bolo de chocolate artesanal preparado na pastelaria do Vitaminal',
    caption: 'Pastelaria · Bolos frescos e sobremesas de produção própria',
    category: 'Pastelaria',
  },
  {
    id: 'bar-ngola',
    src: OFFICIAL_ASSETS.ngolaChips,
    alt: "Copo alto de cerveja N'Gola gelada com batatas fritas crocantes",
    caption: "Bar & Snack · N'Gola gelada e batatas chips da casa",
    category: 'Bar',
  },
];
