// SPDX-License-Identifier: AGPL-3.0-or-later
import {L} from './i18n.js';
// QR of the Everest Bank account in BANK_DETAILS (patrika.js), as made by the bank's own app: name, account number and
// bank code, nothing else. Kept as text so that it also works offline and in the single-file version.
const NEPAL_QR = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAhIAAAISAQAAAACxRhsSAAAEiUlEQVR42u2dwW3sOgxFL78NZCkDKSClyB2kpOCXlA6sUqaAAPYygAy+BUVJk7fMg7S5XgzG45mzEAiKvCI5ovjtlf7D7y8yyCCDDDLIIIMMMshoDCnXCqQNkP1aIfslgrTd9iIiIvbl/fLv71xTMoYwoKqqiKqqei6qR8gAgqrqCSDa0ww9gr/ouWj3s4NrSsYoxlW8o3yci+phrhQAcNd3S6cNmPPlmpIxi3GJmBcFgGKi14vaA9v3uaZkDGasf3+0ZImfGxAVEFwrgPAlag8eK9eUjPnxKRBUASyqRygPuiBVaxzL+JSM8YwkIiIbgPhYgXgC8vFYAfOn9vKiRQhAn/5zTckYte8/HZ7eouktQ4EMIOSn7xc1gGtKxpR9/ywZvelSdhs8mWpb/lEFK6Bs/tz3yRjF0P/fsplj2eODqupjhQWpnRBw3iLyVj6jzk/G+DzKvKgZKwBES5fKrev8xZ/qQX9KxgQ7LadQZp2HPzDDPJ6+10UKzPfJGJtHXRuAS6orfc3AtUFxrVmAJSPtnm+l9xMKKIRrSsZIhuxo0qmfQqW3DNktwf+W9hPZcQsSdSkyhu/75VrU4k5L+mtAYLt9Cwh+hAZcUzIG6lKqFnxW1TSU22ad/ouaatFOyRhop2aJJYXPaAppUajsKg/aC+2UjLF2apt/UK8/rbqU6aem/S9VF8jUpciYkO8LwteK+CkAwqISD3gyj3tFPKAAMjRtp9pJP3CLck3JGOtP/aDU86PcC/v2zkID9FEB930yBvvTvJp+alWn4QvuNouP7apTLSo4avkK15SMMQw93Dta4x6wqHyoi1PALfJhLvfbq/0v9vGRMdqfxseages1W49Jer9XLbevGfG47QCq+NjrNffFfVxTMob5Uy8ujZrL8ZS1RoXsJdLW5eefJfZFkzFB51+0SffehoKuOrop/n/VpHJNyRiZ75eSvkWfcntXTeNZBdOn7n7aKRkT5kzU4/7uGL9pVaXVL9OfkjHl3DS0sSf9ll+EgNqGEs/e0dJOyRhcL2US/+LGWiPVWuvn8WnxsV0cSzslY2Qe1Z3lI9Qa/yqsPr9r3f20UzIG1p8u2ldJ2W3ffloSpzqKolQC0k7JGF3X1+/sXmt6AGhm66VSrOsjY5IuVbyop/otwcpd52mXPbWLdkoGhvVHAarqbVBpW/yk/1qtU8ob+7/rPN+b/VFkzKiT7vr3g2sAdTaaF1D75q/UT8mYEp/2zfkeqXbzpaKnVX4AQP2UjClzJmKbe/6jXe/ss6zyIXUpMqbs+03x772otv4ojwoi56GQMb1/vylPtZCqxqxPxVXc98kYzaiFfDadN2qGyHZL71kfZURv+4z1p2RMmH9qvrNVSf2cf5p758t6KTJmMtJ2WweUaarVWEVkrTpr9v9D45qSMYcRz0Vlv0T0qKP5k5SZ/aXb5FpRpvhyTcmY9H98P4efZ0/rUauow3N5P9eUDIz5/6hkZ6ALJOotAF7Upp4Ct381fImm9xOInysU+OY8FDJGMUR/jUhcUzLIIIMMMsgggwwy/hXjD/Wt6JcSqMmiAAAAAElFTkSuQmCC';
// Two ways into the same account. On a phone the account number comes first, with a button to copy it, because nobody can
// scan their own screen; the QR waits behind one line. With a mouse the QR comes first, to be scanned with the phone.
export function nepalBank(details) {
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const phone = !matchMedia('(hover: hover) and (pointer: fine)').matches, number = /\d{10,}/.exec(details)[0];
  const box = make('div', 'pj-nepal'), account = make('div', 'pj-account'), said = make('span', 'pj-copied'); said.setAttribute('role', 'status');
  const copy = make('button', 'pj-copy', L('खाता नम्बर कपी गर्नुहोस्', 'Copy the account number', 'खाता नंबर कॉपी करें')); copy.type = 'button';
  const written = make('pre', 'pj-bank', details);
  copy.onclick = async () => {
    let ok = false; try { await navigator.clipboard.writeText(number); ok = true; } catch (_) {}
    if (!ok) { const t = make('textarea'); t.value = number; t.readOnly = true; t.style.cssText = 'position:fixed;opacity:0'; box.append(t); t.select(); try { ok = document.execCommand('copy'); } catch (_) {} t.remove(); copy.focus(); }
    said.textContent = ok ? L('कपी भयो। अब बैंकको एपमा टाँस्नुहोस्।', 'Copied. Now paste it in your bank\'s app.', 'कॉपी हो गया। अब बैंक के ऐप में पेस्ट करें।') : L('कपी भएन। नम्बर थिचिराखेर कपी गर्नुहोस्।', 'Not copied. Press and hold the number to copy it.', 'कॉपी नहीं हुआ। नंबर को दबाए रखकर कॉपी करें।');
  };
  account.append(written, copy, said);
  const qr = make('details', 'pj-qr'), img = make('img'), save = make('a', '', L('QR सुरक्षित गर्नुहोस्', 'Save the QR', 'QR सहेजें')), tip = make('p'); qr.open = !phone;
  img.src = NEPAL_QR; img.width = img.height = 200; img.alt = L('एभरेष्ट बैंक, LOK RAJ POKHREL को खाताको QR', 'QR of the Everest Bank account of LOK RAJ POKHREL', 'एवरेस्ट बैंक, LOK RAJ POKHREL के खाते का QR');
  save.href = NEPAL_QR; save.download = 'everest-bank-qr.png';
  tip.append(L('यही फोनबाट तिर्दै हुनुहुन्छ? ', 'Paying from this same phone? ', 'इसी फ़ोन से भुगतान कर रहे हैं? '), save, L(', अनि बैंकको एपमा त्यो फोटो खोल्नुहोस्।', ', then open that picture in your bank\'s app.', ', फिर बैंक के ऐप में वह फ़ोटो खोलें।'));
  qr.append(make('summary', '', phone ? L('QR बाट तिर्ने?', 'Pay with a QR instead?', 'QR से भुगतान करना है?') : L('बैंकको एपबाट QR स्क्यान गर्नुहोस्', 'Scan the QR with your bank\'s app', 'बैंक के ऐप से QR स्कैन करें')), img); if (phone) qr.append(tip);
  box.append(...(phone ? [account, qr] : [qr, account])); return box;
}
