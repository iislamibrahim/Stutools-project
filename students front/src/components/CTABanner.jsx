import styles from './CTABanner.module.css';

export default function CTABanner({ onRegister, onLogin }) {
  return (
    <section className={styles.section}>
      <h2>Ready to Get Started?</h2>
      <p>Join thousands of students already exchanging tools on campus.</p>
      <div className={styles.btns}>
        <button className={styles.white} onClick={() => window.location.href = '/auth'}>Create Free Account</button>
        <button className={styles.outline} onClick={() => window.location.href = '/auth'}>Sign In</button>
      </div>
    </section>
  );
}
