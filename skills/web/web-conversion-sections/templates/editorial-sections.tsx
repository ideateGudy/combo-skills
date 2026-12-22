import { useState } from 'react';

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

/**
 * Sticky-title 2-column FAQ ("Before we build.").
 */
export function StickyFaqSection({ title, items }: { title: string; items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <section
      aria-label={title}
      style={{
        paddingBlock: 'var(--section-space)',
        paddingInline: 'var(--gutter)',
        maxWidth: 'var(--container-max)',
        marginInline: 'auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: 'clamp(2rem, 5vw, 5rem)',
        alignItems: 'start',
      }}
    >
      <h2
        style={{
          position: 'sticky',
          top: '6rem',
          margin: 0,
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-h2)',
          lineHeight: 'var(--leading-display)',
          letterSpacing: 'var(--tracking-display)',
        }}
      >
        {title}
      </h2>
      <div>
        {items.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div key={item.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                style={{
                  width: '100%',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  paddingBlock: '1.25rem',
                  background: 'none',
                  border: 'none',
                  textAlign: 'left',
                  fontSize: '1.05rem',
                  fontWeight: 500,
                  color: 'var(--color-text)',
                  cursor: 'pointer',
                }}
              >
                <span>{item.question}</span>
                <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
              </button>
              {isOpen && (
                <p style={{ margin: '0 0 1.25rem', color: 'var(--color-text-muted)', lineHeight: 'var(--leading-body)' }}>
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export interface FeatureTab {
  id: string;
  label: string;
  previewSrc: string;
  previewAlt: string;
}

/**
 * Rounded high-contrast dark feature band with layout switcher tabs.
 */
export function DarkContrastFeatureBand({
  title,
  description,
  ctaLabel,
  onCtaClick,
  tabs,
}: {
  title: string;
  description: string;
  ctaLabel: string;
  onCtaClick: () => void;
  tabs: FeatureTab[];
}) {
  const [activeId, setActiveId] = useState(tabs[0]?.id ?? '');
  const active = tabs.find((t) => t.id === activeId) ?? tabs[0];

  return (
    <section style={{ paddingInline: 'var(--gutter)', maxWidth: 'var(--container-max)', marginInline: 'auto' }}>
      <div
        style={{
          background: 'var(--color-surface-contrast)',
          color: 'var(--color-text-on-contrast)',
          borderRadius: 'var(--radius-card)',
          padding: 'clamp(2rem, 5vw, 4rem)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: '2.5rem',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <h2
            style={{
              margin: 0,
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-h2)',
              lineHeight: 'var(--leading-display)',
              letterSpacing: 'var(--tracking-display)',
            }}
          >
            {title}
          </h2>
          <p style={{ margin: 0, opacity: 0.8, lineHeight: 'var(--leading-body)', maxWidth: '42ch' }}>
            {description}
          </p>
          <div role="tablist" style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {tabs.map((tab) => {
              const selected = tab.id === active?.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveId(tab.id)}
                  style={{
                    padding: '0.45rem 0.9rem',
                    borderRadius: 'var(--radius-pill)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    background: selected ? 'var(--color-text-on-contrast)' : 'transparent',
                    color: selected ? 'var(--color-surface-contrast)' : 'var(--color-text-on-contrast)',
                    fontSize: '0.875rem',
                    cursor: 'pointer',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onCtaClick}
            style={{
              alignSelf: 'flex-start',
              marginTop: '0.5rem',
              padding: '0.8rem 1.4rem',
              borderRadius: 'var(--radius-pill)',
              border: 'none',
              background: 'var(--color-text-on-contrast)',
              color: 'var(--color-surface-contrast)',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {ctaLabel}
          </button>
        </div>
        {active && (
          <div style={{ aspectRatio: '4 / 3', borderRadius: 'calc(var(--radius-card) * 0.7)', overflow: 'hidden' }}>
            <img
              src={active.previewSrc}
              alt={active.previewAlt}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export interface ShowcaseSlide {
  id: string;
  title: string;
  imageSrc: string;
  imageAlt: string;
  quote?: string;
  author?: string;
}

/**
 * 3-card peeking horizontal showcase carousel with center focal slide.
 */
export function PeekingCarousel({
  title,
  slides,
  ctaLabel,
  onCtaClick,
}: {
  title: string;
  slides: ShowcaseSlide[];
  ctaLabel?: string;
  onCtaClick?: (slide: ShowcaseSlide) => void;
}) {
  const [index, setIndex] = useState(0);
  const current = slides[index];
  if (!current) return null;

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <section
      aria-label={title}
      style={{
        paddingBlock: 'var(--section-space)',
        paddingInline: 'var(--gutter)',
        maxWidth: 'var(--container-max)',
        marginInline: 'auto',
        textAlign: 'center',
      }}
    >
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-h2)',
          lineHeight: 'var(--leading-display)',
          letterSpacing: 'var(--tracking-display)',
          marginBottom: '2rem',
        }}
      >
        {title}
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 2.4fr) minmax(0, 1fr)',
          gap: '1rem',
          alignItems: 'center',
        }}
      >
        {[-1, 0, 1].map((offset) => {
          const slide = slides[(index + offset + slides.length) % slides.length];
          const isCenter = offset === 0;
          return (
            <button
              key={`${slide.id}-${offset}`}
              type="button"
              onClick={offset === -1 ? prev : offset === 1 ? next : undefined}
              aria-label={isCenter ? slide.title : offset === -1 ? 'Previous project' : 'Next project'}
              style={{
                position: 'relative',
                padding: 0,
                border: 'none',
                background: 'none',
                cursor: isCenter ? 'default' : 'pointer',
                aspectRatio: isCenter ? '16 / 10' : '4 / 5',
                borderRadius: 'var(--radius-card)',
                overflow: 'hidden',
                opacity: isCenter ? 1 : 0.65,
                transition: 'opacity var(--duration-ui) var(--ease-out)',
              }}
            >
              <img
                src={slide.imageSrc}
                alt={slide.imageAlt}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              {isCenter && (
                <span
                  style={{
                    position: 'absolute',
                    left: '1.25rem',
                    bottom: '1.25rem',
                    color: '#fff',
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(1.25rem, 2.4vw, 2rem)',
                    textShadow: '0 2px 16px rgba(0,0,0,0.45)',
                  }}
                >
                  {slide.title}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {current.quote && (
        <p style={{ maxWidth: '52ch', margin: '1.5rem auto 0', color: 'var(--color-text-muted)' }}>
          &ldquo;{current.quote}&rdquo;{current.author ? ` — ${current.author}` : ''}
        </p>
      )}
      {ctaLabel && onCtaClick && (
        <button
          type="button"
          onClick={() => onCtaClick(current)}
          style={{
            marginTop: '1.25rem',
            padding: '0.75rem 1.4rem',
            borderRadius: 'var(--radius-pill)',
            border: 'none',
            background: 'var(--color-primary)',
            color: 'var(--color-surface)',
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          {ctaLabel}
        </button>
      )}
    </section>
  );
}

/**
 * Paired tilted Polaroid cards (e.g., 3D concept beside finished real build).
 */
export function TiltedPolaroidDuo({
  left,
  right,
}: {
  left: { src: string; alt: string; caption: string };
  right: { src: string; alt: string; caption: string };
}) {
  const cardStyle = (deg: number) => ({
    background: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '1rem',
    padding: '0.75rem 0.75rem 1.25rem',
    transform: `rotate(${deg}deg)`,
    boxShadow: '0 16px 40px rgba(0,0,0,0.08)',
  });

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: '1.5rem',
        maxWidth: '760px',
        marginInline: 'auto',
        paddingInline: 'var(--gutter)',
      }}
    >
      <figure style={{ ...cardStyle(-2.5), margin: 0 }}>
        <div style={{ aspectRatio: '4 / 3', borderRadius: '0.6rem', overflow: 'hidden' }}>
          <img src={left.src} alt={left.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <figcaption style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
          {left.caption}
        </figcaption>
      </figure>
      <figure style={{ ...cardStyle(2.5), margin: 0 }}>
        <div style={{ aspectRatio: '4 / 3', borderRadius: '0.6rem', overflow: 'hidden' }}>
          <img src={right.src} alt={right.alt} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
        <figcaption style={{ marginTop: '0.75rem', fontSize: '0.9rem', color: 'var(--color-text-muted)', textAlign: 'center' }}>
          {right.caption}
        </figcaption>
      </figure>
    </div>
  );
}
