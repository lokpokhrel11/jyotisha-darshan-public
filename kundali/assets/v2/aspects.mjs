// SPDX-License-Identifier: AGPL-3.0-or-later
const wrap=x=>(x+12)%12
export function aspects(i,h){
 const distances=[[],[7],[7],[4,7,8],[7],[5,7,9],[7],[3,7,10],[],[]]
 return distances[i].map(d=>wrap(h+d-2)+1)
}
