export default function StatCard({ icon, label, value, delta, tone = 'neutral' }) {
  const toneColor = tone === 'teal' ? 'text-teal-text' : tone === 'brand' ? 'text-brand-dark' : 'text-muted';
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-white p-4">
      {icon}
      <span className="text-sm font-medium text-muted">{label}</span>
      <span className="font-display text-xl font-bold text-ink">{value}</span>
      {delta && <span className={`text-xs font-semibold ${toneColor}`}>{delta}</span>}
    </div>
  );
}
