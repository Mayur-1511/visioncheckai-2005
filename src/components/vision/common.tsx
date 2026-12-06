import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { Layers3, FlaskConical, CircleCheck, Target, BarChart3, ChartLine, Shapes, Grid2X2, Scan, Download, ArrowRight, ShieldCheck, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { categories, type Category } from '@/lib/vision/tasks';
import { exportReport, type Evaluation, type Stats } from '@/lib/vision/functions';
import { useWorkspace } from './workspace';
import { toast } from 'sonner';
import { useState } from 'react';
export const categoryIcons = { 'Bar charts': BarChart3, 'Line charts': ChartLine, 'Object counting': Scan, 'Shape recognition': Shapes, 'Pattern recognition': Grid2X2 };
export const emptyStats: Stats = { tasks: 0, total: 0, correct: 0, incorrect: 0, demo: 0, categories: [], difficulties: [] };
export function PageHeading({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) { return <div className="page-heading"><div><h1>{title}</h1><div className="page-subtitle">{subtitle}</div></div>{action && <div>{action}</div>}</div>; }
export function DownloadReport() {
  const [loading, setLoading] = useState(false); const exportFn = useServerFn(exportReport); const { user } = useWorkspace();
  async function download() {
    setLoading(true);
    try { const csv = await exportFn(); const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' })); const a = document.createElement('a'); a.href = url; a.download = 'visioncheck-evaluation-report.csv'; a.click(); URL.revokeObjectURL(url); toast.success('Evaluation report downloaded'); }
    catch (error) { toast.error(error instanceof Error ? error.message : 'Report download failed'); } finally { setLoading(false); }
  }
  return <Button variant="outline" disabled={!user || loading} onClick={download}><Download />{loading ? 'Preparing…' : 'Export report'}</Button>;
}
export function StatsGrid({ stats = emptyStats, loading = false }: { stats?: Stats; loading?: boolean }) {
  const accuracy = stats.total ? (stats.correct / stats.total * 100).toFixed(1) + '%' : '—';
  const items = [
    { label: 'Visual tasks', value: stats.tasks, icon: Layers3, note: 'Saved in your task library', tone: '' },
    { label: 'AI evaluations', value: stats.total, icon: FlaskConical, note: `${stats.demo} manual demo ${stats.demo === 1 ? 'test' : 'tests'} · excluded`, tone: '' },
    { label: 'Correct predictions', value: stats.correct, icon: CircleCheck, note: `${stats.incorrect} incorrect predictions`, tone: 'success' },
    { label: 'Overall accuracy', value: accuracy, icon: Target, note: stats.total ? 'Across all Gemini evaluations' : 'Awaiting your first AI evaluation', tone: 'warm' },
  ];
  return <div className="stat-grid">{items.map(item => <div className="stat-card" key={item.label}><div className="stat-top"><span>{item.label}</span><div className={`stat-icon ${item.tone}`}><item.icon size={16} /></div></div><div className="stat-number">{loading ? '…' : item.value}</div><div className="stat-note">{item.note}</div></div>)}</div>;
}
export function CategoryPerformance({ stats = emptyStats }: { stats?: Stats }) {
  return <div className="panel"><div className="panel-header"><div><div className="section-heading">Category performance</div><div className="panel-subtitle">Accuracy across visual task categories</div></div><span className="badge">5 categories</span></div><div className="category-list">{categories.map((category, i) => {
    const entry = stats.categories.find(c => c.category === category); const rate = entry?.total ? entry.correct / entry.total * 100 : 0; const Icon = categoryIcons[category];
    return <div className="category-row" key={category}><div className="category-row-label"><span><Icon />{category}</span><span className="text-muted-foreground">{entry?.total ? `${rate.toFixed(1)}%` : 'No tests yet'}</span></div><div className="progress-track"><div className="progress-fill" style={{ width: `${rate}%`, background: `var(--${['primary', 'chart-2', 'chart-3', 'chart-4', 'primary'][i] ?? 'primary'})` }} /></div></div>;
  })}</div></div>;
}
export function AccuracyPanel({ stats = emptyStats }: { stats?: Stats }) {
  const percent = stats.total ? stats.correct / stats.total * 100 : 0;
  return <div className="panel"><div className="panel-header"><div><div className="section-heading">Evaluation accuracy</div><div className="panel-subtitle">Gemini predictions vs. verified answers</div></div><Target size={16} className="text-muted-foreground" /></div><div className="accuracy-body"><div className="accuracy-ring"><svg viewBox="0 0 160 160" aria-label="Evaluation accuracy chart"><circle cx="80" cy="80" r="67" fill="none" stroke="var(--muted)" strokeWidth="13" />{stats.total > 0 && <><circle cx="80" cy="80" r="67" fill="none" stroke="var(--destructive)" strokeWidth="13" /><circle cx="80" cy="80" r="67" fill="none" stroke="var(--success)" strokeWidth="13" strokeDasharray={`${percent / 100 * 421} 421`} strokeLinecap="round" /></>}</svg><div className="ring-center"><strong>{stats.total ? `${percent.toFixed(1)}%` : '—'}</strong><small>OVERALL ACCURACY</small></div></div><div className="legend"><div className="legend-item"><i />Correct<strong>{stats.correct}</strong></div><div className="legend-item incorrect"><i />Incorrect<strong>{stats.incorrect}</strong></div><div className="text-[10px] text-muted-foreground">{stats.total} total AI tests</div></div></div><div className="panel-footer"><span className="flex items-center gap-1.5"><ShieldCheck size={12} /> Ground truth verified</span><span>Demo tests excluded</span></div></div>;
}
export function ResultBadge({ correct }: { correct: boolean }) { return <span className={`badge ${correct ? 'correct' : 'incorrect'}`}>{correct ? '● Correct' : '● Incorrect'}</span>; }
export function History({ results, compact = false, onSelect }: { results: Evaluation[]; compact?: boolean; onSelect?: (result: Evaluation) => void }) {
  return <div className="panel"><div className="panel-header mb-5"><div><div className="section-heading">{compact ? 'Recent evaluations' : 'Evaluation history'}</div><div className="panel-subtitle">{compact ? 'Your latest visual intelligence tests' : 'Latest 200 tests · full history included in CSV'}</div></div>{compact && <Button variant="link" size="sm" asChild><Link to="/analytics">View all <ArrowRight /></Link></Button>}</div>{results.length === 0 ? <div className="empty"><Inbox size={28} /><strong>No evaluations yet</strong><span>Your first result belongs here.</span><Button variant="link" size="sm" asChild><Link to="/evaluation">Run an evaluation <ArrowRight /></Link></Button></div> : <div className="table-wrap"><table><thead><tr><th>Task / category</th><th>Difficulty</th><th>Model</th><th>Result</th><th>Date</th>{onSelect && <th>Details</th>}</tr></thead><tbody>{results.slice(0, compact ? 5 : 200).map(result => <tr key={result.id}><td><div className="font-medium">{result.visual_tasks?.category}</div><div className="text-[10px] text-muted-foreground mt-1">#{result.task_id.slice(0, 8)}</div></td><td><span className="badge">{result.visual_tasks?.difficulty}</span></td><td>{result.mode === 'demo' ? <span className="badge demo">Manual Demo</span> : 'Gemini 4 Argon'}</td><td><ResultBadge correct={result.correct} /></td><td className="text-muted-foreground whitespace-nowrap">{new Date(result.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>{onSelect && <td><Button variant="ghost" size="icon" title="View evaluation details" aria-label="View evaluation details" onClick={() => onSelect(result)}><ArrowRight /></Button></td>}</tr>)}</tbody></table></div>}</div>;
}
export function SignInNotice() { const { user } = useWorkspace(); if (user) return null; return <div className="notice"><ShieldCheck size={16} /><span>Sign in to save tasks and keep your evaluation history.</span><Button variant="link" size="sm" asChild><Link to="/auth">Sign in <ArrowRight /></Link></Button></div>; }
export function CategoryLabel({ category }: { category: Category }) { const Icon = categoryIcons[category]; return <span className="flex items-center gap-2"><Icon size={15} />{category}</span>; }
