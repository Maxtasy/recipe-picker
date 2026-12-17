const PICK_COUNT = 5;

const STORAGE_KEY = 'recipePicker.session';

let recipes = [];
// Titles shown so far this session, and the currently displayed titles.
// sessionStorage lives per tab: closing the tab starts fresh.
let seen = new Set();
let current = [];

const generateBtn = document.getElementById('generateBtn');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('resetBtn');
const container = document.getElementById('recipeList');

function loadSession() {
  try {
    const data = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    if (data) {
      seen = new Set(data.seen);
      current = data.current;
    }
  } catch {
    // Storage unavailable or corrupt: start fresh.
  }
}

function saveSession() {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ seen: [...seen], current }));
  } catch {
    // Ignore: no-repeat then only holds until reload.
  }
}

const unseen = () => recipes.filter((r) => !seen.has(r.title));

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('error', isError);
}

async function loadRecipes() {
  const res = await fetch('recipes.json');
  if (!res.ok) throw new Error(`recipes.json antwortete mit ${res.status}`);
  recipes = await res.json();
}

// Fisher-Yates shuffle (in place).
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Only http(s) links are rendered as links.
function safeUrl(link) {
  try {
    const url = new URL(link);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
  } catch {
    return null;
  }
}

function renderRecipes(list) {
  container.replaceChildren();
  list.forEach((recipe, index) => container.append(createCard(recipe, index)));
  updateControls();
}

function createCard(recipe, index) {
  const card = el('article', 'recipe');
  const contentId = `recipe-content-${index}`;

  const header = el('button', 'recipe-header');
  header.type = 'button';
  header.setAttribute('aria-expanded', 'false');
  header.setAttribute('aria-controls', contentId);
  header.append(el('span', null, recipe.title), el('span', 'chevron'));
  header.lastChild.setAttribute('aria-hidden', 'true');

  const content = el('div', 'recipe-content');
  content.id = contentId;
  const inner = el('div', 'recipe-content-inner');

  inner.append(el('strong', 'label', 'Zutaten'));
  const ul = el('ul');
  recipe.ingredients.forEach((i) => ul.append(el('li', null, i)));
  inner.append(ul);

  inner.append(el('strong', 'label', 'Link'));
  const p = el('p');
  const url = recipe.link ? safeUrl(recipe.link) : null;
  if (url) {
    const a = el('a', null, url.hostname.replace(/^www\./, ''));
    a.href = url.href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    p.append(a);
  } else {
    p.textContent = 'Kein Link vorhanden';
  }
  inner.append(p);
  content.append(inner);

  header.addEventListener('click', () => {
    const willOpen = !card.classList.contains('open');
    container.querySelectorAll('.recipe.open').forEach((r) => {
      r.classList.remove('open');
      r.querySelector('.recipe-header').setAttribute('aria-expanded', 'false');
    });
    if (willOpen) {
      card.classList.add('open');
      header.setAttribute('aria-expanded', 'true');
    }
  });

  card.append(header, content);

  // Re-roll sits next to the accordion, not inside it (Maxtasy secondary icon button + tooltip).
  const row = el('div', 'recipe-row');
  const anchor = el('span', 'mx-tooltip-anchor');
  const reroll = el('button', 'mx-btn mx-btn--secondary mx-iconbtn recipe-reroll');
  reroll.type = 'button';
  reroll.setAttribute('aria-label', `${recipe.title} neu würfeln`);
  const icon = el('span', 'mx-icon');
  icon.style.width = icon.style.height = '16px';
  icon.style.setProperty('--mx-icon', 'url("https://unpkg.com/lucide-static@0.460.0/icons/dices.svg")');
  icon.setAttribute('aria-hidden', 'true');
  reroll.append(icon);
  reroll.addEventListener('click', () => rerollAt(row));
  const tip = el('span', 'mx-tooltip', 'Neu würfeln');
  tip.setAttribute('role', 'tooltip');
  anchor.append(reroll, tip);
  row.append(card, anchor);
  return row;
}

function updateControls() {
  const left = unseen().length;
  generateBtn.disabled = recipes.length === 0 || left === 0;
  container.querySelectorAll('.recipe-reroll').forEach((b) => (b.disabled = left === 0));
  resetBtn.hidden = seen.size === 0;
  if (recipes.length && left === 0) {
    setStatus(`Alle ${recipes.length} Rezepte wurden gezeigt. Setze den Verlauf zurück, um neu zu starten.`);
  }
}

function rerollAt(row) {
  const pool = unseen();
  if (pool.length === 0) return;
  const index = [...container.children].indexOf(row);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  seen.add(pick.title);
  current[index] = pick.title;
  saveSession();
  const fresh = createCard(pick, index);
  row.replaceWith(fresh);
  fresh.querySelector('.recipe-reroll').focus();
  updateControls();
  if (pool.length > 1) setStatus(`Noch ${pool.length - 1} ungesehene Rezepte.`);
}

generateBtn.addEventListener('click', () => {
  const picks = shuffle(unseen()).slice(0, PICK_COUNT);
  picks.forEach((r) => seen.add(r.title));
  current = picks.map((r) => r.title);
  saveSession();
  renderRecipes(picks);
  const left = unseen().length;
  if (left > 0) {
    setStatus(`${picks.length} Rezepte gewählt. Noch ${left} ungesehene Rezepte.`);
  }
  if (picks.length < PICK_COUNT) {
    setStatus(`Nur noch ${picks.length} ungesehene Rezepte übrig. Setze den Verlauf zurück, um neu zu starten.`);
  }
});

resetBtn.addEventListener('click', () => {
  seen = new Set(current);
  saveSession();
  setStatus('Verlauf zurückgesetzt. Die aktuellen Rezepte bleiben ausgeschlossen.');
  updateControls();
});

async function init() {
  try {
    await loadRecipes();
    document.getElementById('totalRecipes').textContent = recipes.length;
    loadSession();
    const byTitle = new Map(recipes.map((r) => [r.title, r]));
    const restored = current.map((t) => byTitle.get(t)).filter(Boolean);
    current = restored.map((r) => r.title);
    if (restored.length) renderRecipes(restored);
    updateControls();
  } catch (err) {
    console.error(err);
    setStatus(
      'Rezepte konnten nicht geladen werden. Prüfe, ob recipes.json existiert, und öffne die Seite über einen lokalen Server.',
      true,
    );
  }
}

init();
