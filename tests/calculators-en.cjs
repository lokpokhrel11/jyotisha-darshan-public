const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const index = fs.readFileSync('en/index.html', 'utf8');
const script = fs.readFileSync('en/public-preview.js', 'utf8');
const from = script.indexOf('const chapterAngle=');
const to = script.indexOf('// Source-verified Chapter 1 lists');
assert(from !== -1 && to > from);
for (const id of ['tithiCalculate','tithiCalcResult','sunLongitude','moonLongitude','chartLabels','chapter2ExamForm']) {
  assert.equal(index.split('id="'+id+'"').length, 2, id);
}
const fields = { sunLongitude: {}, moonLongitude: {}, tithiCalcResult: {} };
let calculate;
fields.tithiCalculate = {addEventListener(event, cb) { assert.equal(event, 'click'); calculate = cb; }};
vm.runInNewContext(script.slice(from, to), { $: id => fields[id] });
const cases = [
  ['350', '14', /24\.000000/, /Tṛtīyā, lunar day 3 of the bright fortnight/],
  ['11/20/0/0', '0/14/0/0', /Tṛtīyā, lunar day 3 of the bright fortnight/],
  ['0', '0', /Pratipadā, lunar day 1 of the bright fortnight/],
  ['0', '168', /Pūrṇimā \(full moon\), lunar day 15 of the bright fortnight/],
  ['0', '180', /Pratipadā, lunar day 1 of the dark fortnight/],
  ['0', '348', /Amāvasyā \(new moon\), lunar day 15 of the dark fortnight/],
  ['360', '0', /less than 360/],
  ['0', '0/30/0/0', /less than 360/],
];
for (const [sun, moon, ...expected] of cases) {
  fields.sunLongitude.value = sun; fields.moonLongitude.value = moon; calculate();
  for (const m of expected) assert.match(fields.tithiCalcResult.textContent, m);
  assert.doesNotMatch(fields.tithiCalcResult.textContent, /[ऀ-ॿ]/);
}
console.log('English edition: passed all '+cases.length+' lunar-day cases.');
