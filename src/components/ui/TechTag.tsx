interface Props {
  label: string
}

export default function TechTag({ label }: Props) {
  return (
    <span className="font-code text-[10.5px] text-ink-dim bg-chip border border-panel-line rounded-full px-2 py-0.5">
      {label}
    </span>
  )
}
