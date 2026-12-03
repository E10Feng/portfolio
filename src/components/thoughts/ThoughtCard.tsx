import Link from 'next/link'
import Tag from '@/components/ui/Tag'
import { Thought } from '@/lib/thoughts'

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function ThoughtCard({ thought }: { thought: Thought }) {
  return (
    <Link href={`/thoughts/${thought.slug}`} className="group block">
      <div className="relative bg-chip border border-panel-line hover:border-accent rounded-[16px] p-6 transition-colors overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-0.5 bg-accent opacity-0 group-hover:opacity-100 transition-opacity" />
        <div className="flex items-center gap-3 mb-3">
          <time className="font-code text-xs text-ink-dim">{formatDate(thought.date)}</time>
          <div className="flex gap-1.5 flex-wrap">
            {thought.tags.map(tag => <Tag key={tag} label={tag} />)}
          </div>
        </div>
        <h2 className="font-display font-bold text-2xl text-ink group-hover:text-accent-ink transition-colors mb-2">
          {thought.title}
        </h2>
        <p className="font-sans text-sm text-ink-dim leading-relaxed">{thought.excerpt}</p>
        <div className="mt-4 font-sans text-xs text-ink-dim group-hover:text-accent-ink transition-colors">
          read more →
        </div>
      </div>
    </Link>
  )
}
