export function normalizeSearchText(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("fa");
}

export function matchesDiscoveryFilters({
  query = "",
  author = "all",
  activeCategory = "all",
  cardAuthor = "",
  categories = [],
  searchableText = ""
} = {}) {
  const normalizedQuery = normalizeSearchText(query);
  const normalizedContent = normalizeSearchText(searchableText);
  const matchesQuery = !normalizedQuery || normalizedContent.includes(normalizedQuery);
  const matchesAuthor = author === "all" || cardAuthor === author;
  const matchesCategory = activeCategory === "all" || categories.includes(activeCategory);
  return matchesQuery && matchesAuthor && matchesCategory;
}
