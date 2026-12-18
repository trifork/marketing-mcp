import { loadBrand } from "@/brand/load-brand.server";
import { createLinkChecker, extractBrandLinks } from "@/health/links.server";

export const brand = loadBrand();
export const checkBrandLinks = createLinkChecker(extractBrandLinks([JSON.stringify(brand)]));
