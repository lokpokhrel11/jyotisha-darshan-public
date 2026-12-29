// SPDX-License-Identifier: AGPL-3.0-or-later
// Shared with practical/reading.mjs. Ascendant 0, Sun 1 through Ketu 9. Signs 0–11, houses 1–12.
export const lord=[3,6,4,2,1,4,6,3,5,7,7,5]
export const exalt=[null,0,1,9,5,3,11,6,2,8]
const friends=['','235','14','125','16','123','47','46']
const enemies=['','67','','4','2','46','12','123']
export const topics=['स्वभाव र निर्णय','बचत, वाणी र परिवार','पहल, संवाद र भाइबहिनी','आमा, घर र सवारी','विद्या, प्रेम र सन्तान','सेवा, ऋण र प्रतिस्पर्धा','विवाह र साझेदारी','परिवर्तन र अवरोध','गुरु, धर्म र उच्च अध्ययन','पेशा र जिम्मेवारी','आय र लाभ','खर्च र विदेश']
export const focus=['स्वभाव','सञ्चय','पहल','गृहसुख','विद्या','प्रतिस्पर्धा','साझेदारी','परिवर्तन','भाग्य','काम','लाभ','खर्च']
export const karaka=[1,5,3,2,5,3,6,7,5,1,5,7]
export const nums=topics.map((_,i)=>i+1)
export const planets=nums.slice(0,9)
export const element=['अग्नि','पृथ्वी','वायु','जल']
export function strength(p,s){
 if(exalt[p]===s)return p===4?'उच्च र स्वगृही':'उच्च'
 if(p>7)return 'उच्चबाहेक बल वर्गीकरण रोकिएको'
 if((exalt[p]+6)%12===s)return 'नीच'
 const k=lord[s]
 return k===p?'स्वगृही':friends[p].includes(k)?'मित्र राशि':enemies[p].includes(k)?'शत्रु राशि':'सम राशि'
}
export function facts(x,h){
 const sign=(x.sign[0]+h-1)%12,p=lord[sign]
 const residents=n=>planets.filter(i=>x.house[i]===n)
 const other=nums.find(n=>n!==h&&lord[(x.sign[0]+n-1)%12]===p)
 return {sign,p,to:x.house[p],occupants:residents(h),other,also:other?residents(other):[],
 incoming:planets.filter(i=>x.outgoing[i].includes(h))}
}
