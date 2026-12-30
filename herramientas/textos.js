/* Saca en JSON todos los textos que necesitan voz: node herramientas/textos.js > textos.json */
global.window = {};
for (const f of ['a1', 'a2', 'b1']) require('../curso/' + f + '.js');
const M = require('../motor.js');
console.log(JSON.stringify(M.textosVoz(M.lee(window.CURSO))));
