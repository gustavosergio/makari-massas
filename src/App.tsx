import React, { useEffect, useRef, useState } from 'react'
import { business, whatsappLink } from './business'

const asset = (file: string) => `${import.meta.env.BASE_URL}images/${file}`

function Brand() {
  return <img className="brand-logo" src={asset('logo-makari.png')} alt="" width="150" height="150" />
}
export default function App() {
  const [menu, setMenu] = useState(false)
  const [playHeroVideo, setPlayHeroVideo] = useState(false)
  const [heroVideoFailed, setHeroVideoFailed] = useState(false)
  const [catalogVideoFailed, setCatalogVideoFailed] = useState(false)
  const photoDialog = useRef<HTMLDialogElement>(null)
  const [hoverZoom, setHoverZoom] = useState<{ src: string; x: number; y: number } | null>(null)
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; label: string } | null>(null)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const revealElements = document.querySelectorAll('.reveal, .text-reveal')
    let observer: IntersectionObserver | undefined
    function setup() {
      setPlayHeroVideo(!media.matches)
      observer?.disconnect()
      revealElements.forEach(el => el.classList.remove('waiting'))
      if (media.matches || !('IntersectionObserver' in window)) return
      observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.remove('waiting'); observer?.unobserve(entry.target) }
      }), { threshold: .08 })
      revealElements.forEach(el => {
        if (el.getBoundingClientRect().top >= innerHeight) {
          el.classList.add('waiting')
          observer?.observe(el)
        }
      })
    }
    setup(); media.addEventListener('change', setup)
    return () => { observer?.disconnect(); media.removeEventListener('change', setup) }
  }, [])
  useEffect(() => {
    const close = (e: KeyboardEvent) => { if (e.key === 'Escape' && menu && !photoDialog.current?.open) { setMenu(false); document.getElementById('menu-toggle')?.focus() } }
    document.addEventListener('keydown', close); return () => document.removeEventListener('keydown', close)
  }, [menu])
  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <header id="inicio" className="header flex items-center justify-between">
      <a href="#inicio" aria-label="Makari — início"><Brand /></a>
      <button id="menu-toggle" className="menu-toggle" aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>{menu ? 'Fechar −' : 'Menu +'}</button>
      <nav id="navigation" className={menu ? 'navigation open' : 'navigation'} aria-label="Principal">
        <a href="#acoes" onClick={() => setMenu(false)}>Ações</a>
        <a href="#massas" onClick={() => setMenu(false)}>Macarrão para yakissoba</a><a href="#pedidos" onClick={() => setMenu(false)}>Para estabelecimentos</a><a href="#sobre" onClick={() => setMenu(false)}>Sobre a Makari</a>
        <div className="flex items-center gap-2">
          <span>Siga-nos no Instagram</span>
          <a className="inline-flex min-h-11 min-w-11 items-center justify-center text-makari" href={business.instagram} aria-label="Instagram da Makari">
            <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </a>
        </div>
        <a className="nav-contact" href={whatsappLink('sample')}>Peça sua amostra</a>
      </nav>
    </header>
    <main id="conteudo">
      <section className="hero">
        <div className="hero-image">
          <figure className="hero-video">
            <div className="hero-video-frame">
              {playHeroVideo && !heroVideoFailed ? (
                <video autoPlay muted loop playsInline preload="metadata"
                  width="720" height="1280"
                  poster={asset('yakissoba-capa.jpg')}
                  src={asset('yakissoba-abertura.mp4')}
                  aria-label="Vídeo de yakissoba"
                  onError={() => setHeroVideoFailed(true)} />
              ) : (
                <img src={asset('yakissoba-capa.jpg')} width="720" height="1280" fetchPriority="high" alt="Yakissoba servido em um prato" />
              )}
            </div>
            <figcaption>Vídeo fornecido por Teichi Temakeria</figcaption>
          </figure>
        </div>
        <div className="hero-content">
          <p className="eyebrow intro-1"><span className="makari-symbol" aria-hidden="true" /> FÁBRICA E DISTRIBUIDORA EM RECIFE</p>
          <h1 className="hero-text-reveal">Macarrão para yakissoba <em>para o seu negócio.</em></h1>
          <p className="hero-description intro-3">Fabricamos macarrão para yakissoba em Recife e entregamos para estabelecimentos em toda a Região Metropolitana do Recife e em Caruaru.</p>
          <div className="hero-actions intro-3"><a className="button button-cream" href={whatsappLink('supply')}>Solicitar cotação pelo WhatsApp</a><a className="text-link" href="#massas">Ver macarrões</a></div>
        </div>
        <div className="hero-bottom flex justify-between"><span>MACARRÃO PARA YAKISSOBA · RECIFE, PE</span></div>
      </section>
      <div className="ribbon makari-ribbon">
        <span>Fabricamos em Recife</span>
        <i className="ribbon-logo" aria-hidden="true" />
        <span>Especialistas em yakissoba</span>
        <i className="ribbon-logo" aria-hidden="true" />
        <span>Entregamos para estabelecimentos</span>
      </div>
      <section id="massas" className="section-space catalog" aria-labelledby="massas-title">
        <h2 id="massas-title" className="text-reveal mb-8 border-b border-white/25 pb-5 text-4xl sm:text-5xl">Macarrão para yakissoba</h2>
        <div className="catalog-products grid items-center gap-8 lg:grid-cols-2">
        <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 text-stone-900 sm:grid-cols-2">
          {[
            { name: 'Macarrão para yakissoba', weight: '500 g', photo: asset('makari-yakissoba-500g.png') },
            { name: 'Macarrão para yakissoba', weight: '1 kg', photo: asset('makari-yakissoba-1kg.png') },
          ].map(({ name, weight, photo }) => (
            <li key={weight ? `${name}-${weight}` : name} className="flex flex-col border border-stone-200 bg-white p-4">
              {photo && (
                <button type="button" className="product-photo-zoom mb-4 cursor-zoom-in" aria-label={`Ampliar embalagem de ${weight}`}
                  onPointerMove={event => {
                    if (event.pointerType !== 'mouse') return
                    const bounds = event.currentTarget.getBoundingClientRect()
                    setHoverZoom({
                      src: photo,
                      x: 100 * (event.clientX - bounds.left) / bounds.width,
                      y: 100 * (event.clientY - bounds.top) / bounds.height,
                    })
                  }}
                  onPointerLeave={() => setHoverZoom(null)}
                  onClick={() => {
                  setHoverZoom(null)
                  setZoomPhoto({ src: photo, label: `Embalagem Makari de ${name} de ${weight}` })
                  photoDialog.current?.showModal()
                }}>
                <img src={photo} loading="lazy" width="640" height="640" alt={`Embalagem Makari de ${name}${weight ? ` de ${weight}` : ''}`} />
                {hoverZoom?.src === photo && <span className="product-zoom-inline" aria-hidden="true" style={{ backgroundImage: `url(${photo})`, backgroundPosition: `${hoverZoom.x}% ${hoverZoom.y}%` }} />}
                </button>
              )}
              <p className="text-sm font-semibold text-stone-600">Makari</p>
              <h3 className="mt-1! mb-6! font-sans! text-lg font-bold! tracking-normal!">{name}{weight && ` · ${weight}`}</h3>
              <a className="mt-auto bg-makari px-3 py-3 text-center text-sm font-semibold text-white! hover:bg-red-800"
                href={`${business.whatsapp}?text=${encodeURIComponent(`Olá! Gostaria de consultar a disponibilidade de ${name}${weight ? ` (${weight})` : ''}.`)}`}
                aria-label={`Consultar ${name}${weight ? ` de ${weight}` : ''} pelo WhatsApp`}>
                Consultar pelo WhatsApp
              </a>
            </li>
          ))}
        </ul>
        {hoverZoom && <div className="product-zoom-preview" aria-hidden="true" style={{ backgroundImage: `url(${hoverZoom.src})`, backgroundPosition: `${hoverZoom.x}% ${hoverZoom.y}%` }} />}
        <figure className="catalog-video hero-video">
          <div className="hero-video-frame">
            {playHeroVideo && !catalogVideoFailed ? (
              <video autoPlay muted loop playsInline preload="metadata" width="720" height="1280"
                poster={asset('yakissoba-dikaza-capa.jpg')} src={asset('yakissoba-dikaza.mp4')}
                aria-label="Vídeo de yakisoba da Yakisoba Dikaza"
                onError={() => setCatalogVideoFailed(true)} />
            ) : (
              <img src={asset('yakissoba-dikaza-capa.jpg')} width="720" height="1280"
                loading="lazy" alt="Prato de yakisoba da Yakisoba Dikaza" />
            )}
          </div>
          <figcaption>Vídeo fornecido por Yakisoba Dikaza</figcaption>
        </figure>
        </div>
      </section>
      <section id="clientes" className="clients" aria-labelledby="clientes-title">
        <img className="clients-photo" src={asset('clientes-caminhao-makari.png')} width="1600" height="1200" loading="lazy" alt="Caminhão da KarneKeijo com a marca e as embalagens do macarrão Makari na lateral" />
        <div className="clients-panel">
          <h2 id="clientes-title" className="text-reveal text-4xl sm:text-5xl">Alguns de nossos clientes</h2>
          <ul className="mt-7 grid max-w-sm list-none grid-cols-2 gap-3 p-0">
            {[
              'KarneKeijo',
              'Marítimos',
              'Teichi Temakeria',
              'Chin Arthur',
              'Yakisoba Dikaza',
              'China Dragon',
              ...(import.meta.env.DEV ? ['caruaru', 'seasa'] : []),
            ].map(name => (
              <li key={name} className="border border-white/40 bg-white/10 px-3 py-4 text-center font-semibold">{name}</li>
            ))}
          </ul>
        </div>
      </section>
      <section id="amostra" className="bg-cream px-[7%] py-12 sm:py-16" aria-labelledby="amostra-title">
        <div className="grid items-center gap-7 border-y border-makari/25 py-8 md:grid-cols-[1fr_auto] md:gap-12 md:py-10">
          <div>
            <p className="eyebrow mb-4 text-makari">PARA NOVOS CLIENTES</p>
            <h2 id="amostra-title" className="text-reveal text-4xl sm:text-5xl">Venha pedir sua amostra</h2>
            <p className="mt-4 max-w-xl text-stone-700">
              Seu estabelecimento ainda não compra da Makari? Peça uma amostra de macarrão para yakissoba e experimente na sua cozinha.
            </p>
          </div>
          <a className="button button-red justify-self-start" href={whatsappLink('sample')}>
            Pedir amostra pelo WhatsApp
          </a>
        </div>
      </section>
      <section className="find-us section-space">
        <div id="sobre" className="reveal">
          <p className="eyebrow">SOBRE A MAKARI</p>
          <h2>Macarrão para yakissoba <em>feito no Recife.</em></h2>
          <p>Makari Massas Alimentícias é uma empresa especializada na fabricação de macarrão para yakisoba, comprometida em oferecer produtos de qualidade, sabor e excelência.</p>
          <p>Nossa missão é fornecer massas que atendam às necessidades de restaurantes e distribuidores, estabelecendo parcerias sólidas e pautadas pela confiança, responsabilidade e compromisso com nossos clientes.</p>
          <p>Trabalhamos continuamente para garantir a qualidade de nossos produtos, entendendo que cada massa produzida faz parte de uma experiência que vai além da cozinha: chega aos restaurantes e, finalmente, à mesa de muitas famílias.</p>
          <p>Acreditamos que qualidade, dedicação e parceria são os ingredientes fundamentais para construir relações duradouras e crescer junto com nossos clientes.</p>
          <p><strong>MAKARI MASSAS ALIMENTÍCIAS:<br />Da nossa produção à mesa da sua família, qualidade em cada massa</strong></p>
          <a className="text-link dark" href="#massas">Ver macarrões</a>
        </div>
        <div id="pedidos" className="where reveal">
          <h2 className="text-reveal">Pedidos e entregas</h2>
          <p>Fornecemos macarrão para yakissoba em embalagens de 500 g, 1 kg e 5 kg, com entregas para estabelecimentos em toda a Região Metropolitana do Recife e em Caruaru.</p>
          <p>Informe sua cidade e a quantidade desejada pelo WhatsApp para consultar preços e prazos de entrega.</p>
          <a className="button button-red" href={whatsappLink('supply')}>Solicitar cotação pelo WhatsApp</a>
        </div>
      </section>
    </main>
    <dialog ref={photoDialog} className="product-zoom" aria-label="Foto ampliada da embalagem">
      <form method="dialog"><button type="submit">Fechar</button></form>
      {zoomPhoto && <img src={zoomPhoto.src} alt={zoomPhoto.label} />}
    </dialog>
    <footer className="footer">
      <div className="footer-top">
        <a href="#inicio" aria-label="Makari — voltar ao início"><Brand /></a>
        <p>O seu tempero.<br />A nossa massa.</p>
        <div>
          <a className="footer-contact" href={business.instagram}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" /></svg>
            Instagram
          </a>
          <a className="footer-contact" href={business.whatsapp}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 17.5 3.5 21l4-1a9 9 0 1 0-2.5-2.5Z" /><path d="M8 8c-1 1 .3 3.5 2.4 5.6s4.6 3.4 5.6 2.4l1-1-2.5-1.5-1 1a9 9 0 0 1-4-4l1-1L9 7Z" /></svg>
            Contato comercial
          </a>
          <a className="footer-contact" href={`tel:+55${business.phoneLabel.replace(/\D/g, '')}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 3 3 5-2 2a13 13 0 0 0 6 6l2-2 5 3v3c0 1-1 1-2 1A17 17 0 0 1 3 5c0-1 0-2 1-2Z" /></svg>
            {business.phoneLabel}
          </a>
          {business.address && (
            <address className="footer-contact">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
              {business.mapsUrl ? <a href={business.mapsUrl}>{business.address}</a> : business.address}
            </address>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Makari · Recife, Pernambuco</span>
        <a href="#inicio">Voltar ao topo</a>
      </div>
    </footer>
  </>
}
