import { useEffect, useRef, useState } from 'react'
import {
  ArrowsClockwise,
  Camera,
  CaretDown,
  Check,
  Copy,
  FilmSlate,
  Images,
  Info,
  Lightbulb,
  LinkSimple,
  Plant,
  Scales,
  SquaresFour,
} from '@phosphor-icons/react'
import { Badge, Button, Eyebrow, cx, useSpotlight } from './ui.jsx'
import { ADAPTAR, CATEGORIAS, REGULADA, comoTexto, dicasComecando, temMarcador, trechos } from '../lib/ideias.js'

const ICONE_FORMATO = {
  Reels: FilmSlate,
  Carrossel: SquaresFour,
  'Carrossel de fotos': Images,
  'Post de foto': Camera,
}

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = texto
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

/** Estado "copiado" que volta sozinho depois de 2s. */
function useCopiado() {
  const [chave, setChave] = useState(null)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function disparar(id, texto) {
    if (await copiar(texto)) {
      setChave(id)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setChave(null), 2000)
    }
  }
  return [chave, disparar]
}

function Rico({ texto }) {
  return trechos(texto).map((t, i) =>
    t.tipo === 'marcador' ? (
      <mark
        key={i}
        title="Marcador — troque pela realidade do seu negócio"
        className="rounded-[5px] bg-emerald-soft px-1 py-px font-medium text-emerald-deep"
      >
        {t.valor}
      </mark>
    ) : (
      <span key={i}>{t.valor}</span>
    ),
  )
}

function Orientacao({ icon: Icon, titulo, children }) {
  return (
    <div className="flex gap-3 px-5 py-4">
      <Icon size={18} className="mt-[3px] shrink-0 text-mute" aria-hidden />
      <p className="text-body-sm text-mute">
        <span className="font-medium text-ink">{titulo}</span> {children}
      </p>
    </div>
  )
}

function SeloNumero({ n }) {
  return (
    <span
      aria-hidden
      className="mt-px inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald/[0.08] font-mono text-[12px] font-medium text-ink"
    >
      {String(n).padStart(2, '0')}
    </span>
  )
}

