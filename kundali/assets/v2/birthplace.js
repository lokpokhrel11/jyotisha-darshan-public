import {L, lang} from './i18n.js';
import {normalize, compact, soundKey, distance, isDevanagari} from './place-names.mjs';
const gazetteerUrl = new URL('./vendor/birthplaces.json', import.meta.url);
// Towns of 1,000+ people outside Nepal (GeoNames Cities 1000), fetched only when the main list has no match.
const worldUrl = new URL('./vendor/birthplaces-world.json', import.meta.url);
// Nepal's 77 districts and 753 local levels, in English and Nepali.
const unitsUrl = new URL('./vendor/nepal-units.json', import.meta.url);
const aliases = {
  rolpa:['rolps','रोल्पा'], nepal:['नेपाल'], kathmandu:['काठमाडौँ','काठमाडौं','काठमाण्डौ'],
  pokhara:['पोखरा'], biratnagar:['विराटनगर'], birgunj:['वीरगञ्ज','बीरगंज'],
  nepalgunj:['नेपालगञ्ज','नेपालगंज','Nepalganj']
};
const keys = value => [value, ...(Object.hasOwn(aliases, value.toLowerCase()) ? aliases[value.toLowerCase()] : [])].map(compact);
const plain = value => value.normalize('NFD').replace(/([aeiouAEIOU])(\p{M}*)\u0303\p{M}*(?=\p{L})/gu, '$1n').replace(/(\p{Script=Latin})\p{M}+/gu, '$1');
const label = ([name, region, country], countries) => [country === 'NP' ? plain(name) : name, region !== name ? region : '', countries[country]].filter(Boolean).join(', ');

let placeIndexPromise;

function indexPlaces(places, countries) {
  const placeIndex = new Map();
  for (const place of places) {
    const [name, region, country, , , , alternatives] = place;
    const names = new Set([...keys(name), ...alternatives.map(compact)]);
    const districts = region ? keys(region) : [];
    const nations = [...keys(countries[country] || country), compact(country)];
    for (const nameKey of names) {
      const fullNames = [nameKey, ...districts.map(d => nameKey + d), ...nations.map(n => nameKey + n)];
      for (const d of districts) for (const n of nations) fullNames.push(nameKey + d + n);
      for (const key of new Set(fullNames)) {
        if (!placeIndex.has(key)) placeIndex.set(key, []);
        placeIndex.get(key).push(place);
      }
    }
  }
  return placeIndex;
}

async function loadPlaceIndex() {
  const response = await fetch(gazetteerUrl);
  if (!response.ok) throw Error('Could not load birthplace data.');
  const {countries, places} = await response.json();
  return {countries, places, placeIndex: indexPlaces(places, countries)};
}

let worldIndexPromise;
async function loadWorldIndex(countries) {
  const response = await fetch(worldUrl);
  if (!response.ok) throw Error('Could not load world place data.');
  const {places} = await response.json();
  return indexPlaces(places, countries);
}

// ---- Nepal: Nepali script, spelling slips, wards, and local levels ----
let nepalPromise;
async function loadNepal() {
  const response = await fetch(unitsUrl);
  if (!response.ok) throw Error('Could not load Nepal place data.');
  const {districts, units} = await response.json();
  const districtNames = [];                                   // [sound key, plain key, district numbers]
  const add = (name, ids) => districtNames.push([soundKey(name), compact(name), ids]);
  districts.forEach(([en, ne, other], i) => { for (const n of [en, ne, ...other]) add(n, [i]); });
  const at = name => districts.findIndex(d => d[0] === name);
  // Names from before 2015, and spellings the main list uses.
  for (const n of ['Nawalparasi', 'नवलपरासी']) add(n, [at('Nawalpur'), at('Parasi')]);
  for (const n of ['Rukum', 'रुकुम']) add(n, [at('Eastern Rukum'), at('Western Rukum')]);
  for (const [n, d] of [['काभ्रे', 'Kavrepalanchok'], ['Kapilbastu', 'Kapilvastu'], ['Terathum', 'Terhathum'], ['Chitawan', 'Chitwan'], ['Tanahu', 'Tanahun'], ['Sindhupalchowk', 'Sindhupalchok']]) add(n, [at(d)]);
  const byKey = new Map();
  units.forEach((u, i) => { for (const n of [u[0], u[1], ...(u[6] || [])]) { const k = compact(n); if (!byKey.has(k)) byKey.set(k, []); if (!byKey.get(k).includes(i)) byKey.get(k).push(i); } });
  return {districts, units, districtNames, byKey};
}

