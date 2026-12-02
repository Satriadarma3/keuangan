import styles from './ProgressBar.module.css';

export default function ProgressBar({ value, label, tone = 'brand', trackTone = 'soft' }) {
  const pct = Math.max(0, Math.min(100, value));
  const trackClass = trackTone === 'teal-soft' ? styles.trackTealSoft : styles.trackSoft;
  const fillClass =
    tone === 'teal'
      ? styles.fillTeal
      : tone === 'brand-dark'
      ? styles.fillBrandDark
      : styles.fillBrand;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(pct)}
      className={`${styles.track} ${trackClass}`}
    >
      <div className={`${styles.fill} ${fillClass}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