export function IdeaCard({ ideia, sorteando, onGerar }) {
  const spot = useSpotlight()
  const [copiado, copiarItem] = useCopiado()
  const IconeFormato = ICONE_FORMATO[ideia.formato] ?? SquaresFour
  const comecando = dicasComecando(ideia)

  return (
    <article
      {...spot}
      className={cx(
        'premium-card p-6 transition-opacity duration-300 sm:p-10',
        sorteando && 'opacity-40',
      )}
      aria-busy={sorteando}
    >
      <div key={ideia.dia} className="rise-in @container">
        <header className="border-b border-hairline pb-5">
          <Eyebrow>{ideia.pilar}</Eyebrow>
        </header>

        <div className="mt-7">
          {ideia.formato && (
            <div className="mb-4">
              <Badge icon={IconeFormato}>{ideia.formato}</Badge>
            </div>
          )}
          <h2 className="text-balance text-heading-md text-ink sm:text-heading-lg">
            <Rico texto={ideia.titulo} />
          </h2>
        </div>

        {ideia.passos.length > 0 && (
          <section className="mt-9">
            <Eyebrow as="h3" className="text-mute">Passo a passo de produção</Eyebrow>
            <ol className="mt-5 space-y-4">
              {ideia.passos.map((p, i) => (
                <li key={i} className="flex gap-3.5">
                  <SeloNumero n={i + 1} />
                  <p className="text-body-md text-body">
                    <Rico texto={p} />
                  </p>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className="mt-9 grid gap-4 @xl:grid-cols-2">
          <section className="flex flex-col rounded-2xl bg-ink/[0.03] p-6 ring-1 ring-inset ring-hairline">
            <div className="flex items-center justify-between gap-3">
              <Eyebrow as="h3" className="text-mute">A legenda</Eyebrow>
              <button
                type="button"
                onClick={() => copiarItem('legenda', ideia.legenda)}
                className="-my-1.5 -mr-2 inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-label-md text-mute transition-colors hover:bg-ink/5 hover:text-ink"
              >
                {copiado === 'legenda' ? (
                  <Check size={15} weight="bold" className="text-emerald-deep" aria-hidden />
                ) : (
                  <Copy size={15} aria-hidden />
                )}
                {copiado === 'legenda' ? 'Copiado' : 'Copiar'}
              </button>
            </div>
            <p className="mt-4 whitespace-pre-line text-body-md text-body">
              <Rico texto={ideia.legenda} />
            </p>
          </section>

          <section className="rounded-2xl p-6 ring-1 ring-inset ring-hairline">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <Eyebrow as="h3" className="text-mute">Stories do dia</Eyebrow>
              {ideia.story.tipo && (
                <span className="rounded-full bg-emerald-soft px-2.5 py-1 text-[12px] font-medium leading-none text-emerald-deep">
                  {ideia.story.tipo}
                </span>
              )}
            </div>
            {ideia.story.texto ? (
              <p className="mt-4 whitespace-pre-line text-body-md text-body">
                <Rico texto={ideia.story.texto} />
              </p>
            ) : (
              <>
                <p className="mt-4 text-body-md font-medium text-ink">
                  <Rico texto={ideia.story.titulo} />
                </p>
                <ol className="mt-3 space-y-2.5">
                  {ideia.story.passos.map((p, i) => (
                    <li key={i} className="flex gap-3 text-body-sm text-mute">
                      <span aria-hidden className="w-3 shrink-0 font-mono text-[12px] leading-[1.8] text-emerald-deep">
                        {i + 1}
                      </span>
                      <span>
                        <Rico texto={p} />
                      </span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </section>
        </div>

        {(comecando.length > 0 || ideia.regulada) && (
          <div className="mt-4 divide-y divide-hairline rounded-2xl ring-1 ring-inset ring-hairline">
            {comecando.length > 0 && (
              <Orientacao icon={Plant} titulo="Começando agora?">
                {comecando.join(' ')}
              </Orientacao>
            )}
            {ideia.regulada && (
              <Orientacao icon={Scales} titulo="Profissão regulamentada?">
                {REGULADA}
              </Orientacao>
            )}
          </div>
        )}

        {temMarcador(ideia) && (
          <p className="mt-5 flex gap-2 text-body-sm text-mute">
            <Info size={17} className="mt-[3px] shrink-0 text-faint" aria-hidden />
            <span>
              Os trechos em destaque, como{' '}
              <mark className="rounded-[5px] bg-emerald-soft px-1 py-px font-medium text-emerald-deep">[produto/serviço]</mark>, são
              marcadores — troque pela realidade do seu negócio.
            </span>
          </p>
        )}

        <details className="group mt-4 rounded-2xl ring-1 ring-inset ring-hairline">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-5 py-4 text-label-md text-ink transition-colors hover:bg-ink/[0.03] [&::-webkit-details-marker]:hidden">
            Vende serviço ou produto digital? Veja como adaptar
            <CaretDown size={16} className="shrink-0 text-mute transition-transform duration-200 group-open:rotate-180" aria-hidden />
          </summary>
          <dl className="space-y-4 px-5 pb-5">
            {ADAPTAR.map((a) => (
              <div key={a.tipo}>
                <dt className="text-label-md text-ink">{a.tipo}</dt>
                <dd className="mt-1 text-body-sm text-mute">{a.texto}</dd>
              </div>
            ))}
          </dl>
        </details>

        <footer className="mt-9 flex flex-wrap items-center gap-3 border-t border-hairline pt-6">
          <Button onClick={onGerar} disabled={sorteando} iconLeft={ArrowsClockwise} iconClassName={sorteando ? 'animate-spin' : ''}>
            Gerar outra ideia
          </Button>
          <Button variant="secondary" onClick={() => copiarItem('ideia', comoTexto(ideia))}
            iconLeft={copiado === 'ideia' ? Check : Copy}>
            {copiado === 'ideia' ? 'Ideia copiada' : 'Copiar ideia'}
          </Button>
          <Button
            variant="ghost"
            onClick={() => copiarItem('link', window.location.href)}
            iconLeft={copiado === 'link' ? Check : LinkSimple}
          >
            {copiado === 'link' ? 'Link copiado' : 'Copiar link'}
          </Button>
        </footer>
      </div>
    </article>
  )
}

export function EmptyCard({ onGerar }) {
  const spot = useSpotlight()
  return (
    <div {...spot} className="premium-card px-6 py-14 text-center sm:px-10 sm:py-16">
      <div className="mx-auto flex size-11 items-center justify-center rounded-full bg-emerald/[0.08] text-ink">
        <Lightbulb size={20} aria-hidden />
      </div>
      <h2 className="mt-5 text-heading-sm text-ink">Sua ideia aparece aqui</h2>
      <p className="mx-auto mt-2 max-w-sm text-body-sm text-mute">
        Cada ideia vem com o passo a passo de produção, a legenda e o story do dia — é só abrir e executar.
      </p>
      <div className="mx-auto mt-8 grid max-w-xs grid-cols-2 border-t border-hairline pt-6">
        {[
          [String(CATEGORIAS.length - 1), 'categorias'],
          ['3', 'peças por ideia'],
        ].map(([n, l]) => (
          <div key={l}>
            <div className="text-heading-md text-ink">{n}</div>
            <div className="mt-1 text-caption text-mute">{l}</div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={onGerar}
        className="mt-8 text-label-md text-emerald-deep underline decoration-emerald/40 underline-offset-4 hover:decoration-emerald"
      >
        Sortear a primeira ideia
      </button>
    </div>
  )
}