const TYPES = {M: ['महानगरपालिका', 'Metropolitan City'], S: ['उपमहानगरपालिका', 'Sub-Metropolitan City'], N: ['नगरपालिका', 'Municipality'], G: ['गाउँपालिका', 'Rural Municipality']};
const unitName = u => lang === 'en' ? u[0] + ' ' + TYPES[u[2]][1] : u[1] + ' ' + TYPES[u[2]][0];
const formerly = u => u[6] ? L(' (पहिले ' + u[6][1] + ')', ' (formerly ' + u[6][0] + ')', ' (पहले ' + u[6][1] + ')') : '';
const unitPlace = (np, i) => { const u = np.units[i]; return [u[0], np.districts[u[3]][0], 'NP', u[4], u[5], 'Asia/Kathmandu', [], i, true]; };
const near = (a, b) => Math.hypot(a[3] - b[3], (a[4] - b[4]) * 0.88) < 0.045;      // about 5 km

// One entry for records of the same name that lie within about 5 km: the chart is the same.
function merge(places) {
  const kept = [];
  for (const p of places) if (!kept.some(k => k[2] === 'NP' && p[2] === 'NP' && soundKey(k[0]) === soundKey(p[0]) && near(k, p))) kept.push(p);
  return kept;
}

const NOISE = new Set(['nepal','नेपाल','district','jilla','jila','zilla','jillaa','जिल्ला','जिला','municipality','metropolitan','sub','submetropolitan','rural','city','village','town','vdc','mun','np',
  'nagarpalika','nagarpalica','gaunpalika','gaupalika','gaonpalika','gapa','napa','upamahanagarpalika','mahanagarpalika','नगरपालिका','गाउँपालिका','गाँउपालिका','गाउपालिका','उपमहानगरपालिका','महानगरपालिका',
  'गापा','नपा','गाविस','गा','वि','स','पा','न','ward','wada','woda','वडा','नं','no','province','pradesh','प्रदेश','zone','anchal','अञ्चल','अंचल']);
const words = value => normalize(value).split(' ').filter(w => w && !NOISE.has(w) && !/^\p{N}+$/u.test(w));

function districtOf(text, np) {
  const plainKey = compact(text), sound = soundKey(text);
  let hit = np.districtNames.find(d => d[1] === plainKey) || np.districtNames.find(d => d[0] === sound);
  if (!hit && sound.length >= 4) {
    const close = np.districtNames.filter(d => d[0].length >= 4 && distance(d[0], sound, 1) <= 1);
    if (new Set(close.map(d => d[2].join())).size === 1) hit = close[0];
  }
  return hit?.[2];
}

// The district is normally written last ("Itahari, Sunsari"), sometimes first.
function splitQuery(query, np) {
  const w = words(query), out = [];
  for (const n of [1, 2]) if (w.length >= n) {
    const last = districtOf(w.slice(-n).join(' '), np), first = districtOf(w.slice(0, n).join(' '), np);
    if (last) out.push([w.slice(0, -n).join(' '), last]);
    if (first && w.length > n) out.push([w.slice(n).join(' '), first]);
  }
  return out.length ? out : [[w.join(' '), null]];
}

let nepalSounds;
function soundsOf(places) {
  return nepalSounds ??= places.filter(p => p[2] === 'NP').map(p => [p, [...new Set([p[0], ...p[6]].map(soundKey))].filter(Boolean)]);
}

function searchNepal(query, places, np) {
  for (const exactOnly of [true, false]) for (const [name, districts] of splitQuery(query, np)) {
    const inDistrict = p => !districts || districts.includes(np.units[p[7]]?.[3]) || (districtOf(p[1], np) || []).some(d => districts.includes(d));
    const unitsHere = np.units.map((u, i) => i).filter(i => !districts || districts.includes(np.units[i][3]));
    if (!name) { if (districts && !exactOnly) return {places: unitsHere.map(i => unitPlace(np, i)), approximate: true}; continue; }
    const key = compact(name), sound = soundKey(name);
    // The name as written, once ward numbers and words such as "District" are left out.
    const exact = [...(np.byKey.get(key) || []).filter(i => unitsHere.includes(i)).map(i => unitPlace(np, i)),
      ...places.filter(p => p[2] === 'NP' && [p[0], ...p[6]].some(n => compact(n) === key) && inDistrict(p))];
    // Few villages have a Nepali spelling in the list, so those that sound the same are offered beside an exact match.
    // A town typed without its district (इटहरी) goes straight to the town.
    const town = !districts && exact.some(p => p[8] && np.units[p[7]][2] !== 'G' && compact(np.units[p[7]][1]) === key);
    if (exact.length && isDevanagari(name) && !town) for (const [p, names] of soundsOf(places)) if (names.includes(sound) && inDistrict(p)) exact.push(p);
    if (exact.length) return {places: merge(exact), approximate: false};
    if (exactOnly) continue;
    // The same sound, then one or two letters different.
    const limit = sound.length <= 2 ? 0 : sound.length <= 6 ? 1 : 2, ranked = [];
    const consider = (place, names, main) => {
      let best = limit + 1;
      for (const n of names) best = Math.min(best, distance(n, sound, limit));
      if (best <= limit) ranked.push([best * 10 + (main ? 0 : 1), distance(compact(place[0]), key, 6), place]);
    };
    for (const i of unitsHere) consider(unitPlace(np, i), [np.units[i][0], np.units[i][1], ...(np.units[i][6] || [])].map(soundKey), true);
    for (const [p, names] of soundsOf(places)) if (inDistrict(p)) consider(p, names, false);
    ranked.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const same = ranked.filter(r => r[0] < 10), pick = same.length ? same : ranked;
    if (pick.length) return {places: merge(pick.slice(0, 80).map(r => r[2])).slice(0, 15), approximate: true};
    // Village not listed: offer the district's municipalities, so the nearest can be chosen.
    if (districts) return {places: unitsHere.map(i => unitPlace(np, i)), approximate: true, nearest: true};
  }
  return {places: [], approximate: false};
}

