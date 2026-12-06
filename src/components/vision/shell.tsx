import { useState, type ReactNode } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { ScanEye, LayoutDashboard, WandSparkles, Layers3, FlaskConical, ChartNoAxesCombined, PanelLeft, ChevronRight, ArrowUpRight, ShieldCheck, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWorkspace } from './workspace';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
const navigation = [
  { to: '/', label: 'Overview', icon: LayoutDashboard }, { to: '/generator', label: 'Task generator', icon: WandSparkles },
  { to: '/tasks', label: 'Task library', icon: Layers3 }, { to: '/evaluation', label: 'Model evaluation', icon: FlaskConical }, { to: '/analytics', label: 'Results & analytics', icon: ChartNoAxesCombined },
] as const;
export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false); const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: s => s.location.pathname });
  const active = navigation.find(n => n.to === pathname); const { user, error } = useWorkspace();
  const name = user?.user_metadata['full_name'] as string | undefined;
  const initials = name ? name.split(' ').slice(0, 2).map(s => s[0]).join('') : 'VC';
  function toggleSidebar() { if (window.matchMedia('(max-width: 640px)').matches) setMobileOpen(v => !v); else setCollapsed(v => !v); }
  return <div className="app-shell">
    <aside className={`sidebar ${collapsed ? 'mini' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <Link to="/" className="brand" onClick={() => setMobileOpen(false)}><span className="brand-icon"><ScanEye size={22} /></span>{!collapsed && <span>VisionCheck <span className="text-primary">AI</span><small>VISUAL INTELLIGENCE LAB</small></span>}</Link>
      <div className="nav-section">{collapsed ? '•••' : 'Workspace'}</div>
      <nav aria-label="Main navigation">{navigation.map(item => <Link key={item.to} to={item.to} title={item.label} className={`nav-item ${pathname === item.to ? 'active' : ''}`} onClick={() => setMobileOpen(false)}><item.icon />{!collapsed && item.label}</Link>)}</nav>
      <div className="sidebar-bottom">
        {!collapsed && <div className="px-3 pb-6"><div className="flex items-center gap-2 text-xs font-medium"><ShieldCheck size={16} className="text-success" /> Verified ground truth</div><div className="mt-2 text-[11px] text-muted-foreground">Visual Task Factory · 2026</div></div>}
        <div className="workspace-label"><div className="avatar">{initials}</div>{!collapsed && <div className="min-w-0 flex-1"><div className="truncate text-xs font-medium">{name ?? 'Personal workspace'}</div><div className="mt-1 text-[10px] text-muted-foreground">{user ? 'Connected to Cloud' : 'Guest session'}</div></div>}{!collapsed && user && <Button variant="ghost" size="icon" title="Sign out" aria-label="Sign out" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) toast.error(error.message); }}><LogOut /></Button>}</div>
      </div>
    </aside>
    <div className={`app-content ${collapsed ? 'expanded' : ''}`}>
      <header className="topbar"><div className="breadcrumb"><Button variant="ghost" size="icon" onClick={toggleSidebar} title="Toggle sidebar" aria-label="Toggle sidebar"><PanelLeft size={17} /></Button><span>Workspace</span><ChevronRight size={12} /><span className="text-foreground">{active?.label ?? 'Sign in'}</span><div className="mobile-brand">VisionCheck AI</div></div><div className="topbar-right"><span className="text-[11px] text-muted-foreground connection-label"><span className="status-dot" />Gemini vision</span>{user ? <div className="avatar" title={name ?? 'Your workspace'}>{initials}</div> : <Button variant="outline" size="sm" asChild><Link to="/auth">Sign in <ArrowUpRight /></Link></Button>}</div></header>
      <main className="main">{error && <div role="alert" className="notice error">{error}</div>}{children}<footer className="page-footer"><span>© 2026 VisionCheck AI · Visual Task Factory</span><span className="flex items-center gap-1.5"><ShieldCheck size={12} /> Independent ground truth. Honest evaluation.</span></footer></main>
    </div>
  </div>;
}
