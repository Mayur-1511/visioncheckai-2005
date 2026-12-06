import { createFileRoute } from '@tanstack/react-router';
import { Generator } from '@/components/vision/generator';
import { pageHead } from '@/lib/vision/head';
export const Route = createFileRoute('/generator')({ head: () => pageHead('Task generator', 'Generate randomized charts, objects, shapes, and patterns with independent ground-truth answers in VisionCheck AI.'), component: Generator });
