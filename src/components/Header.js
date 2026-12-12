import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import styles from '../styles/Navbar.module.css';

export default function Navbar() {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { href: '/', label: 'Home', active: router.pathname === '/' },
    { href: '/crypto', label: 'Cryptocurrencies', active: router.pathname.startsWith('/crypto') },
    { href: '/news', label: 'News', active: router.pathname === '/news' },
    { href: '/exchanges', label: 'Exchanges', active: router.pathname === '/exchanges' },
    { href: '/about', label: 'About', active: router.pathname === '/about' },
  ];

  return (
    <header className={styles.header}>
      <nav className={styles.navbar} aria-label="Primary navigation">
        <Link href="/" className={styles.logo} aria-label="The Crypto Lab home">
          <span className={styles.logoMark}>CL</span>
          <span>The Crypto Lab</span>
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className={menuOpen ? styles.menuIconOpen : styles.menuIcon}>
            <span />
            <span />
            <span />
          </span>
          <span className={styles.visuallyHidden}>Toggle navigation</span>
        </button>

        <ul id="primary-navigation" className={`${styles.navLinks} ${menuOpen ? styles.navLinksOpen : ''}`}>
          {navItems.map((item) => (
            <li key={item.href} className={item.active ? styles.active : ''}>
              <Link href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
