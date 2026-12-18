const $ = (selector, root = document) => root.querySelector(selector);
const cards = [...document.querySelectorAll("[data-discover-card]")];
const searchInput = $("#discover-search");
const authorSelect = $("#discover-author");
const filtersRoot = $("#discover-filters");
const resultsCount = $("#discover-results-count");
const emptyState = $("#discover-empty");
const resetButton = $("#discover-reset");
const randomButton = $("#discover-random");

let activeCategory = "all";
let filteredCards = cards;

function normalize(value) {
  return String(value || "")
    .normalize("NFKC")
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("fa");
}

function makeFilterButton(value, label, selected = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "filter-chip" + (selected ? " is-selected" : "");
  button.dataset.category = value;
  button.textContent = label;
  button.setAttribute("aria-pressed", String(selected));
  return button;
}

function populateFilters() {
  const categories = [...new Set(cards.flatMap((card) =>
    (card.dataset.categories || "").split("|").filter(Boolean)
  ))].sort((a, b) => a.localeCompare(b, "fa"));

  filtersRoot.replaceChildren(makeFilterButton("all", "همه", true));
  categories.forEach((category) => filtersRoot.append(makeFilterButton(category, category)));

  const authors = [...new Set(cards.map((card) => card.dataset.author).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "fa"));
  authors.forEach((author) => {
    const option = document.createElement("option");
    option.value = author;
    option.textContent = author;
    authorSelect.append(option);
  });
}

function updateResetState() {
  const hasFilters = Boolean(normalize(searchInput.value)) ||
    authorSelect.value !== "all" || activeCategory !== "all";
  resetButton.disabled = !hasFilters;
}

function applyFilters() {
  const query = normalize(searchInput.value);
  const author = authorSelect.value;
  filteredCards = [];

  cards.forEach((card) => {
    const categories = (card.dataset.categories || "").split("|");
    const matchesQuery = !query || normalize(card.dataset.search).includes(query);
    const matchesAuthor = author === "all" || card.dataset.author === author;
    const matchesCategory = activeCategory === "all" || categories.includes(activeCategory);
    const matches = matchesQuery && matchesAuthor && matchesCategory;

    card.hidden = !matches;
    if (matches) {
      filteredCards.push(card);
      card.classList.remove("filter-enter");
      void card.offsetWidth;
      card.classList.add("filter-enter");
    }
  });

  resultsCount.textContent = `${filteredCards.length.toLocaleString("fa-IR")} نوشته`;
  emptyState.hidden = filteredCards.length > 0;
  randomButton.disabled = filteredCards.length === 0;
  updateResetState();
}

function setCategory(value) {
  activeCategory = value;
  filtersRoot.querySelectorAll("[data-category]").forEach((button) => {
    const selected = button.dataset.category === value;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  applyFilters();
}

function resetFilters() {
  searchInput.value = "";
  authorSelect.value = "all";
  setCategory("all");
  searchInput.focus();
}

function openRandomResult() {
  if (!filteredCards.length) return;
  const card = filteredCards[Math.floor(Math.random() * filteredCards.length)];
  const link = $(".tile-open", card);
  if (link) window.location.assign(link.href);
}

function setupMotion() {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;
  const targets = document.querySelectorAll(".motion-target, .discover-tile");
  if (!targets.length) return;

  document.body.classList.add("motion-ready");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -24px 0px" });

  targets.forEach((target) => {
    target.classList.add("motion-reveal");
    observer.observe(target);
  });
}

function init() {
  if (!cards.length) {
    resultsCount.textContent = "هنوز نوشته‌ای در دسترس نیست";
    emptyState.hidden = false;
    randomButton.disabled = true;
    return;
  }

  populateFilters();
  searchInput.addEventListener("input", applyFilters);
  authorSelect.addEventListener("change", applyFilters);
  filtersRoot.addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (button) setCategory(button.dataset.category);
  });
  resetButton.addEventListener("click", resetFilters);
  randomButton.addEventListener("click", openRandomResult);
  setupMotion();
  applyFilters();
}

init();
