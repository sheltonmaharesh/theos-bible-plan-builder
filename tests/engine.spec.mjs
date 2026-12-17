// The plan engine (source/engine.js), run in Node with the real Bible index (bible-data.json).
// No browser is needed, so these run once (in the desktop project).
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = new URL('..', import.meta.url);
const data = JSON.parse(readFileSync(new URL('bible-data.json', root), 'utf8'));
const ctx = vm.createContext({ BOOKS: data.BOOKS, VW: data.VW, HD: data.HD, PR: data.PR, MS: data.MS || [], module: { exports: {} }, console });
vm.runInContext(readFileSync(new URL('source/engine.js', root), 'utf8') +
  '\n;initEngine();this.E={generate,NV,NCH,dnOf,range,readingLabel,storyTitles};', ctx);
vm.runInContext(readFileSync(new URL('source/bookinfo.js', root), 'utf8') + '\n;this.BINFO=BINFO;', ctx);
const { generate, NV, NCH, dnOf, range, readingLabel, storyTitles } = ctx.E;
const START = dnOf(2026, 2, 2); // Monday 2 March 2026

/** The app's default settings (source/app.js defaults()), starting on START. */
const defaults = (over = {}) => ({ start: START, pace: 'span', span: 365, dow: [1, 1, 1, 1, 1, 1, 1], weLoad: 1, minWk: 15, minWe: 20,
  wpm: 150, books: range(0, 65), style: 'bible', mixPs: true, mixPr: true, dPs: false, dPr: false, prMode: 'verses', ver: 'NKJV', name: '', ...over });
const weekday = (dn) => new Date(dn * 864e5).getUTCDay();

