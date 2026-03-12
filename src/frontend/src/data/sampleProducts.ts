import type { Product } from "../backend";

export const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1n,
    name: "Venetian Cap-Toe Oxford",
    description:
      "Handcrafted in full-grain burgundy calfskin, this cap-toe Oxford is the pinnacle of formal footwear. Blake-stitched construction ensures flexibility, while the leather-lined interior molds to your foot over time.",
    price: 28900n,
    category: "Oxford",
    featured: true,
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"],
    stock: 24n,
    imageUrl: "/assets/generated/shoe-oxford-burgundy.dim_600x600.jpg",
  },
  {
    id: 2n,
    name: "Savile Row Derby Classic",
    description:
      "Inspired by Savile Row tailoring traditions, this open-laced Derby in polished black calfskin pairs effortlessly with boardroom attire. The Goodyear-welted sole guarantees decades of resoleable wear.",
    price: 24500n,
    category: "Derby",
    featured: true,
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"],
    stock: 18n,
    imageUrl: "/assets/generated/shoe-derby-black.dim_600x600.jpg",
  },
  {
    id: 3n,
    name: "Milano Penny Loafer",
    description:
      "A cognac suede penny loafer that bridges the gap between business and leisure. Slip-on convenience meets Italian elegance, featuring a leather-wrapped heel counter and cushioned insole.",
    price: 19900n,
    category: "Loafer",
    featured: true,
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11"],
    stock: 30n,
    imageUrl: "/assets/generated/shoe-loafer-cognac.dim_600x600.jpg",
  },
  {
    id: 4n,
    name: "Mayfair Double Monk Strap",
    description:
      "Two brushed-gold buckles define this navy suede monk strap, a statement piece for the discerning executive. The double-buckle silhouette commands attention in any conference room or evening event.",
    price: 32000n,
    category: "Monk Strap",
    featured: true,
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"],
    stock: 12n,
    imageUrl: "/assets/generated/shoe-monk-navy.dim_600x600.jpg",
  },
  {
    id: 5n,
    name: "Kensington Chelsea Boot",
    description:
      "Sleek black Chelsea boots cut from water-resistant leather with elastic side gussets for easy wear. Versatile enough for client meetings by day and dinner reservations by night.",
    price: 26500n,
    category: "Chelsea Boot",
    featured: false,
    sizes: ["7", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"],
    stock: 20n,
    imageUrl: "/assets/generated/shoe-chelsea-black.dim_600x600.jpg",
  },
  {
    id: 6n,
    name: "Boulevard Dress Sneaker",
    description:
      "Where boardroom polish meets weekend ease. This premium white leather sneaker features a micro-perforated upper, minimalist silver eyelets, and a sculpted crepe-inspired sole that pairs with suits and chinos alike.",
    price: 17500n,
    category: "Sneaker",
    featured: false,
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"],
    stock: 35n,
    imageUrl: "/assets/generated/shoe-sneaker-white.dim_600x600.jpg",
  },
  {
    id: 7n,
    name: "Aldwych Full Brogue Derby",
    description:
      "Chocolate brown full brogue Derby with intricate wing-tip perforations. Resoleable Dainite rubber sole provides grip without sacrificing the refined silhouette expected from a dress shoe of this caliber.",
    price: 22000n,
    category: "Derby",
    featured: false,
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11"],
    stock: 15n,
    imageUrl: "/assets/generated/shoe-derby-brown-brogue.dim_600x600.jpg",
  },
  {
    id: 8n,
    name: "Regent Street Oxford",
    description:
      "Our signature whole-cut Oxford crafted from a single piece of deep burgundy leather — no seams, no compromise. The seamless construction creates an unrivaled silhouette for black-tie occasions.",
    price: 38500n,
    category: "Oxford",
    featured: false,
    sizes: ["7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "12"],
    stock: 8n,
    imageUrl: "/assets/generated/shoe-oxford-burgundy.dim_600x600.jpg",
  },
];

export const CATEGORIES = [
  "Oxford",
  "Derby",
  "Loafer",
  "Monk Strap",
  "Chelsea Boot",
  "Sneaker",
];

export function formatPrice(priceCents: bigint): string {
  return `$${(Number(priceCents) / 100).toFixed(2)}`;
}

export function getProductImage(product: Product): string {
  if (product.imageBlob) {
    return product.imageBlob.getDirectURL();
  }
  if (product.imageUrl) {
    return product.imageUrl;
  }
  return "/assets/generated/shoe-oxford-burgundy.dim_600x600.jpg";
}
