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
