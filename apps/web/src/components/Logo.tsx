import Link from 'next/link'

/** Kamble mark and wordmark. `tone="light"` is for dark backgrounds. */
export default function Logo({
  href = '/',
  tone = 'dark',
  size = 'md',
}: {
  href?: string
  tone?: 'dark' | 'light'
  size?: 'sm' | 'md'
}) {
  const mark = size === 'sm' ? 'h-6 w-6 rounded-md text-xs' : 'h-8 w-8 rounded-xl text-sm'
  const word = size === 'sm' ? 'text-sm' : 'text-lg'

  return (
    <Link href={href} className="inline-flex items-center gap-2">
      <span
        className={`flex items-center justify-center font-bold ${mark} ${
          tone === 'light' ? 'bg-white text-brand-600' : 'bg-brand-600 text-white'
        }`}
      >
        K
      </span>
      <span
        className={`font-bold tracking-tight ${word} ${tone === 'light' ? 'text-white' : 'text-ink'}`}
      >
        Kamble
      </span>
    </Link>
  )
}
