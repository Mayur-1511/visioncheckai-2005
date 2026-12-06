import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { getWorkspace, type Workspace } from '@/lib/vision/functions';
import { useRouter } from '@tanstack/react-router';

const Context = createContext<{ user: User | null; authReady: boolean; data: Workspace | undefined; loading: boolean; error: string | null; refresh: () => Promise<void> } | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null); const [authReady, setReady] = useState(false);
  const queryClient = useQueryClient(); const router = useRouter(); const load = useServerFn(getWorkspace);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setUser(data.session?.user ?? null); setReady(true); });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') { setUser(session?.user ?? null); setReady(true); return; }
      if (event !== 'SIGNED_IN' && event !== 'SIGNED_OUT' && event !== 'USER_UPDATED') return;
      setUser(session?.user ?? null); router.invalidate();
      if (event === 'SIGNED_OUT') queryClient.removeQueries({ queryKey: ['vision-workspace'] });
      else queryClient.invalidateQueries({ queryKey: ['vision-workspace'] });
    });
    return () => subscription.unsubscribe();
  }, [queryClient, router]);
  const query = useQuery({ queryKey: ['vision-workspace', user?.id], queryFn: () => load(), enabled: authReady && !!user, retry: false });
  return <Context.Provider value={{ user, authReady, data: query.data, loading: query.isFetching, error: query.error?.message ?? null, refresh: async () => { await queryClient.invalidateQueries({ queryKey: ['vision-workspace'] }); } }}>{children}</Context.Provider>;
}
export function useWorkspace() { const value = useContext(Context); if (!value) throw new Error('Workspace is unavailable.'); return value; }
