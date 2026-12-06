import { Link } from '@tanstack/react-router';
import { WandSparkles, ArrowRight, Plus, CalendarDays, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useWorkspace } from './workspace';
import { PageHeading, StatsGrid, CategoryPerformance, AccuracyPanel, History, emptyStats } from './common';
export function Dashboard() {
  const { data, loading } = useWorkspace(); const stats = data?.stats ?? emptyStats;
  return <><PageHeading title="Overview" subtitle="A clearer picture of how AI sees the world." action={<div className="flex items-center gap-3"><span className="hidden xl:flex items-center gap-2 text-[11px] text-muted-foreground"><CalendarDays size={14} />{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span><Button asChild><Link to="/generator"><Plus />Generate task</Link></Button></div>} />
    <section className="banner"><div><div className="banner-kicker flex items-center gap-2"><Sparkles size={12} />VISUAL TASK FACTORY</div><div className="banner-title">VisionCheck AI</div><p>Can AI really understand what it sees?</p><Button variant="secondary" size="sm" asChild><Link to="/generator"><WandSparkles />Create a visual task <ArrowRight /></Link></Button></div><div className="banner-art" aria-hidden="true"><div className="art-column"><span /><span /><span /></div><div className="art-shapes"><span /><span /><span /><span /></div></div></section>
    <StatsGrid stats={stats} loading={loading} /><div className="overview-grid"><CategoryPerformance stats={stats} /><AccuracyPanel stats={stats} /></div><History results={data?.evaluations ?? []} compact />
  </>;
}
