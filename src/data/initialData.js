export const AVAILABLE_COLORS = [
  { name: 'أبيض عاجي', hex: '#F8F6F2' },
  { name: 'رملي', hex: '#D8C3A5' },
  { name: 'فيروزي', hex: '#006A63' },
  { name: 'أسود', hex: '#261814' },
  { name: 'برتقالي', hex: '#FF610C' },
];

export const CATEGORY_LABELS = {
  clothes: 'ملابس',
  bijoux: 'مجوهرات',
};

export const INITIAL_HERO_SETTINGS = {
  visible: true,
  badge: 'صنع في تونس',
  title: 'أزياء ومجوهرات تونسية بلمسة عصرية',
  subtitle: 'تشكيلة مختارة من الكتان التونسي الطبيعي والحلي المصنوعة يدوياً لتناسب إطلالتك اليومية.',
  image: '/images/hero_tunisian_boutique.jpg',
};

export const INITIAL_PRODUCTS = [
  {
    id: '1',
    name: 'تونيك كتان مطرز',
    category: 'clothes',
    price: 145,
    originalPrice: 180,
    discount: 20,
    rating: 4.8,
    reviewCount: 24,
    stock: 14,
    image: '/images/prod_linen_tunic.jpg',
    subImages: [
      '/images/prod_tunic_detail_1.jpg',
      '/images/prod_tunic_detail_2.jpg',
      '/images/prod_tunic_detail_3.jpg',
    ],
    description:
      'تونيك صيفي من الكتان التونسي الطبيعي بتطريز تقليدي خفيف على الياقة، مناسب للإطلالات اليومية المريحة.',
    colors: [
      { name: 'أبيض عاجي', hex: '#F8F6F2', image: '/images/prod_linen_tunic.jpg' },
      { name: 'رملي', hex: '#D8C3A5', image: '/images/prod_tunic_detail_2.jpg' },
      { name: 'فيروزي', hex: '#006A63', image: '/images/prod_tunic_detail_3.jpg' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: '2',
    name: 'سترة كتان رملي',
    category: 'clothes',
    price: 220,
    originalPrice: null,
    discount: 0,
    rating: 4.9,
    reviewCount: 18,
    stock: 8,
    image: '/images/prod_blazer_sand.jpg',
    subImages: [
      '/images/prod_blazer_sand.jpg',
      '/images/prod_tunic_detail_2.jpg',
      '/images/prod_tunic_detail_3.jpg',
    ],
    description:
      'سترة أنيقة من الكتان التونسي الفاخر بلون رملي دافئ وقصّة عصرية مريحة تناسب العمل والمناسبات.',
    colors: [
      { name: 'رملي', hex: '#D8C3A5', image: '/images/prod_blazer_sand.jpg' },
      { name: 'أبيض عاجي', hex: '#F8F6F2', image: '/images/prod_tunic_detail_2.jpg' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: '3',
    name: 'قفطان قطني فيروزي',
    category: 'clothes',
    price: 185,
    originalPrice: 218,
    discount: 15,
    rating: 4.7,
    reviewCount: 15,
    stock: 11,
    image: '/images/prod_kaftan_teal.jpg',
    subImages: [
      '/images/prod_kaftan_teal.jpg',
      '/images/prod_tunic_detail_1.jpg',
      '/images/prod_tunic_detail_3.jpg',
    ],
    description:
      'قفطان من القطن التونسي الناعم بلون فيروزي مستوحى من الساحل المتوسطي مع لمسات تطريز يدوية.',
    colors: [
      { name: 'فيروزي', hex: '#006A63', image: '/images/prod_kaftan_teal.jpg' },
      { name: 'أبيض عاجي', hex: '#F8F6F2', image: '/images/prod_tunic_detail_1.jpg' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
  },
  {
    id: '4',
    name: 'سوار نحاسي مطروق',
    category: 'bijoux',
    price: 75,
    originalPrice: null,
    discount: 0,
    rating: 4.6,
    reviewCount: 31,
    stock: 20,
    image: '/images/prod_cuff_gold.jpg',
    subImages: [
      '/images/prod_cuff_gold.jpg',
      '/images/prod_earrings_pearl.jpg',
      '/images/prod_necklace_coin.jpg',
    ],
    description:
      'سوار يدوي الصنع من النحاس المطروق بلمسة ذهبية دافئة، قابل للتعديل ليناسب مختلف المقاسات.',
    colors: [{ name: 'رملي', hex: '#D8C3A5', image: '/images/prod_cuff_gold.jpg' }],
    sizes: ['مقاس موحد'],
  },
  {
    id: '5',
    name: 'أقراط لؤلؤ متوسطي',
    category: 'bijoux',
    price: 60,
    originalPrice: 68,
    discount: 12,
    rating: 4.9,
    reviewCount: 27,
    stock: 16,
    image: '/images/prod_earrings_pearl.jpg',
    subImages: [
      '/images/prod_earrings_pearl.jpg',
      '/images/prod_cuff_gold.jpg',
      '/images/prod_necklace_coin.jpg',
    ],
    description:
      'أقراط أنيقة مرصعة بلؤلؤ متوسطي طبيعي مع إطار نحاسي مطلي بالذهب الخفيف لإطلالة متألقة.',
    colors: [{ name: 'أبيض عاجي', hex: '#F8F6F2', image: '/images/prod_earrings_pearl.jpg' }],
    sizes: ['مقاس موحد'],
  },
  {
    id: '6',
    name: 'قلادة قرطاج الذهبية',
    category: 'bijoux',
    price: 95,
    originalPrice: null,
    discount: 0,
    rating: 4.8,
    reviewCount: 19,
    stock: 9,
    image: '/images/prod_necklace_coin.jpg',
    subImages: [
      '/images/prod_necklace_coin.jpg',
      '/images/prod_cuff_gold.jpg',
      '/images/prod_earrings_pearl.jpg',
    ],
    description:
      'قلادة مستوحاة من القطع الأثرية القرطاجية، مصاغة يدوياً بدقة عالية لإطلالة راقية.',
    colors: [{ name: 'رملي', hex: '#D8C3A5', image: '/images/prod_necklace_coin.jpg' }],
    sizes: ['مقاس موحد'],
  },
];

export const INITIAL_CART_ITEMS = [
  {
    key: '1-أبيض عاجي-M',
    productId: '1',
    name: 'تونيك كتان مطرز',
    category: 'clothes',
    price: 145,
    image: '/images/prod_linen_tunic.jpg',
    color: 'أبيض عاجي',
    size: 'M',
    qty: 1,
  },
  {
    key: '4-رملي-مقاس موحد',
    productId: '4',
    name: 'سوار نحاسي مطروق',
    category: 'bijoux',
    price: 75,
    image: '/images/prod_cuff_gold.jpg',
    color: 'رملي',
    size: 'مقاس موحد',
    qty: 1,
  },
];

export const SHIPPING_FEE = 7;

