// SPDX-License-Identifier: AGPL-3.0-or-later
// Card and other hosted checkout. SWITCHED OFF: with live false the app shows exactly the payment steps it had before.
// Switch on only after the payment company has confirmed in writing that it accepts this business.
// Payment happens on the payment company's own page. The app sends one thing with the buyer: a random reference such as
// KK-7F3QM2XA. It is not made from the name or the birth, and says nothing about them.
export const CHECKOUT = {
  live: false,
  stripe: {patrika: '', milan: '', varsha: ''},   // https://buy.stripe.com/... one Payment Link for each product and price
  paypal: {patrika: '', milan: '', varsha: ''},   // https://www.paypal.com/ncp/payment/...
  interac: ''                                     // email address for Interac e-Transfer, Canada only
};
const HOSTS = {stripe: ['buy.stripe.com'], paypal: ['www.paypal.com', 'paypal.com']};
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
  if (u.protocol !== 'https:' || !HOSTS[by].includes(u.hostname)) return null;
  u.search = ''; u.hash = '';
  if (by === 'stripe') u.searchParams.set('client_reference_id', ref);
  return u.href;
}
