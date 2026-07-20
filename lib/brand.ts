// Brand assets pulled from the sister demo (mtmn-digital/vithit-distribution):
// the real VITHIT logo, real pack-shot photos, and the per-flavour colour code
// that is that project's signature. Green stays Pulse's primary/action accent
// (see lib/theme.ts); these flavour colours are SKU *identity* only — dots and
// spines that let each SKU read distinctly at a glance.

export const VITHIT_LOGO = "/img/logos/vithit-logo.png";

/** One rationed colour per SKU. Stepped around the wheel so every dot is distinct. */
export const FLAVOUR_COLOR: Record<string, string> = {
  boost: "#E5195F", // berry magenta
  perform: "#E4322B", // red
  "rasp-watermelon": "#FF5C8A", // watermelon pink
  "grapefruit-lime": "#FF7E6B", // pink grapefruit coral
  "mango-pineapple": "#F5871F", // mango orange
  revive: "#FBB800", // citrus gold
  "lean-green": "#8DC63F", // lime
  detox: "#2FA84F", // green tea
  hydrater: "#00A9CE", // aqua
  kids: "#7A4FCF", // playful violet
};

export const flavourColor = (sku: string): string => FLAVOUR_COLOR[sku] ?? "#9C94AB";

/**
 * Real pack-shot per SKU, harvested to public/img/products. Undefined where the
 * brand has no matching shot (The Hydrater bottle, VITHIT Kids) — callers fall
 * back to the flavour dot.
 */
const PRODUCT_IMAGE: Record<string, string> = {
  boost: "/img/products/boost.jpg",
  perform: "/img/products/perform.jpg",
  detox: "/img/products/detox.jpg",
  revive: "/img/products/revive.jpg",
  "lean-green": "/img/products/lean-green.jpg",
  "rasp-watermelon": "/img/products/sparkling-raspberry-watermelon.jpg",
  "mango-pineapple": "/img/products/sparkling-mango-pineapple.jpg",
  "grapefruit-lime": "/img/products/sparkling-pink-grapefruit-lime.jpg",
};

export const productImage = (sku: string): string | undefined => PRODUCT_IMAGE[sku];
