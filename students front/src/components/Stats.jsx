import styles from './Stats.module.css';

export default function WhyStuTools() {
  return (
    <section className={styles.section}>
      <div className={styles.header}>
        <p className={styles.label}>WHY CHOOSE US</p>
        <h2 className={styles.title}>Built different. For students and grads.</h2>
        <p className={styles.subtitle}>
          Everything you need to swap, earn, and connect — in one trusted platform.
        </p>
      </div>

      <div className={styles.whyGrid}>
        
        {/* Card 1 */}
        <div className={styles.whyCard}>
          <div className={styles.whyIcon}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <h3 className={styles.cardTitle}>Verified community</h3>
          <p className={styles.cardDesc}>
            Every user is verified with a university ID or national ID — no fake accounts.
          </p>
          <span className={`${styles.tag} ${styles.tagWhite}`}>
            Students & grads
          </span>
        </div>

        {/* Card 2 */}
        <div className={styles.whyCard}>
          <div className={styles.whyIcon}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className={styles.cardTitle}>Save & earn points</h3>
          <p className={styles.cardDesc}>
            Pay with points, cash, or swap items. Earn rewards on every completed deal.
          </p>
          <span className={`${styles.tag} ${styles.tagAmber}`}>
            1 pt = 0.10 EGP
          </span>
        </div>

        {/* Card 3 */}
        <div className={styles.whyCard}>
          <div className={styles.whyIcon}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
            </svg>
          </div>
          <h3 className={styles.cardTitle}>Smart matching</h3>
          <p className={styles.cardDesc}>
            AI suggests the right tools based on your faculty and swap history.
          </p>
          <span className={`${styles.tag} ${styles.tagBlue}`}>
            AI powered
          </span>
        </div>

        {/* Card 4 */}
        <div className={styles.whyCard}>
          <div className={styles.whyIcon}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h3 className={styles.cardTitle}>Protected swaps</h3>
          <p className={styles.cardDesc}>
            Escrow payments and dual confirmation keep every swap 100% safe.
          </p>
          <span className={`${styles.tag} ${styles.tagGreen}`}>
            Zero risk
          </span>
        </div>

      </div>
    </section>
  );
}
