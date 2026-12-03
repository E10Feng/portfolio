import Link from 'next/link'

export default function BackLink() {
  return (
    <Link
      href="/thoughts"
      className="font-sans text-sm text-ink-dim hover:text-accent-ink transition-colors mb-8 inline-block"
    >
      ← all writing
    </Link>
  )
}
