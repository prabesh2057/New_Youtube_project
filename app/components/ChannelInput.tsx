'use client'

interface ChannelInputProps {
  value: string
  onChange: (url: string) => void
  onSubmit: (url: string) => void
  error: string | null
  loading?: boolean
  onCancel?: () => void
}

export default function ChannelInput({ value, onChange, onSubmit, error, loading, onCancel }: ChannelInputProps) {
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!value.trim()) return
    onSubmit(value.trim())
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ marginBottom: '1rem' }}>
        <label
          htmlFor="channelUrl"
          className="label-medium"
          style={{
            color: 'var(--text-muted)',
            marginBottom: '0.5rem',
            display: 'block',
          }}
        >
          Channel URL
        </label>
        <input
          id="channelUrl"
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="md-input"
          placeholder="youtube.com/@MrBeast"
          disabled={loading}
        />
        {error && (
          <p
            className="body-small"
            style={{ color: 'var(--red)', marginTop: '0.5rem' }}
          >
            {error}
          </p>
        )}
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
        {loading ? (
          <>
            <button
              type="button"
              className="btn-filled"
              style={{ opacity: 0.7, cursor: 'wait', pointerEvents: 'none' }}
            >
              <span
                className="md-progress"
                style={{
                  width: '1rem',
                  height: '1rem',
                  borderWidth: '2px',
                  borderColor: 'rgba(10,10,10,0.2)',
                  borderTopColor: 'var(--bg)',
                }}
              ></span>
              Analyzing…
            </button>
            <button type="button" className="btn-text" onClick={onCancel}>
              Cancel
            </button>
          </>
        ) : (
          <button type="submit" className="btn-filled" disabled={!value.trim()}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            Analyze
          </button>
        )}
      </div>
    </form>
  )
}
