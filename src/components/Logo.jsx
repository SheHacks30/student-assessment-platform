/**
 * The single source of truth for the Sunrise Institute of Cyber Security identity.
 *
 * variant="on-dark"  full-colour mark + wordmark
 * variant="on-light" full-colour mark + wordmark
 * variant="mark"     mark only (favicon, collapsed nav, compact footers)
 *
 * The supplied logo artwork is used as transparent PNGs. `full` renders the
 * complete official lockup and the remaining modes pair the new mark with the
 * live wordmark for compact surfaces.
 */
const BRAND_NAME = 'Sunrise Institute of Cyber Security'

export default function Logo({
  variant = 'on-dark',
  compact = false,
  subtitle = 'INSTITUTE OF CYBER SECURITY',
  className = '',
  markSize,
  full = false,
}) {
  if (full) {
    return (
      <span className={`brand-logo brand-logo--full ${className}`.trim()} role="img" aria-label={BRAND_NAME}>
        <img className="brand-full-logo" src={`${import.meta.env.BASE_URL}brand/sunrise-logo.png`} alt="" draggable="false" />
      </span>
    )
  }

  const resolved = compact ? 'mark' : variant === 'dark' ? 'on-dark' : variant === 'light' ? 'on-light' : variant
  const markOnly = resolved === 'mark'
  const onDark = resolved !== 'on-light'

  return (
    <span
      className={`brand-logo brand-logo--${resolved} ${markOnly ? 'brand-logo--mark' : ''} ${className}`.trim()}
      role="img"
      aria-label={BRAND_NAME}
    >
      <img
        className="brand-mark"
        src={`${import.meta.env.BASE_URL}brand/sunrise-mark.png`}
        alt=""
        aria-hidden="true"
        draggable="false"
        style={markSize ? { width: markSize, height: markSize } : undefined}
      />
      {!markOnly && (
        <span className="brand-wordmark">
          <span className={`brand-name ${onDark ? 'brand-name--on-dark' : 'brand-name--on-light'}`}>
            SUNRISE<span className="brand-name__dot">.</span>
          </span>
          {subtitle && (
            <span className={`brand-subtitle ${onDark ? 'brand-subtitle--on-dark' : 'brand-subtitle--on-light'}`}>
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  )
}
