import Link from 'next/link'
import type { ReactNode } from 'react'
import { Icon } from './icons'
import './site.css'

export default function Layout({children}: {children: ReactNode}) {
  return <html lang="en"><body className="product-site">
    <a className="skip" href="#main-content">Skip to content</a>
    <header className="site-header"><div className="wrap header-row">
      <Link href="/" className="brand"><span><Icon name="shield" size={21}/></span> WP Safe Mode</Link>
      <nav aria-label="Main navigation"><Link href="/#recovery">Recovery</Link><Link href="/#setup">Setup</Link><Link href="/blog/">Blog</Link><Link href="/#faq">FAQ</Link></nav>
      <a className="header-github" href="https://github.com/magnetoid/wpsafemode">GitHub <Icon name="external" size={16}/></a>
    </div></header>
    {children}
    <footer className="site-footer"><div className="wrap footer-row">
      <Link href="/" className="brand"><span><Icon name="shield" size={21}/></span> WP Safe Mode</Link>
      <nav aria-label="Footer navigation"><Link href="/blog/">Blog</Link><Link href="/jobs/">Jobs</Link><Link href="/bug-report/">Bug report</Link><Link href="/privacy-policy/">Privacy policy</Link></nav>
    </div></footer>
  </body></html>
}
