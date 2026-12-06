import { createFileRoute } from '@tanstack/react-router';
import { EvaluationScreen } from '@/components/vision/evaluation';
import { pageHead } from '@/lib/vision/head';
export const Route = createFileRoute('/evaluation')({ validateSearch: (search: Record<string, unknown>): { task?: string } => typeof search['task'] === 'string' ? { task: search['task'] } : {}, head: () => pageHead('Model evaluation', 'Evaluate Gemini vision against independently verified visual answers, or explicitly use manual Demo Mode.'), component: EvaluationPage });
function EvaluationPage() { const { task } = Route.useSearch(); return <EvaluationScreen {...(task ? { taskId: task } : {})} />; }
