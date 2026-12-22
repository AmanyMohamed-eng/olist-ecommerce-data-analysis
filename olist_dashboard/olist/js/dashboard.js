const $ = s => document.querySelector(s);
const R = v => v == null ? '–' : 'R$ ' + (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e4 ? (v / 1e3).toFixed(0) + 'k' : v.toFixed(0));
const N = v => v == null ? '–' : Math.round(v).toLocaleString('en-US'), P = v => v == null ? '–' : (v * 100).toFixed(1) + '%', F1 = v => v == null ? '–' : v.toFixed(1);
const nice = s => s.replace(/_/g, ' ');
const state = { page: 0, from: 0, to: D.months.length - 1, cat: -1 };
const PAGES = [['Executive Overview', 'Headline revenue, orders, customers and satisfaction across the selected period.'],
 ['Sales Analytics', 'Monthly revenue, growth, order value and basket structure. Payment data is not in the supplied files.'],
 ['Product Analytics', 'Which categories drive revenue, volume and price.'],
 ['Customer Analytics', 'Where customers are, how concentrated demand is, and repeat behaviour.'],
 ['Orders Analytics', 'Order status mix, cancellations and fulfilment lifecycle timings.'],
 ['Delivery & Logistics', 'Delivery speed, late rate and estimate accuracy for delivered orders.'],
 ['Reviews & Satisfaction', 'Review scores by time, category and delivery experience.'],
 ['Business Insights', 'Findings computed live from the current selection.']];
