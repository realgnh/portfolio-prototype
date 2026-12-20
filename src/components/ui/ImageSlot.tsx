import type { Tone } from '../../content/skills'

type Props = {
  /** File name inside public/images/<folder>/. Leave undefined for a placeholder. */
  src?: string
  /** 'root' means public/images/ itself (used for your photo). */
  folder: 'projects' | 'companies' | 'hobby' | 'root'
  alt: string
  /** Text shown on the placeholder, e.g. "Add screenshot" or a company's initials. */
  label: string
  tone?: Tone
  /** 'wide' for project screenshots (16:10), 'square' for company logos. */
  shape?: 'wide' | 'square'
}

/**
 * A picture, or a soft pastel placeholder until you add one.
 * To add a picture: drop the file in public/images/<folder>/ and set its name in src/content.
 */
export function ImageSlot({ src, folder, alt, label, tone = 'sky', shape = 'wide' }: Props) {
  if (src) {
    return (
      <div className={`image-slot image-slot-${shape}`} data-tone={tone}>
        <img src={folder === 'root' ? `/images/${src}` : `/images/${folder}/${src}`} alt={alt} loading="lazy" />
      </div>
    )
  }
  return (
    <div className={`image-slot image-slot-${shape} is-placeholder`} data-tone={tone} role="img" aria-label={`${alt} (placeholder)`}>
      {shape === 'wide' && (
        <svg className="slot-reticle" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.2">
          <circle cx="16" cy="16" r="10.5" strokeDasharray="3 4" opacity="0.7" />
          <ellipse cx="16" cy="16" rx="13" ry="6" transform="rotate(-24 16 16)" opacity="0.55" />
          <path d="M16 3v5M16 24v5M3 16h5M24 16h5" strokeLinecap="round" opacity="0.6" />
          <circle className="slot-reticle-dot" cx="16" cy="16" r="2" stroke="none" />
        </svg>
      )}
      <span className="slot-label" aria-hidden="true">{label}</span>
    </div>
  )
}
