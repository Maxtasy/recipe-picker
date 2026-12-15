const PICK_COUNT = 5;

let recipes = [];

const generateBtn = document.getElementById('generateBtn');
const statusEl = document.getElementById('status');
const container = document.getElementById('recipeList');

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('error', isError);
}

async function loadRecipes() {
  const res = await fetch('recipes.json');
  if (!res.ok) throw new Error(`recipes.json returned ${res.status}`);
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

  list.forEach((recipe, index) => {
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

    inner.append(el('strong', 'label', 'Ingredients'));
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
      p.textContent = 'No link available';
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
    container.append(card);
  });
}

generateBtn.addEventListener('click', () => {
  const picks = shuffle([...recipes]).slice(0, PICK_COUNT);
  renderRecipes(picks);
  setStatus(`Picked ${picks.length} of ${recipes.length} recipes.`);
});

async function init() {
  try {
    await loadRecipes();
    document.getElementById('totalRecipes').textContent = recipes.length;
    generateBtn.disabled = false;
  } catch (err) {
    console.error(err);
    setStatus(
      'Recipes failed to load. Check that recipes.json exists and open the page through a local server.',
      true,
    );
  }
}

init();
