import {extend,topics as keywords} from './lessons.mjs'
import fs from 'node:fs'
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8').trim()
const save=(f,v)=>fs.writeFileSync(new URL(f,import.meta.url),v)
const topics=read('topics.txt').split('\n').map(x=>x.split('|'))
const names='आशा विनय रीता विवेक माया अनिल सरिता सुमन कविता किरण'.split(' ')
const last='शर्मा तामाङ श्रेष्ठ थापा राई यादव गुरुङ पौडेल लिम्बू साह खड्का मगर'.split(' ')
const P='लग्न सूर्य चन्द्र मङ्गल बुध बृहस्पति शुक्र शनि राहु केतु'.split(' ')
const S='मेष वृष मिथुन कर्कट सिंह कन्या तुला वृश्चिक धनु मकर कुम्भ मीन'.split(' ')
const lord=[3,6,4,2,1,4,6,3,5,7,7,5]
const order=[9,6,1,2,3,8,5,7,4], years=[7,20,6,10,7,18,16,19,17]
const wrap=x=>(x+12)%12
export function aspects(i,h){
 const distances=[[],[7],[7],[4,7,8],[7],[5,7,9],[7],[3,7,10],[],[]]
 return distances[i].map(d=>wrap(h+d-2)+1)
}
const cases=JSON.parse(read('births.json')).map((b,i)=>{
 const h=Math.floor(i/10), j=i%10, [title,k,other,...stories]=topics[h]
 const id='F'+String(i+1).padStart(3,'0'), name=names[j]+' '+last[h]
 const sign=b.a.map(x=>Math.floor(x/108000000)), nav=b.a.map(x=>Math.floor(x/12000000)%12)
 const house=sign.map(x=>wrap(x-sign[0])+1), target=wrap(sign[0]+h), l=lord[target], c=P.indexOf(k)
 const second=Number(other.replace(/[०-९]/g,x=>'०१२३४५६७८९'.indexOf(x)))
 const partner=lord[wrap(sign[0]+second-1)]
 const outgoing=house.map((x,n)=>aspects(n,x))
 const indices=[1,2,3,4,5,6,7,8,9]
 const list=arr=>arr.map(n=>P[n]).join(', ')||'छैन'
 const incoming=x=>list(indices.filter(n=>outgoing[n].includes(x)))
 const occupants=x=>indices.filter(n=>house[n]===x)
 const detail=n=>P[n]+' '+S[sign[n]]+'मा (भाव '+house[n]+')'+(lord[sign[n]]===n?' स्वराशिमा छ।':' छ।')+' उही राशिमा अन्य ग्रह — '+list(occupants(house[n]).filter(x=>x!==n))+'।'
 const m=Math.floor(b.a[2]/48000000)%9, f=b.elapsed/b.total
 let ad=m, end=years[m]/120
 while(end<f){ad=(ad+1)%9;end+=years[ad]/120}
 const dasha=P[order[m]]+' / '+P[order[ad]], balance=(years[m]*(1-f)).toFixed(3)
 const situation=name+'को '+stories[j]+' योजना छ। '+[
 'परिवारको सुझाव फरक छ।','समय आधा मात्र उपलब्ध छ।','पहिलो प्रयास सफल भएन।','साथीले तुरुन्त निर्णय गर्न भनेका छन्।','दुई जानकारको राय बाझिएको छ।','अघिल्लो अनुभव उत्साहजनक थियो।','अर्को जिम्मेवारी थपिएको छ।','जन्मसमय केही मिनेट फरक हुन सक्छ।','आवश्यक कागजात अझै जुटेका छैनन्।','योजनाको मिति तय भएको छैन।'][j]
 const link=house[l]===second||house[partner]===h+1||house[l]===house[partner]
 const tied=[order[m],order[ad]].includes(l)
 // Hypothetical review, using fixed Nepal wall time and 365.25-day years.
 let review=m, age=(Date.parse('2026-04-14T12:00:00Z')-Date.parse(b.date+'T'+b.time+'Z'))/31557600000+f*years[m]
 while(age>=years[review]){
   age-=years[review]
   review=(review+1)%9
 }
 let sub=review
 while(age>=years[review]*years[sub]/120){
   age-=years[review]*years[sub]/120
   sub=(sub+1)%9
 }
 const go=n=>wrap(Math.floor(b.transit[n]/108000000)-sign[0])+1
 const reviewPair=P[order[review]]+' / '+P[order[sub]]
 const exchange=l!==partner&&house[l]===second&&house[partner]===h+1
 const questions=[
 {q:'लग्न र जन्मराशि छुट्याउनुहोस्। '+title+' भावको स्वामी कुन ग्रह हो? यस भावमा रहेका ग्रह र आउने पूर्ण दृष्टि लेख्नुहोस्।',choices:[...new Set([P[l],P[l%7+1],P[(l+1)%7+1]])].sort(),key:P[l],
 hints:['माथिको हीरा पहिलो भाव हो। बायाँतिर गन्नुहोस्।','लग्न राशिबाट '+h+' स्थान अगाडि जानुहोस्।'],
 answer:['लग्न '+S[sign[0]]+' र चन्द्रराशि '+S[sign[2]]+'।',title+' भावमा '+S[target]+' पर्ने हुनाले भावेश '+P[l]+'। निवासी — '+list(occupants(h+1))+'।','पूर्ण दृष्टि दिने — '+incoming(h+1)+'। खाली भावमा पनि भावेश जाँचिन्छ।']},
 {q:stories[j]+' विषयमा भावेश र अभ्यासका कारक '+k+'को स्थिति, स्वराशि बल, युति र दृष्टि तुलना गर्नुहोस्। कुन सङ्केत दोहोरिएको छ?',
 hints:['भावेश बसेको भाव र अध्ययनको भाव अलग हुन सक्छन्।','एकै राशिको युति र पूर्ण दृष्टि अलग सूची बनाउनुहोस्।'],
 answer:[detail(l),c===l?'कारक र भावेश एउटै भएकाले यसलाई दुई स्वतन्त्र प्रमाण नमान्नुहोस्।':detail(c),'भावेशको स्थानमा आउने दृष्टि — '+incoming(house[l])+'। '+(outgoing[l].includes(h+1)?'भावेशले आफ्नै भाव हेर्छ। यसले विषयसँग प्रत्यक्ष सम्बन्ध थप्छ।':'भावेशको आफ्नै भावमा पूर्ण दृष्टि छैन। अन्य सम्बन्ध पनि जाँच्नुहोस्।')+' स्वराशि एउटा बलसूचक मात्र हो। षड्बल र अंशगत निकटता अलग जाँच्नुपर्छ।']},
 {q:title+' र '+topics[second-1][0]+' भाव जोडेर '+stories[j]+' प्रस्तावको पक्ष र विपक्ष लेख्नुहोस्। जन्मदशा, अन्तर्दशा र नवांशले कति आधार दिन्छन्? परिवर्तन योग जाँच्नुहोस्। अभ्यास मिति 2026-04-14 दिउँसो 12 बजे काठमाडौँमा दशा र गोचर तुलना गर्नुहोस्। निर्णयअघि के सोध्नुहुन्छ?',
 hints:['दुवै स्वामीको भाव र पारस्परिक सम्बन्ध जाँच्नुहोस्।','जन्मको दशा र निर्णयको समय छुट्याउनुहोस्।'],
 answer:[topics[second-1][0]+' भावले '+topics[second-1][3]+' जस्ता विषय पनि उठाउँछ। '+detail(partner),
 link?'दुवै स्वामी एउटै भावमा वा एक अर्कोको भावमा छन्। साझा विषय जाँच्ने आधार छ। यसले सफलता सुनिश्चित गर्दैन।':'स्वामीहरू अलग भावमा छन् र एक अर्कोको भावमा छैनन्। यो सीमित जाँचबाट मात्र विषय जोड्ने आधार कमजोर छ।',
 P[l]+' D1 मा '+S[sign[l]]+' र D9 मा '+S[nav[l]]+'। '+(sign[l]===nav[l]?'राशि दोहोरिन्छ। फलको स्वतन्त्र पुष्टि भने हुँदैन।':'राशि बदलिन्छ। D1 को बल जस्ताको तस्तै नसार्नुहोस्।'),
 'जन्ममा '+dasha+'। '+(tied?'भावेश दशाक्रममा सक्रिय छ।':'यी दुई स्वामीमा भावेश पर्दैन।')+' वास्तविक योजना मिति सोध्नुहोस्। '+['परिवारको आपत्ति के हो?','कति समय दिन सकिन्छ?','पहिलेको अवरोध के थियो?','हतारको कारण के हो?','कुन दाबी प्रमाणित छ?','अहिले परिस्थिति के बदलियो?','जिम्मेवारी कसले बाँड्छ?','समयको अभिलेख छ?','कुन प्रमाण बाँकी छ?','वैकल्पिक मिति के हुन्?'][j],
 exchange?'दुई भिन्न भावेशले एकअर्काको राशि लिएकाले परिवर्तन योगको आधार छ।':'भिन्न स्वामीको पारस्परिक राशि साटासाट छैन। युतिलाई परिवर्तन योग नमान्नुहोस्।',
 'अभ्यास मितिमा '+reviewPair+'। लग्नबाट गुरु भाव '+go(5)+' र शनि भाव '+go(7)+' मा। '+([5,7].some(n=>go(n)===h+1||aspects(n,go(n)).includes(h+1))?'कम्तीमा एक गोचर ग्रह भावमा छ वा यसलाई हेर्छ। यसलाई समीक्षा गर्ने अवसरका रूपमा लिन सकिन्छ।':'दुवैको स्थिति वा पूर्ण दृष्टिले यो भाव सिधै छुँदैन। यसलाई निषेध नमान्नुहोस्।')] }
 ].map((q,n)=>({...q,id:id+'-'+(n+1),level:n+1}))
 extend({P,S,h,house,lord,sign,id,questions,occupants,incoming,outgoing,list,years,m,ad,f,a:b.a,nav})
 return {...b,id,h:h+1,title,name,situation,sign,nav,house,outgoing,dasha,reviewPair,balance,questions}
})
const SEC=JSON.parse(read('sections.json'))
for(const x of cases)for(const q of x.questions)q.secs=[...new Set(q.refs.map(r=>SEC[r.split('–')[0]]).filter(Boolean))]
save('cases.json',JSON.stringify({P,S,cases},null,1))
const descriptions={
 'P034.005–006':'मङ्गल र बृहस्पतिको विशेष दृष्टि',
 'P035.032–034':'सात ग्रहका पूर्ण दृष्टि · राहु–केतुको अर्थ खुला',
 'P089.004–005':'ग्रहको स्थिति र सम्बन्ध',
 'P068.018':'जन्म नक्षत्र र महादशा',
 'P069.001–003':'दशा शेषको अनुपात',
 'P081.001–003':'अन्तर्दशाको अवधि',
 'P089.006–010':'खाली भाव र एकराशि स्वामीको अपवाद',
 'P149.002–010':'पञ्च महापुरुष योगका सर्त र सीमा',
 'P150.001–021':'योग तालिका'
}
const source='ज्योतिष अध्ययन नोट'
const rows=cases.flatMap(x=>x.questions.flatMap(q=>q.refs.map(ref=>[source,ref,descriptions[ref]||(ref===x.questions[0].refs[0]?keywords[x.h-1]:'विस्तृत भाव चार्ट · वैकल्पिक अर्थ'),x.title,x.id,q.id,q.level,'cases.json '+q.id+' answer','आंशिक','सम्पादकीय प्रयोग · सम्पूर्ण उत्तरको स्रोत होइन'])))
for(let i=1;i<=173;i++)rows.push([source,'P'+String(i).padStart(3,'0'),'पृष्ठको पूर्ण समीक्षा बाँकी','—','—','—','—','—','अपूर्ण','चित्र र पाठ जाँच्ने'])
save('coverage.csv','\ufeff'+[['Source','Location','Teaching or prompt','House','Case','Questions','Levels','Worked answers','Status','Issue'],...rows].map(r=>r.map(v=>'"'+v+'"').join(',')).join('\n'))
