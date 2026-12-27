'use client'

import { useId, useRef, useState, useSyncExternalStore } from 'react'

const mediaQuery = '(max-width: 560px)'
const isDesktop = () => !window.matchMedia(mediaQuery).matches
const serverIsDesktop = () => true
function subscribe(listener: () => void) {
  const query = window.matchMedia(mediaQuery)
  query.addEventListener('change', listener)
  return () => query.removeEventListener('change', listener)
}
import { Icon } from './icons'

const tabs = [
  { id: 'log', label: 'Error Log', source: 'wp-content/debug.log', description: 'Find the error that started the outage.' },
  { id: 'backup', label: 'Backup', source: 'Backup storage', description: 'Keep a copy of your files and database before changing anything.' },
  { id: 'plugins', label: 'Plugins', source: 'wp-content/plugins', description: 'Check which plugins are active and isolate the suspected conflict.' },
] as const

export default function RecoveryPreview() {
  const id = useId()
  const [active, setActive] = useState(0)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const tab = tabs[active]
  const vertical = useSyncExternalStore(subscribe, isDesktop, serverIsDesktop)

  return <section className="preview" aria-labelledby={`${id}-title`}>
    <div className="preview-top"><span id={`${id}-title`}><Icon name="shield"/> WP Safe Mode</span><span className="preview-badge"><i/> Example dashboard</span></div>
    <div className="preview-grid">
      <div className="preview-tabs" role="tablist" aria-label="Recovery tools" aria-orientation={vertical ? 'vertical' : 'horizontal'} onKeyDown={event => {
        const previous = vertical ? 'ArrowUp' : 'ArrowLeft'
        const next = vertical ? 'ArrowDown' : 'ArrowRight'
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : event.key === previous ? (active + tabs.length - 1) % tabs.length : event.key === next ? (active + 1) % tabs.length : -1
        if (index < 0) return
        event.preventDefault()
        setActive(index)
        buttons.current[index]?.focus()
      }}>
        {tabs.map(({ id: key, label }, index) => <button type="button" role="tab" key={key} id={`${id}-${key}`} aria-selected={index === active} aria-controls={`${id}-${key}-panel`} tabIndex={index === active ? 0 : -1} onClick={() => setActive(index)} ref={element => { buttons.current[index] = element }}><Icon name={key} size={17}/>{label}</button>)}
      </div>
      {tabs.map(({ id: key }) => <div key={key} className="preview-panel" role="tabpanel" hidden={key !== tab.id} id={`${id}-${key}-panel`} aria-labelledby={`${id}-${key}`} tabIndex={key === tab.id ? 0 : -1}>
        {key === tab.id && <><div className="panel-source">{tab.source}</div><h2>{tab.label}</h2><p>{tab.description}</p>
          {key === 'log' && <ul className="demo-list"><li><span className="severity fatal">Fatal</span><div><strong>Uncaught TypeError</strong><small>wp-content/plugins/example-cache/</small></div></li><li><span className="severity warning">Warning</span><div><strong>Undefined array key</strong><small>wp-content/plugins/example-forms/</small></div></li></ul>}
          {key === 'backup' && <ul className="demo-list"><li><Icon name="backup"/><div><strong>WordPress files</strong><small>wordpress-files.zip</small></div><span className="severity neutral">ZIP</span></li><li><Icon name="backup"/><div><strong>WordPress database</strong><small>wordpress-database.sql</small></div><span className="severity neutral">SQL</span></li></ul>}
          {key === 'plugins' && <ul className="demo-list"><li><Icon name="plugins"/><div><strong>Example Cache</strong><small>example-cache</small></div><span className="severity neutral">Inactive</span></li><li><Icon name="plugins"/><div><strong>Example Forms</strong><small>example-forms</small></div><span className="severity success">Active</span></li></ul>}
        </>}
      </div>)}
    </div>
    <div className="preview-foot"><Icon name="info" size={15}/> Sample data only. No site is connected.</div>
  </section>
}
