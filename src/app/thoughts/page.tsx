import { getAllThoughts } from '@/lib/thoughts'
import { DetailShell } from '@/components/detail/DetailShell'
import ThoughtCard from '@/components/thoughts/ThoughtCard'

export const metadata = {
  title: 'My Thoughts — E10 Feng',
  description: 'Writing on AI, systems engineering, and building things.',
}

export default function ThoughtsPage() {
  const thoughts = getAllThoughts()

  return (
    <DetailShell section="writing" back={{ href: '/?at=writing', label: '← Back to the Spore Library' }}>
      <div>
        <header className="mb-10 flex items-start gap-4">
          <div className="w-0.5 bg-accent self-stretch mt-1 shrink-0" />
          <div>
            <p className="font-code text-xs text-ink-dim mb-2 tracking-widest">Writing</p>
            <h1 className="font-display font-bold text-5xl text-ink mb-3">My Thoughts</h1>
            <p className="font-sans text-ink-dim">On AI, systems engineering, and building things.</p>
          </div>
        </header>

        {thoughts.length === 0 ? (
          <p className="font-sans text-ink-dim">No posts yet. Check back soon.</p>
        ) : (
          <div className="space-y-6">
            {thoughts.map(thought => (
              <ThoughtCard key={thought.slug} thought={thought} />
            ))}
          </div>
        )}
      </div>
    </DetailShell>
  )
}