test.describe('Plan engine', () => {
  test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name !== 'desktop', 'engine tests run once'));

  /** Runs generate() and counts how often each verse is read, per track. */
  function run(over) {
    const s = defaults(over);
    const out = generate(s);
    if (out.error) return { error: out.error };
    const per = {};
    const days = new Set();
    let empty = 0;
    for (const p of out.portions) {
      days.add(p.d);
      if (!p.r.length) empty++;
      for (const r of p.r) {
        const m = (per[out.tracks[r[0]]] ||= {});
        for (let k = 2; k < r.length; k += 5) {
          const [b, c1, v1, c2, v2] = r.slice(k, k + 5);
          for (let c = c1; c <= c2; c++) {
            const a = c === c1 ? v1 : 1, z = c === c2 ? v2 : NV(b, c);
            for (let v = a; v <= z; v++) m[b + ':' + c + ':' + v] = (m[b + ':' + c + ':' + v] || 0) + 1;
          }
        }
      }
    }
    const tracks = {};
    for (const [n, m] of Object.entries(per)) {
      const counts = Object.values(m);
      tracks[n] = { verses: counts.length, min: Math.min(...counts), max: Math.max(...counts) };
    }
    let allVerses = 0;
    for (let b = 0; b < 66; b++) for (let c = 1; c <= NCH(b); c++) allVerses += NV(b, c);
    const first = out.portions[0].d, last = out.portions[out.portions.length - 1].d;
    return { out, tracks, days: days.size, empty, first: first - s.start, last: last - s.start, allVerses };
  }

  test('E-01 the Bible index has 66 books and 31,102 verses', () => {
    const r = run({ span: 365 });
    expect(r.allVerses).toBe(31102);
  });

  test('E-02 Bible in a year: every verse exactly once, 365 days, none empty', () => {
    const r = run({ span: 365, style: 'bible' });
    const t = Object.values(r.tracks);
    expect(t.reduce((a, x) => a + x.verses, 0)).toBe(31102);
    for (const x of t) expect([x.min, x.max]).toEqual([1, 1]);
    expect(r.days).toBe(365);
    expect(r.empty).toBe(0);
    expect(r.first).toBe(0);
    expect(r.last).toBe(364);
  });

  test('E-03 Chronological year: every verse exactly once', () => {
    const r = run({ span: 365, style: 'chrono' });
    const t = Object.values(r.tracks);
    expect(t.reduce((a, x) => a + x.verses, 0)).toBe(31102);
    for (const x of t) expect([x.min, x.max]).toEqual([1, 1]);
  });

  test('E-04 Daily mix: Old Testament, New Testament, Psalms and Proverbs streams', () => {
    const r = run({ span: 365, style: 'mix', mixPs: true, mixPr: true });
    expect(Object.keys(r.tracks).sort()).toEqual(['New Testament', 'Old Testament', 'Proverbs', 'Psalms']);
    for (const x of Object.values(r.tracks)) expect(x.min).toBeGreaterThanOrEqual(1);
    expect(r.last).toBe(364);
  });

  test('E-05 M’Cheyne-style: four streams, every stream finishes on the last day', () => {
    const r = run({ span: 365, style: 'mcheyne' });
    expect(Object.keys(r.tracks).length).toBe(4);
    expect(r.last).toBe(364);
  });

  for (const span of [30, 50, 90, 182, 730]) {
    test(`E-06 a ${span}-day Gospels plan reads Matthew–John once and finishes within ${span} days`, () => {
      const r = run({ span, books: [39, 40, 41, 42] });
      for (const x of Object.values(r.tracks)) expect([x.min, x.max]).toEqual([1, 1]);
      expect(r.last).toBeLessThanOrEqual(span - 1);
      if (span <= 90) expect(r.days).toBe(span); // short plans use every day
      expect(r.empty).toBe(0);
    });
  }

  test('E-07 weekdays only: no readings on Saturday or Sunday', () => {
    const out = generate(defaults({ span: 90, books: range(39, 65), dow: [0, 1, 1, 1, 1, 1, 0] }));
    expect(out.portions.filter((p) => [0, 6].includes(weekday(p.d))).length).toBe(0);
  });

  test('E-08 minutes a day: no day runs to double the minutes set', () => {
    const out = generate(defaults({ pace: 'minutes', minWk: 15, minWe: 15, wpm: 150, books: range(39, 65) }));
    const worst = Math.max(...out.portions.map((p) => p.r.reduce((a, r) => a + r[1], 0) / 150));
    expect(worst).toBeLessThan(15 * 2); // a whole passage may run over a little, never double
  });

  test('E-09 daily Proverbs "a chapter a day" matches the date', () => {
    const out = generate(defaults({ span: 90, books: [19, ...range(39, 65)], dPr: true, prMode: 'chapter' })) // Proverbs + New Testament;
    const ti = out.tracks.indexOf('Proverbs');
    expect(ti).toBeGreaterThanOrEqual(0);
    const bad = out.portions.filter((p) => {
      const r = p.r.find((x) => x[0] === ti);
      const dom = new Date(p.d * 864e5).getUTCDate();
      return !r || !(r[3] <= dom && dom <= r[5]);
    });
    expect(bad.length).toBe(0);
  });

  test('E-10 no reading days gives a clear message', () => {
    expect(run({ dow: [0, 0, 0, 0, 0, 0, 0] }).error).toBe('Pick at least one reading day.');
  });

  test('E-11 no books gives a clear message', () => {
    expect(run({ books: [] }).error).toBe('Pick at least one book.');
  });

  test('E-12 Genesis: no reading stops at 1:31 (the creation story runs to 2:3)', () => {
    for (const span of [365, 730]) {
      const ends = [];
      for (const p of generate(defaults({ span })).portions)
        for (const r of p.r) for (let k = 2; k < r.length; k += 5) if (r[k] === 0) ends.push(r[k + 3] + ':' + r[k + 4]);
      expect(ends, `${span} days`).not.toContain('1:31');
    }
  });

  test('E-13 story plans: every reading has a child-friendly title (Luke & Acts and Proverbs use the Bible’s own headings)', () => {
    for (const style of ['kids', 'kidjesus', 'preteen']) {
      const out = generate(defaults({ style, span: 400 }));
      expect(out.error, style).toBeUndefined();
      const untitled = out.portions.flatMap((p) => p.r).filter((r) => !storyTitles(r, style).filter(Boolean).length);
      expect(untitled.length, style).toBe(0);
    }
  });

  test('E-14 reading labels read well (Genesis 1–3, Psalm 23)', () => {
    expect(readingLabel([0, 0, 0, 1, 1, 3, 24])).toBe('Genesis 1–3');
    expect(readingLabel([0, 0, 18, 23, 1, 23, 6])).toBe('Psalm 23');
  });

  test('E-15 every book has an author and a summary in English and German', () => {
    expect(ctx.BINFO.length).toBe(66);
    const bad = ctx.BINFO.map((x, i) => [i, x]).filter(([, x]) => !x || x.length !== 4 || x.some((t) => !t || t.length < 3)).map(([i]) => i);
    expect(bad).toEqual([]);
  });
});
