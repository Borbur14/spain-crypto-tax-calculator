// Spanish crypto tax engine (common regime, not Basque Country / Navarra).
// FIFO per asset across all wallets (DGT V2005-22, V0975-22); swaps are disposals at market value;
// fees add to cost on acquisition and reduce proceeds on disposal. Savings-base rates 2025-2026.
// Pure functions, no DOM: used by the page, the API function and the MCP tool.
var CT = (function () {
  // Savings-base scale by tax year. ANNUAL UPDATE: add the new year here (check the BOE / AEAT each January).
  var SCALES = { 2025: [[6000, 0.19], [50000, 0.21], [200000, 0.23], [300000, 0.27], [Infinity, 0.30]],
                 2026: [[6000, 0.19], [50000, 0.21], [200000, 0.23], [300000, 0.27], [Infinity, 0.30]] };
  var LATEST = Math.max.apply(null, Object.keys(SCALES).map(Number));
  var BRACKETS = SCALES[LATEST];
  function scaleFor(y) { y = parseInt(y, 10); if (!y || y > LATEST) return { year: LATEST, b: SCALES[LATEST], latest: !!y && y > LATEST };
    var k = Object.keys(SCALES).map(Number).filter(function (x) { return x <= y; }); return k.length ? { year: Math.max.apply(null, k), b: SCALES[Math.max.apply(null, k)] } : { year: Math.min.apply(null, Object.keys(SCALES).map(Number)), b: SCALES[Math.min.apply(null, Object.keys(SCALES).map(Number))], early: true }; }
  var EPS = 1e-9;

  // Numbers: 1234.5, 1,234.5, 1.234,5, 0,5 (comma decimal), €/spaces ignored.
  function num(v, es) {
    if (typeof v === "number") return isFinite(v) ? v : 0;
    if (es && /^-?\d{1,3}(\.\d{3})+$/.test(String(v).replace(/[^0-9.,\-]/g, ""))) v = String(v).replace(/\./g, "");
    var s = String(v == null ? "" : v).replace(/[^0-9.,\-]/g, ""), c = s.lastIndexOf(","), d = s.lastIndexOf(".");
    if (c >= 0 && d >= 0) s = c > d ? s.replace(/\./g, "").replace(",", ".") : s.replace(/,/g, "");
    else if (c >= 0) s = /^-?\d{1,3}(,\d{3})+$/.test(s) && !/^-?0,/.test(s) ? s.replace(/,/g, "") : s.replace(/,/g, ".");
    else if ((s.match(/\./g) || []).length > 1) s = s.replace(/\./g, "");
    var n = parseFloat(s); return isFinite(n) ? n : 0; }
  function r2(x) { return Math.round(x * 100) / 100; }

  // trades: [{date:'YYYY-MM-DD', type:'buy'|'sell'|'swap', asset, amount, eur, fee, toAsset, toAmount}]
  // eur = total market value in EUR of what was given/received (excluding fee); fee in EUR.
  function run(trades, opts) {
    opts = opts || {};
    var year = opts.year ? String(opts.year) : null;
    var rows = trades.map(function (t, i) { return Object.assign({ _i: i }, t); })
      .sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a._i - b._i; });
    var lots = {}, disposals = [], warnings = [];
    function addLot(asset, qty, cost, date) {
      asset = String(asset).toUpperCase();
      (lots[asset] = lots[asset] || []).push({ date: date, qty: qty, cost: cost });
    }
    function take(asset, qty, date, i) {
      asset = String(asset).toUpperCase();
      var q = lots[asset] || [], left = qty, cost = 0, used = [];
      while (left > EPS && q.length) {
        var lot = q[0], n = Math.min(lot.qty, left), c = lot.cost * n / lot.qty;
        used.push({ from: lot.date, qty: n, cost: c });
        cost += c; lot.qty -= n; lot.cost -= c; left -= n;
        if (lot.qty <= EPS) q.shift();
      }
      if (left > EPS) warnings.push({ row: i, code: "short", asset: asset, date: date, missing: left });
      return { cost: cost, lots: used, missing: left > EPS ? left : 0 };
    }
    rows.forEach(function (t) {
      var type = String(t.type || "").toLowerCase(), amt = num(t.amount), eur = num(t.eur), fee = num(t.fee);
      if (!t.date || !/^\d{4}-\d{2}-\d{2}$/.test(t.date)) { warnings.push({ row: t._i, code: "date" }); return; }
      if (!t.asset || amt <= 0) { warnings.push({ row: t._i, code: "amount" }); return; }
      if (type === "buy") { addLot(t.asset, amt, eur + fee, t.date); return; }
      if (type === "sell" || type === "swap") {
        var got = take(t.asset, amt, t.date, t._i), proceeds = eur - fee;
        var d = { date: t.date, asset: String(t.asset).toUpperCase(), amount: amt, proceeds: proceeds, cost: got.cost,
                  gain: proceeds - got.cost, lots: got.lots, type: type, incomplete: got.missing > 0 };
        if (type === "swap") {
          if (!t.toAsset || num(t.toAmount) <= 0) warnings.push({ row: t._i, code: "swap" });
          else { addLot(t.toAsset, num(t.toAmount), eur, t.date); d.toAsset = String(t.toAsset).toUpperCase(); d.toAmount = num(t.toAmount); }
        }
        disposals.push(d); return;
      }
      warnings.push({ row: t._i, code: "type" });
    });
    var inYear = year ? disposals.filter(function (d) { return d.date.slice(0, 4) === year; }) : disposals;
    var gains = 0, losses = 0, byAsset = {};
    inYear.forEach(function (d) {
      if (d.gain >= 0) gains += d.gain; else losses += -d.gain;
      var a = byAsset[d.asset] = byAsset[d.asset] || { asset: d.asset, proceeds: 0, cost: 0, gain: 0, count: 0 };
      a.proceeds += d.proceeds; a.cost += d.cost; a.gain += d.gain; a.count++;
    });
    var net = gains - losses, holdings = {};
    Object.keys(lots).forEach(function (a) {
      var q = lots[a].reduce(function (s, l) { return s + l.qty; }, 0), c = lots[a].reduce(function (s, l) { return s + l.cost; }, 0);
      if (q > EPS) holdings[a] = { qty: q, cost: c };
    });
    return { disposals: inYear, allDisposals: disposals, gains: gains, losses: losses, net: net,
             tax: tax(Math.max(0, net), year), scaleYear: scaleFor(year).year, byAsset: Object.keys(byAsset).sort().map(function (k) { return byAsset[k]; }),
             holdings: holdings, warnings: warnings };
  }

  function tax(base, year) {
    var BR = year ? scaleFor(year).b : BRACKETS;
    var left = base, prev = 0, total = 0, parts = [];
    for (var i = 0; i < BR.length && left > 0; i++) {
      var top = BR[i][0], rate = BR[i][1], slice = Math.min(left, top - prev);
      parts.push({ from: prev, to: top, rate: rate, base: slice, tax: slice * rate });
      total += slice * rate; left -= slice; prev = top;
    }
    return { base: base, total: total, effective: base > 0 ? total / base : 0, parts: parts };
  }

  // Modelo 721: foreign-custodied crypto above EUR 50,000 at 31 Dec (self-custody excluded).
  function m721(foreignEur, lastFiledEur) {
    var v = num(foreignEur), last = lastFiledEur == null || lastFiledEur === "" ? null : num(lastFiledEur);
    if (v <= 50000) return { required: false, reason: "under" };
    if (last === null) return { required: true, reason: "first" };
    return v - last > 20000 ? { required: true, reason: "increase" } : { required: false, reason: "no-increase" };
  }

  // CSV: header row required; columns date,type,asset,amount,eur,fee,toAsset,toAmount (any order, case-insensitive).
  function parseCSV(text) {
    var lines = String(text).replace(/\r/g, "").split("\n").filter(function (l) { return l.trim(); });
    if (!lines.length) return [];
    var sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ";" : ",";
    function split(l) {
      var out = [], cur = "", q = false;
      for (var i = 0; i < l.length; i++) {
        var ch = l[i];
        if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
        else if (ch === sep && !q) { out.push(cur); cur = ""; } else cur += ch;
      }
      out.push(cur); return out.map(function (s) { return s.trim(); });
    }
    var head = split(lines[0]).map(function (h) { return h.toLowerCase().replace(/[^a-z]/g, ""); });
    var map = { date: "date", fecha: "date", type: "type", tipo: "type", asset: "asset", activo: "asset", amount: "amount", cantidad: "amount",
                eur: "eur", valoreur: "eur", value: "eur", valor: "eur", fee: "fee", fees: "fee", comision: "fee", comisin: "fee", eurvalue: "eur", valueeur: "eur", valoreneur: "eur", valorenes: "eur", toasset: "toAsset", aactivo: "toAsset",
                toamount: "toAmount", acantidad: "toAmount" };
    return lines.slice(1).map(function (l) {
      var cells = split(l), o = {};
      head.forEach(function (h, i) { if (map[h]) o[map[h]] = cells[i]; });
      if (o.date) { var dt = String(o.date).trim(), m = dt.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
        o.date = m ? m[3] + "-" + ("0" + m[2]).slice(-2) + "-" + ("0" + m[1]).slice(-2) : /^\d{4}-\d{2}-\d{2}/.test(dt) ? dt.slice(0, 10) : dt; }
      if (sep === ";") ["amount", "eur", "fee", "toAmount"].forEach(function (k) { if (o[k] != null && o[k] !== "") o[k] = num(o[k], true); });
      if (o.type) { var ty = o.type.toLowerCase(); o.type = ty === "compra" ? "buy" : ty === "venta" ? "sell" : ty === "permuta" ? "swap" : ty; }
      return o;
    });
  }

  return { run: run, tax: tax, m721: m721, parseCSV: parseCSV, num: num, BRACKETS: BRACKETS, SCALES: SCALES, scaleFor: scaleFor, r2: r2 };
})();
if (typeof module !== "undefined") module.exports = CT;
