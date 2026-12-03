interface TagProps {
  label: string
  href?: string
  onClick?: () => void
}

const base = "font-code text-[10.5px] text-ink-dim bg-chip border border-panel-line rounded-full px-2 py-0.5"

export default function Tag({ label, href, onClick }: TagProps) {
  const cls = `${base} hover:text-accent-ink transition-colors`

  if (href) return <a href={href} className={cls}>{label}</a>
  if (onClick) return <button onClick={onClick} className={`${cls} cursor-pointer`}>{label}</button>
  return <span className={base}>{label}</span>
}
