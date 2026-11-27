# Spain crypto tax calculator (FIFO, swaps, Modelo 721)

Open-source engine behind the free calculator at https://borbur.net/tools/spain-crypto-tax-calculator/ (Spanish: https://borbur.net/es/herramientas/calculadora-impuestos-criptomonedas/), by Borja Burguillos.

- FIFO per crypto across all wallets and exchanges (DGT criterion; common regime, not Basque Country or Navarre)
- Crypto-to-crypto swaps are disposals at market value; fees add to cost and reduce proceeds
- Savings-base scale by year (2025 and 2026: 19% to €6,000, 21% to €50,000, 23% to €200,000, 27% to €300,000, 30% above)
- Modelo 721 check (over €50,000 with providers abroad on 31 December; re-file when up by more than €20,000)
- CSV parser: English or Spanish headers, comma or semicolon, DD/MM/YYYY or YYYY-MM-DD

```js
const CT = require("./cryptotax.js");
const r = CT.run(CT.parseCSV("date,type,asset,amount,eur,fee\n2025-01-10,buy,BTC,1,40000,20\n2025-06-01,sell,BTC,1,50000,25"), { year: 2025 });
console.log(r.net, r.tax.total);
```

Free JSON API: `https://borbur.net/api/spain-crypto-tax?csv=...` (lines separated by `|`). MCP server: `https://borbur.net/mcp`, tool `spain_crypto_tax`. Docs: https://borbur.net/developers/

Estimate, not tax advice. Tests: `node test.js`. Licence: MIT.
