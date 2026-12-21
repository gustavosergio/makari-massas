import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Promotion from './Promotion'
import './styles.css'

function Router() {
  const [hash, setHash] = React.useState(location.hash)
  const promotionHash = ['#acoes', '#admin', '#demo', '#demo-admin'].includes(hash) ? hash : null

  React.useEffect(() => {
    const update = () => setHash(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  React.useLayoutEffect(() => {
    if (promotionHash || location.hash === '#inicio') window.scrollTo({ top: 0, behavior: 'instant' })
  }, [promotionHash])

  if (promotionHash) return <Promotion key={promotionHash} admin={promotionHash === '#admin' || promotionHash === '#demo-admin'} demo={promotionHash.startsWith('#demo')} />
  return <App />
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><Router /></React.StrictMode>)
