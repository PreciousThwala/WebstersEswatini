export const SHOW_PUBLIC_PRICES = false;

export const BRAND = {
  name: 'Websters',
  legalName: 'Websters (Pty) Ltd',
  slogan: 'Crafting Success Stories, One Page at a Time!',
  green: '#006738',
  greenDark: '#00542e',
  phoneDisplay: '(+268) 2404 2560 / 2242',
  phoneHref: 'tel:+26824042560',
  email: 'info@webstersbooks.co.sz',
  facebook: 'https://www.facebook.com/Webstersbookshop',
};

export const TOWNS = ['Mbabane', 'Manzini', 'Siteki', 'Buhleni', 'Nhlangano'];

export const DEPARTMENTS = [
  {
    slug: 'books',
    kicker: '01 · LITERATURE & CURRICULUM',
    title: 'BOOKS',
    icon: '/assets/img/icons/cat1.png',
    subtitle: 'School textbooks, Cambridge & IGCSE, fiction, non-fiction, and children’s stories.',
    detail: 'Curated for Eswatini learners, educators, professionals, and lifelong readers.',
    accent: '#006738',
    surface: '#ffffff',
  },
  {
    slug: 'stationery',
    kicker: '02 · WRITING & OFFICE',
    title: 'STATIONERY',
    icon: '/assets/img/icons/stationery.png',
    subtitle: 'Notebooks, writing instruments, filing systems, art supplies, and office essentials.',
    detail: 'Trusted everyday brands for classrooms, studios, and executive desks.',
    accent: '#006738',
    surface: '#e2f1f0',
  },
  {
    slug: 'science-equipment',
    kicker: '03 · LABORATORY & STEM',
    title: 'SCIENCE EQUIPMENT',
    icon: '/assets/img/icons/microscope.png',
    subtitle: 'Laboratory glassware, microscopes, biology kits, physics & chemistry apparatus.',
    detail: 'Precision instruments supporting practical science across schools and colleges.',
    accent: '#00827d',
    surface: '#edf0f7',
  },
  {
    slug: 'educational-aids',
    kicker: '04 · TEACHING & DISCOVERY',
    title: 'EDUCATIONAL AIDS',
    icon: '/assets/img/icons/blocks.png',
    subtitle: 'Early childhood learning tools, classroom charts, STEM kits, and educational games.',
    detail: 'Hands-on resources designed to make complex ideas tangible and engaging.',
    accent: '#006738',
    surface: '#f6f1e9',
  },
];

export const PROMO_BANNERS = [
  {
    id: 'siyacatfuta',
    image: '/assets/img/banners/banner1.png',
    alt: 'Siyacatfuta — 40 Readers, 20 Charts, Anthology of Stories, Teacher’s Guide',
    query: 'Siyacatfuta',
  },
  {
    id: 'revised-titles',
    image: '/assets/img/banners/banner2.png',
    alt: 'Three Exciting Revised Titles Now Available — Prism Alive & History Awake',
    query: 'Cambridge',
  },
];

export const TRUST_PILLARS = [
  { title: 'On-time Delivery', detail: 'Reliable branch & institutional fulfilment' },
  { title: 'Guaranteed Customer Satisfaction', detail: 'Dedicated support across Eswatini' },
  { title: 'Top Quality Products & Services', detail: 'Trusted global publishers & makers' },
  { title: 'Affordable & Competitive Prices', detail: 'Value for learners, schools & offices' },
];

export const QUICK_CATEGORIES = [
  { id: 'new-arrivals', label: 'New Arrivals', type: 'badge', badgeText: 'new', badgeColor: '#eb3c1a', target: '#latest-arrivals' },
  { id: 'bestsellers', label: 'Bestsellers', type: 'badge', badgeText: 'sale', badgeColor: '#01a49e', target: '#popular-books' },
  { id: 'school-books', label: 'School Books', icon: '/assets/img/icons/cat1.png', catSlug: 'educational', fallbackQuery: 'Grade' },
  { id: 'back-to-school', label: 'Back to School', icon: '/assets/img/icons/back-to-school.png', catSlug: 'school-supplies', fallbackQuery: '' },
  { id: 'stationery', label: 'Stationery', icon: '/assets/img/icons/stationery.png', catSlug: 'stationery', fallbackQuery: '' },
  { id: 'kids-books', label: 'Kids Books', icon: '/assets/img/icons/baby-book.png', catSlug: 'childrens-fiction', fallbackQuery: '' },
  { id: 'science-equipment', label: 'Science Equipment', icon: '/assets/img/icons/microscope.png', catSlug: 'science-equipment', fallbackQuery: '' },
  { id: 'office-equipment', label: 'Office Equipment', icon: '/assets/img/icons/notes.png', catSlug: 'office-supplies', fallbackQuery: '' },
  { id: 'art-supplies', label: 'Art Supplies', icon: '/assets/img/icons/art-studies.png', catSlug: 'art-supplies', fallbackQuery: '' },
  { id: 'games-puzzles', label: 'Games and Puzzles', icon: '/assets/img/icons/blocks.png', catSlug: 'games-and-educational-puzzles', fallbackQuery: '' },
];

