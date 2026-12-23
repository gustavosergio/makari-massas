import React, { useEffect, useRef, useState } from 'react'
import { business, whatsappLink } from './business'

const asset = (file: string) => `${import.meta.env.BASE_URL}images/${file}`

const videos = [
  { file: 'yakissoba-abertura.mp4', poster: 'yakissoba-capa.jpg', source: 'Teichi Temakeria' },
  { file: 'yakissoba-dikaza.mp4', poster: 'yakissoba-dikaza-capa.jpg', source: 'Yakisoba Dikaza' },
]

const products = [
  { weight: '500 g', image: 'makari-yakissoba-500g.png' },
  { weight: '1 kg', image: 'makari-yakissoba-1kg.png' },
  { weight: '5 kg', image: null },
]
const productName = 'Macarrão para yakissoba'

function WhatsAppIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 17.5 3.5 21l4-1a9 9 0 1 0-2.5-2.5Z" /><path d="M8 8c-1 1 .3 3.5 2.4 5.6s4.6 3.4 5.6 2.4l1-1-2.5-1.5-1 1a9 9 0 0 1-4-4l1-1L9 7Z" /></svg>
}

function Brand() {
  return <img className="brand-logo" src={asset('logo-makari.png')} alt="" width="150" height="150" />
}
function ShowcaseVideo({ video, autoPlay, startInView = false }: {
  video: (typeof videos)[number]
  autoPlay: boolean
  startInView?: boolean
}) {
  const [playing, setPlaying] = useState(false)
  const [failedVideo, setFailedVideo] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const figureRef = useRef<HTMLElement>(null)
  const [readyToPlay, setReadyToPlay] = useState(!startInView)
  const autoplayEnabled = autoPlay && readyToPlay

  useEffect(() => {
    const figure = figureRef.current
    if (!startInView || !figure) return
    if (!('IntersectionObserver' in window)) {
      setReadyToPlay(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return
      setReadyToPlay(true)
      observer.disconnect()
    })
    observer.observe(figure)
    return () => observer.disconnect()
  }, [startInView])

  return (
    <figure ref={figureRef} className="hero-video" aria-label={`Apresentação do yakissoba de ${video.source}`}>
      <div className="hero-video-frame">
        {failedVideo ? (
          <img src={asset(video.poster)} width="720" height="1280" alt={`Yakissoba preparado por ${video.source}`} />
        ) : (
          <video ref={videoRef} autoPlay={autoplayEnabled} muted loop playsInline preload={autoplayEnabled ? 'metadata' : 'none'}
            width="720" height="1280" poster={asset(video.poster)} src={asset(video.file)}
            aria-label={`Vídeo de yakissoba de ${video.source}`}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onError={() => { setPlaying(false); setFailedVideo(true) }} />
        )}
        {!failedVideo && (
          <button type="button" className="video-playback-surface" data-playing={playing}
            aria-label={`${playing ? 'Pausar' : 'Reproduzir'} vídeo de ${video.source}`}
            onClick={() => {
              const player = videoRef.current
              if (!player) return
              if (player.paused) void player.play().catch(() => setPlaying(false))
              else player.pause()
            }}>
            <span className="video-playback-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="currentColor">
                {playing ? <path d="M8 5h3v14H8z M14 5h3v14h-3z" /> : <path d="M9 5l11 7-11 7z" />}
              </svg>
            </span>
          </button>
        )}
      </div>
      <figcaption className="video-carousel-controls">
        <span>Vídeo fornecido por {video.source}</span>
      </figcaption>
    </figure>
  )
}

