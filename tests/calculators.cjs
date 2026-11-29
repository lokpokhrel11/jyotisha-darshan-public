const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const index = fs.readFileSync('index.html', 'utf8');
const script = fs.readFileSync('public-preview.js', 'utf8');
const from = script.indexOf('const chapterAngle=');
const to = script.indexOf('// Source-verified Chapter 1 lists');
assert(from !== -1 && to > from);

for (const id of ['tithiCalculate','tithiCalcResult','sunLongitude','moonLongitude']) {
  assert.equal(index.split('id="'+id+'"').length, 2, id);
}
assert.doesNotMatch(index, /id="(?:ht\w+|nakCalculate|reverseCalculate|calculate|homeCalculators)"/);
assert.doesNotMatch(index, /src="(?:home-tools|district-sunrise)\.js/);
assert.match(index, /id="chartLabels"/);
assert.match(index, /id="chapter2ExamForm"/);

const fields = { sunLongitude: {}, moonLongitude: {}, tithiCalcResult: {} };
let calculate;
fields.tithiCalculate = {addEventListener(event, callback) {
  assert.equal(event, 'click');
  calculate = callback;
}};
vm.runInNewContext(script.slice(from, to), { $: id => fields[id] });
assert.equal(typeof calculate, 'function');

const cases = [
  ['350', '14', /२४|24\.000000/ , /शुक्ल तृतीया/],
  ['३५०', '१४', /शुक्ल तृतीया/],
  ['11/20/0/0', '0/14/0/0', /शुक्ल तृतीया/],
  ['0', '0', /शुक्ल प्रतिपदा/],
  ['0', '168', /शुक्ल पूर्णिमा/],
  ['0', '180', /कृष्ण प्रतिपदा/],
  ['0', '348', /कृष्ण औँसी/],
  ['360', '0', /३६० भन्दा कम/],
  ['0', '0/30/0/0', /३६० भन्दा कम/],
];
for (const [sun, moon, ...expected] of cases) {
  fields.sunLongitude.value = sun;
  fields.moonLongitude.value = moon;
  calculate();
  for (const match of expected) assert.match(fields.tithiCalcResult.textContent, match);
}
console.log('Passed the single-tool layout check and all '+cases.length+' tithi cases.');
