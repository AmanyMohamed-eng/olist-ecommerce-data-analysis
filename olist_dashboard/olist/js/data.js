/* Data processing: all metrics are computed from window.OLIST (item-grain rows built from the CSVs by build_data.py).
   Order-level metrics de-duplicate by order id, so items/reviews never double-count. */
const D = window.OLIST;
const ST = n => D.status.indexOf(n);
const EXCL = new Set([ST('canceled'), ST('unavailable')]);       // not counted as revenue/orders
const DELIVERED = ST('delivered');
function select(f) {
  const rows = [], om = new Map();
  for (let i = 0; i < D.m.length; i++) {
    if (D.m[i] < f.from || D.m[i] > f.to || (f.cat >= 0 && D.c[i] !== f.cat)) continue;
    rows.push(i);
    let o = om.get(D.o[i]);
    if (!o) { o = { i, rev: 0, fr: 0, n: 0 }; om.set(D.o[i], o); }
    o.rev += D.p[i]; o.fr += D.f[i]; o.n++;
  }
  const orders = [...om.values()];
  return { rows, orders, valid: orders.filter(o => !EXCL.has(D.st[o.i])) };
}
const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);
const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
function group(list, key) { const m = new Map(); for (const x of list) { const k = key(x); (m.get(k) || m.set(k, []).get(k)).push(x); } return m; }
function kpis(sel) {
  const v = sel.valid, rev = sum(v, o => o.rev);
  const cust = new Set(v.map(o => D.u[o.i]));
  const rv = sel.orders.filter(o => D.rv[o.i] != null).map(o => D.rv[o.i]);
  const del = sel.orders.filter(o => D.dd[o.i] != null);
  const late = del.filter(o => D.late[o.i] === 1);
  return { rev, freight: sum(v, o => o.fr), orders: v.length, allOrders: sel.orders.length, customers: cust.size,
    aov: v.length ? rev / v.length : null, review: mean(rv), reviewed: rv.length,
    delivered: del.length, avgDays: mean(del.map(o => D.dd[o.i])), avgEst: mean(del.map(o => D.ed[o.i])),
    lateRate: del.length ? late.length / del.length : null, items: sel.rows.length };
}
function monthly(sel, from, to) {            // one entry per month in range
  const go = group(sel.orders, o => D.m[o.i]), out = [];
  for (let m = from; m <= to; m++) {
    const all = go.get(m) || [], v = all.filter(o => !EXCL.has(D.st[o.i])), del = all.filter(o => D.dd[o.i] != null);
    const rv = all.filter(o => D.rv[o.i] != null).map(o => D.rv[o.i]);
    out.push({ m, label: D.months[m], rev: sum(v, o => o.rev), orders: v.length, aov: v.length ? sum(v, o => o.rev) / v.length : null,
      canceled: all.filter(o => D.st[o.i] === ST('canceled')).length, all: all.length,
      late: del.length ? del.filter(o => D.late[o.i] === 1).length / del.length : null, days: mean(del.map(o => D.dd[o.i])),
      review: mean(rv), reviews: rv.length });
  }
  return out;
}
function byCategory(sel) {                   // item-grain: revenue/items per category (valid orders only)
  const g = group(sel.rows.filter(i => !EXCL.has(D.st[i])), i => D.c[i]);
  return [...g].map(([c, r]) => ({ c, name: D.cats[c], rev: sum(r, i => D.p[i]), items: r.length, avg: sum(r, i => D.p[i]) / r.length }))
    .sort((a, b) => b.rev - a.rev);
}
function categoryReview(sel) {               // order-level review mean per category (orders containing the category)
  const g = new Map();
  for (const i of sel.rows) { if (D.rv[i] == null) continue; const k = D.c[i], key = k + '|' + D.o[i];
    if (!g.has(key)) g.set(key, [k, D.rv[i]]); }
  const a = group([...g.values()], x => x[0]);
  return [...a].map(([c, r]) => ({ name: D.cats[c], n: r.length, score: mean(r.map(x => x[1])) }));
}
function byState(sel, key = 'cust') {
  const g = group(sel.orders, o => D.s[o.i]);
  return [...g].map(([s, r]) => { const v = r.filter(o => !EXCL.has(D.st[o.i])), del = r.filter(o => D.dd[o.i] != null);
    return { name: D.states[s], orders: v.length, rev: sum(v, o => o.rev), cust: new Set(v.map(o => D.u[o.i])).size, n: del.length,
      days: mean(del.map(o => D.dd[o.i])), late: del.length ? del.filter(o => D.late[o.i] === 1).length / del.length : null }; })
    .sort((a, b) => b.orders - a.orders);
}
