// SPDX-License-Identifier: AGPL-3.0-or-later
// Turns the A4 sheets built by patrika.js into one PDF file, on the device.
// The print window alone is not enough: phones and in-app browsers often have no "Save as PDF" there.
// Each sheet is drawn as a picture (SVG foreignObject to canvas) and the pictures are wrapped in a small PDF.
const W = 794, H = 1123, SCALE = 2, A4 = [595.28, 841.89];
const FAMILIES = ['jaini', 'jaini purva', 'tiro devanagari sanskrit', 'pj signature', 'noto serif devanagari', 'noto sans devanagari', 'eb garamond'];
const wait = ms => new Promise(done => setTimeout(done, ms));

async function dataUrl(url) {
  if (url.startsWith('data:')) return url;
  const answer = await fetch(url);
  if (!answer.ok) throw Error('missing ' + url);
  const blob = await answer.blob();
  return new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = fail; r.readAsDataURL(blob); });
}

// The app's own rules plus its fonts, written so that they work inside a stand-alone picture.
let sheetText = null;
function styles() {
  return sheetText ||= (async () => {
    const out = [];
    const read = async sheet => {
      let rules; try { rules = sheet.cssRules; } catch (_) { return; }
      for (const rule of rules) {
        if (rule.type === 3 && rule.styleSheet) { await read(rule.styleSheet); continue; }   // fonts.css is imported
        if (rule.type === 1) { if (!/^#patrika$/.test(rule.selectorText)) out.push(rule.cssText); }
        else if (rule.type === 5) {
          const family = rule.style.getPropertyValue('font-family').replace(/["']/g, '').trim();
          const src = /url\(\s*(["']?)(.*?)\1\s*\)/.exec(rule.style.getPropertyValue('src') || rule.cssText);
          if (!FAMILIES.includes(family.toLowerCase()) || !src) continue;
          const url = src[2].startsWith('data:') ? src[2] : new URL(src[2], sheet.href || document.baseURI).href;
          const prop = name => { const v = rule.style.getPropertyValue(name) || (new RegExp(name + '\\s*:\\s*([^;}]+)').exec(rule.cssText) || [])[1]; return v ? name + ':' + v + ';' : ''; };
          out.push(`@font-face{font-family:"${family}";${prop('font-style')}${prop('font-weight')}${prop('unicode-range')}font-display:block;src:url(${await dataUrl(url)}) format("woff2")}`);
        }
      }
    };
    for (const sheet of document.styleSheets) await read(sheet);
    if (!out.some(t => t.startsWith('@font-face'))) throw Error('fonts');
    // Sizes in pixels, and the dark ink of the printed version whatever the page theme.
    out.push(`:root{--ink:#2B1D14!important;--muted:#2B1D14!important}body.pj-shot{margin:0!important;padding:0!important;width:${W}px;min-width:0;max-width:none;min-height:0;height:${H}px;background:#F1E6CC!important;overflow:hidden}body.pj-shot .pj-page{width:${W}px!important;height:${H}px!important;margin:0}`);
    return out.join('\n');
  })().catch(e => { sheetText = null; throw e; });
}

async function picture(root, page, css) {
  const NS = 'http://www.w3.org/1999/xhtml';
  const body = document.createElementNS(NS, 'body'), holder = root.cloneNode(false), copy = page.cloneNode(true);
  holder.removeAttribute('id'); holder.append(copy); body.append(holder);
  body.className = 'pj-shot';
  const xml = new XMLSerializer().serializeToString(body), rules = css.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><style>${rules}</style><foreignObject x="0" y="0" width="${W}" height="${H}">${xml}</foreignObject></svg>`;
  // Natural size here: Safari ignores a viewBox scale for positioned HTML. The canvas enlarges it, still sharp.
  const img = new Image();
  await new Promise((done, fail) => { img.onload = done; img.onerror = () => fail(Error('sheet')); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  try { await img.decode(); } catch (_) {}
  return img;
}

function writePdf(shots, title) {
  const enc = new TextEncoder(), parts = [], at = []; let size = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); size += b.length; };
  const obj = (n, ...x) => { at[n] = size; put(n + ' 0 obj\n'); x.forEach(put); put('\nendobj\n'); };
  const hex = 'FEFF' + [...Array(title.length)].map((_, i) => title.charCodeAt(i).toString(16).padStart(4, '0')).join('').toUpperCase();
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  obj(1, '<</Type/Catalog/Pages 2 0 R>>');
  obj(2, `<</Type/Pages/Count ${shots.length}/Kids[${shots.map((_, i) => 4 + i * 3 + ' 0 R').join(' ')}]>>`);
  obj(3, `<</Title<${hex}>/Creator(Kundali Kaksha)>>`);
  shots.forEach((s, i) => {
    const n = 4 + i * 3, draw = `q ${A4[0]} 0 0 ${A4[1]} 0 0 cm /P Do Q`;
    obj(n, `<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${A4[0]} ${A4[1]}]/Resources<</XObject<</P ${n + 2} 0 R>>>>/Contents ${n + 1} 0 R>>`);
    obj(n + 1, `<</Length ${draw.length}>>stream\n${draw}\nendstream`);
    obj(n + 2, `<</Type/XObject/Subtype/Image/Width ${W * SCALE}/Height ${H * SCALE}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${s.length}>>stream\n`, s, '\nendstream');
  });
  const start = size, count = 4 + shots.length * 3;
  put(`xref\n0 ${count}\n0000000000 65535 f \n` + at.slice(1).map(p => String(p).padStart(10, '0') + ' 00000 n \n').join(''));
  put(`trailer\n<</Size ${count}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${start}\n%%EOF`);
  return new Blob(parts, {type: 'application/pdf'});
}

// root: the .pj-doc element from a builder. step(done, total) reports progress.
export async function pdfFile(root, title, step = () => {}) {
  const pages = [...root.querySelectorAll('.pj-page')], shots = [];
  const css = await styles();
  for (const i of root.querySelectorAll('img')) i.src = await dataUrl(i.src);
  const canvas = document.createElement('canvas'); canvas.width = W * SCALE; canvas.height = H * SCALE;
  const g = canvas.getContext('2d');
  // Safari can report a picture as loaded before the fonts and images inside it are ready, so it gets extra passes.
  const safari = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Android/.test(navigator.userAgent);
  for (const [i, page] of pages.entries()) {
    step(i, pages.length);
    let img = await picture(root, page, css);
    if (safari) for (let k = 0; k < (i ? 1 : 3); k++) { g.drawImage(img, 0, 0, canvas.width, canvas.height); await wait(250); if (k < 2 && !i) img = await picture(root, page, css); }
    g.fillStyle = '#F1E6CC'; g.fillRect(0, 0, canvas.width, canvas.height); g.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(done => canvas.toBlob(done, 'image/jpeg', .9));
    if (!blob) throw Error('canvas');
    shots.push(new Uint8Array(await blob.arrayBuffer()));
    await wait(0);
  }
  step(pages.length, pages.length);
  canvas.width = canvas.height = 1;
  return writePdf(shots, title);
}
