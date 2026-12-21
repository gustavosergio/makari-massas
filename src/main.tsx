import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import Promotion from './Promotion'
import './styles.css'

function Router() {
  const [hash, setHash] = React.useState(location.hash)
  const promotionHash = ['#acoes', '#admin', '#demo', '#demo-admin'].includes(hash) ? hash : null

  const catalogVideo = hash === '#video-dikaza'
  const catalog = hash === '#massas' || catalogVideo

  React.useEffect(() => {
    const update = () => setHash(location.hash)
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])

  React.useEffect(() => {
    const root = document.documentElement
    let lastY = Math.max(0, window.scrollY)

    function updateNavigation() {
      const y = Math.max(0, window.scrollY)
      if (y <= 64) {
        root.removeAttribute('data-nav-hidden')
      } else if (Math.abs(y - lastY) >= 8) {
        root.toggleAttribute('data-nav-hidden', y > lastY)
      } else {
        return
      }
      lastY = y
    }

    window.addEventListener('scroll', updateNavigation, { passive: true })
    return () => {
      window.removeEventListener('scroll', updateNavigation)
      root.removeAttribute('data-nav-hidden')
    }
  }, [])

  React.useLayoutEffect(() => {
    document.documentElement.removeAttribute('data-nav-hidden')
    if (catalogVideo) {
      document.getElementById('video-dikaza')?.scrollIntoView({ behavior: 'instant' })
    } else if (promotionHash || catalog || !location.hash || location.hash === '#inicio') {
      window.scrollTo({ top: 0, behavior: 'instant' })
    } else {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }
  }, [promotionHash, catalog, catalogVideo])

  if (promotionHash) return <Promotion key={promotionHash} admin={promotionHash === '#admin' || promotionHash === '#demo-admin'} demo={promotionHash.startsWith('#demo')} />
  return <App key={catalog ? 'catalog' : 'home'} catalog={catalog} />
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><Router /></React.StrictMode>)