const C = { ac: 'var(--ac)', pos: 'var(--pos)', neg: 'var(--neg)' };
/* ---------- SVG chart helpers ---------- */
const tipAttr = t => `data-tip="${t.replace(/"/g, '&quot;')}"`;
function line(labels, series, fmt, h = 200) {
  const W = 600, L = 44, B = 22, T = 8, all = series.flatMap(s => s.v).filter(v => v != null);
  if (!all.length) return empty(); let mx = Math.max(...all), mn = Math.min(0, ...all); if (mx === mn) mx = mn + 1;
  const x = i => L + (labels.length < 2 ? 0 : i * (W - L - 8) / (labels.length - 1)), y = v => T + (h - T - B) * (1 - (v - mn) / (mx - mn));
  let g = [0, .5, 1].map(t => { const v = mn + (mx - mn) * t; return `<line class="grid-l" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 4}" y="${y(v) + 3}" text-anchor="end">${fmt(v)}</text>`; }).join('');
  const step = Math.ceil(labels.length / 8); g += labels.map((l, i) => i % step ? '' : `<text x="${x(i)}" y="${h - 6}" text-anchor="middle">${l.slice(2)}</text>`).join('');
  for (const s of series) { const pts = s.v.map((v, i) => v == null ? null : [x(i), y(v)]);
    g += `<path d="${pts.map((p, i) => p ? (i && pts[i - 1] ? 'L' : 'M') + p[0] + ' ' + p[1] : '').join('')}" fill="none" stroke="${s.c}" stroke-width="2"/>`;
    g += pts.map((p, i) => p ? `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="transparent" ${tipAttr(labels[i] + '\n' + s.name + ': ' + fmt(s.v[i]))}/><circle cx="${p[0]}" cy="${p[1]}" r="2" fill="${s.c}" style="pointer-events:none"/>` : '').join(''); }
  return `<svg viewBox="0 0 ${W} ${h}">${g}</svg>`;
}
function bars(labels, vals, fmt, color = C.ac, h = 200) {
  const W = 600, L = 44, B = 22, T = 8, mx = Math.max(...vals.filter(v => v != null), 1e-9), bw = (W - L - 8) / labels.length;
  let g = [0, .5, 1].map(t => `<line class="grid-l" x1="${L}" x2="${W}" y1="${T + (h - T - B) * (1 - t)}" y2="${T + (h - T - B) * (1 - t)}"/><text x="${L - 4}" y="${T + (h - T - B) * (1 - t) + 3}" text-anchor="end">${fmt(mx * t)}</text>`).join('');
  const step = Math.ceil(labels.length / 8);
  g += labels.map((l, i) => { const v = vals[i] || 0, bh = (h - T - B) * v / mx; return `<rect class="bar" x="${L + i * bw + 1}" y="${h - B - bh}" width="${Math.max(bw - 2, 1)}" height="${bh}" rx="2" fill="${color}" ${tipAttr(l + '\n' + fmt(vals[i]))}/>` + (i % step ? '' : `<text x="${L + i * bw + bw / 2}" y="${h - 6}" text-anchor="middle">${l.length > 7 ? l.slice(2) : l}</text>`); }).join('');
  return `<svg viewBox="0 0 ${W} ${h}">${g}</svg>`;
}
function hbars(items, fmt, color = C.ac, click = false) {      // items: {label,val,key?,tip?}
  const rh = 22, W = 600, L = 150, mx = Math.max(...items.map(i => i.val || 0), 1e-9);
  const g = items.map((it, i) => `<g class="hb ${click ? 'click' : ''}" ${click ? `data-cat="${it.key}"` : ''}><rect x="0" y="${i * rh}" width="${W}" height="${rh}" fill="transparent" ${tipAttr(nice(it.label) + '\n' + (it.tip || fmt(it.val)))}/><text x="${L - 6}" y="${i * rh + 15}" text-anchor="end">${nice(it.label).slice(0, 26)}</text><rect class="b" x="${L}" y="${i * rh + 4}" width="${Math.max((W - L - 60) * (it.val || 0) / mx, 1)}" height="14" rx="3" fill="${color}" style="pointer-events:none"/><text x="${L + (W - L - 60) * (it.val || 0) / mx + 5}" y="${i * rh + 15}">${fmt(it.val)}</text></g>`).join('');
  return `<svg viewBox="0 0 ${W} ${items.length * rh}">${g}</svg>`;
}
const empty = () => '<p class="sub">No data for this selection.</p>';
const card = (t, sub, body, cls = 'c6') => `<div class="card ${cls}"><h3>${t}</h3><div class="sub">${sub || ''}</div>${body}</div>`;
const kpi = (l, v, n = '') => `<div class="card kpi c3"><div class="l">${l}</div><div class="v">${v}</div><div class="n">${n}</div></div>`;
const table = (head, rows) => `<table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
/* ---------- pages ---------- */
function render() {
  const sel = select(state), k = kpis(sel), mo = monthly(sel, state.from, state.to), L = mo.map(m => m.label);
  const cats = byCategory(sel), sts = byState(sel), P_ = state.page;
  $('#title').textContent = PAGES[P_][0]; $('#desc').textContent = PAGES[P_][1];
  document.querySelectorAll('#nav button').forEach((b, i) => b.classList.toggle('on', i === P_));
  const catBars = (list, fmtKey = 'rev') => hbars(list.map(c => ({ label: c.name, val: c[fmtKey], key: c.c, tip: `${R(c.rev)} · ${N(c.items)} items` })), fmtKey === 'rev' ? R : fmtKey === 'avg' ? R : N, C.ac, true);
  const statusCount = group(sel.orders, o => D.st[o.i]);
  const statusItems = [...statusCount].map(([s, a]) => ({ label: D.status[s], val: a.length })).sort((a, b) => b.val - a.val);
  const kRow = [kpi('Revenue', R(k.rev), 'Σ item price, excl. canceled/unavailable'), kpi('Orders', N(k.orders), 'distinct order IDs'), kpi('Customers', N(k.customers), 'distinct customer_unique_id'), kpi('Avg order value', R(k.aov), 'revenue ÷ orders')];
  let h = '';
  if (P_ === 0) h = kRow.join('') + kpi('Avg review', k.review == null ? '–' : k.review.toFixed(2) + ' / 5', N(k.reviewed) + ' reviewed orders') +
    card('Revenue trend', 'Monthly revenue (R$)', line(L, [{ name: 'Revenue', v: mo.map(m => m.rev), c: C.ac }], R), 'c6') +
    card('Orders trend', 'Monthly orders', line(L, [{ name: 'Orders', v: mo.map(m => m.orders), c: C.pos }], N), 'c6') +
    card('Revenue by category', 'Top 10 · click a bar to filter', catBars(cats.slice(0, 10)), 'c6') +
    card('Order status', 'All orders in selection', hbars(statusItems, N, C.ac), 'c6') + card('Key insights', '', insightsList(sel, k, mo, cats, sts, 4), 'c12');
  if (P_ === 1) { const g = mo.map((m, i) => i && mo[i - 1].rev > 0 ? m.rev / mo[i - 1].rev - 1 : null);
    const nb = group(sel.valid, o => Math.min(o.n, 4)), bands = group(sel.valid, o => o.rev < 50 ? '< R$50' : o.rev < 100 ? 'R$50–100' : o.rev < 200 ? 'R$100–200' : o.rev < 500 ? 'R$200–500' : 'R$500+');
    h = kRow.join('') + kpi('Freight revenue', R(k.freight), 'Σ freight_value (separate)') +
      card('Monthly revenue', '', bars(L, mo.map(m => m.rev), R), 'c6') + card('Monthly orders', '', bars(L, mo.map(m => m.orders), N, C.pos), 'c6') +
      card('Revenue growth (MoM)', 'Change vs previous month', line(L, [{ name: 'MoM', v: g, c: C.ac }], P), 'c6') + card('Average order value', 'By month', line(L, [{ name: 'AOV', v: mo.map(m => m.aov), c: C.pos }], R), 'c6') +
      card('Order value bands', 'Orders by order revenue (replaces payment analysis)', hbars(['< R$50', 'R$50–100', 'R$100–200', 'R$200–500', 'R$500+'].map(b => ({ label: b, val: (bands.get(b) || []).length })), N), 'c6') +
      card('Items per order', 'Basket size (4 = 4+ items)', hbars([1, 2, 3, 4].map(n => ({ label: n + ' item' + (n > 1 ? 's' : ''), val: (nb.get(n) || []).length })), N, C.pos), 'c6') +
      '<div class="note c12">Payment type and installment analysis needs olist_order_payments_dataset.csv, which was not supplied, so it is not shown rather than estimated.</div>'; }
  if (P_ === 2) { const tot = sum(cats, c => c.rev), pool = cats.filter(c => c.items >= 100).sort((a, b) => a.rev - b.rev);
    h = kpi('Categories sold', N(cats.length)) + kpi('Items sold', N(sum(cats, c => c.items)), 'valid orders') + kpi('Avg item price', R(tot / (sum(cats, c => c.items) || 1))) + kpi('Top-10 share', P(sum(cats.slice(0, 10), c => c.rev) / (tot || 1)), 'of revenue') +
      card('Top 10 categories', 'By revenue · click to filter', catBars(cats.slice(0, 10)), 'c6') + card('Bottom 10 categories', 'By revenue, categories with ≥100 items sold', catBars(pool.slice(0, 10)), 'c6') +
      card('Items sold', 'Top 10 by units', catBars([...cats].sort((a, b) => b.items - a.items).slice(0, 10), 'items'), 'c6') + card('Average price', 'Top 10 by revenue', catBars(cats.slice(0, 10), 'avg'), 'c6') +
      card('Category table', 'Share of revenue', table(['Category', 'Revenue', 'Items', 'Avg price', 'Share'], cats.slice(0, 15).map(c => [nice(c.name), R(c.rev), N(c.items), R(c.avg), P(c.rev / tot)])), 'c12'); }
  if (P_ === 3) { const cu = group(sel.valid, o => D.u[o.i]), multi = [...cu.values()].filter(a => a.length > 1).length, top = sts.slice(0, 3), tc = sum(sts, s => s.cust);
    const dist = [1, 2, 3].map(n => ({ label: n < 3 ? n + ' order' + (n > 1 ? 's' : '') : '3+ orders', val: [...cu.values()].filter(a => n < 3 ? a.length === n : a.length >= 3).length }));
    h = kpi('Customers', N(k.customers), 'distinct customer_unique_id') + kpi('Repeat customers', N(multi), P(multi / (cu.size || 1)) + ' of customers') + kpi('Revenue / customer', R(k.rev / (k.customers || 1))) + kpi('Top-3 state share', P(sum(top, s => s.cust) / (tc || 1)), top.map(s => s.name).join(', ')) +
      card('Customers by state', 'Distinct customers (valid orders)', hbars(sts.slice(0, 12).map(s => ({ label: s.name, val: s.cust, tip: N(s.cust) + ' customers · ' + R(s.rev) })), N), 'c6') +
      card('Revenue by state', 'Top 12', hbars([...sts].sort((a, b) => b.rev - a.rev).slice(0, 12).map(s => ({ label: s.name, val: s.rev })), R, C.pos), 'c6') +
      card('Orders per customer', 'Within selected period', hbars(dist, N), 'c6') +
      card('Customer concentration', 'Cumulative customer share by state', line(sts.slice(0, 15).map(s => s.name), [{ name: 'Cumulative', v: sts.slice(0, 15).map((s, i) => sum(sts.slice(0, i + 1), x => x.cust) / (tc || 1)), c: C.ac }], P), 'c6') +
      '<div class="note c12">Repeat analysis uses customer_unique_id (customer_id is unique per order). Narrow date ranges understate repeat behaviour.</div>'; }
  if (P_ === 4) { const can = k.allOrders ? (statusCount.get(ST('canceled')) || []).length / k.allOrders : 0;
    const lc = [['Approval (hours)', 'ap', 1], ['Seller handling (days)', 'ch', 1], ['Carrier transit (days)', 'tr', 1]].map(([l, f]) => ({ label: l, val: mean(sel.orders.map(o => D[f][o.i]).filter(v => v != null)) }));
    h = kpi('Total orders', N(k.allOrders), 'all statuses') + kpi('Delivered', P((statusCount.get(DELIVERED) || []).length / (k.allOrders || 1))) + kpi('Canceled', N((statusCount.get(ST('canceled')) || []).length), P(can)) + kpi('In progress', N(['shipped', 'invoiced', 'processing', 'approved'].reduce((s, n) => s + (statusCount.get(ST(n)) || []).length, 0)), 'shipped/invoiced/processing/approved') +
      card('Orders by status', '', hbars(statusItems, N), 'c6') + card('Orders by purchase month', 'All statuses', bars(L, mo.map(m => m.all), N), 'c6') +
      card('Cancellation rate', 'Canceled ÷ all orders, by month', line(L, [{ name: 'Canceled', v: mo.map(m => m.all ? m.canceled / m.all : null), c: C.neg }], P), 'c6') +
      card('Order lifecycle', 'Average stage durations (where timestamps exist)', hbars(lc, F1, C.pos), 'c6'); }
  if (P_ === 5) { const sd = sts.filter(s => s.n >= 100); const late = [...sd].sort((a, b) => b.late - a.late).slice(0, 12);
    const same = sel.orders.filter(o => D.dd[o.i] != null && D.sellerStates[D.ss[o.i]] === D.states[D.s[o.i]]), cross = sel.orders.filter(o => D.dd[o.i] != null && D.sellerStates[D.ss[o.i]] !== D.states[D.s[o.i]]);
    h = kpi('Avg delivery time', F1(k.avgDays) + ' days', 'purchase → customer, delivered orders') + kpi('Avg estimated', F1(k.avgEst) + ' days', 'purchase → estimate') + kpi('On-time rate', P(k.lateRate == null ? null : 1 - k.lateRate), 'delivered ≤ estimate') + kpi('Late rate', P(k.lateRate), N(k.delivered) + ' delivered orders') +
      card('Estimated vs actual', 'Average days by month', line(L, [{ name: 'Actual', v: mo.map(m => m.days), c: C.ac }, { name: 'Estimated', v: mo.map(m => mean(sel.orders.filter(o => D.m[o.i] === m.m && D.dd[o.i] != null).map(o => D.ed[o.i]))), c: C.pos }], F1), 'c6') +
      card('Late rate over time', 'Late ÷ delivered, by month', line(L, [{ name: 'Late', v: mo.map(m => m.late), c: C.neg }], P), 'c6') +
      card('Slowest late-rate states', 'Customer state, ≥100 deliveries', hbars(late.map(s => ({ label: s.name, val: s.late, tip: P(s.late) + ' late · ' + F1(s.days) + ' days' })), P, C.neg), 'c6') +
      card('Avg delivery days by state', 'Fastest 12 states (≥100 deliveries)', hbars([...sd].sort((a, b) => a.days - b.days).slice(0, 12).map(s => ({ label: s.name, val: s.days })), F1, C.pos), 'c6') +
      card('Seller vs customer geography', 'Same-state vs cross-state shipments', hbars([{ label: 'Same state', val: mean(same.map(o => D.dd[o.i])), tip: F1(mean(same.map(o => D.dd[o.i]))) + ' days · ' + N(same.length) + ' orders' }, { label: 'Cross state', val: mean(cross.map(o => D.dd[o.i])), tip: F1(mean(cross.map(o => D.dd[o.i]))) + ' days · ' + N(cross.length) + ' orders' }], F1), 'c6') +
      card('Seller states', 'Orders by seller state', hbars([...group(sel.orders, o => D.ss[o.i])].map(([s, a]) => ({ label: D.sellerStates[s], val: a.length })).sort((a, b) => b.val - a.val).slice(0, 8), N, C.pos), 'c6'); }
  if (P_ === 6) { const rv = sel.orders.filter(o => D.rv[o.i] != null), dist = [5, 4, 3, 2, 1].map(s => ({ label: s + ' ★', val: rv.filter(o => D.rv[o.i] === s).length }));
    const bk = [['7+ days early', d => d <= -7], ['0–7 days early', d => d > -7 && d <= 0], ['1–3 days late', d => d > 0 && d <= 3], ['3–7 days late', d => d > 3 && d <= 7], ['7+ days late', d => d > 7]];
    const dl = rv.filter(o => D.dl[o.i] != null), cr = categoryReview(sel).filter(c => c.n >= 100).sort((a, b) => b.score - a.score);
    h = kpi('Avg review', k.review == null ? '–' : k.review.toFixed(2), 'order-level, latest review per order') + kpi('Reviewed orders', N(k.reviewed), P(k.reviewed / (k.allOrders || 1)) + ' of orders') + kpi('4–5 star share', P(rv.length ? rv.filter(o => D.rv[o.i] >= 4).length / rv.length : null)) + kpi('1–2 star share', P(rv.length ? rv.filter(o => D.rv[o.i] <= 2).length / rv.length : null)) +
      card('Score distribution', '', hbars(dist, N), 'c6') + card('Average score over time', 'By purchase month', line(L, [{ name: 'Avg score', v: mo.map(m => m.review), c: C.ac }], v => v.toFixed(2)), 'c6') +
      card('Reviews over time', 'Reviewed orders by purchase month', bars(L, mo.map(m => m.reviews), N, C.pos), 'c6') +
      card('Score vs delivery delay', 'Delivered orders: actual − estimated', hbars(bk.map(([l, f]) => { const a = dl.filter(o => f(D.dl[o.i])); return { label: l, val: mean(a.map(o => D.rv[o.i])), tip: F1(mean(a.map(o => D.rv[o.i]))) + ' avg · ' + N(a.length) + ' orders' }; }), v => v == null ? '–' : v.toFixed(2), C.neg), 'c6') +
      card('Highest rated categories', '≥100 reviewed orders', hbars(cr.slice(0, 8).map(c => ({ label: c.name, val: c.score })), v => v.toFixed(2), C.pos), 'c6') + card('Lowest rated categories', '≥100 reviewed orders', hbars(cr.slice(-8).reverse().map(c => ({ label: c.name, val: c.score })), v => v.toFixed(2), C.neg), 'c6'); }
  if (P_ === 7) h = card('What the data says', 'Computed for the current filters. Observations only; causes are not inferred.', insightsList(sel, k, mo, cats, sts, 99), 'c12');
  $('#view').innerHTML = `<div class="grid">${h}</div>`;
}
function insightsList(sel, k, mo, cats, sts, max) {
  const out = [], mv = mo.filter(m => m.orders > 50), best = [...mv].sort((a, b) => b.rev - a.rev)[0], worst = [...mv].sort((a, b) => a.rev - b.rev)[0];
  if (best) out.push(`<b>Strongest month:</b> ${best.label} with ${R(best.rev)} from ${N(best.orders)} orders; weakest (months with >50 orders): ${worst.label} at ${R(worst.rev)}.`);
  if (cats.length) { const t = sum(cats, c => c.rev); out.push(`<b>Top categories:</b> ${cats.slice(0, 3).map(c => nice(c.name) + ' (' + P(c.rev / t) + ')').join(', ')} account for ${P(sum(cats.slice(0, 3), c => c.rev) / t)} of revenue.`); }
  const weak = cats.filter(c => c.items >= 100).slice(-3).reverse(); if (weak.length) out.push(`<b>Weak categories (≥100 items):</b> ${weak.map(c => nice(c.name) + ' (' + R(c.rev) + ')').join(', ')}.`);
  if (k.lateRate != null) { const sd = sts.filter(s => s.n >= 100).sort((a, b) => b.late - a.late)[0]; out.push(`<b>Delivery:</b> ${P(k.lateRate)} of delivered orders arrived after the estimate; average delivery ${F1(k.avgDays)} days vs ${F1(k.avgEst)} estimated.${sd ? ` Highest late rate: ${sd.name} (${P(sd.late)}).` : ''}`); }
  const rv = sel.orders.filter(o => D.rv[o.i] != null && D.dl[o.i] != null), lateR = rv.filter(o => D.dl[o.i] > 0), onT = rv.filter(o => D.dl[o.i] <= 0);
  if (lateR.length && onT.length) out.push(`<b>Satisfaction:</b> late orders average ${mean(lateR.map(o => D.rv[o.i])).toFixed(2)} stars vs ${mean(onT.map(o => D.rv[o.i])).toFixed(2)} for on-time orders.`);
  const cu = group(sel.valid, o => D.u[o.i]), rep = [...cu.values()].filter(a => a.length > 1).length; if (cu.size) out.push(`<b>Retention:</b> only ${P(rep / cu.size)} of customers placed more than one order in this period${rep / cu.size < .1 ? '; repeat purchasing is a clear opportunity' : ''}.`);
  if (sts.length) out.push(`<b>Geography:</b> ${sts[0].name} generates ${P(sts[0].orders / (k.orders || 1))} of orders.`);
  return `<ul class="ins">${out.slice(0, max).map(x => `<li>${x}</li>`).join('')}</ul>`;
}
/* ---------- wiring ---------- */
$('#nav').innerHTML = PAGES.map((p, i) => `<button data-p="${i}">${p[0]}</button>`).join('');
const opts = D.months.map((m, i) => `<option value="${i}">${m}</option>`).join('');
$('#from').innerHTML = opts; $('#to').innerHTML = opts;
$('#cat').innerHTML = '<option value="-1">All categories</option>' + D.cats.map((c, i) => [c, i]).sort().map(([c, i]) => `<option value="${i}">${nice(c)}</option>`).join('');
function sync() { $('#from').value = state.from; $('#to').value = state.to; $('#cat').value = state.cat; }
$('#nav').onclick = e => { if (e.target.dataset.p) { state.page = +e.target.dataset.p; render(); } };
for (const id of ['from', 'to', 'cat']) $('#' + id).onchange = e => { state[id] = +e.target.value; if (state.from > state.to) state[id === 'from' ? 'to' : 'from'] = state[id]; sync(); render(); };
$('#clear').onclick = () => { Object.assign(state, { from: 0, to: D.months.length - 1, cat: -1 }); sync(); render(); };
$('#theme').onclick = () => { document.body.classList.toggle('dark'); $('#theme').textContent = document.body.classList.contains('dark') ? 'Light' : 'Dark'; };
$('#view').onclick = e => { const g = e.target.closest('[data-cat]'); if (g) { state.cat = +g.dataset.cat; sync(); render(); } };
document.addEventListener('mousemove', e => { const t = e.target.closest && e.target.closest('[data-tip]'), tip = $('#tip');
  if (t) { tip.textContent = t.dataset.tip; tip.style.opacity = 1; tip.style.left = e.clientX + 12 + 'px'; tip.style.top = e.clientY + 12 + 'px'; } else tip.style.opacity = 0; });
sync(); render();
