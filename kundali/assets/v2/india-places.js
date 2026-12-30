// SPDX-License-Identifier: AGPL-3.0-or-later
// India: 551,000 towns, villages and hamlets by district (vendor/india, built by dev/kundali/tools/build_india_places.*).
// The small index says which districts there are; the places sit in files by the first letter of their sound, so one
// search fetches one file. Nothing is fetched unless the main list has no match.
import {normalize, compact, soundKey, distance} from './place-names.mjs';
import {REGIONS} from './foreign-names.mjs';
const indiaUrl = new URL('./vendor/india/', import.meta.url);
const loaded = new Map();
function load(name) {
  if (!loaded.has(name)) loaded.set(name, fetch(new URL(name + '.json', indiaUrl)).then(r => { if (!r.ok) throw Error('India ' + name); return r.json(); }).catch(() => { loaded.delete(name); return null; }));
  return loaded.get(name);
}
const NOISE = new Set(['district', 'dist', 'distt', 'jilla', 'jila', 'zila', 'zilla', 'जिल्ला', 'जिला', 'village', 'vill', 'post', 'po', 'ps', 'thana', 'थाना', 'state', 'राज्य', 'प्रान्त', 'pin']);
const COUNTRY = new Set(['india', 'bharat', 'भारत', 'इन्डिया', 'इण्डिया', 'इंडिया', 'hindustan']);
const MORE_STATES = {'Assam': ['आसम', 'Asam', 'Asom'], 'Sikkim': ['सिक्कीम'], 'Meghalaya': ['मेघालय'], 'Manipur': ['मणिपुर'], 'Nagaland': ['नागाल्याण्ड', 'नागाल्यान्ड', 'नागालैंड'], 'Arunachal Pradesh': ['अरुणाचल प्रदेश', 'अरुणाचल'], 'Mizoram': ['मिजोरम'], 'Tripura': ['त्रिपुरा'], 'Delhi': ['दिल्ली'], 'Punjab': ['पञ्जाब', 'पंजाब'], 'Haryana': ['हरियाणा'], 'Rajasthan': ['राजस्थान'], 'Gujarat': ['गुजरात'], 'Maharashtra': ['महाराष्ट्र'], 'Karnataka': ['कर्नाटक'], 'Kerala': ['केरल', 'केरला'], 'Tamil Nadu': ['तमिलनाडु', 'तमिल नाडु'], 'Odisha': ['ओडिशा', 'उडिसा'], 'Jharkhand': ['झारखण्ड', 'झारखंड'], 'Chhattisgarh': ['छत्तीसगढ', 'छत्तीसगढ़', 'Chattisgarh'], 'Himachal Pradesh': ['हिमाचल प्रदेश', 'हिमाचल'], 'Madhya Pradesh': ['मध्य प्रदेश'], 'Andhra Pradesh': ['आन्ध्र प्रदेश', 'आंध्र प्रदेश', 'Andhra'], 'Telangana': ['तेलङ्गाना', 'तेलंगाना'], 'Goa': ['गोवा'], 'Jammu and Kashmir': ['जम्मु कश्मीर', 'जम्मू कश्मीर', 'Kashmir', 'कश्मीर']};
// District names as people from Nepal and the hills write them.
const MORE_DISTRICTS = [['Darjeeling', 'Darjiling'], ['दार्जिलिङ', 'Darjiling'], ['दार्जीलिङ', 'Darjiling'], ['दार्जिलिंग', 'Darjiling'], ['Kalimpong', 'Darjiling'], ['कालिम्पोङ', 'Darjiling'], ['Cooch Behar', 'Koch Bihar'], ['कार्बी आङलोङ', 'Karbi Anglong'], ['West Karbi Anglong', 'Karbi Anglong'], ['East Karbi Anglong', 'Karbi Anglong'], ['North Cachar Hills', 'Dima Hasao'], ['East Champaran', 'Purba Champaran'], ['West Champaran', 'Pashchim Champaran'], ['Chhapra', 'Saran'], ['Haridwar', 'Hardwar'], ['Pauri Garhwal', 'Garhwal'], ['Lakhimpur Kheri', 'Kheri'], ['Barabanki', 'Bara Banki'], ['Prayagraj', 'Allahabad'], ['Ayodhya', 'Faizabad'], ['Gangtok', 'East Sikkim'], ['Namchi', 'South Sikkim'], ['Gyalshing', 'West Sikkim'], ['Geyzing', 'West Sikkim'], ['Mangan', 'North Sikkim'], ['Soreng', 'West Sikkim'], ['Pakyong', 'East Sikkim']];

