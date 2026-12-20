(() => {
 const synonyms={lagna:'लग्न',lagnesh:'लग्नेश',bhava:'भाव',graha:'ग्रह',chandra:'चन्द्र',nakshatra:'नक्षत्र',dasha:'दशा',rashi:'राशि',drishti:'दृष्टि',dristi:'दृष्टि',yoga:'योग',gochar:'गोचर',shani:'शनि',mangal:'मङ्गल',guru:'गुरु',rahu:'राहु',ketu:'केतु'}
 window.studyText=value=>String(value).normalize('NFC').toLowerCase()
  .replace(/[०-९]/g,n=>'०१२३४५६७८९'.indexOf(n))
  .replace(/[a-z]+/g,word=>Object.hasOwn(synonyms,word)?synonyms[word]:word)
  .replace(/मंगल/g,'मङ्गल').replace(/बृहस्पति/g,'गुरु').replace(/चंद्र/g,'चन्द्र').replace(/राशी/g,'राशि').trim()
})()
