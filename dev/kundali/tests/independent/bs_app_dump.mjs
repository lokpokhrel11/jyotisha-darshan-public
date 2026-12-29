// SPDX-License-Identifier: AGPL-3.0-or-later
// Dump every BS 2000-01-01 .. 2090 end date as the app converts it (the app's own library and checks).
import NepaliDate from '../../../../kundali/assets/v2/vendor/nepali-date.mjs';
process.env.TZ = 'UTC';
const out = [];
for (let y = 2000; y <= 2090; y++) for (let m = 1; m <= 12; m++) for (let d = 1; d <= 32; d++) {
  let bs; try { bs = new NepaliDate(y, m - 1, d); } catch (_) { continue; }
  if (bs.getYear() !== y || bs.getMonth() !== m - 1 || bs.getDate() !== d) continue;   // the app rejects such dates
  const j = bs.toJsDate();
  out.push(`${y}-${m}-${d} ${j.getFullYear()}-${String(j.getMonth() + 1).padStart(2, '0')}-${String(j.getDate()).padStart(2, '0')}`);
}
process.stdout.write(out.join('\n') + '\n');