export const ABOUT_IMAGES = [
  { src: '/assets/img/about/about2.jpg', alt: 'Websters Books & Stationery store interior' },
  { src: '/assets/img/about/about3.jpg', alt: 'Websters educational and literary collection' },
];

export const ABOUT_DATA = {
  headline: 'Rooted in humble beginnings. Built for Eswatini’s future.',
  intro:
    'We at Websters (Pty) Limited have had very humble beginnings. Over the years, we have taken both small and large steps to evolve into a Books and Stationery retail company that aspires to be among the best in the business. Yet our humble beginnings ensure that no matter how high we reach, our feet are always on the ground.',
  vision:
    'To have a solution for every requirement in terms of Books and Stationery supplies. To give complete customer satisfaction through the supply of Quality Products at Competitive Prices at a Convenient Time.',
  mission:
    'To provide quality but affordable Books, Stationery and other Accessories for education, offices, entertainment, self-development and spiritual wellbeing by adopting best practices and developing appropriate distribution channels to reach our wide clientele base.',
  quality:
    'Quality is an unstoppable journey. Our commitment is to provide quality products and services, back to back to our valued clients — managing customer demands, satisfaction, and preferences with full commitment, loyalty, and teamwork.',
  values: [
    { name: 'Innovation', detail: 'Constantly improving our work and adopting the latest technology.' },
    { name: 'Integrity', detail: 'Treasuring reliability, upholding honesty, and practising best business ethics.' },
    { name: 'Relationship', detail: 'Working with employees and customers with discipline and respect for long-term partnerships.' },
    { name: 'Trust', detail: 'Believing that trust and respect are essential for teamwork.' },
    { name: 'Value People', detail: 'Valuing every member of our team and encouraging their development.' },
    { name: 'Excellence', detail: 'Striving to excel in every detail.' },
    { name: 'Passion', detail: 'Bringing genuine passion to everything we do.' },
    { name: 'Service', detail: 'Understanding, determining, and delivering what customers want with professionalism.' },
    { name: 'Corporate Social Responsibility', detail: 'Integrating social and environmental care into our communities.' },
    { name: 'Equal Opportunity', detail: 'Treating employees and customers fairly and with respect.' },
  ],
  advantages: [
    'Affordable and competitive prices',
    'Excellent quality products and services',
    'Efficient teamwork across branches',
    'Transparent and honest business ethics',
    'Timely delivery mechanisms',
    'Permanent customer satisfaction focus',
    'Ability to adapt to changing customer demands',
  ],
};

export const PUBLISHERS = [
  { name: 'Cambridge University Press', focus: 'IGCSE, O-Level & academic textbooks', query: 'Cambridge', image: '/assets/img/publishers/cambridge.png' },
  { name: 'Oxford University Press', focus: 'School, college & reference titles', query: 'Oxford', image: '/assets/img/publishers/oxford.png' },
  { name: 'Macmillan', focus: 'Curriculum & Eswatini school readers', query: 'Macmillan', image: '/assets/img/publishers/macmillan.png' },
  { name: 'Pearson', focus: 'Higher education & professional texts', query: 'Pearson', image: '/assets/img/publishers/pearson.png' },
  { name: 'Marshall Cavendish', focus: 'Educational, reference & international titles', query: 'Marshall Cavendish', image: null },
  { name: 'Penguin', focus: 'Global fiction, classics & non-fiction', query: 'Penguin', image: '/assets/img/publishers/penguin.png' },
  { name: 'HarperCollins', focus: 'Bestsellers, reference & children’s books', query: 'HarperCollins', image: '/assets/img/publishers/harper-collins.png' },
  { name: 'Hodder Education', focus: 'Secondary & exam preparation', query: 'Hodder', image: '/assets/img/publishers/hodder.jpg' },
  { name: 'Pan Macmillan', focus: 'Contemporary fiction & biography', query: 'Pan Macmillan', image: '/assets/img/publishers/pan-macmillan.png' },
  { name: 'DK', focus: 'Illustrated reference & visual learning', query: 'DK', image: '/assets/img/publishers/dk.png' },
  { name: 'Ladybird', focus: 'Early readers & children’s stories', query: 'Ladybird', image: '/assets/img/publishers/ladybird.svg' },
  { name: 'Bible Society', focus: 'Scripture & spiritual editions', query: 'Bible', image: '/assets/img/publishers/bible-society.png' },
  { name: 'Imisebe', focus: 'Local & regional educational publishing', query: 'Imisebe', image: '/assets/img/publishers/imisebe.jpg' },
  { name: 'Struik', focus: 'Southern African nature, culture & reference', query: 'Struik', image: '/assets/img/publishers/struik.png' },
  { name: 'Rich Dad', focus: 'Financial literacy & entrepreneurship', query: 'Rich Dad', image: '/assets/img/publishers/rich-dad.png' },
  { name: 'Corgi', focus: 'Popular fiction & paperbacks', query: 'Corgi', image: '/assets/img/publishers/corgi.jpg' },
  { name: 'R.I.C. Publications', focus: 'Classroom & teacher resources', query: 'R.I.C.', image: '/assets/img/publishers/ric.png' },
  { name: 'Sphere', focus: 'Contemporary fiction & thrillers', query: 'Sphere', image: '/assets/img/publishers/sphere.png' },
  { name: 'Trumpeter', focus: 'Mindfulness & personal growth', query: 'Trumpeter', image: '/assets/img/publishers/trumpeter.png' },
];

