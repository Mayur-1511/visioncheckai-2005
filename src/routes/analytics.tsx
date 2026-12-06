import { createFileRoute } from '@tanstack/react-router';
import { Analytics } from '@/components/vision/analytics';
import { pageHead } from '@/lib/vision/head';
export const Route = createFileRoute('/analytics')({ head: () => pageHead('Results & analytics', 'Analyze real Gemini vision accuracy by category and difficulty, inspect evaluation history, and export CSV reports.'), component: Analytics });
