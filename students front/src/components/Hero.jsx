import { useState, useEffect } from 'react';
import { api } from '../api/api';
import styles from './Hero.module.css';

export default function Hero({ onBrowse, onHowItWorks }) {
  const [featured, setFeatured] = useState(null);

  useEffect(() => {
    api.getTools({ pageSize: 1 }).then(async (r) => {
      if (r.ok) {
        const d = await r.json();
        const items = d.data || d.items || d.tools || d.Data || (Array.isArray(d) ? d : []);
        if (items.length > 0) setFeatured(items[0]);
      }
    }).catch(() => {});
  }, []);

  const title = featured?.title || featured?.Title || 'Digital Multimeter';
  const rawSub = featured?.description || featured?.Description || 'Fluke 115 — Great condition';
  const sub = rawSub.replace(/\*\*/g, '').substring(0, 100) + (rawSub.length > 100 ? '...' : '');
  const status = featured?.status || featured?.Status || 'Available';
  const pts = featured?.pointValue || featured?.PointValue || 50;
  const loc = featured?.locationText || featured?.LocationText || 'Cairo Univ.';
  const ownerName = featured?.ownerFullName || featured?.OwnerFullName || 'Ahmed Ali';
  const isVerified = featured?.ownerVerificationBadge || featured?.ownerVerificationStatus === 'verified';
  const imgUrl = featured?.imageUrl || featured?.ImageUrl;
  const fullImgUrl = imgUrl ? (imgUrl.startsWith('http') ? imgUrl : `${import.meta.env.VITE_API_URL}${imgUrl}`) : 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&w=400&q=80';

  return (
    <section className={styles.hero}>
      <div className={styles.blob1} />
      <div className={styles.blob2} />

      <div className={styles.content}>
        <div className={styles.badge}>
          <span className={styles.dot} />
          SIMPLE &bull; SAFE &bull; SMART
        </div>
        <h1 className={styles.title}>
          Exchange, Sell or{' '}
          <span className={styles.gradient}>Share Your Study Tools</span>
        </h1>
        <p className={styles.sub}>
          Connect with fellow students to swap books, lab equipment, notes and more —
          all in one trusted platform built for campus life.
        </p>
        <div className={styles.actions}>
          <button className={`${styles.btn} ${styles.primary}`} onClick={onBrowse}>
            Browse Tools
          </button>
          <button className={`${styles.btn} ${styles.outline}`} onClick={onHowItWorks}>
            How It Works
          </button>
        </div>
      </div>

      <div className={styles.visual}>
        <div className={styles.card}>
          <img src={fullImgUrl} alt="Featured tool" className={styles.cardImg} />
          <div className={styles.cardTitle}>{title}</div>
          <div className={styles.cardSub}>{sub}</div>
          <div className={styles.tags}>
            <span className={`${styles.tag} ${styles.green}`}>{status}</span>
            <span className={`${styles.tag} ${styles.purple}`}>{pts} pts</span>
            <span className={`${styles.tag} ${styles.blue}`}>📍 {loc}</span>
          </div>
          <div className={styles.row}>
            <div className={styles.av}>{ownerName.charAt(0).toUpperCase()}</div>
            <div>
              <div className={styles.rowName} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {ownerName} 
                {isVerified && <span style={{ color: '#10b981', fontSize: '14px' }}>✔</span>}
              </div>
              <div className={styles.rowSub}>Wants to swap or sell</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
