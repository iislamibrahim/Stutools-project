import styles from './AboutUs.module.css';

export default function AboutUs() {
  return (
    <section className={styles.section} id="about">
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.title}>About Us</h2>
        </div>
        
        <div className={styles.content}>
          <div className={styles.imageWrapper}>
            <img 
              src="/images/about.png" 
              alt="Students Exchanging Tools" 
              className={styles.image} 
            />
          </div>
          
          <div className={styles.textContent}>
            <p>
              The platform aims to promote <strong>sustainability</strong> by reducing waste and 
              encouraging students to reuse academic resources such as <strong>books, stationery, 
              and study materials</strong> instead of purchasing new ones.
            </p>
            <p>
              Users can create accounts using their <strong>university email</strong>, ensuring a <strong>secure and 
              trusted environment</strong>. Students can upload items, browse available tools, and 
              interact with others through a structured exchange system.
            </p>
            <p>
              The system supports both <strong>direct item swapping</strong> and a <strong>points-based 
              mechanism</strong>, where users earn points by sharing items and redeem them to get 
              what they need.
            </p>
            <p>
              Additionally, the platform enables users to share <strong>free items</strong>, encouraging 
              collaboration and supporting students who may need extra academic assistance.
            </p>
            <p>
              Overall, the system provides a <strong>simple, efficient, and community-driven 
              solution</strong> for resource sharing among students.
            </p>
            
            <div className={styles.signature}>
              — Students Tools Team
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
