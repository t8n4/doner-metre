const D=require("../chromium/price.js"),assert=require("node:assert/strict");
assert.deepEqual(D.normalize({selected:["cag","iskender","beef","chicken","cag"]}).selected,["cag","iskender","beef","chicken"]);
assert.deepEqual(D.convert(1300,{selected:["iskender","cag","chicken"]}).map(x=>x.display),["2","2,1","6,5"]);
assert.deepEqual(D.convert(100,{selected:[]}),[]);
assert.deepEqual(D.normalize({mode:"beef"}).selected,["beef"]);
assert.equal(D.defaults.beef,350);assert.equal(D.defaults.chicken,200);
console.log("6 food selection and pricing tests passed");
