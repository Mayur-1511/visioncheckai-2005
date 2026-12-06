import { createFileRoute } from '@tanstack/react-router';
import { Library } from '@/components/vision/library';
import { pageHead } from '@/lib/vision/head';
export const Route = createFileRoute('/tasks')({ head: () => pageHead('Task library', 'Browse your saved visual challenges and independently verified answers in VisionCheck AI.'), component: Library });
