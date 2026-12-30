// SPDX-License-Identifier: AGPL-3.0-or-later
// Gotra names a family can choose from: 110 spellings from Lok Pokhrel's Janmapatrika Sanskrit Package v2 (30 December 2026).
// A starting list, not a census or an authority. Nothing here looks at a surname, a chart or another person: a gotra is
// used only when the family has picked or typed it and ticked that it is theirs.
// Row: id, spelling, source (N Nepali list, S South Indian list, I forms also found in pravara lists, A Agrawal clans),
// 1 = quoted in the sentence instead of joined to the word gotra, other spellings used only for searching.
// Changed from the package: आर्तिषेण → आर्ष्टिषेण (the ṛṣi is Ārṣṭiṣeṇa) and सांकृति → साङ्कृति (as शङ्ख, आङ्गिरस); old spellings still found.
const ROWS = [
  ["angiras", "अङ्गिरस्", "N", 1, "अंगिरस Angirasa Angiras"],
  ["agasti", "अगस्ति", "N", 0, "Agasthi"],
  ["agastya", "अगस्त्य", "N", 0, "Agasthya"],
  ["atri", "अत्रि", "N", 0, "Athri"],
  ["apastamba", "आपस्तम्ब", "N", 0, "आपस्तंभ Apasthamba"],
  ["atreya", "आत्रेय", "N", 0, "Aathreya"],
  ["upamanyu", "उपमन्यु", "N", 0, "Upamanyu"],
  ["ushanas", "उशनस्", "N", 1, "उषानस Ushanas"],
  ["kashyapa", "काश्यप", "N", 0, "Kashyap Kaashyapa"],
  ["katyayana", "कात्यायन", "N", 0, "Katyayan"],
  ["kaundinya", "कौण्डिन्य", "N", 0, "कौडिन्य कौडिण्य कौण्डिण्य Kaundinaya Kondinya"],
  ["kaushika", "कौशिक", "N", 0, "Kaushik Kausika"],
  ["garga", "गर्ग", "N", 0, "Garg"],
  ["gautama", "गौतम", "N", 0, "Gautam Gauthama"],
  ["ghritakaushika", "घृतकौशिक", "N", 0, "Ghritakaushik GhritaKaushik"],
  ["mandavya", "माण्डव्य", "N", 0, "मांडव्य Maandavya"],
  ["jamadagni", "जमदग्नि", "N", 0, "Jamadagni"],
  ["daksha", "दक्ष", "N", 0, "Daksh"],
  ["dhananjaya", "धनञ्जय", "N", 0, "धनंजय Dhananjay"],
  ["parashara", "पराशर", "N", 0, "Parashar Parasara"],
  ["brihaspati", "बृहस्पति", "N", 0, "Brhaspati"],
  ["baudhayana", "बौधायन", "N", 0, "बौदायन Bodhayana"],
  ["bharadvaja", "भारद्वाज", "N", 0, "Bharadwaj Bhardwaj Bharadwaja Bharadvaj Bhardvaj"],
  ["bhargava", "भार्गव", "N", 0, "Bhargav"],
  ["manu", "मनु", "N", 0, "Manu"],
  ["maudgalya", "मौद्गल्य", "N", 0, "मौदगल्य Maudgalya Moudgalya"],
  ["yajnavalkya", "याज्ञवल्क्य", "N", 0, "यज्ञवल्क्य Yagyavalkya"],
  ["likhita", "लिखित", "N", 0, "Likhit"],
  ["vatsa", "वत्स", "N", 0, "Vats Watsa"],
  ["vasishtha", "वसिष्ठ", "N", 0, "वशिष्ठ Vashishtha Vasishta Vashisht Vashistha Basistha"],
  ["vishvamitra", "विश्वामित्र", "N", 0, "Vishwamitra Visvamitra"],
  ["vishnu", "विष्णु", "N", 0, "Vishnu"],
  ["vyasa", "व्यास", "N", 0, "Vyas"],
  ["shankha", "शङ्ख", "N", 0, "शंख Shankh"],
  ["shatatapa", "शातातप", "N", 1, "शतताप Shatatap"],
  ["samvarta", "संवर्त", "N", 0, "Samvart"],
  ["harita", "हरित", "N", 0, "Haritha"],
  ["shandilya", "शाण्डिल्य", "N", 0, "शांडिल्य साण्डिल्य Sandilya Shaandilya"],
  ["shaunaka", "शौनक", "N", 0, "Shaunaka Saunaka"],
  ["kasyapa", "कश्यप", "S", 0, "Kasyapa Kashyap"],
  ["bhrigu", "भृगु", "S", 0, "Bhrgu"],
  ["jabali", "जाबालि", "S", 0, "Jaabaali"],
  ["jamadagnya", "जामदग्न्य", "S", 0, "Jamadagnya"],
  ["jaimini", "जैमिनि", "S", 0, "Jaimini"],
  ["mandukeya", "माण्डूकेय", "S", 0, "Mandukeya"],
  ["vadhula", "वाधूल", "S", 0, "Vathoola Vadhoola"],
  ["shrivatsa", "श्रीवत्स", "S", 0, "Srivatsa Srivathsa Shrivats"],
  ["kanaka", "कनक", "S", 0, "Kanaka"],
  ["yajnapati", "यज्ञपति", "S", 0, "Yajnapati"],
  ["artishena", "आर्ष्टिषेण", "S", 0, "आर्तिषेण आर्ष्टिसेन Artishena Arshtishena"],
  ["ashvalayana", "आश्वलायन", "S", 0, "Asvalayana"],
  ["gargya", "गार्ग्य", "S", 0, "Gargya"],
  ["nairrita", "नैर्ऋत", "S", 1, "Nairruthi"],
  ["gargeya", "गार्गेय", "S", 0, "Gargeya"],
  ["paurukutsa", "पौरुकुत्स", "S", 0, "Paurukutsa"],
  ["rathitara", "रथीतर", "S", 0, "Rathitara"],
  ["vishnuvriddha", "विष्णुवृद्ध", "S", 0, "Vishnuvruddha"],
  ["shatamarshana", "शठमर्षण", "S", 1, "Shatamarshana"],
  ["sankriti", "साङ्कृति", "S", 1, "सांकृति Sankruthi Sankriti"],
  ["ayasya", "आयास्य", "S", 0, "Ayasya"],
  ["kanva", "कण्व", "S", 0, "Kanva"],
  ["kapila", "कपिल", "S", 0, "Kapil"],
  ["kutsa", "कुत्स", "S", 0, "Kutsa"],
  ["lohita", "लोहित", "S", 0, "Lohit"],
  ["uddalaka", "उद्दालक", "S", 0, "Uddalaka"],
  ["mudgala", "मुद्गल", "S", 0, "Mudgal"],
  ["dattatreya", "दत्तात्रेय", "S", 0, "Dattatreya"],
  ["patanjala", "पातञ्जल", "S", 0, "Patanjala"],
  ["devarata", "देवरात", "S", 0, "Devarata"],
  ["vasishtha-vriddhi", "वासिष्ठ", "S", 0, "Vaasishta"],
  ["kanva-vriddhi", "काण्व", "S", 0, "Kaanva"],
  ["jatukarnya", "जातूकर्ण्य", "S", 0, "Jatukarnya"],
  ["maudgala", "मौद्गल", "S", 0, "Maudgala"],
  ["naidhruva", "नैध्रुवकाश्यप", "S", 1, "NaidhruvaKashyapa"],
  ["raibhya", "रैभ्य", "S", 0, "Raibhya"],
  ["vatsya", "वात्स्य", "S", 0, "Vatsya"],
  ["idhmavaha", "इध्मवाह", "S", 0, "Idhmavaha"],
  ["pulaha", "पुलह", "S", 0, "Pulaha"],
  ["aghamarshana", "अघमर्षण", "S", 0, "Aghamarshana"],
  ["galava", "गालव", "S", 0, "Galava"],
  ["kamakayana", "कामकायन", "S", 1, "Kamakayana"],
  ["utathya", "उतथ्य", "S", 0, "Utathya"],
  ["angirasa", "आङ्गिरस", "I", 1, "आंगिरस Angirasa"],
  ["vatsa-vriddhi", "वात्स", "I", 1, "Vaatsa"],
  ["chyavana", "च्यवन", "I", 1, "Chyavana"],
  ["aurva", "और्व", "I", 1, "Aurva"],
  ["kautsa", "कौत्स", "I", 1, "Kautsa"],
  ["vaishvamitra", "वैश्वामित्र", "I", 1, "Vaishvamitra"],
  ["aupa", "औपमन्यव", "I", 1, "Aupamanyava"],
  ["parasharya", "पाराशर्य", "I", 1, "Parasharya"],
  ["shandila", "शाण्डिल", "I", 1, "Shandila"],
  ["agastya-vriddhi", "आगस्त्य", "I", 1, "Aagastya"],
  ["bansal", "बंसल", "A", 1, "Bansal"],
  ["goyal", "गोयल", "A", 1, "Goyal"],
  ["kuchhal", "कुच्छल", "A", 1, "Kuchhal"],
  ["kansal", "कंसल", "A", 1, "Kansal"],
  ["bindal", "बिंदल", "A", 1, "Bindal"],
  ["jindal", "जिंदल", "A", 1, "Jindal"],
  ["mittal", "मित्तल", "A", 1, "Mittal"],
  ["tingal", "तिंगल", "A", 1, "Tingal"],
  ["tayal", "तायल", "A", 1, "Tayal"],
  ["nangal", "नांगल", "A", 1, "Nangal"],
  ["mangal", "मंगल", "A", 1, "Mangal"],
  ["airan", "ऐरन", "A", 1, "Airan"],
  ["madhukul", "मधुकुल", "A", 1, "Madhukul"],
  ["goyan", "गोयन", "A", 1, "Goyan"],
  ["gangal", "गंगल", "A", 1, "Gangal"],
  ["singhal", "सिंघल", "A", 1, "Singhal"],
  ["singla", "सिंगला", "A", 1, "Singla"],
  ["singhala", "सिंघला", "A", 1, "Singhala"]
];
export const GOTRAS = Object.freeze(ROWS.map(([id, name, source, quoted, other]) => Object.freeze({id, name, source, quoted: !!quoted, aliases: Object.freeze(other.split(' '))})));

