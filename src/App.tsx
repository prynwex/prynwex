import {
  Component,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react'

import Aurora from './reactbits/Aurora'
import LiquidChrome from './reactbits/LiquidChrome'
import Particles from './reactbits/Particles'
import Beams from './reactbits/Beams'
import BlobCursor from './reactbits/BlobCursor'
import Magnet from './reactbits/Magnet'
import ShinyText from './reactbits/ShinyText'
import GradientText from './reactbits/GradientText'
import SplitText from './reactbits/SplitText'
import GlitchText from './reactbits/GlitchText'
import CountUp from './reactbits/CountUp'
import TiltedCard from './reactbits/TiltedCard'
import Dock from './reactbits/Dock'

import './App.css'

/* ------------------------------------------------------------------ */
/* helpers                                                             */
/* ------------------------------------------------------------------ */

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

/** Keeps the page alive even if a WebGL scene fails to initialise. */
class Boundary extends Component<{ fallback?: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children
  }
}

const LIQUID_BASE: [number, number, number] = [0.12, 0.02, 0.18]

/** Mounts children only once the element is near the viewport — keeps the
 *  heavy WebGL scenes from running while off-screen. */
function useVisible<T extends HTMLElement>(margin = '300px') {
  const ref = useRef<T>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [margin])

  return [ref, visible] as const
}

/* ------------------------------------------------------------------ */
/* data                                                                */
/* ------------------------------------------------------------------ */

const R2 = 'https://app.backgrounds.supply/api/r2-public/previews'

type BgItem = {
  id: string
  name: string
  title: string
  url: string
  fallback?: string
  grad: string
}

const BACKGROUNDS: BgItem[] = [
  {
    id: 'chromatica-4',
    name: 'Chromatica',
    title: 'Iridescent Liquid Waves',
    url: `${R2}/chromatica/image-4.webp`,
    fallback: '/backgrounds/fallback/chromatica.webp',
    grad: 'linear-gradient(135deg, #0a1a33, #5b21b6, #d946ef)',
  },
  {
    id: 'portals-20',
    name: 'Portals',
    title: 'Glowing Vortex',
    url: `${R2}/portals/image-20.webp`,
    fallback: '/backgrounds/fallback/portals.jpg',
    grad: 'linear-gradient(135deg, #1e1b4b, #7c3aed, #ec4899)',
  },
  {
    id: 'prismal-3',
    name: 'Prismal',
    title: 'Chrome Ribbons',
    url: `${R2}/prismal/image-3.webp`,
    fallback: '/backgrounds/fallback/prismal.jpg',
    grad: 'linear-gradient(135deg, #3b0764, #6d28d9, #22d3ee)',
  },
  {
    id: 'chromatica-10',
    name: 'Chromatica',
    title: 'Molten Chrome',
    url: `${R2}/chromatica/image-10.webp`,
    grad: 'linear-gradient(135deg, #111827, #4338ca, #db2777)',
  },
  {
    id: 'gradience-12',
    name: 'Gradience',
    title: 'Light Trails',
    url: `${R2}/gradience/image-12.webp`,
    grad: 'linear-gradient(135deg, #0b0b16, #be123c, #06b6d4)',
  },
  {
    id: 'nocturne-9',
    name: 'Nocturne',
    title: 'Particle Profile',
    url: `${R2}/nocturne/image-9.webp`,
    grad: 'linear-gradient(135deg, #020617, #334155, #94a3b8)',
  },
  {
    id: 'surrealis-3-6',
    name: 'Surrealis',
    title: 'Light Strands',
    url: `${R2}/surrealis-3/image-6.webp`,
    grad: 'linear-gradient(135deg, #0a0a0f, #a855f7, #facc15)',
  },
  {
    id: 'swirl-15',
    name: 'Swirl',
    title: 'Holographic Waves',
    url: `${R2}/swirl/image-15.webp`,
    grad: 'linear-gradient(135deg, #831843, #f97316, #fde047)',
  },
]

const TICKER = [
  'Aurora',
  'Liquid Chrome',
  'Particles',
  'Beams',
  'Blob Cursor',
  'Glitch',
  'Shiny Text',
  'Gradient Text',
  'Split Text',
  'Count Up',
  'Tilted Cards',
  'Dock',
]

const DOCK_ITEMS = [
  {
    icon: <span style={{ fontSize: 20 }}>▲</span>,
    label: 'Top',
    onClick: () => scrollToId('top'),
  },
  {
    icon: <span style={{ fontSize: 20 }}>◈</span>,
    label: 'Manifesto',
    onClick: () => scrollToId('manifesto'),
  },
  {
    icon: <span style={{ fontSize: 20 }}>◍</span>,
    label: 'Chrome',
    onClick: () => scrollToId('chrome'),
  },
  {
    icon: <span style={{ fontSize: 20 }}>✦</span>,
    label: 'Particles',
    onClick: () => scrollToId('particles'),
  },
  {
    icon: <span style={{ fontSize: 20 }}>≋</span>,
    label: 'Beams',
    onClick: () => scrollToId('beams'),
  },
  {
    icon: <span style={{ fontSize: 20 }}>▧</span>,
    label: 'Gallery',
    onClick: () => scrollToId('gallery'),
  },
]

