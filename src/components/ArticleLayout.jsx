import Link from 'next/link'

import { formatDate } from '@/lib/formatDate'
import { Prose } from '@/components/Prose'
import { Seo } from '@/components/Seo'
import { PublicationLinks } from '@/components/PublicationLinks'
import { TOPIC_GLYPH_META } from '@/components/Icons'

export function ArticleLayout({ children, meta, isRssFeed = false }) {
  if (isRssFeed) {
    return (
      <>
        <p>{meta.summary || meta.description}</p>
        <p>
          <a href={meta.paperLink || meta.arxivLink || meta.externalLink}>
            Paper
          </a>
        </p>
        {meta.codeLink && (
          <p>
            <a href={meta.codeLink}>Code</a>
          </p>
        )}
        {children}
      </>
    )
  }

  const displayTitle = meta.displayTitle || meta.title

  return (
    <>
      <Seo
        title={`${displayTitle} · Dr. Héctor Carrión`}
        description={meta.summary || meta.description}
        type="article"
      />
      <div className="site-container pt-28 pb-8">
        <div className="mx-auto max-w-3xl">
          <Link
            href="/#publications"
            className="pub-action-link mb-8 inline-flex"
            aria-label="Back to all publications"
          >
            <span aria-hidden="true">&larr;</span>
            <span>All publications</span>
          </Link>

          <article>
            <header>
              <div className="pub-meta-line">
                <div className="flex flex-wrap items-center gap-3">
                  {meta.venue && (
                    <span className="pub-venue">{meta.venue}</span>
                  )}
                  <time
                    dateTime={meta.date}
                    className="tabular text-[var(--muted)]"
                    style={{ fontSize: 'var(--text-sm)' }}
                  >
                    {formatDate(meta.date)}
                  </time>
                </div>

                {meta.topics && meta.topics.length > 0 && (
                  <div className="pub-topic-glyphs">
                    {meta.topics.map((key) => {
                      const entry = TOPIC_GLYPH_META[key]
                      if (!entry) return null
                      const Icon = entry.Icon
                      return (
                        <span
                          key={key}
                          className="topic-glyph"
                          data-tip={entry.label}
                          title={entry.label}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                      )
                    })}
                  </div>
                )}
              </div>

              <h1
                className="mt-3"
                style={{
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(2.1rem, 4.4vw, 3.25rem)',
                  lineHeight: 1.08,
                  letterSpacing: '-0.025em',
                  color: 'var(--text)',
                }}
              >
                {displayTitle}
              </h1>

              {meta.authors && (
                <p className="pub-authors mt-4">
                  {meta.authors.map((a, idx) => (
                    <span key={a}>
                      {/Carri[oó]n/i.test(a) ? (
                        <span className="pub-author-self">{a}</span>
                      ) : (
                        a
                      )}
                      {idx < meta.authors.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </p>
              )}

              <PublicationLinks article={meta} />
            </header>

            {meta.thumbnail && (
              <div className="mt-8 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--figure-bg)] p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={meta.thumbnail}
                  width="920"
                  height="480"
                  alt=""
                  className="mx-auto max-h-[380px] w-auto object-contain"
                />
              </div>
            )}

            {(meta.summary || meta.highlight) && (
              <div className="mt-8 border-y border-[var(--border)] py-5 space-y-3">
                {meta.summary && (
                  <p className="m-0 max-w-[62ch] text-[var(--text-2)]">
                    {meta.summary}
                  </p>
                )}
                {meta.highlight && (
                  <p
                    className="m-0 max-w-[62ch] font-semibold text-[var(--text)]"
                    style={{ fontSize: 'var(--text-sm)' }}
                  >
                    {meta.highlight}
                  </p>
                )}
              </div>
            )}

            <Prose className="mt-8 max-w-[62ch]">
              <h2>Abstract</h2>
              <p>{meta.description}</p>
              {children}
            </Prose>

            {meta.bibtex && (
              <div className="mt-10">
                <h2
                  className="mb-3"
                  style={{
                    fontFamily: 'var(--font-serif)',
                    fontSize: 'var(--text-heading)',
                  }}
                >
                  BibTeX
                </h2>
                <pre className="modal-code">{meta.bibtex}</pre>
              </div>
            )}
          </article>
        </div>
      </div>
    </>
  )
}