const plain = s => s.normalize('NFC').toLowerCase().replace(/[\s_\-\u200b-\u200d]/g, '');
// Spelling differences that families and lists mix up. For searching only, never for printing.
const fold = s => plain(s)
  .replace(/[ङञणनम]्(?=[क-ह])/g, 'ं').replace(/ँ/g, 'ं').replace(/[शष]/g, 'स').replace(/ब/g, 'व').replace(/ण/g, 'न').replace(/ी/g, 'ि').replace(/ू/g, 'ु').replace(/ृ/g, '्रि').replace(/ऋ/g, 'रि').replace(/्$/, '')
  .replace(/aa/g, 'a').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/([bcdgkpst])h/g, '$1').replace(/w/g, 'v').replace(/ri|ru/g, 'r').replace(/(.)\1/g, '$1').replace(/a$/, '');
const INDEX = GOTRAS.map(g => ({g, own: [g.name, g.id.replace(/-.*/, '')], all: [g.name, g.id.replace(/-.*/, ''), ...g.aliases]}));
/** Up to `most` entries close to the typed text, nearest first. Suggestions only: the family chooses. */
export function searchGotra(text, most = 8) {
  const q = plain(text.replace(/\s*(गोत्र|gotra)\s*$/i, '')), f = fold(text.replace(/\s*(गोत्र|gotra)\s*$/i, ''));
  if (!q) return [];
  const rank = e => plain(e.g.name) === q ? 0 : e.all.some(n => plain(n) === q) ? 1 : e.all.some(n => plain(n).startsWith(q)) ? 2
    : f && e.all.some(n => fold(n) === f) ? 3 : f && e.all.some(n => fold(n).startsWith(f)) ? 4 : f.length > 1 && e.all.some(n => plain(n).includes(q) || fold(n).includes(f)) ? 5 : 9;
  return INDEX.map((e, i) => [rank(e), i, e.g]).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, most).map(x => x[2]);
}
/** Quotation marks and text-direction controls would break the sentence, so they are refused, not removed. */
export const badText = s => /[«»\u200e\u200f\u202a-\u202e\u2066-\u2069]/u.test(s);
/** The words for the birth statement. A listed spelling is joined to the word gotra; any other stays exactly as typed, in quotes. */
export function gotraPhrase(name) {
  const n = String(name || '').normalize('NFC').trim();
  if (!n || badText(n)) return '';
  const g = GOTRAS.find(x => x.name === n);
  return g && !g.quoted ? n + 'गोत्रे' : '«' + n + '» इति प्रसिद्धे गोत्रे';
}
