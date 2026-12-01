import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowsClockwise, Sparkle } from '@phosphor-icons/react'
import { Button, Eyebrow, Kbd, Logo, ThemeToggle, cx } from './components/ui.jsx'
import { EmptyCard, IdeaCard } from './components/IdeaCard.jsx'
import { CATEGORIAS, criarSorteio, ideiasDa, porDia, porSlug, slug } from './lib/ideias.js'

const TITULO_PADRAO = 'Gerador de Ideias · Conversão Extrema'

function ideiaDoHash() {
  const hash = decodeURIComponent(window.location.hash.slice(1))
  // links antigos (#dia-18) continuam abrindo; o endereço é trocado pelo nome da ideia
  const antigo = hash.match(/^dia-(\d{1,2})$/)
  return (antigo ? porDia(Number(antigo[1])) : porSlug(hash)) || null
}

function reduzMovimento() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export default function App() {
  const [categoria, setCategoria] = useState('todas')
  const [ideia, setIdeia] = useState(ideiaDoHash)
  const [sorteando, setSorteando] = useState(false)
  const sorteio = useRef(null)
  if (!sorteio.current) sorteio.current = criarSorteio()
  const cardRef = useRef(null)
  const timer = useRef(0)
  // trava síncrona: o estado `sorteando` só chega no próximo render, e um
  // clique duplo rápido sortearia duas vezes (gastando uma ideia sem mostrar)
  const ocupado = useRef(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    document.title = ideia ? `${ideia.titulo} · Gerador de Ideias` : TITULO_PADRAO
  }, [ideia])

  // traz o card para a vista se ele estiver fora da tela (no celular ele fica abaixo das categorias)
  const trazerParaVista = useCallback((suave = true) => {
    requestAnimationFrame(() => {
      const el = cardRef.current
      if (!el) return
      const topo = el.getBoundingClientRect().top
      if (topo < 64 || topo > window.innerHeight * 0.75) {
        el.scrollIntoView({ behavior: suave && !reduzMovimento() ? 'smooth' : 'auto', block: 'start' })
      }
    })
  }, [])

  // ideia aberta por link: conta como vista e fica visível mesmo no celular
  const abrirDoLink = useCallback(
    (i, suave) => {
      sorteio.current.marcarVista(i.dia)
      history.replaceState(null, '', `#${slug(i)}`)
      setIdeia(i)
      setCategoria((c) => (ideiasDa(c).includes(i) ? c : 'todas'))
      trazerParaVista(suave)
    },
    [trazerParaVista],
  )

  useEffect(() => {
    const inicial = ideiaDoHash()
    if (inicial) abrirDoLink(inicial, false)
    const onHash = () => {
      const i = ideiaDoHash()
      if (i) abrirDoLink(i, true)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [abrirDoLink])

  const mostrar = useCallback(
    (nova) => {
      setIdeia(nova)
      history.replaceState(null, '', `#${slug(nova)}`)
      trazerParaVista()
    },
    [trazerParaVista],
  )

  const gerar = useCallback(
    (cat = categoria) => {
      if (ocupado.current) return
      const nova = sorteio.current.sortear(cat, ideia?.dia)
      if (reduzMovimento()) {
        mostrar(nova)
        return
      }
      ocupado.current = true
      setSorteando(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => {
        ocupado.current = false
        setSorteando(false)
        mostrar(nova)
      }, 420)
    },
    [categoria, ideia, mostrar],
  )

  function escolher(id) {
    if (ocupado.current) return
    setCategoria(id)
    gerar(id)
  }

  // atalho: G gera uma nova ideia
  const gerarRef = useRef(gerar)
  gerarRef.current = gerar
  useEffect(() => {
    const onKey = (e) => {
      if (e.key.toLowerCase() !== 'g' || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return
      e.preventDefault()
      gerarRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])


  return (
    <>
      <div className="dot-grid" aria-hidden />
      <div
        aria-hidden
        className="pointer-events-none fixed -left-40 -top-40 -z-10 hidden size-[640px] rounded-full bg-emerald opacity-10 blur-[140px] dark:block"
      />

      <header className="sticky top-0 z-20 border-b border-hairline bg-surface/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <a href="/" aria-label="Início" className="h-[22px] sm:h-6">
            <Logo className="h-full" />
          </a>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 pb-20 pt-12 sm:px-6 sm:pt-16 lg:grid lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-12 lg:pt-20 xl:grid-cols-[380px_minmax(0,1fr)] xl:gap-16">
        <aside className="lg:self-start lg:alto:sticky lg:alto:top-24">
          <Eyebrow>Gerador de ideias</Eyebrow>
          <h1 className="mt-5 text-heading-xl text-ink lg:text-display-lg">
            O que postar <span className="hover-text-shine">hoje?</span>
          </h1>
          <p className="mt-4 max-w-md text-body-md text-mute">
            Clique e receba uma ideia pronta para o Instagram — com o passo a passo de produção, a legenda e o
            story do dia.
          </p>

          <Button
            size="lg"
            className="mt-8 w-full sm:w-auto lg:w-full"
            onClick={() => gerar()}
            disabled={sorteando}
            iconLeft={ideia ? ArrowsClockwise : Sparkle}
            iconClassName={sorteando ? 'animate-spin' : ''}
          >
            {sorteando ? 'Sorteando…' : ideia ? 'Gerar outra ideia' : 'Gerar ideia'}
          </Button>
          <p className="mt-3 hidden items-center gap-1.5 text-caption text-faint lg:flex">
            Ou aperte <Kbd>G</Kbd>
          </p>

          <div className="mt-10">
            <h2 className="text-label-md text-mute">Escolha uma categoria</h2>
            <div className="mt-3 space-y-1.5">
              {CATEGORIAS.map((c) => {
                const ativo = c.id === categoria
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={ativo}
                    onClick={() => escolher(c.id)}
                    disabled={sorteando}
                    className={cx(
                      'block w-full rounded-xl px-4 py-3 text-left ring-1 ring-inset transition-colors duration-200',
                      ativo
                        ? 'bg-emerald-soft ring-emerald/30'
                        : 'bg-surface ring-hairline hover:bg-elevated hover:ring-hairline-strong dark:bg-transparent dark:hover:bg-ink/[0.04]',
                    )}
                  >
                    <span className={cx('block text-label-lg', ativo ? 'text-emerald-deep' : 'text-ink')}>{c.nome}</span>
                    {ativo && c.pilar && <span className="mt-1.5 block text-body-sm text-mute">{c.descricao}</span>}
                  </button>
                )
              })}
            </div>
          </div>
        </aside>

        <section ref={cardRef} className="mt-12 scroll-mt-24 lg:mt-0" aria-label="Ideia sorteada">
          <p className="sr-only" aria-live="polite">
            {ideia && !sorteando ? `Ideia: ${ideia.titulo}` : ''}
          </p>
          {ideia ? (
            <IdeaCard ideia={ideia} sorteando={sorteando} onGerar={() => gerar()} />
          ) : (
            <EmptyCard onGerar={() => gerar()} />
          )}
        </section>
      </main>

      <footer className="border-t border-hairline">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-4 py-8 text-caption text-mute sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>
            Ideias do guia <span className="text-ink">60 dias para se tornar autoridade no Instagram</span>
          </span>
          <span>© {new Date().getFullYear()} Conversão Extrema</span>
        </div>
      </footer>
    </>
  )
}
