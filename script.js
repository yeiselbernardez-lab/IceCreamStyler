const scoopArea = document.getElementById('scoops');
const flavorInfo = document.getElementById('flavor-info');
const flavorButtons = document.querySelectorAll('.flavor-btn');

const state = {
  chocolate: { count: 0, apiCache: null },
  cookies: { count: 0, apiCache: null },
  strawberry: { count: 0, apiCache: null },
};

const flavorApiKeywords = {
  chocolate: 'chocolate ice cream',
  cookies: 'cookies ice cream',
  strawberry: 'strawberry ice cream',
};

function addScoop(flavor) {
  state[flavor].count++;
  // Create scoop visually
  const scoop = document.createElement('div');
  scoop.classList.add('scoop', flavor);
  scoop.title = flavorBtnLabel(flavor) + ' scoop';
  scoopArea.appendChild(scoop);
  // Fetch and display info
  fetchApiInfo(flavor);
}

function flavorBtnLabel(flavor) {
  if (flavor === 'chocolate') return 'Chocolate Chip';
  if (flavor === 'cookies') return 'Cookies n Cream';
  if (flavor === 'strawberry') return 'Strawberry';
  return flavor;
}

async function fetchApiInfo(flavor) {
  // If already cached, use it
  if (state[flavor].apiCache) {
    displayInfo(state[flavor].apiCache, flavor);
    return;
  }

  flavorInfo.textContent = 'Loading info...';
  const keyword = flavorApiKeywords[flavor];
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(keyword)}&json=true&page_size=1`;
    const resp = await fetch(url);
    if (!resp.ok) throw new Error('API failed');
    const data = await resp.json();
    const product = (data.products && data.products.length > 0) ? data.products[0] : null;
    if (product) {
      state[flavor].apiCache = product;
      displayInfo(product, flavor);
    } else {
      flavorInfo.textContent = 'No product info found.';
    }
  } catch (e) {
    flavorInfo.textContent = 'Could not load product info.';
  }
}

function displayInfo(product, flavor) {
  const info = `
    <b>${flavorBtnLabel(flavor)}</b><br/>
    Brand: ${product.brands || 'N/A'}<br/>
    Ingredients: ${product.ingredients_text ? product.ingredients_text.substring(0, 70) + '...' : 'N/A'}<br/>
    Allergens: ${product.allergens || 'N/A'}<br/>
    Nutrition Grade: ${product.nutrition_grades_tags ? product.nutrition_grades_tags[0] : 'N/A'}
  `;
  flavorInfo.innerHTML = info;
}

flavorButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const flavor = btn.getAttribute('data-flavor');
    addScoop(flavor);
  });
});

