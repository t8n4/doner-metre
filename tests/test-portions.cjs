const D=require("../chromium/price.js"),a=require("node:assert/strict");
a.equal(D.normalize({cagShis:20}).cagShis,15);a.equal(D.normalize({cagShis:-1}).cagShis,1);
a.equal(D.normalize({iskenderPortion:4}).iskenderPortion,2.5);
a.equal(D.convert(930,{selected:["cag"],cag:310,cagShis:3})[0].display,"1");
a.equal(D.convert(1625,{selected:["iskender"],iskender:650,iskenderPortion:2.5})[0].display,"1");
a.equal(D.convert(310,{selected:["cag"],cagShis:15})[0].label,"Cağ kebabı (15 şiş)");
console.log("6 portion tests passed");

a.equal(D.convert(400,{selected:["chicken"],chicken:200,chickenGrams:200})[0].display,"1");
a.equal(D.convert(175,{selected:["beef"],beef:350,beefGrams:50})[0].display,"1");
a.equal(D.normalize({chickenGrams:999}).chickenGrams,250);
a.equal(D.normalize({beefGrams:10}).beefGrams,50);
a.equal(D.convert(350,{selected:["beef"],beefGrams:100})[0].label,"Et döner (100 g)");
console.log("5 gram tests passed");
