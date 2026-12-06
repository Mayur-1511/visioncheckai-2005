import type { Source } from './tasks';

export function renderTask(source: Source): string {
  const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 530;
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Image generation is unavailable in this browser.');
  const css = getComputedStyle(document.documentElement);
  const color = (token: string) => css.getPropertyValue(token).trim();
  const palette = ['--primary', '--chart-2', '--chart-3', '--chart-4'].map(color);
  const ink = color('--foreground'), muted = color('--muted-foreground');
  ctx.fillStyle = color('--card'); ctx.fillRect(0, 0, 900, 530);
  ctx.fillStyle = ink; ctx.font = '600 24px sans-serif'; ctx.fillText(source.category === 'Bar charts' || source.category === 'Line charts' ? 'Monthly observations' : source.category, 42, 45);
  if (source.category === 'Bar charts' || source.category === 'Line charts') {
    const left = 75, top = 90, bottom = 455, width = 760;
    ctx.font = '15px sans-serif'; ctx.textAlign = 'right';
    for (let tick = 0; tick <= 100; tick += 20) {
      const y = bottom - tick / 100 * (bottom - top);
      ctx.strokeStyle = color('--border'); ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(left + width, y); ctx.stroke();
      ctx.fillStyle = muted; ctx.fillText(String(tick), left - 16, y + 5);
    }
    const spacing = width / source.values.length;
    ctx.textAlign = 'center';
    const points = source.values.map((v, i) => ({ x: left + spacing * (i + .5), y: bottom - v / 100 * (bottom - top) }));
    if (source.category === 'Line charts') {
      ctx.strokeStyle = palette[0] ?? ink; ctx.lineWidth = 4; ctx.beginPath(); points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
    }
    points.forEach((p, i) => {
      ctx.fillStyle = palette[0] ?? ink;
      if (source.category === 'Bar charts') { ctx.beginPath(); ctx.roundRect(p.x - spacing * .27, p.y, spacing * .54, bottom - p.y, [5, 5, 0, 0]); ctx.fill(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = ink; ctx.font = '600 16px sans-serif'; ctx.fillText(String(source.values[i]), p.x, p.y - 14);
      ctx.fillStyle = muted; ctx.font = '15px sans-serif'; ctx.fillText(source.labels[i] ?? '', p.x, bottom + 30);
    });
  } else if (source.category === 'Pattern recognition') {
    const all = [...source.values, '?']; const space = 790 / all.length;
    all.forEach((v, i) => {
      const x = 55 + space * i;
      ctx.fillStyle = color('--secondary'); ctx.beginPath(); ctx.roundRect(x + 8, 205, space - 16, 115, 8); ctx.fill();
      ctx.fillStyle = v === '?' ? palette[0] ?? ink : ink; ctx.font = '600 32px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(String(v), x + space / 2, 274);
    });
  } else {
    const columns = source.difficulty === 'Hard' ? 8 : 6;
    source.values.forEach((v, i) => {
      const row = Math.floor(i / columns), col = i % columns;
      const x = 95 + col * (710 / Math.max(columns - 1, 1)), y = 130 + row * 95;
      ctx.fillStyle = palette[v % palette.length] ?? ink; ctx.beginPath();
      if (source.category === 'Object counting') {
        ctx.roundRect(x - 23, y - 23, 46, 46, 10); ctx.fill();
        ctx.fillStyle = color('--card'); ctx.beginPath(); ctx.arc(x - 7, y - 7, 5, 0, Math.PI * 2); ctx.fill();
      } else if (v === 0) { ctx.arc(x, y, 25, 0, Math.PI * 2); ctx.fill(); }
      else if (v === 1) { ctx.rect(x - 24, y - 24, 48, 48); ctx.fill(); }
      else { ctx.moveTo(x, y - 28); ctx.lineTo(x + 28, y + 24); ctx.lineTo(x - 28, y + 24); ctx.closePath(); ctx.fill(); }
    });
  }
  return canvas.toDataURL('image/png');
}