let terms;
function termsOf({states, districts, other}) {
  if (terms) return terms;
  const state = new Map(), district = [];
  const put = (n, s) => { if (s >= 0) state.set(compact(n), s); };
  states.forEach((s, i) => { put(s, i); for (const n of MORE_STATES[s] || []) put(n, i); });
  for (const [c, name, short] of REGIONS) if (c === 'IN') for (const n of short) put(n, states.indexOf(name));
  const add = (n, ids) => district.push([compact(n), soundKey(n), ids]);
  districts.forEach(([n], i) => add(n, [i])); for (const [n, ids] of other) add(n, ids);
  for (const [n, of] of MORE_DISTRICTS) add(n, [districts.findIndex(d => d[0] === of)]);
  return terms = {state, district};
}
// The districts a word may mean: as written, by sound, or a letter or two different in a long name.
const asked = new Map();
function districtIds(text, t) { if (!asked.has(text)) asked.set(text, findDistrict(text, t)); return asked.get(text); }
function findDistrict(text, {district}) {
  const key = compact(text), sound = soundKey(text), pick = f => [...new Set(district.filter(f).flatMap(d => d[2]))];
  let ids = pick(d => d[0] === key); if (ids.length) return {ids, exact: true};
  if (sound.length >= 3) { ids = pick(d => d[1] === sound); if (ids.length) return {ids, exact: sound.length >= 5}; }
  const limit = sound.length >= 8 ? 2 : sound.length >= 5 ? 1 : 0;
  if (limit) { ids = pick(d => d[1][0] === sound[0] && distance(d[1], sound, limit) <= limit); if (ids.length) return {ids, exact: false}; }
  return null;
}
// "Makailum, Karbi Anglong, Assam" -> the name, with the state and district taken off its end (or its beginning).
function split(query, t, districts) {
  let w = normalize(query).split(' ').filter(x => x && !NOISE.has(x) && !/^\p{N}{6}$/u.test(x)); const ways = [];
  let state = null, ids = null, signal = false, sure = false;
  const note = () => ways.unshift({name: w.join(' '), state, ids});
  note();
  for (let more = true; more && w.length > 1;) {
    more = false;
    for (const end of [true, false]) { for (let n = Math.min(5, w.length - 1); n >= 1 && !more; n--) {
      const text = (end ? w.slice(-n) : w.slice(0, n)).join(' '), k = compact(text), cut = () => { w = end ? w.slice(0, -n) : w.slice(n); more = true; note(); };
      if (n === 1 && COUNTRY.has(k)) { signal = sure = true; cut(); }
      else if (state === null && t.state.has(k) && (end || k.length > 2)) { state = t.state.get(k); signal = sure = true; cut(); }
      else if (!ids && (end || state !== null)) { const hit = districtIds(text, t); const fit = hit?.ids.filter(i => state === null || districts[i][1] === state); if (fit?.length && (hit.exact || state !== null)) { ids = fit; signal = true; cut(); } }
    } if (more) break; }
  }
  return {ways, signal, sure};
}

// {places, signal: India, a state or a district of it is named, approximate, nearest}; null when the list cannot be read.
export async function findIndia(query) {
  const index = await load('index'); if (!index) return null;
  const {states, districts, towns} = index, t = termsOf(index), {ways, signal, sure} = split(query, t, districts);
  const place = r => [r[0], districts[r[3]][0] + (compact(states[districts[r[3]][1]]) === compact(districts[r[3]][0]) ? '' : ', ' + states[districts[r[3]][1]]), 'IN', r[1] / 1000, r[2] / 1000, 'Asia/Kolkata', []];
  const fits = (r, way) => (!way.ids || way.ids.includes(r[3])) && (way.state === null || districts[r[3]][1] === way.state);
  const file = name => { const c = /^[a-z]/.exec(soundKey(name))?.[0] ?? '0'; return index.files.includes(c) ? load(c) : []; };
  const all = r => r[4] ? [r[0], ...r[4]] : [r[0]], keysOf = r => r.keys_ ??= all(r).map(compact), soundsOf = r => r.sounds_ ??= all(r).map(soundKey), done = (rows, more) => ({places: rows.map(place), signal, sure, district: ways.some(x => x.ids), ...more});
  for (const way of ways) {                                    // the name as written
    const key = compact(way.name); if (!key) continue;
    const rows = (await file(way.name) || []).filter(r => fits(r, way) && keysOf(r).includes(key));
    if (rows.length) return done(rows.slice(0, 40), {approximate: false});
  }
  for (const way of ways) {                                    // the same sound, then a letter or two different
    const sound = soundKey(way.name), key = compact(way.name); if (sound.length < 2) continue;
    const limit = !signal ? 0 : sound.length <= 3 ? 0 : sound.length <= 6 ? 1 : 2, ranked = [];
    for (const r of await file(way.name) || []) if (fits(r, way)) { const best = Math.min(...soundsOf(r).map(n => distance(n, sound, limit))); if (best <= limit) ranked.push([best, distance(compact(r[0]), key, 6), r]); }
    ranked.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (ranked.length) return done(ranked.slice(0, 15).map(r => r[2]), {approximate: true});
  }
  // Not listed: the towns of the district, so the nearest can be chosen. Also when only a district was written.
  const ids = ways.find(x => x.ids)?.ids || (signal ? districtIds(ways[0].name, t)?.ids.filter(i => ways[0].state === null || districts[i][1] === ways[0].state) : null);
  if (ids?.length) return done(towns.filter(r => ids.includes(r[3])).slice(0, 60), {approximate: true, nearest: true});
  return done([], {approximate: true});
}