export const STATIONERY_SLIDESHOW = [
  {
    id: 'st-journals',
    title: 'Journals A4 / A5 / A6',
    category: 'Notebooks and Journals',
    description: 'Executive and student hardbound journals for school, office, and daily planning.',
    image: '/assets/img/stationery/office-supplies/journals.jpg',
    query: 'Notebook',
  },
  {
    id: 'st-calculators',
    title: 'Scientific & Desktop Calculators',
    category: 'Mathematical Instruments',
    description: 'Casio & Sharp calculators approved for secondary and tertiary examinations.',
    image: '/assets/img/stationery/school-stationery/calculators.jpg',
    query: 'Calculator',
  },
  {
    id: 'st-maths-sets',
    title: 'Mathematical Instrument Sets',
    category: 'School Supplies',
    description: 'Complete Oxford & Croxley geometry sets for learners across all grades.',
    image: '/assets/img/stationery/school-stationery/maths-sets.jpg',
    query: 'Maths',
  },
  {
    id: 'st-pens',
    title: 'Pens — BIC, Pentel, Pilot & Parker',
    category: 'Writing Instruments',
    description: 'Everyday ballpoints, gel pens, fineliners, and executive gift pens.',
    image: '/assets/img/stationery/school-stationery/pens.webp',
    query: 'Pen',
  },
  {
    id: 'st-whiteboards',
    title: 'Magnetic & Non-Magnetic Whiteboards',
    category: 'Office Supplies',
    description: 'Classroom and boardroom whiteboards, markers, and presentation accessories.',
    image: '/assets/img/stationery/office-supplies/Whiteboards.jpg',
    query: 'Whiteboard',
  },
  {
    id: 'st-exercise',
    title: 'Exercise Books — A4 / A5 / A6',
    category: 'Paper Products',
    description: 'Ruled, quad, and unruled exercise books for primary and high school lists.',
    image: '/assets/img/stationery/school-stationery/exercise-books.jpg',
    query: 'Exercise',
  },
];

export const STATIONERY_BRANDS = [
  { name: 'Artline', image: '/assets/img/brands/artline.jpg' },
  { name: 'Bantex', image: '/assets/img/brands/bantex.jpg' },
  { name: 'BIC', image: '/assets/img/brands/bic.jpg' },
  { name: 'Bostik', image: '/assets/img/brands/bostik.jpg' },
  { name: 'Casio', image: '/assets/img/brands/casio.jpg' },
  { name: 'Croxley', image: '/assets/img/brands/croxley.jpg' },
  { name: 'Deli', image: '/assets/img/brands/deli.png' },
  { name: 'Donau', image: '/assets/img/brands/donau.jpg' },
  { name: 'Fellowes', image: '/assets/img/brands/fellowes.jpg' },
  { name: 'Foska', image: '/assets/img/brands/foska.jpg' },
  { name: 'Lion Brand', image: '/assets/img/brands/lion_brand.png' },
  { name: 'Maped', image: '/assets/img/brands/maped.jpg' },
  { name: 'Nexx', image: '/assets/img/brands/nexx.jpg' },
  { name: 'Oxford', image: '/assets/img/brands/oxford.png' },
  { name: 'Parker', image: '/assets/img/brands/parker.jpg' },
  { name: 'Parrot', image: '/assets/img/brands/parrot.jpg' },
  { name: 'Penflex', image: '/assets/img/brands/penflex.jpg' },
  { name: 'Pentel', image: '/assets/img/brands/pentel.jpg' },
  { name: 'Pilot', image: '/assets/img/brands/pilot.jpg' },
  { name: 'Pritt', image: '/assets/img/brands/pritt.jpg' },
  { name: 'Rexel', image: '/assets/img/brands/rexel.jpg' },
  { name: 'Rolfes', image: '/assets/img/brands/rolfes.jpg' },
  { name: 'Sharp', image: '/assets/img/brands/sharp.jpg' },
  { name: 'Smart Copy', image: '/assets/img/brands/smart-copy1.jpg' },
  { name: 'Stabilo', image: '/assets/img/brands/stabilo.jpg' },
  { name: 'Staedtler', image: '/assets/img/brands/staedtler.jpg' },
  { name: 'Tower', image: '/assets/img/brands/tower.jpg' },
  { name: 'SDS', image: '/assets/img/brands/sds.png' },
  { name: 'Treeline', image: '/assets/img/brands/treeline.jpg' },
  { name: 'Typek', image: '/assets/img/brands/typek.jpg' },
  { name: 'Yidu', image: '/assets/img/brands/yidu.jpeg' },
];
