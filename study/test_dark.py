"""Run from the repository root with python3 study/test_dark.py."""
import sys
sys.path.insert(0, 'practical')
from generate import launch, sync_playwright

contrast = r"""e => {
  function luminance(rgb) {
    const values = rgb.match(/[\d.]+/g).slice(0,3).map(x => {
      x /= 255;
      return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
    });
    return .2126 * values[0] + .7152 * values[1] + .0722 * values[2];
  }
  let surface = e;
  while (getComputedStyle(surface).backgroundColor === 'rgba(0, 0, 0, 0)')
    surface = surface.parentElement;
  const a = luminance(getComputedStyle(e).color);
  const b = luminance(getComputedStyle(surface).backgroundColor);
  return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
}"""

with sync_playwright() as p:
    browser, page, base = launch(p)
    page.emulate_media(color_scheme='dark')
    page.goto(base + 'study/')
    for width in (390, 1366):
        page.set_viewport_size({'width':width, 'height':850})
        for view, selectors in [
            ('dashboard', ['#dashboard', '#progress label', '#progress p', '#progress a']),
            ('my-progress', ['#my-progress', '.stat b', '.stat span']),
            ('bhava-study-1', ['.case-link a', '.result[data-answer]', '.consult-note strong', '.consult-note p']),
        ]:
            page.evaluate('v => JDStudyShow(v)', view)
            if view == 'bhava-study-1':
                page.evaluate("""() => {
                  const root = document.getElementById('bhava-study-1');
                  root.querySelectorAll('details').forEach(d => d.open = true);
                  root.querySelector('[data-action=reveal]').click();
                }""")
            for selector in selectors:
                nodes = page.locator('.study-view:visible ' + selector + ':visible').all()
                assert nodes, (width, view, selector)
                ratio = min(node.evaluate(contrast) for node in nodes)
                print(width, selector, round(ratio, 2))
                assert ratio >= 4.5, (width, view, selector, ratio)
    browser.close()