export default function App({ catalog }: { catalog: boolean }) {
  const [menu, setMenu] = useState(false)
  const heroSection = useRef<HTMLElement>(null)
  const [showSampleShortcut, setShowSampleShortcut] = useState(catalog)
  const [playHeroVideo, setPlayHeroVideo] = useState(false)
  const [activeProduct, setActiveProduct] = useState(0)
  const [rotateProducts, setRotateProducts] = useState(true)
  const [carouselVisible, setCarouselVisible] = useState(false)
  const productStage = useRef<HTMLUListElement>(null)
  const [carouselHovered, setCarouselHovered] = useState(false)
  const [carouselFocused, setCarouselFocused] = useState(false)
  const [carouselTouching, setCarouselTouching] = useState(false)
  const swipeStart = useRef<{ pointer: number; x: number; y: number } | null>(null)
  const suppressSwipeClick = useRef(false)
  const photoDialog = useRef<HTMLDialogElement>(null)
  const [hoverZoom, setHoverZoom] = useState<{ src: string; x: number; y: number } | null>(null)
  const [zoomPhoto, setZoomPhoto] = useState<{ src: string; label: string } | null>(null)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const revealElements = document.querySelectorAll('.text-reveal')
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
  useEffect(() => {
    const hero = heroSection.current
    if (!hero) return
    if (!('IntersectionObserver' in window)) {
      setShowSampleShortcut(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      setShowSampleShortcut(Boolean(entry && !entry.isIntersecting))
    })
    observer.observe(hero)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    const stage = productStage.current
    if (!stage) return
    if (!('IntersectionObserver' in window)) {
      setCarouselVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      setCarouselVisible(Boolean(entry?.isIntersecting && entry.intersectionRatio >= 0.25))
    }, { threshold: 0.25 })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!carouselVisible || !playHeroVideo || !rotateProducts || carouselHovered || carouselFocused || carouselTouching || zoomPhoto) return
    const timer = window.setTimeout(() => setActiveProduct(current => (current + 1) % products.length), 3000)
    return () => window.clearTimeout(timer)
  }, [activeProduct, carouselVisible, playHeroVideo, rotateProducts, carouselHovered, carouselFocused, carouselTouching, zoomPhoto])

  function changeProduct(step: number, pauseRotation = false) {
    if (pauseRotation) setRotateProducts(false)
    setHoverZoom(null)
    setActiveProduct(current => (current + step + products.length) % products.length)
  }

  return <>
    <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
    <div id="inicio" aria-hidden="true" />
    <header className="header">
      <a className="header-brand" href={import.meta.env.BASE_URL} aria-label="Makari — início"><Brand /></a>
      <button id="menu-toggle" className="menu-toggle" aria-expanded={menu} aria-controls="navigation" onClick={() => setMenu(!menu)}>{menu ? 'Fechar −' : 'Menu +'}</button>
      <nav id="navigation" className={menu ? 'navigation open' : 'navigation'} aria-label="Principal">
        <div className="nav-links">
          <a href="#embalagens" onClick={() => setMenu(false)}>Macarrões</a>
          <a href="#pedidos" onClick={() => setMenu(false)}>Para estabelecimentos</a>
          <a href="#sobre" onClick={() => setMenu(false)}>Sobre a Makari</a>
        </div>
        <div className="nav-actions">
          <a className="nav-social" href={business.instagram}>
            <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            <span>Siga-nos no Instagram</span>
          </a>
          <a className="nav-contact whatsapp-button" href={whatsappLink('sample')}>Peça sua amostra <span aria-hidden="true">↗</span></a>
        </div>
      </nav>
    </header>
    <main id="conteudo" className="page-content">
      {catalog ? (
      <section id="massas" className="section-space catalog" aria-labelledby="massas-title">
        <h1 id="massas-title" className="text-reveal mb-8 border-b border-white/35 pb-5 text-4xl sm:text-5xl">Macarrão para yakissoba</h1>
        <div className="catalog-layout">
          <a className="text-link" href="#embalagens">Ver embalagens de 500 g, 1 kg e 5 kg</a>
          <section id="video-dikaza" className="catalog-media" aria-labelledby="video-dikaza-title">
            <h2 id="video-dikaza-title" className="mb-5 text-3xl sm:text-4xl">Yakisoba Dikaza</h2>
            <p className="mb-4">Confira o preparo do prato no vídeo da Yakisoba Dikaza.</p>
            <ShowcaseVideo video={videos[1]!} autoPlay={playHeroVideo} />
          </section>
        </div>
      </section>
      ) : (<>
      <section ref={heroSection} className="hero">
        <div className="hero-image">
          <ShowcaseVideo video={videos[0]!} autoPlay={playHeroVideo} />
        </div>
        <div className="hero-content">
          <p className="eyebrow"><span className="makari-symbol" aria-hidden="true" /> FÁBRICA E DISTRIBUIDORA EM RECIFE</p>
          <h1 className="hero-text-reveal">Macarrão para yakissoba <em>para o seu negócio.</em></h1>
          <p className="hero-description">Fabricamos macarrão para yakissoba em Recife e entregamos para estabelecimentos em toda a Região Metropolitana do Recife e em Caruaru.</p>
          <div className="hero-actions"><a className="button whatsapp-button" href={whatsappLink('sample')}>Pedir amostra pelo WhatsApp</a><a className="text-link" href="#embalagens">Ver macarrões</a></div>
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
      <section id="embalagens" className="section-space catalog catalog-showcase" aria-labelledby="descubra-massas">
        <h2 id="descubra-massas" className="text-reveal text-4xl sm:text-5xl">Macarrão para yakissoba</h2>
        <p className="mt-4 mb-7 max-w-xl">Embalagens de 500 g, 1 kg e 5 kg para cozinhas profissionais.</p>
        <div className="catalog-layout">
          <div className="catalog-products" role="region" aria-label="Carrossel de embalagens"
            onMouseEnter={() => setCarouselHovered(true)} onMouseLeave={() => setCarouselHovered(false)}
            onFocusCapture={event => setCarouselFocused(event.target.matches(':focus-visible'))}
            onBlurCapture={event => {
              if (!event.currentTarget.contains(event.relatedTarget)) setCarouselFocused(false)
            }}>
            <ul ref={productStage} className="product-stage"
              onPointerDown={event => {
                if (!event.isPrimary) return
                suppressSwipeClick.current = false
                if (event.pointerType !== 'touch') return
                swipeStart.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY }
                setCarouselTouching(true)
              }}
              onPointerUp={event => {
                const start = swipeStart.current
                if (start?.pointer !== event.pointerId) return
                swipeStart.current = null
                setCarouselTouching(false)
                const horizontal = event.clientX - start.x
                const vertical = event.clientY - start.y
                if (Math.abs(horizontal) < 40 || Math.abs(horizontal) <= Math.abs(vertical) * 1.25) return
                suppressSwipeClick.current = true
                changeProduct(horizontal < 0 ? 1 : -1)
              }}
              onPointerCancel={event => {
                if (swipeStart.current?.pointer !== event.pointerId) return
                swipeStart.current = null
                setCarouselTouching(false)
              }}
              onClickCapture={event => {
                if (!suppressSwipeClick.current || event.detail === 0) return
                suppressSwipeClick.current = false
                event.preventDefault()
                event.stopPropagation()
              }}>
              {products.map(({ weight, image }, index) => {
                const photo = image ? asset(image) : null
                const offset = (index - activeProduct + products.length) % products.length
                const position = offset === 0 ? 'current' : offset === 1 ? 'next' : 'previous'
                return (
                  <li key={weight} className="product-slide" data-position={position}>
                    <div className="product-slide-content" inert={offset !== 0}>
                      {photo ? (
                        <button type="button" className="product-photo-zoom" aria-label={`Ampliar embalagem de ${weight}`}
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
                            setZoomPhoto({ src: photo, label: `Embalagem Makari de ${productName} de ${weight}` })
                            photoDialog.current?.showModal()
                          }}>
                          <img src={photo} width="640" height="640" alt={`Embalagem Makari de ${productName} de ${weight}`} />
                          {hoverZoom?.src === photo && <span className="product-zoom-inline" aria-hidden="true" style={{ backgroundImage: `url(${photo})`, backgroundPosition: `${hoverZoom.x}% ${hoverZoom.y}%` }} />}
                        </button>
                      ) : (
                        <p className="product-foodservice">Formato para cozinhas profissionais</p>
                      )}
                      <h3><span className="product-slide-name">{productName}</span><span className="product-slide-weight">{weight}</span></h3>
                      <a className="product-inquiry whatsapp-button"
                        href={`${business.whatsapp}?text=${encodeURIComponent(`Olá! Gostaria de consultar a disponibilidade de ${productName} (${weight}).`)}`}>
                        Consultar pelo WhatsApp
                      </a>
                    </div>
                    {offset !== 0 && (
                      <button type="button" className="product-preview"
                        aria-label={`Selecionar embalagem de ${weight}`}
                        onClick={event => {
                          if (event.detail === 0) document.getElementById('next-package')?.focus({ preventScroll: true })
                          changeProduct(index - activeProduct, true)
                        }} />
                    )}
                  </li>
                )
              })}
            </ul>
            <div className="product-controls">
              <button type="button" aria-label="Embalagem anterior" onClick={() => changeProduct(-1, true)}>
                <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M26 16H6m8-8-8 8 8 8" />
                </svg>
              </button>
              <button type="button" id="next-package" aria-label="Próxima embalagem" onClick={() => changeProduct(1, true)}>
                <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 16h20m-8-8 8 8-8 8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>
      <section id="clientes" className="clients" aria-labelledby="clientes-title">
        <figure className="clients-figure">
          <img className="clients-photo" src={asset('clientes-caminhao-makari.png')} width="1600" height="1200" loading="lazy" alt="Caminhão da KarneKeijo com a marca e as embalagens da Makari" />
          <figcaption>Makari na distribuição da KarneKeijo</figcaption>
        </figure>
        <div className="clients-panel">
          <h2 id="clientes-title" className="text-reveal text-4xl sm:text-5xl">Alguns de nossos clientes</h2>
          <p className="mt-4">Estabelecimentos que trabalham com o macarrão para yakissoba da Makari.</p>
          <ul className="mt-6 grid max-w-sm list-none grid-cols-2 gap-3 p-0">
            {[
              'KarneKeijo',
              'Marítimos',
              'Teichi Temakeria',
              'Chin Arthur',
              'Yakisoba Dikaza',
              'China Dragon',
            ].map(name => (
              <li key={name} className="border border-makari/15 bg-white px-3 py-4 text-center font-semibold">{name}</li>
            ))}
          </ul>
        </div>
      </section>
      <section id="amostra" className="sample-section px-[7%] py-12 sm:py-16" aria-labelledby="amostra-title">
        <div className="grid items-center gap-7 border-y border-white/35 py-8 md:grid-cols-[1fr_auto] md:gap-12 md:py-10">
          <div>
            <p className="eyebrow mb-4">PARA NOVOS CLIENTES</p>
            <h2 id="amostra-title" className="text-reveal text-4xl sm:text-5xl">Venha pedir sua amostra</h2>
            <p className="mt-4 max-w-xl">
              Seu estabelecimento ainda não compra da Makari? Peça uma amostra de macarrão para yakissoba e experimente na sua cozinha.
            </p>
          </div>
          <a className="button whatsapp-button justify-self-start" href={whatsappLink('sample')}>
            Pedir amostra pelo WhatsApp
          </a>
        </div>
      </section>
      <section className="find-us about-with-video section-space">
        <div id="sobre">
          <p className="eyebrow">SOBRE A MAKARI</p>
          <h2>Macarrão para yakissoba <em>feito no Recife.</em></h2>
          <p>A Makari Massas Alimentícias fabrica macarrão para yakissoba no Recife e fornece para restaurantes, cozinhas profissionais e distribuidores.</p>
          <p>Com embalagens de 500 g, 1 kg e 5 kg, seu estabelecimento pode escolher o formato de acordo com o volume de preparo.</p>
          <a className="text-link dark" href="#embalagens">Ver macarrões</a>
        </div>
        <div className="about-media">
          <ShowcaseVideo video={videos[1]!} autoPlay={playHeroVideo} startInView />
        </div>
        <div id="pedidos" className="where">
          <h2 className="text-reveal">Pedidos e entregas</h2>
          <dl className="order-details">
            <div><dt>Embalagens</dt><dd>500 g, 1 kg e 5 kg</dd></div>
            <div><dt>Área de entrega</dt><dd>Região Metropolitana do Recife e Caruaru</dd></div>
            <div><dt>Para cotar</dt><dd>Informe sua cidade, o tamanho da embalagem e a quantidade desejada. A equipe confirma o preço e o prazo de entrega.</dd></div>
          </dl>
          <a className="button whatsapp-button" href={whatsappLink('supply')}>Solicitar cotação pelo WhatsApp</a>
        </div>
      </section>
      </>)}
    </main>
    <dialog ref={photoDialog} onClose={() => setZoomPhoto(null)} className="product-zoom" aria-label="Foto ampliada da embalagem">
      <form method="dialog"><button type="submit">Fechar</button></form>
      {zoomPhoto && <img src={zoomPhoto.src} alt={zoomPhoto.label} />}
    </dialog>
    <footer className="footer">
      <div className="footer-top">
        <a href={import.meta.env.BASE_URL} aria-label="Makari — voltar ao início"><Brand /></a>
        <p>Da nossa produção<br />para a sua cozinha.</p>
        <div>
          <a className="footer-contact" href={business.instagram}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".75" fill="currentColor" stroke="none" /></svg>
            Instagram
          </a>
          <a className="footer-contact" href={business.whatsapp}>
            <WhatsAppIcon />
            Contato comercial
          </a>
          <a className="footer-contact" href={`tel:+55${business.phoneLabel.replace(/\D/g, '')}`}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m7 3 3 5-2 2a13 13 0 0 0 6 6l2-2 5 3v3c0 1-1 1-2 1A17 17 0 0 1 3 5c0-1 0-2 1-2Z" /></svg>
            {business.phoneLabel}
          </a>
          {business.address && (
            <address className="footer-contact">
              <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
              <div>
                {business.address}
                {business.mapsUrl && <a className="footer-map" href={business.mapsUrl}>Ver no Google Maps</a>}
              </div>
            </address>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Makari · Recife, Pernambuco</span>
        <a href={catalog ? "#massas" : "#inicio"}>Voltar ao topo</a>
      </div>
    </footer>
    {showSampleShortcut && <a className="whatsapp-float" href={whatsappLink('sample')} aria-label="Peça sua amostra pelo WhatsApp">
      <span className="whatsapp-float-label">PEÇA SUA AMOSTRA</span>
      <span className="whatsapp-float-icon"><WhatsAppIcon /></span>
    </a>}
  </>
}
