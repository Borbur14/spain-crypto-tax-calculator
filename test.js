const CT=require('./cryptotax.js');let ok=0,bad=0;
function eq(a,b,m){if(Math.abs(a-b)<0.01){ok++}else{bad++;console.log('FAIL',m,a,b)}}
// 1 FIFO: buy 1 BTC 10000 (+10 fee), buy 1 BTC 20000, sell 1.5 BTC for 45000 fee 45
let r=CT.run([{date:'2026-01-10',type:'buy',asset:'btc',amount:1,eur:10000,fee:10},{date:'2026-02-10',type:'buy',asset:'BTC',amount:1,eur:20000},{date:'2026-06-01',type:'sell',asset:'BTC',amount:1.5,eur:45000,fee:45}],{year:2026});
eq(r.disposals[0].cost,10010+10000,'fifo cost');eq(r.disposals[0].gain,44955-20010,'gain');eq(r.holdings.BTC.qty,0.5,'left qty');eq(r.holdings.BTC.cost,10000,'left cost');
// 2 tax brackets: base 60000 -> 6000*.19+44000*.21+10000*.23
eq(CT.tax(60000).total,1140+9240+2300,'brackets');eq(CT.tax(400000).total,1140+9240+34500+27000+30000,'top');
// 3 swap BTC->ETH taxable, ETH cost = market value
r=CT.run([{date:'2025-01-01',type:'buy',asset:'BTC',amount:1,eur:30000},{date:'2026-03-01',type:'swap',asset:'BTC',amount:1,eur:50000,toAsset:'ETH',toAmount:20},{date:'2026-05-01',type:'sell',asset:'ETH',amount:10,eur:20000}],{year:2026});
eq(r.disposals[0].gain,20000,'swap gain');eq(r.disposals[1].gain,20000-25000,'eth sale loss');eq(r.net,15000,'net');
// 4 year filter + oversell warning
r=CT.run([{date:'2025-03-01',type:'buy',asset:'SOL',amount:10,eur:1000},{date:'2025-12-01',type:'sell',asset:'SOL',amount:5,eur:1500},{date:'2026-01-05',type:'sell',asset:'SOL',amount:8,eur:1600}],{year:2026});
eq(r.disposals.length,1,'year filter');eq(r.warnings.filter(w=>w.code==='short').length,1,'short warn');eq(r.disposals[0].cost,500,'partial cost');
// 5 m721
console.log(JSON.stringify([CT.m721(40000),CT.m721(60000),CT.m721(65000,50000),CT.m721(75000,50000)].map(x=>x.reason)));
// 6 CSV es
let rows=CT.parseCSV('Fecha;Tipo;Activo;Cantidad;Valor EUR;Comision\n2026-01-01;compra;BTC;0,5;"40.000,50";5\n2026-02-01;venta;BTC;0,5;45000;5');
console.log(JSON.stringify(rows));r=CT.run(rows,{year:2026});eq(r.net,44995-40005.5,'csv es');
console.log('ok',ok,'bad',bad);
