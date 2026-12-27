import type { Metadata } from 'next'
import { Icon } from './icons'
import RecoveryPreview from './recovery-preview'

const repo = 'https://github.com/magnetoid/wpsafemode'
export const metadata: Metadata = {
  title: 'WP Safe Mode — WordPress recovery outside wp-admin',
  description: 'Read PHP errors, back up WordPress and isolate plugin conflicts from a self-hosted dashboard outside wp-admin.',
}

const steps = [
  { icon: 'log', title: 'Find the first useful clue', text: 'Open Error Log and look for a recent fatal error. A file path under wp-content/plugins can point you toward the plugin to investigate.' },
  { icon: 'backup', title: 'Save a copy before changing anything', text: 'Back up the WordPress files and database. Keep a copy off the server, and verify that you can access it before making changes.' },
  { icon: 'plugins', title: 'Isolate the suspected plugin', text: 'Deactivate only the suspected plugin, then reload the site and wp-admin. If neither recovers, check the next error before changing anything else.' },
]

const faq = [
  ['Is WP Safe Mode a WordPress plugin?', 'No. It runs in a separate directory on your server, with its own sign-in. You do not install it through the WordPress Plugins page.'],
  ['Does it work if my host is down?', 'No. Your web server and PHP still need to run. Database tools also require a reachable database and valid credentials. Contact your host if the server itself is unavailable.'],
  ['Does it fix errors automatically?', 'No. The recovery workflow shown here helps you investigate and choose what to change. A fatal error can have several causes, so confirm your diagnosis before acting.'],
  ['Does this website connect to my WordPress site?', 'No. The dashboard above uses fictional data and cannot run actions. The self-hosted tool runs on infrastructure you control.'],
]

export default function Home() {
  return <main id="main-content">
    <section className="hero"><div className="wrap hero-grid">
      <div className="hero-copy"><div className="product-label"><Icon name="shield" size={17}/> Self-hosted WordPress recovery</div>
        <h1>Recover WordPress when <code>wp-admin</code> is down.</h1>
        <p>Read PHP errors, back up your site, and isolate the plugin that broke it. All from a separate dashboard you host yourself.</p>
        <div className="actions"><a className="button primary" href={repo}>View on GitHub <Icon name="external" size={17}/></a><a className="button secondary" href="#setup">See setup guide <Icon name="arrow" size={17}/></a></div>
      </div>
      <RecoveryPreview />
    </div></section>
    <section className="walkthrough wrap" id="recovery" aria-labelledby="recovery-title">
      <div className="section-heading"><h2 id="recovery-title">From fatal error to a working site</h2><p>Say a plugin update leaves you with a critical error and no admin screen. Start here.</p></div>
      <ol className="steps">{steps.map((step, index) => <li key={step.icon}><div className="step-top"><Icon name={step.icon} size={23}/><span>Step {index + 1}</span></div><h3>{step.title}</h3><p>{step.text}</p></li>)}</ol>
    </section>
    <section className="setup" id="setup" aria-labelledby="setup-title"><div className="wrap setup-grid">
      <div className="section-heading"><h2 id="setup-title">Set it up before you need it.</h2><p>Install the PHP tool alongside WordPress, not inside <code>wp-admin</code>. These steps cover v1.1; the v2 rewrite is still in development.</p><a className="button secondary" href={`${repo}#-installation`}>Read the installation instructions <Icon name="external" size={16}/></a></div>
      <div className="setup-card"><h3>What you’ll need</h3><ul><li>Access to the WordPress files on Apache or Nginx.</li><li>PHP 7.4+ (8.x recommended) and MySQL 5.7+ or MariaDB 10.2+.</li><li>Database access for database operations and write permissions for backup storage and any files you intend to change.</li></ul>
      <h3>Install and secure it</h3><ol><li>Place <code>wpsafemode/</code> in the WordPress root.</li><li>Copy <code>settings.sample.php</code> to <code>settings.php</code> and check the WordPress and backup paths.</li><li>Restrict access before first sign-in, use HTTPS, and immediately replace the default credentials. Keep backup storage private and test on staging first.</li></ol></div>
    </div></section>
    <section className="wrap faq" id="faq" aria-labelledby="faq-title"><div className="section-heading"><h2 id="faq-title">Common questions</h2><p>Know what the tool can reach before relying on it during an outage.</p></div><div>{faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></section>
  </main>
}
