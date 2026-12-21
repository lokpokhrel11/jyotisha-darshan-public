export function chart(x,sign,label){
 const points=[[180,90],[90,37],[36,90],[90,180],[36,270],[90,323],[180,270],[270,323],[324,270],[270,180],[324,90],[270,37]]
 return `<div><h3>${label}</h3><svg viewBox="-2 -2 364 364" role="img" aria-label="${label} · ग्रह विवरण तल दिइएको छ"><path d="M0 0H360V360H0Z M0 0L360 360M360 0L0 360M180 0L360 180 180 360 0 180Z" fill="none" stroke="#9d783c" stroke-width="1.6"/>${points.map(([a,b],i)=>{
 const s=(sign[0]+i)%12
 const names=['','सू','च','मं','बु','गु','शु','श','रा','के'].filter((n,j)=>n&&sign[j]===s)
 const lines=names.join(' ').match(/(?:\S+\s*){1,3}/gu)||[]
 return `<g text-anchor="middle" transform="translate(${a},${b-lines.length*7})"><text fill="#805615" y="5">${s+1}</text>${lines.map((v,k)=>`<text y="${21+k*15}" font-size="13">${v}</text>`).join('')}</g>`
 }).join('')}</svg></div>`
}
