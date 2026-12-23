const assert=require('node:assert/strict');const D=require('../chromium/price.js');const tests=[
['₺1.299,90',[1299.9]],['250 TL',[250]],['TRY 1,200.50',[1200.5]],['1 234,56 ₺',[1234.56]],['1.000 TL ve 55,50 TL',[1000,55.5]],['$120 ve 10 EUR',[120,10]],['ABC123 TL',[]],['120TL', [120]],['₺0',[0]],['₺99,99',[99.99]],['300\u00a0TL',[300]],['-50 TL',[]]
];for(const [s,a] of tests)assert.deepEqual(D.find(s).map(x=>x.value),a,s);assert.deepEqual(D.convert(300,{mode:'both',chicken:100,beef:200}).map(x=>x.display),['3','1,5']);assert.equal(D.convert(12,{mode:'beef',beef:100})[0].display,'0,12');assert.equal(D.convert(200,{mode:'chicken',chicken:100})[0].display,'2');console.log(tests.length+3+' tests passed');
assert.deepEqual(D.find('$1.24 USD').map(x=>[x.value,x.currency]),[[1.24,'USD']]);
assert.deepEqual(D.find('€10,20 ve £5.50').map(x=>[x.value,x.currency]),[[10.2,'EUR'],[5.5,'GBP']]);
assert.equal(D.find('CA$19.99')[0].currency,'CAD');
assert.equal(D.convert(2,{mode:'both',chicken:100,beef:200,rates:{USD:50}},'USD')[0].display,'1');
assert.equal(D.convert(10,{mode:'beef'},'UNKNOWN').length,0);
console.log('5 FX tests passed');
