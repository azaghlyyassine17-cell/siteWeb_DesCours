"use strict";

/* ---------- Données ----------
   type : "cours", "tp" ou "td".
   Pour réserver une ressource à une année ou un semestre, ajoutez
   annee: 1 et/ou semestre: 2. Sans ces champs, elle apparaît partout. */
const DRIVE = "https://drive.google.com/";
const RESSOURCES = [
  { title: "Cours d'algorithmique", annee: 1, semestre: 1, type: "cours", desc: "Introduction aux bases de données", icon: "book" },
  { title: "TP Programmation C", annee: 2, semestre: 1, type: "tp", desc: "TP 1 : les pointeurs et les structures", icon: "code" },
  {
    title: "Cours Mathématique pour IA", annee: 3, semestre: 1, type: "cours", desc: "Cours, SVD et statistique", icon: "math",
    lien: DRIVE + "drive/folders/1CPdE9cEE3inacJYpNBTFGhfddRbUZA92"
  },
  {
    title: "Cours Réseaux", annee: 3, semestre: 1, type: "cours", desc: "Le modèle OSI et TCP/IP", icon: "network",
    lien: DRIVE + "uc?export=download&id=1U0o7YIhIxfNhi6DMhYPeywmKyBe22__8"
  },
  {
    title: "TP Réseaux", annee: 3, semestre: 1, type: "tp", desc: "Routage statique et dynamique", icon: "network",
    lien: DRIVE + "drive/folders/1-OOlSeUIN-Uc19C58pOOdMDZ8WojpOcV"
  },
  { title: "TD Électronique", annee: 1, semestre: 1, type: "td", desc: "Circuits logiques combinatoires", icon: "chip" },
  {
    title: "Cours JavaScript", annee: 2, semestre: 1, type: "cours", desc: "Introduction, les bases et conception", icon: "code",
    lien: DRIVE + "drive/folders/1JN8_9_ExRuJpWWf_rD64lpFDicmFbrqu"
  },
  {
    title: "Cours Base de données", annee: 2, semestre: 2, type: "cours", desc: "Algèbre relationnelle et SQL", icon: "database",
    lien: DRIVE + "drive/folders/1L2Y2DIsNQo1GbpEfcmvgyiLAMHcau647"
  },
];
const TYPES = { cours: "Cours", tp: "TP", td: "TD" };

/* ---------- Icônes (SVG intégrées, aucune bibliothèque) ---------- */
const ICONS = {
  cap: "M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6",
  menu: "M4 6h16M4 12h16M4 18h16",
  seed: "M12 21v-9M12 12C12 8 9 6 4 6c0 4 3 6 8 6zM12 10c0-4 3-6 8-6 0 4-3 6-8 6z",
  layers: "M12 3l9 5-9 5-9-5zM3 13l9 5 9-5",
  book: "M4 5a2 2 0 012-2h14v16H6a2 2 0 00-2 2zM4 21V5",
  bookmark: "M6 3h12v18l-6-4-6 4z",
  search: "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4",
  open: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  download: "M12 3v12M7 10l5 5 5-5M4 21h16",
  back: "M19 12H5M11 6l-6 6 6 6",
  code: "M8 6l-6 6 6 6M16 6l6 6-6 6",
  math: "M18 5H6l7 7-7 7h12",
  network: "M9 3h6v5H9zM2 16h6v5H2zM16 16h6v5h-6zM12 8v4M5 16v-4h14v4",
  chip: "M6 6h12v12H6zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4",
  database: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
};
const icon = (name) => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const $ = (selector) => document.querySelector(selector);

function loadIcons() {
  const symbols = Object.entries(ICONS)
    .map(([name, d]) => `<symbol id="i-${name}" viewBox="0 0 24 24"><path d="${d}"/></symbol>`)
    .join("");
  document.body.insertAdjacentHTML("afterbegin", `<svg xmlns="http://www.w3.org/2000/svg" hidden>${symbols}</svg>`);
}