/* ------------------------------------------------------------------ */
/* pieces                                                              */
/* ------------------------------------------------------------------ */

function BgCard({ item }: { item: BgItem }) {
  const [src, setSrc] = useState(item.url)
  const [failed, setFailed] = useState(false)

  return (
    <div className="bg-card" style={{ '--card-grad': item.grad } as CSSProperties}>
      {failed ? (
        <div style={{ height: 260, background: item.grad }} />
      ) : (
        <TiltedCard
          imageSrc={src}
          altText={`${item.name} — ${item.title}`}
          containerHeight="260px"
          containerWidth="100%"
          imageHeight="260px"
          imageWidth="100%"
          scaleOnHover={1.06}
          rotateAmplitude={12}
          showMobileWarning={false}
          showTooltip={false}
          onError={() => {
            if (item.fallback && src !== item.fallback) {
              setSrc(item.fallback)
            } else {
              setFailed(true)
            }
          }}
        />
      )}
      <div className="bg-card-caption">
        <span className="bg-card-name">{item.name}</span>
        <span className="bg-card-title">{item.title}</span>
      </div>
    </div>
  )
}

function ChromeSection() {
  const [ref, visible] = useVisible<HTMLElement>()
  return (
    <section ref={ref} className="section chrome-section" id="chrome">
      <div className="fx-layer">
        {visible && (
          <Boundary fallback={<div className="fx-fallback" style={{ background: 'linear-gradient(160deg,#0d0d1a,#3b0764,#6d28d9)' }} />}>
            <LiquidChrome
              baseColor={LIQUID_BASE}
              speed={0.35}
              amplitude={0.7}
              frequencyX={3}
              frequencyY={2}
              interactive
            />
          </Boundary>
        )}
      </div>
      <div className="scrim" />
      <div className="overlay container">
        <div className="section-head">
          <span className="section-label">01 · Liquid Chrome</span>
          <h2 className="section-title">
            <GradientText
              colors={['#c4b5fd', '#f0abfc', '#67e8f9']}
              animationSpeed={5}
              direction="horizontal"
            >
              MOLTEN SIGNAL
            </GradientText>
          </h2>
          <p className="section-copy">
            A living sheet of liquid metal rendered on the GPU — a <span className="mono">React Bits</span>{' '}
            shader that warps and ripples under your cursor. Move across it and watch the surface
            break like chrome on a data stream.
          </p>
        </div>
      </div>
    </section>
  )
}

function ParticlesSection() {
  const [ref, visible] = useVisible<HTMLElement>()
  return (
    <section ref={ref} className="section particles-section" id="particles">
      <div className="fx-layer">
        {visible && (
          <Boundary fallback={<div className="fx-fallback" style={{ background: 'linear-gradient(160deg,#020617,#1e1b4b,#0e7490)' }} />}>
            <Particles
              particleCount={320}
              particleSpread={13}
              speed={0.14}
              particleBaseSize={120}
              sizeRandomness={0.9}
              cameraDistance={26}
              moveParticlesOnHover
              particleHoverFactor={1.4}
              alphaParticles
              particleColors={['#00e5ff', '#8b5cf6', '#ff2ec4', '#ffffff']}
            />
          </Boundary>
        )}
      </div>
      <div className="scrim" />
      <div className="overlay container" style={{ textAlign: 'right' }}>
        <div className="section-head" style={{ marginLeft: 'auto' }}>
          <span className="section-label">02 · Particle Field</span>
          <h2 className="section-title">
            <GradientText
              colors={['#67e8f9', '#c4b5fd', '#f472b6']}
              animationSpeed={5}
              direction="diagonal"
            >
              NEURAL SWARM
            </GradientText>
          </h2>
          <p className="section-copy">
            Hundreds of points drift in a 3D cloud, pulled gently toward your pointer. A quiet,
            hypnotic constellation — pure generative ambience from the{' '}
            <span className="mono">React Bits</span> library.
          </p>
        </div>
      </div>
    </section>
  )
}

