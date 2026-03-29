function clampShare(value) {
  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.max(0, Math.min(100, value))
}

function formatWeight(value) {
  return `${Math.round(value || 0)} g`
}

function formatCalories(value) {
  return `${Math.round(value || 0)} kcal`
}

function ProteinIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M16.7 3.5c-.8 0-1.5.3-2 .9l-1 1.1c-.6-.2-1.2-.2-1.8-.1-1.2.3-2.1 1.1-2.5 2.2l-.8 2.1-2.2 2.2c-.9.9-1.2 2.3-.7 3.5.9 2.2 3.1 3.7 5.5 3.7 1.5 0 2.9-.5 4.1-1.4l1.4-1.1c1.1-.2 2.2-.7 3-1.5 1.4-1.4 1.9-3.5 1.2-5.4l1-1.2a2.7 2.7 0 0 0-.2-3.5L19.4 4.3a3.5 3.5 0 0 0-2.7-.8Zm-4 3.7c.4 0 .7.1 1 .3l.6.3 1.6-1.7c.2-.2.4-.3.7-.3s.6.1.8.4l1.3 1.4c.4.4.4 1 .1 1.5l-1.8 2.2.2.7c.3 1.2-.1 2.5-1 3.4-.6.6-1.4 1-2.3 1.1l-.6.1-2 1.5c-.6.4-1.3.7-2 .7-1.4 0-2.7-.8-3.2-2-.2-.5-.1-1 .2-1.4l2.8-2.8 1.2-3a1.8 1.8 0 0 1 1.7-1.2Z" />
    </svg>
  )
}

function CarbsIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.2 13.1c0-3.4 2.8-6.2 6.2-6.2 1.5 0 2.8.5 3.9 1.4.6-.2 1.1-.3 1.7-.3 2.1 0 3.8 1.6 3.8 3.7 0 .8-.2 1.6-.7 2.2.4.6.6 1.2.6 1.9 0 1.7-1.4 3.1-3.1 3.1h-7a5.4 5.4 0 0 1-5.4-5.4Z" />
      <path d="m15.8 5.1 1.3.6-1.1 2.2 1.6-.1-.9 1.8 1.5-.1-1.4 3H14.6l1.1-2.3-1.4.1.9-1.8-1.6.1 1.2-2.5Z" />
    </svg>
  )
}

function FatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 3.1c-3.4 4.4-6 7.2-6 10.4 0 3.3 2.7 6 6 6s6-2.7 6-6c0-3.2-2.6-6-6-10.4Zm1 12.6c-.4.2-.9.3-1.4.3-1.5 0-2.8-1.1-3-2.5-.2-1.4.3-2.5 1.5-4.1.2 1.4.7 2.5 1.6 3.5.8.9 1.2 1.8 1.3 2.8Z" />
    </svg>
  )
}

function MacroBreakdown({ recipe, compact = false }) {
  const radius = compact ? 42 : 52
  const strokeWidth = compact ? 16 : 18
  const normalizedRadius = radius - strokeWidth / 2
  const circumference = 2 * Math.PI * normalizedRadius
  const shares = recipe.macroCalorieShare ?? {}
  const segments = [
    {
      key: 'protein',
      label: 'Protein',
      compactLabel: 'Prot.',
      per100: recipe.proteinPer100Grams ?? 0,
      share: clampShare(shares.protein),
      Icon: ProteinIcon,
      circleClassName: 'macro-ring__segment--protein',
      dotClassName: 'macro-dot--protein',
      iconClassName: 'macro-icon--protein',
    },
    {
      key: 'fat',
      label: 'Fat',
      compactLabel: 'Fat',
      per100: recipe.fatPer100Grams ?? 0,
      share: clampShare(shares.fat),
      Icon: FatIcon,
      circleClassName: 'macro-ring__segment--fat',
      dotClassName: 'macro-dot--fat',
      iconClassName: 'macro-icon--fat',
    },
    {
      key: 'carbs',
      label: 'Carbs',
      compactLabel: 'Carbs',
      per100: recipe.carbsPer100Grams ?? 0,
      share: clampShare(shares.carbs),
      Icon: CarbsIcon,
      circleClassName: 'macro-ring__segment--carbs',
      dotClassName: 'macro-dot--carbs',
      iconClassName: 'macro-icon--carbs',
    },
  ]

  let currentOffset = 0
  const ringSegments = segments.map((segment) => {
    const segmentLength = (segment.share / 100) * circumference
    const ringSegment = {
      ...segment,
      dashArray: `${segmentLength} ${circumference - segmentLength}`,
      dashOffset: -currentOffset,
    }

    currentOffset += segmentLength
    return ringSegment
  })

  return (
    <section className={`macro-card${compact ? ' macro-card--compact' : ''}`}>
      <div className={`macro-card__visual${compact ? ' macro-card__visual--compact' : ''}`}>
        <div className="macro-summary">
          <div className="macro-summary__row">
            <p className="macro-summary__value">{formatWeight(recipe.estimatedServingWeightGrams)}</p>
            <p className="macro-summary__label">est. dish weight</p>
          </div>

          <div className="macro-summary__divider" />

          <div className="macro-summary__row">
            <p className="macro-summary__value">{formatCalories(recipe.caloriesPerServing)}</p>
            <p className="macro-summary__label">dish calories</p>
          </div>
        </div>

        <div className={`macro-ring${compact ? ' macro-ring--compact' : ''}`}>
          <svg
            className="macro-ring__svg"
            viewBox={`0 0 ${radius * 2} ${radius * 2}`}
            role="img"
            aria-label="Macro nutrient contribution to calories"
          >
            <circle
              className="macro-ring__track"
              cx={radius}
              cy={radius}
              r={normalizedRadius}
              strokeWidth={strokeWidth}
            />
            {ringSegments.map((segment) => (
              <circle
                key={segment.key}
                className={`macro-ring__segment ${segment.circleClassName}`}
                cx={radius}
                cy={radius}
                r={normalizedRadius}
                strokeWidth={strokeWidth}
                strokeDasharray={segment.dashArray}
                strokeDashoffset={segment.dashOffset}
              />
            ))}
          </svg>

          <div className="macro-ring__center">
            <span className="macro-ring__center-title">BJU</span>
            <span className="macro-ring__center-copy">per 100g</span>
          </div>
        </div>
      </div>

      {compact ? (
        <div className="macro-icon-row" aria-label="Macros per 100 grams">
          {ringSegments.map((segment) => {
            const Icon = segment.Icon

            return (
              <div key={segment.key} className="macro-icon-chip" title={`${segment.label}: ${segment.per100.toFixed(1)} g / 100g`}>
                <span className={`macro-icon ${segment.iconClassName}`} aria-hidden="true">
                  <Icon />
                </span>
                <span className="macro-icon-chip__label">{segment.compactLabel}</span>
                <span className="macro-icon-chip__value">{segment.per100.toFixed(1)} g</span>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="macro-legend">
          {ringSegments.map((segment) => (
            <div key={segment.key} className="macro-legend__item">
              <span className={`macro-dot ${segment.dotClassName}`} aria-hidden="true" />
              <div className="macro-legend__copy">
                <span className="macro-legend__label">{segment.label}</span>
                <span className="macro-legend__meta">{segment.share.toFixed(1)}% of calories</span>
              </div>
              <span className="macro-legend__value">{segment.per100.toFixed(1)} g / 100g</span>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

export default MacroBreakdown
