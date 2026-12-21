import {aspects} from './aspect-rule.mjs'
import assert from 'node:assert/strict'
for(let h=1;h<=12;h++){
 for(let p=1;p<=9;p++){
  const offsets={3:[3,6,7],5:[4,6,8],7:[2,6,9],8:[],9:[]}
  assert.deepEqual(aspects(p,h),(offsets[p]??[6]).map(n=>h+n>12?h+n-12:h+n))
 }
}
console.log('108 planet-house aspect combinations passed')