function BeamsSection() {
  const [ref, visible] = useVisible<HTMLElement>()
  return (
    <section ref={ref} className="section beams-section" id="beams">
      <div className="fx-layer">
        {visible && (
          <Boundary fallback={<div className="fx-fallback" style={{ background: 'linear-gradient(160deg,#0a0a14,#083344,#155e75)' }} />}>
            <Beams beamNumber={14} lightColor="#00e5ff" speed={1.7} noiseIntensity={1.9} scale={0.26} />
          </Boundary>
        )}
      </div>
      <div className="scrim" />
      <div className="overlay container">
        <div className="section-head">
          <span className="section-label">03 · Light Beams</span>
          <h2 className="section-title">
            <GradientText colors={['#a5f3fc', '#c4b5fd', '#f0abfc']} animationSpeed={6} direction="horizontal">
              PHOTON CARPET
            </GradientText>
          </h2>
          <p className="section-copy">
            A shimmering field of beams bending through simulated noise — light made physical. Another{' '}
            <span className="mono">React Bits</span> scene, tuned to a cold neon frequency.
          </p>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* app                                                                 */
/* ------------------------------------------------------------------ */

export default function App() {
  const [year] = useState(() => new Date().getFullYear())

  return (
    <div className="site">
      {/* global chrome */}
      <div className="grain" aria-hidden="true" />
      <div className="scanlines" aria-hidden="true" />
      <div className="vignette" aria-hidden="true" />

      <div className="cursor-layer" aria-hidden="true">
        <BlobCursor
          blobType="circle"
          fillColor="#8b5cf6"
          trailCount={3}
          sizes={[28, 96, 60]}
          innerSizes={[10, 30, 18]}
          innerColor="rgba(255,255,255,0.9)"
          opacities={[0.9, 0.35, 0.5]}
          fastDuration={0.08}
          slowDuration={0.4}
          zIndex={100}
        />
      </div>

      {/* top bar */}
      <header className="topbar">
        <Magnet padding={40} magnetStrength={6}>
          <button className="brand" onClick={() => scrollToId('top')} aria-label="Back to top">
            <span className="brand-glyph">P</span>
            <span className="brand-name">
              <ShinyText text="PRYNWEЯ" speed={3} color="#e9e9f2" shineColor="#ff2ec4" />
            </span>
          </button>
        </Magnet>
        <div className="status-chip">
          <span className="status-dot" />
          <span>system · aesthetic</span>
        </div>
      </header>

      {/* bottom dock */}
      <div className="dock-holder" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 70 }}>
        <Dock
          items={DOCK_ITEMS}
          distance={220}
          panelHeight={72}
          dockHeight={260}
          baseItemSize={52}
          magnification={74}
        />
      </div>

      {/* ===================== HERO ===================== */}
      <section className="section hero" id="top">
        <div className="fx-layer">
          <Boundary fallback={<div className="fx-fallback" style={{ background: 'linear-gradient(160deg,#0a0a14,#4c1d95,#9d174d)' }} />}>
            <Aurora
              colorStops={['#0a0a14', '#6d28ff', '#ff2ec4']}
              speed={1.4}
              amplitude={1.2}
              blend={0.55}
            />
          </Boundary>
        </div>

        <div className="hero-inner">
          <div className="hero-kicker">// cyber · neon · shunchaki kuzat, mazza qil</div>
          <div className="hero-title">
            <GlitchText speed={0.45} enableShadows>
              PRYNWEЯ
            </GlitchText>
          </div>
          <div className="hero-tag">
            <GradientText colors={['#00e5ff', '#ff2ec4', '#8b5cf6']} animationSpeed={4} direction="horizontal">
              A NEON AESTHETIC EXPERIENCE
            </GradientText>
          </div>
          <SplitText
            tag="p"
            className="hero-sub"
            text="An interactive canvas of color and light, assembled from React Bits effects and Backgrounds Supply art. Scroll, hover, and simply enjoy the vibes."
            delay={28}
            duration={0.9}
            splitType="words"
          />
          <div className="hero-actions">
            <Magnet padding={50} magnetStrength={8}>
              <a className="cta primary" href="#gallery" onClick={e => { e.preventDefault(); scrollToId('gallery') }}>
                Enter the gallery
              </a>
            </Magnet>
            <Magnet padding={50} magnetStrength={8}>
              <a className="cta" href="#chrome" onClick={e => { e.preventDefault(); scrollToId('chrome') }}>
                Explore effects
              </a>
            </Magnet>
          </div>
        </div>

        <div className="scroll-hint">
          <ShinyText text="SCROLL" speed={2.2} color="#8b8ba4" shineColor="#00e5ff" />
          <div className="chevron" />
        </div>
      </section>

      {/* ===================== TICKER ===================== */}
      <div className="ticker" aria-hidden="true">
        <div className="ticker-track">
          {[...TICKER, ...TICKER].map((t, i) => (
            <span key={i}>
              {t} <span className="sep">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ===================== STATS ===================== */}
      <section className="section stats" id="stats">
        <div className="container">
          <div className="stats-grid">
            <Magnet padding={30} magnetStrength={10} wrapperClassName="stat-wrap" innerClassName="stat-inner">
              <div className="stat">
                <div className="stat-number">
                  <CountUp to={165} duration={2.2} />+
                </div>
                <div className="stat-label">React Bits components</div>
              </div>
            </Magnet>
            <Magnet padding={30} magnetStrength={10} wrapperClassName="stat-wrap" innerClassName="stat-inner">
              <div className="stat">
                <div className="stat-number">
                  <CountUp to={100} duration={2.2} />+
                </div>
                <div className="stat-label">Free backgrounds</div>
              </div>
            </Magnet>
            <Magnet padding={30} magnetStrength={10} wrapperClassName="stat-wrap" innerClassName="stat-inner">
              <div className="stat">
                <div className="stat-number">
                  <CountUp to={31} duration={2.2} />
                </div>
                <div className="stat-label">Art collections</div>
              </div>
            </Magnet>
            <Magnet padding={30} magnetStrength={10} wrapperClassName="stat-wrap" innerClassName="stat-inner">
              <div className="stat">
                <div className="stat-number">
                  <CountUp to={4} duration={2.2} />
                </div>
                <div className="stat-label">Live GPU scenes</div>
              </div>
            </Magnet>
          </div>
        </div>
      </section>

      {/* ===================== MANIFESTO (Backgrounds Supply) ===================== */}
      <section
        className="section manifesto"
        id="manifesto"
        style={{
          backgroundImage: [
            'linear-gradient(to right, rgba(5,5,10,0.94), rgba(5,5,10,0.55) 52%, rgba(5,5,10,0.28))',
            `url("${R2}/chromatica/image-4.webp")`,
            'url("/backgrounds/fallback/chromatica.webp")',
          ].join(', '),
          backgroundColor: '#0b0b16',
        }}
      >
        <div className="overlay container">
          <div className="section-head">
            <span className="section-label">Backgrounds Supply</span>
            <p className="big-quote">
              “Color is the <em>data</em> of feeling. Light is the <em>signal</em>.”
            </p>
            <p className="section-copy">
              This full-bleed scene is a real piece from the{' '}
              <span className="mono">Backgrounds Supply</span> free collection — Chromatica,
              iridescent liquid waves in electric blue, violet and magenta.
            </p>
            <div className="credit">
              <span className="mono">src → backgrounds.supply/freebies</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== WEBGL SCENES ===================== */}
      <ChromeSection />
      <ParticlesSection />
      <BeamsSection />

      {/* ===================== GALLERY ===================== */}
      <section className="section gallery" id="gallery">
        <div className="container">
          <div className="gallery-head">
            <div className="section-head">
              <span className="section-label">The Collection</span>
              <h2 className="section-title">
                <GlitchText speed={0.3} enableShadows>
                  BG VAULT
                </GlitchText>
              </h2>
              <p className="section-copy">
                Eight pieces pulled straight from{' '}
                <span className="mono">backgrounds.supply</span>. Hover to tilt them in 3D.
              </p>
            </div>
            <Magnet padding={40} magnetStrength={7}>
              <a className="credit-pill" href="https://backgrounds.supply/freebies" target="_blank" rel="noreferrer">
                backgrounds.supply ↗
              </a>
            </Magnet>
          </div>

          <div className="gallery-grid">
            {BACKGROUNDS.map(item => (
              <BgCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* ===================== FOOTER ===================== */}
      <footer className="footer">
        <div className="container">
          <div className="hero-tag" style={{ justifyContent: 'center' }}>
            <GradientText colors={['#00e5ff', '#ff2ec4', '#8b5cf6']} animationSpeed={4} direction="horizontal">
              PRYNWEЯ · {year}
            </GradientText>
          </div>
          <p className="section-copy" style={{ maxWidth: 560, margin: '1.25rem auto 0' }}>
            Built for the pure joy of watching. Every effect comes from the open-source{' '}
            <span className="mono">reactbits.dev</span> library, and every artwork is from{' '}
            <span className="mono">backgrounds.supply</span>.
          </p>
          <div className="credit-links">
            <Magnet padding={40} magnetStrength={7}>
              <a className="credit-pill" href="https://reactbits.dev" target="_blank" rel="noreferrer">
                reactbits.dev ↗
              </a>
            </Magnet>
            <Magnet padding={40} magnetStrength={7}>
              <a className="credit-pill" href="https://backgrounds.supply" target="_blank" rel="noreferrer">
                backgrounds.supply ↗
              </a>
            </Magnet>
          </div>
          <p className="foot-note">// shunchaki kuzat · mazza qil — just watch & enjoy</p>
        </div>
      </footer>
    </div>
  )
}
