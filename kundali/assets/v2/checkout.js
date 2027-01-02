// SPDX-License-Identifier: AGPL-3.0-or-later
// Card and other hosted checkout. SWITCHED OFF: with live false the app shows exactly the payment steps it had before.
// Switch on only after the payment company has confirmed in writing that it accepts this business.
// Payment happens on the payment company's own page. The app sends one thing with the buyer: a random reference such as
// KK-7F3QM2XA. It is not made from the name or the birth, and says nothing about them.
export const CHECKOUT = {
  live: false,
  stripe: {patrika: '', milan: '', varsha: ''},   // https://buy.stripe.com/... one Payment Link for each product and price
  stripeUSD: {patrika: '', milan: '', varsha: ''},   // the same, in US dollars, for the USA and all other countries
  stripeIndia: {patrika: '', milan: '', varsha: ''},   // the same, at the price for India
  paypalUSD: {patrika: '', milan: '', varsha: ''},
  paypal: {patrika: '', milan: '', varsha: ''},   // https://www.paypal.com/ncp/payment/...
  // Email address for Interac e-Transfer, shown to buyers in Canada only. It works without "live": the money goes from
  // bank to bank and no payment company sits between. Empty = not offered.
  interac: 'lokpokhrel11@yahoo.com'
};
// Order in which the ways to pay are offered. A way that is not ready is left out.
export const PRIORITY = {np: ['bank'], ca: ['interac', 'stripe', 'paypal'], in: ['stripeIndia', 'paypal'], other: ['stripeUSD', 'paypal']};
// Canada pays in Canadian dollars; the USA and all countries outside South Asia in US dollars. Every price is set once, in
// CAD; the US price is that amount at this fixed rate, rounded up to a whole dollar. Change the rate here, and in services.html,
// en/services.html, index.html, en/index.html and dev/kundali/tools/make_policies.py (products.html).
export const USD_PER_CAD = 0.70;
export const dollarPrice = (region, cad) => region === 'ca' ? 'CA$' + cad : 'US$' + Math.ceil(cad * USD_PER_CAD - 1e-9);
// The three lokta janmapatrikā editions have their own US prices (data-usd in index.html), which also cover cross-border payment
// and customs handling.
// Only the word 'ca' or 'other' is remembered.
const FROM = 'kundali-pay-from';
const CANADA = /^(America\/(Vancouver|Edmonton|Calgary|Regina|Swift_Current|Winnipeg|Toronto|Montreal|Halifax|Moncton|Glace_Bay|St_Johns|Whitehorse|Yellowknife|Iqaluit|Dawson.*|Fort_Nelson|Creston|Inuvik|Thunder_Bay|Rankin_Inlet)|Canada\/.*)$/;
export function payFrom(region) {
  if (region !== 'other') return region;
  try { const v = localStorage.getItem(FROM); if (v === 'ca' || v === 'other') return v; } catch (_) {}
  try { return CANADA.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '') ? 'ca' : 'other'; } catch (_) { return 'other'; }
}
export const setPayFrom = v => { try { localStorage.setItem(FROM, v === 'ca' ? 'ca' : 'other'); } catch (_) {} };
const HOSTS = {stripe: ['buy.stripe.com'], stripeUSD: ['buy.stripe.com'], stripeIndia: ['buy.stripe.com'], paypal: ['www.paypal.com', 'paypal.com'], paypalUSD: ['www.paypal.com', 'paypal.com']};
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', KEY = 'kundali-refs';
export const isRef = r => /^KK-[A-HJ-NP-Z2-9]{8}$/.test(r);
const load = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (_) { return {}; } };
const store = v => { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch (_) { return false; } };
export const newRef = () => 'KK-' + [...crypto.getRandomValues(new Uint8Array(8))].map(b => ALPHA[b & 31]).join('');
// One open reference for each order: reopening the window shows the same one, so nobody pays twice for one PDF.
export function refFor(order) {
  const all = load(), open = Object.keys(all).find(r => isRef(r) && all[r].order === order && !all[r].used);
  if (open) return open;
  const r = newRef(); all[r] = {order, used: false}; store(all); return r;
}
export const refState = ref => load()[ref] || null;
export function useRef(ref, order) { const all = load(); all[ref] = {order, used: true}; return store(all); }
export function payLink(by, kind, ref) {
  if (!CHECKOUT.live || !isRef(ref)) return null;
  let u; try { u = new URL(CHECKOUT[by]?.[kind] || ''); } catch (_) { return null; }
  if (u.protocol !== 'https:' || !HOSTS[by]?.includes(u.hostname)) return null;
  u.search = ''; u.hash = '';
  if (!by.startsWith('paypal')) u.searchParams.set('client_reference_id', ref);
  return u.href;
}
