const coreLinks = [
  { title: "GNDEC Main Website", url: "https://www.gndec.ac.in", category: "Academic" },
  { title: "GNDEC ERP", url: "https://erp.gndec.ac.in", category: "Utility" },
  { title: "ChatGPT", url: "https://chatgpt.com", category: "Utility" },
  { title: "Google", url: "https://google.com", category: "Utility" },
  { title: "Central Library", url: "https://gndec.ac.in/library/", category: "Library" },
  { title: "Digital Library (Knimbus)", url: "https://gndec.knimbus.com", category: "Library" },

  { title: "CSE Department", url: "https://cse.gndec.ac.in", category: "Departments" },
  { title: "ECE Department", url: "https://ece.gndec.ac.in", category: "Departments" },
  { title: "Electrical Engineering", url: "https://ee.gndec.ac.in", category: "Departments" },
  { title: "Mechanical Engineering", url: "https://me.gndec.ac.in", category: "Departments" },
  { title: "Civil Engineering", url: "https://ce.gndec.ac.in", category: "Departments" },
  { title: "Information Technology", url: "https://it.gndec.ac.in", category: "Departments" },
  { title: "Applied Sciences", url: "https://apsc.gndec.ac.in", category: "Departments" },
  { title: "Architecture", url: "https://architecture.gndec.ac.in", category: "Departments" }
];

const storageKey = "gndecHubCustomLinksV1";
const searchInput = document.getElementById("searchInput");
const linksGrid = document.getElementById("linksGrid");
const filtersWrap = document.getElementById("categoryFilters");
const customLinkForm = document.getElementById("customLinkForm");
const customTitle = document.getElementById("customTitle");
const customUrl = document.getElementById("customUrl");
const customCategory = document.getElementById("customCategory");
const siteCount = document.getElementById("siteCount");
const resultsMeta = document.getElementById("resultsMeta");
const cardTemplate = document.getElementById("linkCardTemplate");

let activeCategory = "All";
let customLinks = loadCustomLinks();

function loadCustomLinks() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistCustomLinks() {
  localStorage.setItem(storageKey, JSON.stringify(customLinks));
}

function allLinks() {
  const user = customLinks.map((link) => ({ ...link, isCustom: true }));
  return [...coreLinks, ...user];
}

function categories() {
  const cats = new Set(["All"]);
  for (const link of allLinks()) cats.add(link.category);
  return [...cats];
}

function normalized(text) {
  return (text || "").toLowerCase().trim();
}

function filteredLinks() {
  const q = normalized(searchInput.value);
  return allLinks().filter((link) => {
    const inCategory = activeCategory === "All" || link.category === activeCategory;
    const matchesQuery =
      !q ||
      normalized(link.title).includes(q) ||
      normalized(link.url).includes(q) ||
      normalized(link.category).includes(q);
    return inCategory && matchesQuery;
  });
}

function renderFilters() {
  filtersWrap.innerHTML = "";
  for (const category of categories()) {
    const button = document.createElement("button");
    button.className = `chip ${category === activeCategory ? "active" : ""}`;
    button.type = "button";
    button.textContent = category;
    button.addEventListener("click", () => {
      activeCategory = category;
      renderFilters();
      renderLinks();
    });
    filtersWrap.appendChild(button);
  }
}

function makeDeleteAction(button, link) {
  if (!link.isCustom) {
    button.remove();
    return;
  }
  button.addEventListener("click", () => {
    customLinks = customLinks.filter(
      (item) => !(item.title === link.title && item.url === link.url && item.category === link.category)
    );
    persistCustomLinks();
    renderFilters();
    renderLinks();
  });
}

function renderLinks() {
  linksGrid.innerHTML = "";
  const links = filteredLinks();

  for (const link of links) {
    const node = cardTemplate.content.cloneNode(true);
    const card = node.querySelector(".link-card");
    if (link.isCustom) card.classList.add("custom");

    node.querySelector(".pill").textContent = link.category;
    node.querySelector("h3").textContent = link.title;
    node.querySelector(".url").textContent = link.url;

    const openBtn = node.querySelector("a");
    openBtn.href = link.url;

    makeDeleteAction(node.querySelector(".delete-btn"), link);
    linksGrid.appendChild(node);
  }

  siteCount.textContent = `${allLinks().length} Links`;
  resultsMeta.textContent = `${links.length} shown`;
}

function sanitizeUrl(url) {
  const trimmed = url.trim();
  if (!trimmed) return "";
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

customLinkForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = customTitle.value.trim();
  const url = sanitizeUrl(customUrl.value);
  const category = customCategory.value;

  if (!title || !url) return;

  customLinks.push({ title, url, category });
  persistCustomLinks();

  customLinkForm.reset();
  customCategory.value = "Custom";
  renderFilters();
  renderLinks();
});

searchInput.addEventListener("input", renderLinks);

renderFilters();
renderLinks();
