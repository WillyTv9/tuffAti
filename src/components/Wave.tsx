export function Wave({ level }: { level: number }) {
  const lvl = Math.min(100, Math.max(16, level))
  const d = 'M0 20c120-30 240 30 360 0s240-30 360 0 240 30 360 0 240-30 360 0V200H0Z'
  return (
    <div className="water" style={{ ['--lvl' as string]: lvl + '%' }} aria-hidden="true">
      <svg className="wave w3" viewBox="0 0 1440 200" preserveAspectRatio="none"><path d={d} /></svg>
      <svg className="wave w2" viewBox="0 0 1440 200" preserveAspectRatio="none"><path d={d} /></svg>
      <svg className="wave w1" viewBox="0 0 1440 200" preserveAspectRatio="none"><path d={d} /></svg>
    </div>
  )
}
