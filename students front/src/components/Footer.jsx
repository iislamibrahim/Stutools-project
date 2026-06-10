import styles from './Footer.module.css';

export default function Footer({ onNavigateHelp }) {
  return (
    <footer className={styles.footer} id="about">
      <div className={styles.logo}>🎓 Students Tools Exchange</div>
      <div className={styles.links}>
        <a href="#">Home</a>
        <a href="#cats">Categories</a>
        <a href="#how">How It Works</a>
        <a href="#tools-sec">Browse Tools</a>
        <a href="#about">About Us</a>
        {onNavigateHelp && <a href="#" onClick={(e) => { e.preventDefault(); onNavigateHelp(); }}>Help Center</a>}
      </div>
      <p className={styles.copy}>&copy; 2026 Students Tools Exchange. Built for campus life.</p>
    </footer>
  );
}
