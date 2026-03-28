'use client'

export function ChannelSkeleton() {
  return (
    <div className="card animate-fade-in" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
      <div style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start' }}>
        {/* Avatar */}
        <div className="skeleton skeleton-circle" style={{ width: '4rem', height: '4rem', flexShrink: 0 }} />
        
        {/* Info */}
        <div style={{ flex: 1 }}>
          <div className="skeleton" style={{ width: '60%', height: '1.5rem', marginBottom: '0.75rem' }} />
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div className="skeleton" style={{ width: '5rem', height: '3rem', borderRadius: '0.5rem' }} />
            <div className="skeleton" style={{ width: '5rem', height: '3rem', borderRadius: '0.5rem' }} />
          </div>
          <div className="skeleton" style={{ width: '90%', height: '0.75rem', marginBottom: '0.375rem' }} />
          <div className="skeleton" style={{ width: '70%', height: '0.75rem' }} />
        </div>
      </div>
    </div>
  )
}

export function InsightsSkeleton() {
  return (
    <div className="animate-fade-in" style={{ marginBottom: '1.5rem' }}>
      <div className="skeleton" style={{ width: '8rem', height: '1rem', marginBottom: '0.75rem' }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: '7rem', borderRadius: '0.75rem' }} />
        ))}
      </div>
    </div>
  )
}

export function ChartSkeleton() {
  return (
    <div className="card animate-fade-in" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
        <div className="skeleton" style={{ width: '8rem', height: '1rem' }} />
        <div className="skeleton" style={{ width: '5rem', height: '1rem' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: '1.75rem', width: `${90 - i * 8}%` }} />
        ))}
      </div>
    </div>
  )
}

export function VideoGridSkeleton() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="card skeleton-card" style={{ overflow: 'hidden' }}>
          <div className="skeleton" style={{ width: '100%', height: '10rem', borderRadius: 0 }} />
          <div style={{ padding: '0.875rem 1rem' }}>
            <div className="skeleton" style={{ width: '90%', height: '0.875rem', marginBottom: '0.375rem' }} />
            <div className="skeleton" style={{ width: '60%', height: '0.875rem', marginBottom: '0.75rem' }} />
            <div className="skeleton" style={{ width: '5rem', height: '0.625rem', marginBottom: '0.75rem' }} />
            <div style={{ display: 'flex', gap: '1rem' }}>
              <div className="skeleton" style={{ width: '3rem', height: '0.625rem' }} />
              <div className="skeleton" style={{ width: '3rem', height: '0.625rem' }} />
              <div className="skeleton" style={{ width: '3rem', height: '0.625rem' }} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ControlsSkeleton() {
  return (
    <div className="animate-fade-in" style={{ marginBottom: '2rem' }}>
      <div style={{ display: 'flex', gap: '0.375rem', marginBottom: '0.75rem', flexWrap: 'wrap' }}>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ width: '4rem', height: '1.75rem', borderRadius: '9999px' }} />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <div className="skeleton" style={{ width: '8rem', height: '0.75rem' }} />
        <div className="skeleton" style={{ width: '5rem', height: '1.75rem', borderRadius: '0.5rem' }} />
      </div>
    </div>
  )
}
