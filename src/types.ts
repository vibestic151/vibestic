export const CATEGORIES = [
  "Aesthetic Stickers", "Anime Stickers", "Gaming Stickers", "Funny Stickers",
  "Cute Stickers", "Motivational Stickers", "Laptop Stickers", "Waterproof Stickers"
] as const;
export type Category = typeof CATEGORIES[number];
export type Product = {
  id: string; title: string; description: string; category: Category;
  images: string[]; mrp: number; sellingPrice?: number; stock: number;
  material?: string; sizeInfo?: string; tags: string[]; published: boolean;
  visible?: boolean; collection?: 1 | 2; createdAt?: number;
};
export const money = (n: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
}).format(n);