function initMenu() {
  const button = $(".menu-btn");
  const menu = $("#menu");
  const setOpen = (open) => {
    button.setAttribute("aria-expanded", open);
    menu.classList.toggle("open", open);
  };
  button.addEventListener("click", () => setOpen(!menu.classList.contains("open")));
  menu.addEventListener("click", (e) => e.target.closest("a") && setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("open")) { setOpen(false); button.focus(); }
  });
}

/* ---------- Paramètres d'URL ---------- */
function readParam(name, allowed) {
  const value = Number(new URLSearchParams(location.search).get(name));
  return allowed.includes(value) ? value : null;
}

function showInvalid(content) {
  $("#message").hidden = false;
  content.hidden = true;
}

function initSemestres(container) {
  const annee = readParam("annee", [1, 2, 3]);
  if (!annee) return showInvalid(container);
  $("#titre").textContent = `Année ${annee}`;
  document.title = `Année ${annee} | Etu_Diant`;
  container.querySelectorAll("[data-semestre]").forEach((link) => {
    link.href = `cours.html?annee=${annee}&semestre=${link.dataset.semestre}`;
  });
}

/* ---------- Catalogue ---------- */
// Ignore la casse et les accents : "reseaux" trouve "Réseaux".
const normalize = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

function card({ title, desc, type, icon: name, lien }) {
  const isFile = lien?.includes("export=download");
  const action = lien
    ? `<a class="btn" href="${lien}" target="_blank" rel="noopener" aria-label="${isFile ? "Télécharger" : "Ouvrir le dossier"} : ${title}">
         ${icon(isFile ? "download" : "open")}${isFile ? "Télécharger" : "Ouvrir le dossier"}</a>`
    : `<span class="soon">Document pas encore disponible</span>`;
  return `<li class="card resource ${type}">
    <div class="top"><span class="tile">${icon(name)}</span><span class="tag">${TYPES[type]}</span></div>
    <h2>${title}</h2><p>${desc}</p><div class="row">${action}</div></li>`;
}

function initCatalogue(grid) {
  const annee = readParam("annee", [1, 2, 3]);
  const semestre = readParam("semestre", [1, 2]);
  if (!annee || !semestre) return showInvalid($("#catalogue"));

  $("#titre").textContent = `Année ${annee}, semestre ${semestre}`;
  document.title = `Année ${annee}, semestre ${semestre} | Etu_Diant`;
  $("#retour").href = `annee.html?annee=${annee}`;

  const available = RESSOURCES.filter(
    (r) => (!r.annee || r.annee === annee) && (!r.semestre || r.semestre === semestre),
  );
  const input = $("#searchInput");
  const buttons = document.querySelectorAll("[data-filter]");
  let filter = "all";

  // Recherche et filtre sont toujours appliqués ensemble.
  function render() {
    const term = normalize(input.value.trim());
    const results = available.filter(
      (r) => (filter === "all" || r.type === filter) &&
        normalize(`${r.title} ${r.desc} ${TYPES[r.type]}`).includes(term),
    );
    grid.innerHTML = results.map(card).join("");
    $("#vide").hidden = results.length > 0;
    $("#compteur").textContent = `${results.length} ressource${results.length > 1 ? "s" : ""}`;
    buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.filter === filter));
  }

  if (!available.length) {
    $("#vide h2").textContent = "Aucune ressource pour ce semestre";
    $("#vide p").textContent = "Aucun document n'a encore été ajouté ici.";
    $("#reset").hidden = true;
  }

  buttons.forEach((b) => b.addEventListener("click", () => { filter = b.dataset.filter; render(); }));
  input.addEventListener("input", render);
  $("#reset").addEventListener("click", () => { input.value = ""; filter = "all"; render(); input.focus(); });
  render();
}

loadIcons();
initMenu();
if ($("#semestres")) initSemestres($("#semestres"));
if ($("#fileGrid")) initCatalogue($("#fileGrid"));
