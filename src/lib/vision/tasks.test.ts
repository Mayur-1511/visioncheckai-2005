import { describe, expect, it } from 'vitest';
import { categories, difficulties, generateSource, groundTruth, compareAnswer, summarize, sourceSchema, csvCell, type Source } from './tasks';
const chart: Source = { category: 'Bar charts', difficulty: 'Easy', values: [12, 30, 7, 21], labels: ['Jan', 'Feb', 'Mar', 'Apr'], questionType: 'highest', step: 2 };
describe('Independent visual ground truth', () => {
  it('identifies the highest bar from original data', () => expect(groundTruth(chart).answer).toBe('Feb'));
  it('sums all original values independently', () => expect(groundTruth({ ...chart, questionType: 'total' }).answer).toBe('70'));
  it('identifies the lowest line-chart month', () => expect(groundTruth({ ...chart, category: 'Line charts', questionType: 'lowest' }).answer).toBe('Mar'));
  it('counts every generated object', () => expect(groundTruth({ ...chart, category: 'Object counting', questionType: 'count' }).answer).toBe('4'));
  it('determines the most frequent shape', () => expect(groundTruth({ ...chart, category: 'Shape recognition', questionType: 'frequent', labels: ['Circle', 'Square', 'Triangle'], values: [2, 1, 2, 0, 2] }).answer).toBe('Triangle'));
  it('calculates the next linear pattern value', () => expect(groundTruth({ ...chart, questionType: 'next', values: [3, 5, 7] }).answer).toBe('9'));
  it('calculates the next hard quadratic pattern value', () => expect(groundTruth({ ...chart, difficulty: 'Hard', questionType: 'next', values: [3, 6, 11, 18, 27] }).answer).toBe('38'));
  it('generates varied datasets for all five categories and three difficulties', () => {
    for (const category of categories) for (const difficulty of difficulties) {
      const sources = Array.from({ length: 20 }, () => generateSource(category, difficulty));
      expect(new Set(sources.map(s => JSON.stringify(s.values))).size).toBeGreaterThan(1);
      for (const source of sources) { expect(sourceSchema.safeParse(source).success).toBe(true); expect(groundTruth(source).answer.length).toBeGreaterThan(0); }
    }
  });
  it('keeps shape answers unambiguous', () => {
    for (let i = 0; i < 100; i++) {
      const source = generateSource('Shape recognition', 'Hard');
      const counts = [0, 1, 2].map(k => source.values.filter(v => v === k).length);
      expect(counts.filter(v => v === Math.max(...counts))).toHaveLength(1);
    }
  });
});
describe('Honest evaluation', () => {
  it('accepts equivalent month and numeric answers, not wrong answers', () => {
    expect(compareAnswer('February', 'Feb')).toBe(true); expect(compareAnswer('12.0', '12')).toBe(true);
    expect(compareAnswer('13', '12')).toBe(false); expect(compareAnswer('12 or 13', '12')).toBe(false);
  });
  it('excludes manual simulations from real AI accuracy', () => {
    expect(summarize([{ mode: 'gemini', correct: true }, { mode: 'gemini', correct: false }, { mode: 'demo', correct: true }])).toEqual({ total: 2, correct: 1, incorrect: 1, accuracy: 50, demo: 1 });
  });
  it('never fabricates an accuracy when no model was tested', () => expect(summarize([{ mode: 'demo', correct: true }]).accuracy).toBeNull());
  it('escapes report cells and prevents spreadsheet formulas', () => { expect(csvCell('a,"b')).toBe('"a,""b"'); expect(csvCell('=1+1')).toBe('"\'=1+1"'); });
});
