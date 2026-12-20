'use client'

/**
 * Exact 1:1 Suho Chapter Cover (`docs/suho-reference/05_work_cover_030.png`):
 * Full-viewport (100vh) fine-grain light grey backdrop with generous negative space
 * and a monumental bottom-corner display title + 1-line subtitle.
 */
export function ChapterCover({
  id,
  title,
  subtitle,
  sectionLabel,
}: {
  id: string
  title: string
  subtitle: string
  sectionLabel: string
}) {
  return (
    <section
      id={id}
      className="s-cover"
      data-universe-theme="light"
      data-section-label={sectionLabel}
    >
      <div className="s-cover__copy">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
    </section>
  )
}
