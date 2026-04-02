import Link from "next/link";
import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={`${styles.main} animate-in`}>
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.badge}>✨ The smarter way to shop</div>
          <h1 className={styles.title}>
            Never overpay again.<br />
            Meet <span className={styles.highlight}>PricePal</span>.
          </h1>
          <p className={styles.subtitle}>
            Your personal AI shopping assistant. We instantly compare prices across Amazon, Flipkart, and more to find you the best deals, reviews, and ratings—all in one place.
          </p>
          <div className={styles.ctaGroup}>
            <Link href="/auth/register" className={`btn btn-primary ${styles.ctaBtn}`}>
              Get Started for Free
            </Link>
            <Link href="/auth/login" className={`btn ${styles.secondaryBtn}`}>
              Sign In
            </Link>
          </div>
        </div>
        
        <div className={styles.heroVisual}>
          <div className={`glass-panel ${styles.mockup}`}>
            <div className={styles.mockupHeader}>
              <div className={styles.dot}></div>
              <div className={styles.dot}></div>
              <div className={styles.dot}></div>
            </div>
            <div className={styles.mockupBody}>
              <div className={styles.chatBubbleUser}>Find the best price for iPhone 15 Pro Max</div>
              <div className={styles.chatBubbleBot}>
                Searching across platforms...
                <div className={styles.tableMock}>
                  <div className={styles.tableRow} style={{ borderLeft: "3px solid var(--accent)" }}>
                    <span>Amazon</span>
                    <span style={{ color: "var(--accent)", fontWeight: "bold" }}>₹84,999</span>
                    <span className={styles.tag}>Best Price</span>
                  </div>
                  <div className={styles.tableRow}>
                    <span>Flipkart</span>
                    <span>₹86,499</span>
                    <span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Decorative background elements */}
          <div className={styles.glowOrb1}></div>
          <div className={styles.glowOrb2}></div>
        </div>
      </div>
    </main>
  );
}
