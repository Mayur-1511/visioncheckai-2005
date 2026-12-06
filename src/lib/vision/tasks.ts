import { z } from 'zod';

export const categories = ['Bar charts', 'Line charts', 'Object counting', 'Shape recognition', 'Pattern recognition'] as const;
export const difficulties = ['Easy', 'Medium', 'Hard'] as const;
export type Category = typeof categories[number];
export type Difficulty = typeof difficulties[number];
export const sourceSchema = z.object({
  category: z.enum(categories), difficulty: z.enum(difficulties),
  values: z.array(z.number().int().min(0).max(10000)).min(1).max(40),
  labels: z.array(z.string().max(20)).min(1).max(40),
  questionType: z.enum(['highest', 'lowest', 'total', 'count', 'frequent', 'next']),
  step: z.number().int().min(1).max(10),
});
export type Source = z.infer<typeof sourceSchema>;
export type Draft = { source: Source; question: string; correctAnswer: string; image: string };

const random = (max: number) => Math.floor(Math.random() * max);
export function generateSource(category: Category, difficulty: Difficulty): Source {
  const level = difficulties.indexOf(difficulty);
  const n = 4 + level * 2;
  const step = 1 + random(8);
  let values = Array.from({ length: n }, () => 10 + random(80));
  let labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'].slice(0, n);
  let questionType: Source['questionType'] = (['highest', 'lowest', 'total'] as const)[random(3)] ?? 'highest';
  if (category === 'Object counting') {
    values = Array.from({ length: 6 + random(5) + level * 7 }, () => random(4));
    labels = ['Objects']; questionType = 'count';
  } else if (category === 'Shape recognition') {
    values = Array.from({ length: 8 + level * 6 }, () => random(3));
    // A unique most-frequent shape avoids ambiguous ground truth.
    const counts = [0, 1, 2].map(k => values.filter(v => v === k).length);
    const winner = counts.indexOf(Math.max(...counts));
    while (counts.filter(c => c === Math.max(...counts)).length > 1) {
      values.push(winner); counts[winner] = (counts[winner] ?? 0) + 1;
    }
    labels = ['Circle', 'Square', 'Triangle']; questionType = 'frequent';
  } else if (category === 'Pattern recognition') {
    const start = 1 + random(15);
    values = Array.from({ length: 3 + level }, (_, i) => start + step * i + (level === 2 ? i * i : 0));
    labels = ['Sequence']; questionType = 'next';
  } else {
    // Unique values make highest/lowest questions unambiguous.
    values = Array.from(new Set(values));
    while (values.length < n) { const value = 10 + random(80); if (!values.includes(value)) values.push(value); }
  }
  return { category, difficulty, values, labels, questionType, step };
}
export function groundTruth(source: Source): { question: string; answer: string } {
  const { values, labels, questionType } = source;
  if (questionType === 'count') return { question: 'How many objects are present?', answer: String(values.length) };
  if (questionType === 'frequent') {
    const counts = labels.map((_, i) => values.filter(v => v === i).length);
    return { question: 'Which shape appears most frequently?', answer: labels[counts.indexOf(Math.max(...counts))] ?? '' };
  }
  if (questionType === 'next') {
    const first = values[0] ?? 0;
    const i = values.length;
    return { question: 'What number comes next in the sequence?', answer: String(first + source.step * i + (source.difficulty === 'Hard' ? i * i : 0)) };
  }
  if (questionType === 'total') return { question: 'What is the total value across all months?', answer: String(values.reduce((a, b) => a + b, 0)) };
  const target = questionType === 'highest' ? Math.max(...values) : Math.min(...values);
  return { question: `Which month has the ${questionType} value?`, answer: labels[values.indexOf(target)] ?? '' };
}
export function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/^(?:the (?:answer|shape|month) is|answer:|final answer:)\s*/i, '').replace(/[.!]$/, '').trim();
}
export function compareAnswer(answer: string, expected: string): boolean {
  const actual = normalizeAnswer(answer), correct = normalizeAnswer(expected);
  if (/^\d+$/.test(correct) && /^\d+(?:\.0+)?$/.test(actual)) return Number(actual) === Number(correct);
  const months: Record<string, string> = { january: 'jan', february: 'feb', march: 'mar', april: 'apr', june: 'jun', july: 'jul', august: 'aug' };
  return (months[actual] ?? actual) === correct;
}
export function summarize(results: { mode: string; correct: boolean }[]) {
  const real = results.filter(r => r.mode === 'gemini');
  const correct = real.filter(r => r.correct).length;
  return { total: real.length, correct, incorrect: real.length - correct, accuracy: real.length ? correct / real.length * 100 : null, demo: results.length - real.length };
}
export function csvCell(value: unknown): string {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
