import { useState, type FormEvent } from 'react';

export interface ConfiguratorOption {
  id: string;
  label: string;
  description?: string;
  imageSrc?: string;
  swatchHex?: string;
}

export interface ConfiguratorStep {
  id: string;
  question: string;
  helper?: string;
  options: ConfiguratorOption[];
}

export interface QuoteConfiguratorProps {
  title: string;
  highlightWord?: string;
  steps: ConfiguratorStep[];
  previewSrc: string;
  previewAlt: string;
  reviewQuote?: { text: string; author: string; rating: string };
  onSubmitBrief: (data: { answers: Record<string, string>; name: string; email: string; phone: string }) => void;
}

/**
 * Split-screen interactive multi-step quote/brief configurator.
 * Uses semantic design tokens from src/styles/tokens.css.
 */
export function QuoteConfigurator({
  title,
  highlightWord,
  steps,
  previewSrc,
  previewAlt,
  reviewQuote,
  onSubmitBrief,
}: QuoteConfiguratorProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const isContactStep = stepIndex >= steps.length;
  const currentStep = steps[stepIndex];
  const progress = Math.round(((stepIndex + 1) / (steps.length + 1)) * 100);

  function selectOption(stepId: string, optionId: string) {
    setAnswers((prev) => ({ ...prev, [stepId]: optionId }));
    setError(null);
    setStepIndex((i) => i + 1);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setError('Please enter your name and email to receive your brief.');
      return;
    }
    setError(null);
    onSubmitBrief({ answers, name: name.trim(), email: email.trim(), phone: phone.trim() });
    setSubmitted(true);
  }

  function reset() {
    setStepIndex(0);
    setAnswers({});
    setName('');
    setEmail('');
    setPhone('');
    setError(null);
    setSubmitted(false);
  }

  const headingParts = highlightWord ? title.split(highlightWord) : [title];

  return (
    <section
      aria-label={title}
      style={{
        paddingBlock: 'var(--section-space)',
        paddingInline: 'var(--gutter)',
        maxWidth: 'var(--container-max)',
        marginInline: 'auto',
      }}
    >
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-h2)',
          lineHeight: 'var(--leading-display)',
          letterSpacing: 'var(--tracking-display)',
          textAlign: 'center',
          marginBottom: '2.5rem',
        }}
      >
        {highlightWord && headingParts.length > 1 ? (
          <>
            {headingParts[0]}
            <span
              style={{
                background: 'var(--color-accent-soft)',
                borderRadius: '0.35em',
                paddingInline: '0.25em',
              }}
            >
              {highlightWord}
            </span>
            {headingParts.slice(1).join(highlightWord)}
          </>
        ) : (
          title
        )}
      </h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '2rem',
          alignItems: 'center',
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-card)',
          padding: 'clamp(1.25rem, 3vw, 2.5rem)',
        }}
      >
        {/* Left: visual / 3D cutaway stage */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div
            style={{
              aspectRatio: '4 / 3',
              borderRadius: 'calc(var(--radius-card) * 0.75)',
              overflow: 'hidden',
              background: 'var(--color-surface-subtle)',
            }}
          >
            <img
              src={previewSrc}
              alt={previewAlt}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </div>
          {reviewQuote && (
            <figure style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
              <span aria-label={`${reviewQuote.rating} rating`}>{reviewQuote.rating}</span>
              <blockquote style={{ margin: '0.25rem 0 0' }}>&ldquo;{reviewQuote.text}&rdquo;</blockquote>
              <figcaption style={{ marginTop: '0.25rem', fontWeight: 500, color: 'var(--color-text)' }}>
                {reviewQuote.author}
              </figcaption>
            </figure>
          )}
        </div>

        {/* Right: multi-step quiz */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: '0.875rem',
              color: 'var(--color-text-muted)',
            }}
          >
            <button
              type="button"
              onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              disabled={stepIndex === 0 || submitted}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                cursor: stepIndex === 0 || submitted ? 'not-allowed' : 'pointer',
                opacity: stepIndex === 0 || submitted ? 0.4 : 1,
                padding: 0,
              }}
            >
              &larr; Back
            </button>
            <span>{submitted ? 'Done' : `Step ${stepIndex + 1} of ${steps.length + 1}`}</span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            style={{
              height: '4px',
              borderRadius: 'var(--radius-pill)',
              background: 'var(--color-surface-subtle)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${submitted ? 100 : progress}%`,
                background: 'var(--color-accent)',
                transition: 'width var(--duration-ui) var(--ease-out)',
              }}
            />
          </div>

          {submitted ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
                Brief received
              </h3>
              <p style={{ margin: 0, color: 'var(--color-text-muted)' }}>
                We have saved your selections and will follow up at {email}.
              </p>
              <button
                type="button"
                onClick={reset}
                style={{
                  alignSelf: 'flex-start',
                  padding: '0.75rem 1.25rem',
                  borderRadius: 'var(--radius-pill)',
                  border: '1px solid var(--color-border)',
                  background: 'var(--color-surface)',
                  color: 'var(--color-text)',
                  cursor: 'pointer',
                }}
              >
                Start another brief
              </button>
            </div>
          ) : isContactStep ? (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
                Where should we send your brief?
              </h3>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.875rem' }}>
                Name
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: '0.75rem',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg)',
                    color: 'var(--color-text)',
                  }}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.875rem' }}>
                Email
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: '0.75rem',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg)',
                    color: 'var(--color-text)',
                  }}
                />
              </label>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.875rem' }}>
                Phone (optional)
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{
                    padding: '0.75rem 1rem',
                    borderRadius: '0.75rem',
                    border: '1px solid var(--color-border)',
                    background: 'var(--color-bg)',
                    color: 'var(--color-text)',
                  }}
                />
              </label>
              {error && (
                <p role="alert" style={{ margin: 0, fontSize: '0.875rem', color: 'var(--color-danger, #b91c1c)' }}>
                  {error}
                </p>
              )}
              <button
                type="submit"
                style={{
                  marginTop: '0.5rem',
                  padding: '0.875rem 1.5rem',
                  borderRadius: 'var(--radius-pill)',
                  border: 'none',
                  background: 'var(--color-primary)',
                  color: 'var(--color-surface)',
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                Create my brief &rarr;
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: '1.75rem' }}>
                {currentStep.question}
              </h3>
              {currentStep.helper && (
                <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
                  {currentStep.helper}
                </p>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                {currentStep.options.map((opt) => {
                  const selected = answers[currentStep.id] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => selectOption(currentStep.id, opt.id)}
                      aria-pressed={selected}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.875rem',
                        textAlign: 'left',
                        padding: '0.75rem 1rem',
                        borderRadius: '0.875rem',
                        border: selected ? '1px solid var(--color-accent)' : '1px solid var(--color-border)',
                        background: selected ? 'var(--color-accent-soft)' : 'var(--color-bg)',
                        color: 'var(--color-text)',
                        cursor: 'pointer',
                        transition: 'border-color var(--duration-ui) var(--ease-out)',
                      }}
                    >
                      {opt.imageSrc && (
                        <img
                          src={opt.imageSrc}
                          alt=""
                          style={{ width: '3rem', height: '3rem', borderRadius: '0.5rem', objectFit: 'cover' }}
                        />
                      )}
                      {opt.swatchHex && (
                        <span
                          aria-hidden="true"
                          style={{
                            width: '1.75rem',
                            height: '1.75rem',
                            borderRadius: '0.4rem',
                            background: opt.swatchHex,
                            border: '1px solid var(--color-border)',
                          }}
                        />
                      )}
                      <span>
                        <span style={{ display: 'block', fontWeight: 500 }}>{opt.label}</span>
                        {opt.description && (
                          <span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                            {opt.description}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
