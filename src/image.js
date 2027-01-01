/** 1200x630 featured image in the site's Editorial style: cream paper, serif headline, terracotta accent. */
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
const require = createRequire(import.meta.url);
const load = (fam, w) => readFile(require.resolve(`@fontsource/${fam}/files/${fam}-latin-${w}-normal.woff`));
const INK = '#1F1B16', PAPER = '#F7F1E5', CLAY = '#B4421C', MUTED = '#6B6256';
const h = (style, children) => ({ type: 'div', props: { style: { display: 'flex', boxSizing: 'border-box', ...style }, children } });

const ticks = size => Array.from({ length: 12 }, (_, i) => h({
  position: 'absolute', left: size / 2 - 3, top: 0, width: 6, height: size, transform: `rotate(${i * 30}deg)`,
}, [h({ width: 6, height: i % 3 ? 16 : 30, background: i % 3 ? MUTED : INK, marginTop: 14 })]));
const hand = (size, len, w, deg, color) => h({ position: 'absolute', left: size / 2 - w / 2, top: 0, width: w, height: size, transform: `rotate(${deg}deg)` },
  [h({ width: w, height: len, marginTop: size / 2 - len, background: color, borderRadius: w })]);
const clock = s => h({ position: 'relative', width: s, height: s, borderRadius: s / 2, border: `5px solid ${INK}`, flexShrink: 0 }, [
  h({ position: 'absolute', left: -5, top: -5, width: s, height: s }, [...ticks(s), hand(s, s * 0.24, 10, 305, INK), hand(s, s * 0.36, 7, 60, CLAY),
    h({ position: 'absolute', left: s / 2 - 10, top: s / 2 - 10, width: 20, height: 20, borderRadius: 10, background: CLAY })])]);

export async function renderImage({ headline, subline, category }) {
  const fonts = [
    { name: 'Fraunces', weight: 600, style: 'normal', data: await load('fraunces', 600) },
    { name: 'Inter', weight: 500, style: 'normal', data: await load('inter', 500) },
  ];
  const svg = await satori(h({ width: 1200, height: 630, background: PAPER, color: INK, fontFamily: 'Inter', fontWeight: 500, flexDirection: 'column', padding: '52px 64px', justifyContent: 'space-between' }, [
    h({ justifyContent: 'space-between', borderBottom: `3px solid ${INK}`, paddingBottom: 18, fontSize: 24 }, [h({ fontFamily: 'Fraunces', fontWeight: 600, fontSize: 30 }, 'WordTimezone'), h({ color: CLAY }, category)]),
    h({ alignItems: 'center', justifyContent: 'space-between' }, [
      h({ flexDirection: 'column', width: 690 }, [
        h({ fontFamily: 'Fraunces', fontWeight: 600, fontSize: headline.length > 32 ? 64 : 76, lineHeight: 1.08, letterSpacing: -1 }, headline),
        h({ fontSize: 30, color: MUTED, marginTop: 24, lineHeight: 1.35 }, subline)]),
      clock(300)]),
    h({ borderTop: `1px solid ${MUTED}`, paddingTop: 18, fontSize: 24, color: MUTED }, 'word-timezone.com'),
  ]), { width: 1200, height: 630, fonts });
  return Buffer.from(new Resvg(svg).render().asPng());
}
