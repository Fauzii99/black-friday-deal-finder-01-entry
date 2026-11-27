// DealLens views: every deal value is escaped before it reaches the page.
// Signal labels: new-low = cheapest ever seen, strong = deep verified cut,
// routine = an ordinary sale-level cut, inflated = regular price looks raised.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) => `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const saved = (d) => d.regularPrice - d.salePrice;
const when = (iso) => new Date(iso).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }) + ' WIB';
const SIGNAL_LABEL = { 'new-low': 'New low', strong: 'Strong deal', routine: 'Routine sale', inflated: 'Inflated?' };

export function signalBadge(d) {
  return `<span class="badge ${esc(d.signal)}">${esc(SIGNAL_LABEL[d.signal] ?? d.signal)}</span>`;
}

export function card(d) {
  return `<li class="card">
  <div class="meta"><span class="chip">${esc(d.store)}</span><span class="chip">${esc(d.category)}</span>${signalBadge(d)}</div>
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${esc(d.product)}</a></h2>
  <div class="price-row"><span class="sale">${usd(d.salePrice)}</span><span class="was">${usd(d.regularPrice)}</span><span class="off">−${d.discountPct}%</span></div>
  <div class="save">You save ${usd(saved(d))}</div>
  <p class="evidence">${esc(d.signalEvidence)}</p>
  <a class="store-link" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} ↗</a>
  <div class="checked">Checked ${when(d.checkedAt)} · ${esc(d.source)}</div>
</li>`;
}

export function listPage(all, shown, state) {
  const cats = [...new Set(all.map((d) => d.category))].sort();
  const stores = [...new Set(all.map((d) => d.store))].sort();
  const newLows = all.filter((d) => d.signal === 'new-low').length;
  const best = Math.max(...all.map((d) => d.discountPct));
  const totalSaved = all.reduce((s, d) => s + saved(d), 0);
  const opt = (v, label, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`;
  return `<h1>Black Friday deals worth opening</h1>
<p class="lede">Every deal below was checked by hand on 28 November 2026: sale price against regular price, plus a signal for whether it is really a deal — not just a big percentage.</p>
<p class="legend"><span class="badge new-low">New low</span> cheapest ever seen &nbsp;<span class="badge strong">Strong deal</span> deep verified cut &nbsp;<span class="badge routine">Routine sale</span> ordinary sale depth</p>
<div class="stats">
  <span class="stat"><b>${all.length}</b> deals checked</span>
  <span class="stat"><b>${newLows}</b> new lows</span>
  <span class="stat"><b>${best}%</b> deepest cut</span>
  <span class="stat"><b>${usd(totalSaved)}</b> total savings if you bought one of each</span>
</div>
<form class="controls" id="filters">
  <label class="search">Search<input type="search" id="q" value="${esc(state.q)}" placeholder="headphones, LEGO, TV…"></label>
  <label>Category<select id="cat"><option value="">All categories</option>${cats.map((c) => opt(c, c, state.cat)).join('')}</select></label>
  <label>Store<select id="store"><option value="">All stores</option>${stores.map((s) => opt(s, s, state.store)).join('')}</select></label>
  <label>Min discount<select id="minoff">
    ${opt('', 'Any discount', state.minoff)}${opt('20', '20% off or more', state.minoff)}${opt('40', '40% off or more', state.minoff)}${opt('50', '50% off or more', state.minoff)}${opt('60', '60% off or more', state.minoff)}
  </select></label>
  <label>Sort by<select id="sort">
    ${opt('discount', 'Biggest discount', state.sort)}${opt('savings', 'Biggest $ saving', state.sort)}${opt('price', 'Lowest price', state.sort)}${opt('signal', 'New lows first', state.sort)}
  </select></label>
</form>
<p class="count" id="count">Showing ${shown.length} of ${all.length} deals</p>
<ul class="grid" id="grid">${shown.length ? shown.map(card).join('') : '<li class="empty">No deal matches those filters. Try clearing the search or lowering the minimum discount.</li>'}</ul>`;
}

export function detailPage(d, similar) {
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="meta"><span class="chip">${esc(d.store)}</span><span class="chip">${esc(d.category)}</span>${signalBadge(d)}</div>
  <h1>${esc(d.product)}</h1>
  <div class="price-row"><span class="sale">${usd(d.salePrice)}</span><span class="was">${usd(d.regularPrice)}</span><span class="off">−${d.discountPct}%</span></div>
  <div class="save">You save ${usd(saved(d))}</div>
  <dl>
    <dt>Store</dt><dd>${esc(d.store)}</dd>
    <dt>Category</dt><dd>${esc(d.category)}</dd>
    <dt>Why it counts</dt><dd>${esc(d.signalEvidence)}</dd>
    <dt>Checked</dt><dd>${when(d.checkedAt)}</dd>
    <dt>Source</dt><dd>${esc(d.source)}</dd>
  </dl>
  <p><a class="store-link" href="${esc(d.url)}" target="_blank" rel="noopener">See it at ${esc(d.store)} ↗</a></p>
  <p class="checked">Prices move — confirm the price on the store page before buying. The link opens the store in a new tab.</p>
</article>
${similar.length ? `<section class="similar"><h2>More in ${esc(d.category)}</h2><ul class="grid">${similar.map(card).join('')}</ul></section>` : ''}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
