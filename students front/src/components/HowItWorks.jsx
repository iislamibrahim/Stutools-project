import styles from './HowItWorks.module.css';

const STEPS = [
  {
    num: '1',
    title: 'Create Your Account',
    desc: 'Sign up as a student or graduate. Verify your university or national ID to unlock full platform access.',
    // Minimalist SVG representing form/profile
    svg: (
      <svg viewBox="0 0 200 200" className={styles.svgImage}>
        <rect x="50" y="30" width="100" height="140" rx="8" fill="#fff" stroke="#6C63FF" strokeWidth="4" />
        <circle cx="100" cy="70" r="20" fill="#E0E7FF" stroke="#6C63FF" strokeWidth="4" />
        <rect x="70" y="110" width="60" height="8" rx="4" fill="#6C63FF" />
        <rect x="70" y="130" width="40" height="8" rx="4" fill="#C7D2FE" />
        <rect x="70" y="150" width="50" height="8" rx="4" fill="#C7D2FE" />
      </svg>
    )
  },
  {
    num: '2',
    title: 'List Your Tool',
    desc: 'Add your study tools with photos, condition details, and your preferred payment method — cash, points, or item swap.',
    // Minimalist SVG representing laptop/upload
    svg: (
      <svg viewBox="0 0 200 200" className={styles.svgImage}>
        <rect x="40" y="60" width="120" height="80" rx="6" fill="#fff" stroke="#6C63FF" strokeWidth="4" />
        <path d="M20 140 L180 140 L170 150 L30 150 Z" fill="#6C63FF" />
        <circle cx="100" cy="100" r="16" fill="#E0E7FF" />
        <path d="M100 90 L100 110 M90 100 L110 100" stroke="#6C63FF" strokeWidth="4" strokeLinecap="round" />
      </svg>
    )
  },
  {
    num: '3',
    title: 'Browse & Discover',
    desc: 'Search tools by category, university, or location. Find exactly what you need from verified students near you.',
    // Minimalist SVG representing search/discover
    svg: (
      <svg viewBox="0 0 200 200" className={styles.svgImage}>
        <circle cx="90" cy="90" r="30" fill="#fff" stroke="#6C63FF" strokeWidth="4" />
        <path d="M110 110 L140 140" stroke="#6C63FF" strokeWidth="6" strokeLinecap="round" />
        <rect x="60" y="140" width="40" height="8" rx="4" fill="#C7D2FE" />
        <rect x="130" y="70" width="20" height="8" rx="4" fill="#E0E7FF" />
      </svg>
    )
  },
  {
    num: '4',
    title: 'Send a Swap Request',
    desc: 'Send a swap request with your preferred payment method. The owner reviews and accepts or declines your offer.',
    // Minimalist SVG representing chat/request
    svg: (
      <svg viewBox="0 0 200 200" className={styles.svgImage}>
        <rect x="40" y="70" width="70" height="50" rx="10" fill="#fff" stroke="#6C63FF" strokeWidth="4" />
        <path d="M40 100 L30 120 L50 110" fill="#fff" stroke="#6C63FF" strokeWidth="4" />
        <rect x="90" y="40" width="70" height="50" rx="10" fill="#6C63FF" />
        <path d="M160 70 L170 90 L150 80" fill="#6C63FF" />
        <rect x="105" y="60" width="40" height="6" rx="3" fill="#fff" />
        <rect x="55" y="90" width="40" height="6" rx="3" fill="#C7D2FE" />
      </svg>
    )
  },
  {
    num: '5',
    title: 'Meet & Exchange',
    desc: 'Coordinate via chat to arrange the meetup or delivery. Both parties confirm the swap is complete.',
    // Minimalist SVG representing handshake/meetup
    svg: (
      <svg viewBox="0 0 200 200" className={styles.svgImage}>
        <circle cx="70" cy="80" r="20" fill="#C7D2FE" />
        <circle cx="130" cy="80" r="20" fill="#E0E7FF" />
        <path d="M70 110 C70 110 100 130 130 110" stroke="#6C63FF" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M50 150 Q70 120 100 120 Q130 120 150 150" stroke="#6C63FF" strokeWidth="4" fill="none" strokeLinecap="round" />
        <circle cx="100" cy="120" r="8" fill="#fff" stroke="#6C63FF" strokeWidth="3" />
      </svg>
    )
  },
  {
    num: '6',
    title: 'Earn Points & Repeat',
    desc: 'Earn points on every completed swap. Convert them to cash or use them for your next deal.',
    // Minimalist SVG representing points/badge
    svg: (
      <svg viewBox="0 0 200 200" className={styles.svgImage}>
        <circle cx="100" cy="90" r="40" fill="#fff" stroke="#6C63FF" strokeWidth="4" />
        <path d="M85 125 L85 160 L100 150 L115 160 L115 125" fill="#6C63FF" />
        <path d="M90 80 L100 70 L110 80 L105 100 L95 100 Z" fill="#C7D2FE" />
        <circle cx="100" cy="90" r="25" stroke="#E0E7FF" strokeWidth="2" fill="none" />
      </svg>
    )
  }
];

export default function HowItWorks() {
  return (
    <section className={styles.section} id="how">
      <div className={styles.header}>
        <p className={styles.badge}>SIMPLE • SAFE • SMART</p>
        <h2 className={styles.title}>How It Works</h2>
        <p className={styles.sub}>Exchange, sell, or find study tools with other students in a few easy steps</p>
      </div>
      
      <div className={styles.grid}>
        {STEPS.map((s) => (
          <div key={s.num} className={styles.cardWrapper}>
            <div className={styles.numBubble}>{s.num}</div>
            <div className={styles.card}>
              <div className={styles.illustrationArea}>
                {s.svg}
              </div>
              <h3 className={styles.cardTitle}>{s.title}</h3>
              <p className={styles.cardDesc}>{s.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.ctaBanner}>
        <h3 className={styles.ctaTitle}>Ready to start swapping?</h3>
        <p className={styles.ctaSub}>Join thousands of students saving money on campus</p>
        <div className={styles.ctaBtns}>
          <button className={styles.btnWhite} onClick={() => window.location.href = '/'}>Browse Tools</button>
          <button className={styles.btnOutline} onClick={() => window.location.href = '/auth'}>Upload a Tool</button>
        </div>
      </div>
    </section>
  );
}
