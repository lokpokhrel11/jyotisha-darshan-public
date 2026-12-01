const gazetteerUrl = new URL('./vendor/birthplaces.json', import.meta.url);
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

async function loadPlaceIndex() {
  const response = await fetch(gazetteerUrl);
  if (!response.ok) throw Error('Could not load birthplace data.');
  const {countries, places} = await response.json();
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
  return {countries, placeIndex};
}

export async function findBirthplaces(query) {
  placeIndexPromise ??= loadPlaceIndex().catch(() => {
    placeIndexPromise = undefined;
    throw Error('जन्मस्थानको सूची खुल्न सकेन। फेरि कुण्डली बनाउने प्रयास गर्नुहोस्। / Could not load the birthplace list. Please try again.');
  });
  const {countries, placeIndex} = await placeIndexPromise;
  return (placeIndex.get(compact(query)) || []).map(place => {
    const [, , , latitude, longitude, zone] = place;
    return {label:label(place, countries), latitude, longitude, zone};
  });
}
