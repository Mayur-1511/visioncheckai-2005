import { createFileRoute } from '@tanstack/react-router';
import { AuthScreen } from '@/components/vision/auth';
import { pageHead } from '@/lib/vision/head';
export const Route = createFileRoute('/auth')({ head: () => pageHead('Sign in', 'Sign in to VisionCheck AI to save your visual tasks and privately track your evaluation history.'), component: AuthScreen });
