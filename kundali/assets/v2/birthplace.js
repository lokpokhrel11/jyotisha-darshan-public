import {L} from './i18n.js';
const gazetteerUrl = new URL('./vendor/birthplaces.json', import.meta.url);
// Towns of 1,000+ people outside Nepal (GeoNames Cities 1000), fetched only when the main list has no match.
const worldUrl = new URL('./vendor/birthplaces-world.json', import.meta.url);
const normalize = value => value.toLowerCase().normalize('NFD')
  .replace(/\p{Script=Latin}\p{M}+/gu, letter => letter[0])
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
const compact = value => normalize(value).replaceAll(' ', '');
const aliases = {
  rolpa:['rolps','रोल्पा'], nepal:['नेपाल'], kathmandu:['काठमाडौँ','काठमाडौं','काठमाण्डौ'],
  pokhara:['पोखरा'], biratnagar:['विराटनगर'], birgunj:['वीरगञ्ज','बीरगंज'],
  nepalgunj:['नेपालगञ्ज','नेपालगंज','Nepalganj']
};
const keys = value => [value, ...(Object.hasOwn(aliases, value.toLowerCase()) ? aliases[value.toLowerCase()] : [])].map(compact);
const label = ([name, region, country], countries) => [name, region !== name ? region : '', countries[country]].filter(Boolean).join(', ');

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
  return {countries, placeIndex: indexPlaces(places, countries)};
}

let worldIndexPromise;
async function loadWorldIndex(countries) {
  const response = await fetch(worldUrl);
  if (!response.ok) throw Error('Could not load world place data.');
  const {places} = await response.json();
  return indexPlaces(places, countries);
}

export async function findBirthplaces(query) {
  placeIndexPromise ??= loadPlaceIndex().catch(() => {
    placeIndexPromise = undefined;
    if (navigator.onLine === false) throw Error(L('इन्टरनेट नभएकाले जन्मस्थानको सूची खुलेन। सूची एक पटक इन्टरनेट हुँदा लिइन्छ र त्यसपछि अफलाइन पनि चल्छ। अहिलेलाई थप विकल्पमा अक्षांश, देशान्तर र समयक्षेत्र आफैँ राख्नुहोस्।',
      'The birthplace list could not be loaded because there is no internet connection. The list is downloaded once while online and then works offline. For now, enter the latitude, longitude and time zone yourself under More settings.',
      'इंटरनेट न होने से जन्मस्थान सूची नहीं खुली। सूची एक बार ऑनलाइन रहते ली जाती है, फिर ऑफ़लाइन भी चलती है। अभी के लिए अधिक विकल्प में अक्षांश, देशांतर और समय क्षेत्र स्वयं डालें।'));
    throw Error('जन्मस्थानको सूची खुल्न सकेन। फेरि कुण्डली बनाउने प्रयास गर्नुहोस्। / Could not load the birthplace list. Please try again.');
  });
  const {countries, placeIndex} = await placeIndexPromise;
  let found = placeIndex.get(compact(query)) || [];
  if (!found.length) {
    worldIndexPromise ??= loadWorldIndex(countries).catch(() => { worldIndexPromise = undefined; return null; });
    const worldIndex = await worldIndexPromise;
    if (worldIndex) found = worldIndex.get(compact(query)) || [];
  }
  return found.map(place => {
    const [, , , latitude, longitude, zone] = place;
    return {label:label(place, countries), latitude, longitude, zone};
  });
}
