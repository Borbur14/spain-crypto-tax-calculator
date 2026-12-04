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

## Guides that explain the rules

- [How Bitcoin is taxed in Spain](https://borbur.net/topics/bitcoin-tax-spain/) · [Cómo tributa Bitcoin en España](https://borbur.net/es/temas/como-tributa-bitcoin-en-espana/)
- [Offsetting crypto losses in your 2026 Spanish tax return](https://borbur.net/topics/spain-crypto-losses-tax-2026/) · [Compensar pérdidas de criptomonedas en la Renta](https://borbur.net/es/temas/compensar-perdidas-criptomonedas-renta-2026/)
- [What the Spanish tax office knows about your crypto (Modelo 172/173, 721, DAC8)](https://borbur.net/topics/what-spanish-tax-office-knows-about-your-crypto/) · [Qué sabe Hacienda de tus criptomonedas](https://borbur.net/es/temas/que-sabe-hacienda-de-tus-criptomonedas/)
- [Ways to lower your Spanish tax before 31 December 2026](https://borbur.net/topics/spain-tax-saving-before-31-december-2026/) · [Ahorrar IRPF antes del 31 de diciembre](https://borbur.net/es/temas/ahorrar-irpf-antes-31-diciembre-2026/)
- [The GENIUS Act and your USDT or USDC](https://borbur.net/topics/genius-act-usdt-usdc-uae-spain/)
- [How to keep Bitcoin safe](https://borbur.net/topics/how-to-keep-bitcoin-safe/) · [Bitcoin scams to avoid](https://borbur.net/topics/bitcoin-scams/)

## Related calculators

- [Spain investment tax calculator](https://borbur.net/tools/spain-investment-tax-calculator/) (interest, dividends and gains on the savings base) · [Calculadora de impuestos de inversiones](https://borbur.net/es/herramientas/calculadora-impuestos-inversiones/)
- [Savings vs inflation vs Bitcoin](https://borbur.net/tools/savings-inflation-bitcoin-calculator/) · [Calculadora ahorro, inflación y Bitcoin](https://borbur.net/es/herramientas/calculadora-ahorro-inflacion-bitcoin/)
- [Tax residency day counter](https://borbur.net/tools/tax-residency-day-counter/) · [Spain net salary calculator](https://borbur.net/tools/spain-net-salary-calculator/) · [all tools](https://borbur.net/tools/)
- Other open code: [spain-salary-calculator-2026](https://github.com/Borbur14/spain-salary-calculator-2026) · [salary-tax-2026](https://github.com/Borbur14/salary-tax-2026)

## About the author

[Borja Burguillos](https://borbur.net/about/) writes about money, pay and work. His book *[Why Bitcoin Had to Exist](https://borbur.net/books/why-bitcoin-had-to-exist/)* (in Spanish, *[Por qué existe Bitcoin](https://borbur.net/es/libros/por-que-existe-bitcoin/)*) explains what Bitcoin is for; *[Stablecoins for a Better World](https://borbur.net/books/stablecoins-for-a-better-world/)* covers digital dollars. More: [Bitcoin guides](https://borbur.net/topics/bitcoin/) · [best Bitcoin books](https://borbur.net/topics/best-bitcoin-books/).

## En español

Motor de código abierto de la [calculadora de impuestos de criptomonedas](https://borbur.net/es/herramientas/calculadora-impuestos-criptomonedas/) de borbur.net: FIFO por criptomoneda, permutas cripto-cripto, escala del ahorro del 19% al 30% y aviso del Modelo 721. Estimación, no asesoramiento fiscal.

Estimate, not tax advice. Tests: `node test.js`. Licence: MIT. Credit "Borja Burguillos, borbur.net" with a link to [borbur.net](https://borbur.net/).
