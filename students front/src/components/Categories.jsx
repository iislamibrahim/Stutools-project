import styles from './Categories.module.css';

const CATS = [
  { icon: '⚙️', name: 'Engineering Tools', sub: 'Engineering students tools', key: 'Engineering' },
  { icon: '🎨', name: 'Arts Tools', sub: 'Design & drawing tools', key: 'Applied Arts' },
  { icon: '🦷', name: 'Dentistry Tools', sub: 'Dental equipment', key: 'Medicine & Pharmacy' },
  { icon: '🩺', name: 'Medical Tools', sub: 'Medical & lab tools', key: 'Medicine & Pharmacy' },
  { icon: '🖼️', name: 'Applied Arts', sub: 'Creative production tools', key: 'Applied Arts' },
  { icon: '📐', name: 'Architecture', sub: 'Drafting tools', key: 'Architecture' },
  { icon: '💊', name: 'Pharmacy', sub: 'Pharmacy lab tools', key: 'Medicine & Pharmacy' },
  { icon: '💻', name: 'Computer Science', sub: 'Tech devices', key: 'IT & Computing' },
  { icon: '🔬', name: 'Science & Lab', sub: 'Lab instruments', key: 'Science & Lab' },
];

export default function Categories({ onFilter }) {
  return (
    <section className={styles.section} id="cats">
      <div className={styles.header}>
        <h2 className={styles.title}>Browse Categories</h2>
        <p className={styles.sub}>Find tools shared by students</p>
      </div>
      <div className={styles.grid}>
        {CATS.map((c) => (
          <div key={c.key} className={styles.card} onClick={() => onFilter(c.key)}>
            <span className={styles.icon}>{c.icon}</span>
            <div className={styles.name}>{c.name}</div>
            <div className={styles.cardSub}>{c.sub}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
