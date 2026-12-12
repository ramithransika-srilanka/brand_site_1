// The product catalog. Prices are whole Sri Lankan rupees (LKR). The server
// always prices an order from this list, never from what the browser sends.

export const CURRENCY = "LKR";

export const PRODUCTS = [
  {
    slug: "gentle-face-wash",
    sku: "LG-FW-150",
    name: "Gentle Face Wash",
    size: "150 ml",
    price: 3450,
    category: "Cleanse",
    tagline: "A soft, low-pH gel that cleans without the tight feeling.",
    description:
      "Our everyday cleanser lifts sunscreen, sweat and city air in one pass, then rinses clean. Centella and rice water calm the skin while a gentle amino-acid base keeps its barrier intact, so your face feels soft, never squeaky.",
    benefits: ["Removes sunscreen and light makeup", "pH 5.5, fragrance free", "Suits every skin type, even sensitive"],
    ingredients: [
      ["Centella asiatica (gotu kola)", "Soothes redness and supports repair."],
      ["Fermented rice water", "Brightens and softens."],
      ["Amino-acid cleansers", "Clean gently without stripping."],
    ],
    howTo: "Morning and night, massage one pump onto damp skin for 30 seconds, then rinse with lukewarm water.",
    image: "gentle-face-wash",
    accent: "#F2C6BF",
  },
  {
    slug: "vitamin-c-glow-serum",
    sku: "LG-VC-30",
    name: "Vitamin C Glow Serum",
    size: "30 ml",
    price: 6900,
    category: "Treat",
    tagline: "A light serum that brightens dull skin and evens out tone.",
    description:
      "A stable 10% vitamin C, paired with niacinamide and Ceylon turmeric, fades dark spots and gives back the glow that heat and sun take away. It sinks in within seconds and layers under sunscreen without pilling.",
    benefits: ["Visibly brighter in four weeks", "Fades dark spots and post-acne marks", "Light, non-sticky texture for humid days"],
    ingredients: [
      ["10% ethyl ascorbic acid", "A stable vitamin C that brightens."],
      ["2% niacinamide", "Evens tone and refines pores."],
      ["Ceylon turmeric extract", "An antioxidant from Sri Lankan farms."],
    ],
    howTo: "Each morning after cleansing, press three to four drops into your face and neck. Follow with Daily Sunscreen SPF 50.",
    image: "vitamin-c-glow-serum",
    accent: "#F6C9A4",
  },
  {
    slug: "daily-sunscreen-spf50",
    sku: "LG-SS-50",
    name: "Daily Sunscreen SPF 50",
    size: "50 ml",
    price: 4250,
    category: "Protect",
    tagline: "Weightless SPF 50 PA++++ made for tropical sun.",
    description:
      "Broad-spectrum protection that disappears into the skin with no white cast and no greasy shine, even in Colombo humidity. Sweat resistant for 80 minutes, with hyaluronic acid to keep skin comfortable all day.",
    benefits: ["SPF 50, PA++++ broad spectrum", "No white cast on any skin tone", "Matte, makeup-friendly finish"],
    ingredients: [
      ["Modern UV filters", "High UVA and UVB protection."],
      ["Hyaluronic acid", "Light hydration that lasts."],
      ["Green tea extract", "Antioxidant defence against pollution."],
    ],
    howTo: "As the last step of your morning routine, apply two finger-lengths to face and neck. Reapply every two hours outdoors.",
    image: "daily-sunscreen-spf50",
    accent: "#F2C6BF",
  },
  {
    slug: "velvet-lip-tint",
    sku: "LG-LT-06",
    name: "Velvet Lip Tint",
    size: "6 ml · Rose Petal",
    price: 2950,
    category: "Colour",
    tagline: "A blurred, buildable rose tint with a soft velvet finish.",
    description:
      "One swipe gives a sheer wash of rose, two give a deeper, just-bitten flush. Rosehip oil and shea keep lips soft while the colour stays put through tea, lunch and long afternoons.",
    benefits: ["Buildable from sheer to rich", "Lasts up to eight hours", "Doubles as a cheek tint"],
    ingredients: [
      ["Rosehip oil", "Nourishes and softens."],
      ["Shea butter", "Keeps lips comfortable."],
      ["Vitamin E", "Protects from drying out."],
    ],
    howTo: "Dab onto the centre of your lips and blend outwards with a fingertip. Layer for more colour.",
    image: "velvet-lip-tint",
    accent: "#E7A3A6",
  },
  {
    slug: "daily-glow-ritual",
    sku: "LG-SET-03",
    name: "The Daily Glow Ritual",
    size: "Set of 3",
    price: 12900,
    compareAt: 14600,
    category: "Sets",
    tagline: "Cleanse, brighten, protect. Our three essentials together.",
    description:
      "Everything a simple morning routine needs: Gentle Face Wash, Vitamin C Glow Serum and Daily Sunscreen SPF 50, in full sizes, packed in a recycled gift box. You save LKR 1,700 against buying them one by one.",
    benefits: ["Three full-size products", "Save LKR 1,700", "Arrives in a recycled gift box"],
    ingredients: [
      ["Gentle Face Wash, 150 ml", "Step 1: cleanse."],
      ["Vitamin C Glow Serum, 30 ml", "Step 2: brighten."],
      ["Daily Sunscreen SPF 50, 50 ml", "Step 3: protect."],
    ],
    howTo: "Every morning: cleanse, press in three drops of serum, then finish with sunscreen. At night, cleanse only.",
    image: "daily-glow-ritual",
    accent: "#DDE3D3",
  },
];

const BY_SLUG = new Map(PRODUCTS.map((p) => [p.slug, p]));

export function getProduct(slug) {
  return BY_SLUG.get(String(slug || "")) || null;
}

export function publicProduct(p) {
  return {
    ...p,
    images: {
      large: `/assets/img/products/${p.image}-1200.webp`,
      small: `/assets/img/products/${p.image}-600.webp`,
    },
  };
}
