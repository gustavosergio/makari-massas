import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Promotion from './Promotion'
import './styles.css'
import './brand.css'

function Router() {
  const [hash, setHash] = React.useState(location.hash)
  React.useEffect(() => {
    const update = () => { setHash(location.hash); if (['#acoes', '#admin'].includes(location.hash)) window.scrollTo(0, 0) }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  if (['#acoes', '#admin', '#demo', '#demo-admin'].includes(hash)) return <Promotion key={hash} admin={hash === '#admin' || hash === '#demo-admin'} demo={hash.startsWith('#demo')} />
  return <App />
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><Router /></React.StrictMode>)
