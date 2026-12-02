import styles from './BackgroundPattern.module.css';

export default function BackgroundPattern() {
  return (
    <div aria-hidden="true" className={styles.pattern}>
      <span className={`${styles.circle} ${styles.ringTopLg}`} />
      <span className={`${styles.circle} ${styles.ringTopSm}`} />
      <span className={`${styles.circle} ${styles.dotTeal}`} />
      <span className={`${styles.circle} ${styles.ringBottom}`} />
      <span className={`${styles.circle} ${styles.dotSoft}`} />
    </div>
  );
}

