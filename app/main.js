// DealLens controller: hash routes, live search + filters + sort.
//   #/            the deal list (search, category / store / discount filters, sort)
//   #/deal/<id>   one deal, with similar deals in its category
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { card, detailPage, listPage, missingPage } from './views.js';

const app = document.getElementById('app');
const state = { q: '', cat: '', store: '', minoff: '', sort: 'discount' };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  const min = state.minoff === '' ? 0 : Number(state.minoff);
  const shown = deals.filter(
    (d) =>
      (q === '' || `${d.product} ${d.store} ${d.category}`.toLowerCase().includes(q)) &&
      (state.cat === '' || d.category === state.cat) &&
      (state.store === '' || d.store === state.store) &&
      d.discountPct >= min,
  );
  const rank = { 'new-low': 0, strong: 1, routine: 2, inflated: 3 };
  const by = {
    discount: (a, b) => b.discountPct - a.discountPct || (b.regularPrice - b.salePrice) - (a.regularPrice - a.salePrice),
    savings: (a, b) => (b.regularPrice - b.salePrice) - (a.regularPrice - a.salePrice),
    price: (a, b) => a.salePrice - b.salePrice,
    signal: (a, b) => rank[a.signal] - rank[b.signal] || b.discountPct - a.discountPct,
  };
  return shown.sort(by[state.sort] ?? by.discount);
}

function renderList() {
  const shown = applyFilters();
  app.innerHTML = listPage(deals, shown, state);
  const grid = document.getElementById('grid');
  const count = document.getElementById('count');
  const refresh = () => {
    const next = applyFilters();
    grid.innerHTML = next.length
      ? next.map(card).join('')
      : '<li class="empty">No deal matches those filters. Try clearing the search or lowering the minimum discount.</li>';
    count.textContent = `Showing ${next.length} of ${deals.length} deals`;
  };
  document.getElementById('q').addEventListener('input', (e) => { state.q = e.target.value; refresh(); });
  for (const [id, key] of [['cat', 'cat'], ['store', 'store'], ['minoff', 'minoff'], ['sort', 'sort']]) {
    document.getElementById(id).addEventListener('change', (e) => { state[key] = e.target.value; refresh(); });
  }
  document.getElementById('filters').addEventListener('submit', (e) => e.preventDefault());
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.product : 'Not found'} | DealLens`;
    if (found) {
      const similar = deals.filter((d) => d.category === found.category && d.id !== found.id).slice(0, 3);
      app.innerHTML = detailPage(found, similar);
    } else {
      app.innerHTML = missingPage();
    }
  } else {
    document.title = 'DealLens — Black Friday Deal Finder';
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
