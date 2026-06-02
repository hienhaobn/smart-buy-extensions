/**
 * Vietnamese filler words commonly used in e-commerce SEO slugs.
 * These add no search value and pollute cross-platform keyword matching.
 */
export const VIET_FILLER_WORDS = new Set([
  "thoáng",
  "khí",
  "thoải",
  "mái",
  "thoáng mát",
  "sang",
  "trọng",
  "thanh",
  "lịch",
  "cao",
  "cấp",
  "chính",
  "hãng",
  "chất",
  "lượng",
  "siêu",
  "bền",
  "đẹp",
  "hot",
  "mới",
  "nhất",
  "giá",
  "rẻ",
  "sale",
  "freeship",
  "free",
  "ship",
  "giảm",
  "sốc",
  "deal",
  "ưu",
  "đãi",
  "khuyến",
  "mãi",
  "bán",
  "chạy",
  "trơn",
  "basic",
  "nam",
  "tính",
  "nữ",
  "unisex",
  "hàng",
  "loại",
  "xịn",
  "sò",
  "trend",
  "hot trend",
  "mềm",
  "mịn",
  "mát",
  "dày",
  "mỏng",
  "nhẹ",
  "co",
  "giãn",
  "chống",
  "nắng",
  "thấm",
  "hút",
  "mồ",
  "hôi",
  "form",
  "rộng",
  "ôm",
  "body",
  "slim",
  "fit",
  "oversize",
  "phong",
  "cách",
  "thời",
  "trang",
  "công",
  "sở",
  "dạo",
  "phố",
  "i",
  "và",
  "của",
  "cho",
  "với",
  "từ",
  "các",
  "nhiều",
  "màu",
  "size",
  "sắc",
  "vải",
]);

export interface ExtractedKeywords {
  fullTitle: string;
  searchKeyword: string;
}

/**
 * Extract SHORT, RELEVANT keywords from a long e-commerce URL slug.
 * Strategy: keep product type + brand, discard SEO filler.
 */
export function extractSmartKeywords(rawSlug: string): ExtractedKeywords {
  const fullTitle = rawSlug;
  const words = rawSlug.split(/\s+/);
  const meaningfulWords: string[] = [];

  for (const word of words) {
    const lower = word.toLowerCase();
    if (VIET_FILLER_WORDS.has(lower)) continue;
    if (word.length <= 1) continue;
    meaningfulWords.push(word);
  }

  // Take first 6 meaningful words for search
  const searchKeyword = meaningfulWords.slice(0, 6).join(" ");

  return { fullTitle, searchKeyword };
}

/**
 * Extract product title from a Shopee URL slug
 */
export function extractTitleFromShopeeUrl(url: string): ExtractedKeywords {
  const slugMatch = url.match(/shopee\.vn\/([^?]*)-i\.\d+\.\d+/);
  if (slugMatch) {
    const rawSlug = decodeURIComponent(slugMatch[1])
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return extractSmartKeywords(rawSlug);
  }
  return { fullTitle: "", searchKeyword: "" };
}

/**
 * Extract product title from a Lazada URL slug
 */
export function extractTitleFromLazadaUrl(url: string): ExtractedKeywords {
  const slugMatch = url.match(/products\/(.*?)(?:-i\d|\.html|\?)/);
  if (slugMatch) {
    const rawSlug = decodeURIComponent(slugMatch[1])
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return extractSmartKeywords(rawSlug);
  }
  return { fullTitle: "", searchKeyword: "" };
}

/**
 * Extract product title from a Tiki URL slug
 */
export function extractTitleFromTikiUrl(url: string): ExtractedKeywords {
  const slugMatch = url.match(/tiki\.vn\/(.*?)(?:-p\d|\.html|\?)/);
  if (slugMatch) {
    const rawSlug = decodeURIComponent(slugMatch[1])
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return extractSmartKeywords(rawSlug);
  }
  return { fullTitle: "", searchKeyword: "" };
}

/**
 * Extract product title from a TikTok Shop URL
 */
export function extractTitleFromTikTokUrl(url: string): ExtractedKeywords {
  // TikTok Shop URLs might contain descriptive slug
  // e.g. https://www.tiktok.com/view/product/some-cool-product-p-17283928172
  const slugMatch = url.match(/product\/([a-zA-Z0-9-]*)(?:-p-\d+|\?)/);
  if (slugMatch && slugMatch[1]) {
    const rawSlug = decodeURIComponent(slugMatch[1])
      .replace(/-/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return extractSmartKeywords(rawSlug);
  }
  return { fullTitle: "Sản phẩm TikTok Shop", searchKeyword: "TikTok Shop" };
}

