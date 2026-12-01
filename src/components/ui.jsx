import { useCallback, useRef, useSyncExternalStore } from 'react'
import { Moon, Sun } from '@phosphor-icons/react'

export function cx(...classes) {
  return classes.filter(Boolean).join(' ')
}

/* ───────────── Button ───────────── */

const TAMANHOS = {
  sm: 'h-9 px-4 text-label-md',
  md: 'h-11 px-6 text-label-lg',
  lg: 'h-[52px] px-8 text-label-lg',
}

export function Button({
  variant = 'shiny',
  size = 'md',
  icon: Icon,
  iconLeft: IconLeft,
  iconClassName,
  children,
  className,
  as: As = 'button',
  ...props
}) {
  const icone = Icon && (
    <Icon
      size={size === 'sm' ? 16 : 18}
      className={cx('transition-transform duration-300 ease-out-soft group-hover:translate-x-0.5', iconClassName)}
      aria-hidden
    />
  )
  const iconeEsq = IconLeft && <IconLeft size={size === 'sm' ? 16 : 18} className={iconClassName} aria-hidden />
  const base = cx(
    'group inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap font-medium',
    'disabled:pointer-events-none disabled:opacity-60',
    TAMANHOS[size],
    className,
  )

  if (variant === 'shiny') {
    return (
      <As className={cx('shiny-cta', base)} {...props}>
        <span className="shiny-dots" aria-hidden />
        <span className="shiny-cta-content">
          {iconeEsq}
          {children}
          {icone}
        </span>
      </As>
    )
  }

  if (variant === 'secondary') {
    return (
      <As className={cx('ds-btn-secondary', base)} {...props}>
        <span className="relative z-[1] inline-flex items-center gap-2">
          {iconeEsq}
          {children}
          {icone}
        </span>
      </As>
    )
  }

  return (
    <As
      className={cx('rounded-full text-ink transition-colors duration-200 hover:bg-ink/10', base)}
      {...props}
    >
      {iconeEsq}
      {children}
      {icone}
    </As>
  )
}

/* ───────────── Tipografia ───────────── */

export function Eyebrow({ as: As = 'span', className, children }) {
  return <As className={cx('text-eyebrow uppercase text-ink', className)}>{children}</As>
}

export function Badge({ icon: Icon, className, children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1.5 rounded-full bg-emerald-soft px-2.5 py-1 text-[12px] font-medium uppercase leading-none tracking-label text-emerald-deep',
        className,
      )}
    >
      {Icon && <Icon size={13} weight="bold" aria-hidden />}
      {children}
    </span>
  )
}

export function Kbd({ children }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] px-1.5 font-mono text-[11px] text-mute ring-1 ring-inset ring-hairline-strong">
      {children}
    </kbd>
  )
}

/* ───────────── Logo ───────────── */

export function Logo({ className }) {
  return (
    <span className={cx('inline-flex items-center', className)}>
      <img src="/logo-light.png" alt="Conversão Extrema" className="h-full w-auto dark:hidden" />
      <img src="/logo-dark.png" alt="Conversão Extrema" className="hidden h-full w-auto dark:block" />
    </span>
  )
}

/* ───────────── Tema ───────────── */

function assinarTema(cb) {
  const obs = new MutationObserver(cb)
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => obs.disconnect()
}

function lerTema() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

export function useTheme() {
  const tema = useSyncExternalStore(assinarTema, lerTema, () => 'light')
  const alternar = useCallback(() => {
    const proximo = lerTema() === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', proximo === 'dark')
    try {
      localStorage.setItem('theme', proximo)
    } catch {
      /* navegação privada: segue sem persistir */
    }
  }, [])
  return [tema, alternar]
}

export function ThemeToggle() {
  const [tema, alternar] = useTheme()
  const escuro = tema === 'dark'
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      title={escuro ? 'Tema claro' : 'Tema escuro'}
      className="inline-flex size-9 items-center justify-center rounded-full text-mute ring-1 ring-inset ring-hairline-strong transition-colors duration-200 hover:bg-ink/5 hover:text-ink"
    >
      {escuro ? <Sun size={17} aria-hidden /> : <Moon size={17} aria-hidden />}
    </button>
  )
}

/* ───────────── Spotlight ───────────── */

/** Publica a posição do ponteiro em --spot-x/--spot-y (throttle por rAF). */
export function useSpotlight() {
  const frame = useRef(0)
  const onPointerMove = useCallback((e) => {
    const el = e.currentTarget
    const { clientX, clientY } = e
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect()
      el.style.setProperty('--spot-x', `${clientX - r.left}px`)
      el.style.setProperty('--spot-y', `${clientY - r.top}px`)
    })
  }, [])
  return { onPointerMove }
}