export async function findBirthplaces(query) {
  placeIndexPromise ??= loadPlaceIndex().catch(() => {
    placeIndexPromise = undefined;
    if (navigator.onLine === false) throw Error(L('इन्टरनेट नभएकाले जन्मस्थानको सूची खुलेन। सूची एक पटक इन्टरनेट हुँदा लिइन्छ र त्यसपछि अफलाइन पनि चल्छ। अहिलेलाई थप विकल्पमा अक्षांश, देशान्तर र समयक्षेत्र आफैँ राख्नुहोस्।',
      'The birthplace list could not be loaded because there is no internet connection. The list is downloaded once while online and then works offline. For now, enter the latitude, longitude and time zone yourself under More settings.',
      'इंटरनेट न होने से जन्मस्थान सूची नहीं खुली। सूची एक बार ऑनलाइन रहते ली जाती है, फिर ऑफ़लाइन भी चलती है। अभी के लिए अधिक विकल्प में अक्षांश, देशांतर और समय क्षेत्र स्वयं डालें।'));
    throw Error('जन्मस्थानको सूची खुल्न सकेन। फेरि कुण्डली बनाउने प्रयास गर्नुहोस्। / Could not load the birthplace list. Please try again.');
  });
  const {countries, places, placeIndex} = await placeIndexPromise;
  nepalPromise ??= loadNepal().catch(() => { nepalPromise = undefined; return null; });
  const np = await nepalPromise;
  let found = placeIndex.get(compact(query)) || [], approximate = false, nearest = false;
  if (np && found.length) {
    // A municipality of the same name elsewhere is a possible meaning too.
    const units = [...new Set([[query, null], ...splitQuery(query, np)].flatMap(([name, ids]) => name ? (np.byKey.get(compact(name)) || []).filter(i => !ids || ids.includes(np.units[i][3])) : []))]
      .map(i => unitPlace(np, i)).filter(u => !found.some(p => p[2] === 'NP' && near(p, u)));
    found = merge([...units, ...found]);
  }
  if (!found.length) {
    worldIndexPromise ??= loadWorldIndex(countries).catch(() => { worldIndexPromise = undefined; return null; });
    const worldIndex = await worldIndexPromise;
    if (worldIndex) found = worldIndex.get(compact(query)) || [];
  }
  if (!found.length && np) ({places: found, approximate, nearest = false} = searchNepal(query, places, np));
  const list = found.map(place => {
    const [, , country, latitude, longitude, zone, , unit, isUnit] = place;
    const text = label(place, countries);
    let choice = text + ' · ' + latitude + '°, ' + longitude + '°';
    if (country === 'NP' && np && unit !== undefined) choice = text + (isUnit ? ' · ' + unitName(np.units[unit]) + formerly(np.units[unit]) : ' · ' + L('हालको पालिका: ', 'now in ', 'वर्तमान पालिका: ') + unitName(np.units[unit]));
    return {label: text, choice, latitude, longitude, zone};
  });
  for (const p of list) if (list.filter(q => q.choice === p.choice).length > 1) p.repeated = true;
  for (const p of list) if (p.repeated) p.choice += ' · ' + p.latitude + '°, ' + p.longitude + '°';
  // approximate: the spelling differs, so the person confirms the place even when only one is found.
  return Object.assign(list, {approximate, nearest});
}
