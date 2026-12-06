import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
import { z } from 'zod';
import { sourceSchema, groundTruth, compareAnswer, csvCell } from './tasks';

const statsSchema = z.object({ tasks: z.number(), total: z.number(), correct: z.number(), incorrect: z.number(), demo: z.number(), categories: z.array(z.object({ category: z.string(), total: z.number(), correct: z.number() })), difficulties: z.array(z.object({ difficulty: z.string(), total: z.number(), correct: z.number() })) });
export type Stats = z.infer<typeof statsSchema>;
export const getWorkspace = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const [tasks, evaluations, stats] = await Promise.all([
    context.supabase.from('visual_tasks').select('*').order('created_at', { ascending: false }).limit(200),
    context.supabase.from('evaluations').select('*, visual_tasks(category,difficulty,question,correct_answer)').order('created_at', { ascending: false }).limit(200),
    context.supabase.rpc('visioncheck_stats'),
  ]);
  if (tasks.error || evaluations.error || stats.error) throw new Error('Your workspace could not be loaded. Please try again.');
  return { tasks: tasks.data ?? [], evaluations: evaluations.data ?? [], stats: statsSchema.parse(stats.data) };
});
export type Workspace = Awaited<ReturnType<typeof getWorkspace>>;
export type Task = Workspace['tasks'][number];
export type Evaluation = Workspace['evaluations'][number];
export const saveTask = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ source: sourceSchema, image: z.string().max(500000).regex(/^data:image\/png;base64,[A-Za-z0-9+/=]+$/) }))
  .handler(async ({ data, context }) => {
    const truth = groundTruth(data.source);
    const { data: row, error } = await context.supabase.from('visual_tasks').insert({ user_id: context.userId, category: data.source.category, difficulty: data.source.difficulty, source_data: data.source, image_data: data.image, question: truth.question, correct_answer: truth.answer }).select().single();
    if (error) throw new Error('The task could not be saved. Your generated image is still available.');
    return row;
  });
export const evaluateTask = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth])
  .inputValidator(z.object({ taskId: z.uuid(), mode: z.enum(['gemini', 'demo']), manualAnswer: z.string().max(2000).default('') }))
  .handler(async ({ data, context }) => {
    // Owner-scoped RLS read is the authorization check before privileged result insertion.
    const { data: task, error } = await context.supabase.from('visual_tasks').select('*').eq('id', data.taskId).eq('user_id', context.userId).single();
    if (error || !task) throw new Error('This task is unavailable in your workspace.');
    const truth = groundTruth(sourceSchema.parse(task.source_data));
    let answer = data.manualAnswer.trim(); const started = Date.now();
    if (data.mode === 'demo' && !answer) throw new Error('Enter a simulated answer before submitting.');
    if (data.mode === 'gemini') {
      const { streamChatCompletion, GatewayError } = await import('@lovable.dev/ai-gateway');
      try {
        const stream = await streamChatCompletion({ model: 'google/gemini-4-argon', messages: [
          { role: 'system', content: 'Answer the visual question using only the provided image. Return only the answer: a single number, month abbreviation, or shape name. Do not include reasoning. If the image cannot be understood, say Unable to determine.' },
          { role: 'user', content: [{ type: 'text', text: truth.question }, { type: 'image_url', image_url: { url: task.image_data } }] },
        ] });
        answer = '';
        for await (const event of stream) {
          if ('choices' in event) for (const choice of event.choices) answer += choice.delta.content ?? '';
        }
        if (!answer.trim()) throw new Error('Gemini returned no answer. No evaluation was recorded.');
      } catch (err) {
        if (err instanceof GatewayError) {
          console.error('Gemini evaluation failed', { code: err.code, ids: err.ids, outcome: err.outcome });
          if (err.httpStatus === 402) throw new Error('AI credits are unavailable. Add credits or select manual Demo Mode. No evaluation was recorded.');
          throw new Error('Gemini evaluation did not complete. It may have incurred AI usage; no result was fabricated. You can use manual Demo Mode.');
        }
        throw err;
      }
    }
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: result, error: saveError } = await supabaseAdmin.from('evaluations').insert({ user_id: context.userId, task_id: task.id, answer: answer.trim(), correct: compareAnswer(answer, truth.answer), mode: data.mode, model: data.mode === 'gemini' ? 'google/gemini-4-argon' : 'Manual simulation', duration_ms: Date.now() - started }).select().single();
    if (saveError) throw new Error('The answer was received but could not be saved. Do not retry automatically.');
    return { ...result, expected: truth.answer };
  });
export const exportReport = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const lines = [['Test ID', 'Date', 'Category', 'Difficulty', 'Question', 'Ground truth', 'Model answer', 'Correct', 'Mode', 'Model', 'Duration ms'].map(csvCell).join(',')];
  for (let from = 0; ; from += 500) {
    const { data, error } = await context.supabase.from('evaluations').select('*, visual_tasks(category,difficulty,question,correct_answer)').order('created_at', { ascending: false }).order('id').range(from, from + 499);
    if (error) throw new Error('The report could not be downloaded. Please try again.');
    for (const row of data ?? []) lines.push([row.id, row.created_at, row.visual_tasks?.category, row.visual_tasks?.difficulty, row.visual_tasks?.question, row.visual_tasks?.correct_answer, row.answer, row.correct, row.mode, row.model, row.duration_ms].map(csvCell).join(','));
    if (!data || data.length < 500) break;
  }
  return lines.join('\r\n');
});
