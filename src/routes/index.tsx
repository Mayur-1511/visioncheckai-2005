import { createFileRoute } from '@tanstack/react-router';
import { Dashboard } from '@/components/vision/dashboard';
import { pageHead } from '@/lib/vision/head';
export const Route = createFileRoute('/')({ head: () => pageHead('Overview', 'VisionCheck AI visual intelligence dashboard. Independently verified tasks and genuine AI vision performance.'), component: Dashboard });
