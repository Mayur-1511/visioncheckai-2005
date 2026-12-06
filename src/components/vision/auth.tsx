import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ScanEye, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { lovable } from '@/integrations/lovable';
import { useWorkspace } from './workspace';
import { toast } from 'sonner';
export function AuthScreen() {
  const { user } = useWorkspace(); const [pending, setPending] = useState(false);
  async function signIn(provider: 'google' | 'lovable') { setPending(true); try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin }); if (result.error) toast.error(result.error.message); } catch (error) { toast.error(error instanceof Error ? error.message : 'Sign-in failed'); } finally { setPending(false); } }
  return <div className="auth-page"><div className="auth-box"><div className="brand-icon"><ScanEye size={28} /></div><h1>{user ? 'Your workspace is ready' : 'Welcome to VisionCheck AI'}</h1><p>{user ? 'Your saved visual tasks and evaluation history are connected.' : 'Sign in to your personal visual intelligence lab.'}</p>{user ? <Button asChild><Link to="/">Open workspace <ArrowRight /></Link></Button> : <div className="flex flex-col gap-3"><Button size="lg" variant="outline" disabled={pending} onClick={() => signIn('google')}>{pending ? <Loader2 className="animate-spin" /> : <span className="font-bold text-primary text-lg">G</span>}Continue with Google</Button><Button size="lg" disabled={pending} onClick={() => signIn('lovable')}><ScanEye />Continue with Lovable</Button><Button variant="link" className="mt-2" asChild><Link to="/generator">Continue to task preview <ArrowRight /></Link></Button></div>}</div></div>;
}
