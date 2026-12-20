import React, { useEffect, useRef, useState } from 'react';
import { chartBand, chartLabelIndices, chartTicks, formatVisitDate, isFutureMonth, MONTH_LABELS } from './visitorAnalytics.js';
import { formatNumber } from './widgetState.js';

const sampleValues = [2, 4, 3, 6, 4, 7, 5];

function shortLabel(date, period) {
  if (period === 'year') return MONTH_LABELS[Number(date.slice(5, 7)) - 1];
  if (period === '7') return formatVisitDate(date, { weekday: 'short' });
  return formatVisitDate(date, { day: 'numeric', month: 'short' });
}

export default function VisitorBars({ points, period, today, summary, sample = false }) {
  const ref = useRef(null);
  const [geometry, setGeometry] = useState(null);
  const [active, setActive] = useState(null);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    function measure() {
      const styles = getComputedStyle(node);
      const token = name => Number(styles.getPropertyValue(`--dashboard-chart-${name}`));
      const height = node.clientHeight;
      const compact = window.matchMedia('(max-width: 47.999rem)').matches;
      setGeometry({ width: node.clientWidth, height, left: token('left'), right: token('right'),
        top: token('top'), bottom: height - token('bottom-space'), labelY: height - token('label-bottom'),
        offset: token('text-offset'), charWidth: token('label-char-width'), minBar: token('min-bar'),
        compact,
        radius: token('bar-radius'), stub: token('stub'), fill: token('bar-fill'), maxBar: token('max-bar') });
    }
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    window.addEventListener('resize', measure);
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => { observer.disconnect(); window.removeEventListener('resize', measure); };
  }, [period]);
  useEffect(() => setActive(null), [points, period, sample]);
  useEffect(() => {
    if (active == null) return;
    function outside(event) { if (!ref.current?.contains(event.target)) setActive(null); }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [active]);

  const bars = sample ? sampleValues.map(value => ({ value })) : points;
  const { width = 0, height = 0, left: minLeft = 0, right = 0, top = 0, bottom = 0, labelY = 0, offset = 0,
    charWidth = 0, minBar = 0, maxBar = 0, compact = false, radius = 0, stub = 0, fill = 0 } = geometry || {};
  const max = Math.ceil(Math.max(0, ...bars.map(bar => bar.value)));
  const scale = Math.max(1, max);
  const left = Math.max(minLeft, formatNumber(max).length * charWidth + offset);
  const plotWidth = Math.max(0, width - left - right);
  const { slot: step, bar: barWidth } = chartBand(plotWidth, bars.length, minBar, maxBar, fill);
  const selected = active == null ? null : bars[active];
  const x = index => left + step * index + (step - barWidth) / 2;
  const labelIndices = chartLabelIndices(period, bars.length, compact);
  const future = bar => period === 'year' && isFutureMonth(bar.date, today);
  const barHeight = bar => bar.value ? Math.max(stub, (bottom - top) * bar.value / scale) : stub;
  const y = value => bottom - (bottom - top) * value / scale;
  function select(event) {
    if (sample || !step) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const position = (event.clientX - bounds.left) * width / bounds.width;
    const vertical = (event.clientY - bounds.top) * height / bounds.height;
    if (position < left || position > width - right || vertical < top || vertical > bottom) { setActive(null); return; }
    const index = Math.max(0, Math.min(bars.length - 1, Math.floor((position - left) / step)));
    setActive(bars[index] && !future(bars[index]) ? index : null);
  }
  function keydown(event) {
    if (event.key === 'Escape') { setActive(null); return; }
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    setActive(index => {
      const next = index == null ? 0 : Math.max(0, Math.min(bars.length - 1, index + (event.key === 'ArrowRight' ? 1 : -1)));
      return bars[next] && !future(bars[next]) ? next : index;
    });
  }
  return <div className={`dashboard-bar-chart${sample ? ' is-sample' : ''}`} ref={ref}>
    {geometry && width > 0 && <svg viewBox={`0 0 ${width} ${height}`} role={sample ? undefined : 'img'}
      aria-hidden={sample || undefined} aria-label={sample ? undefined : summary} tabIndex={sample ? undefined : 0}
      onPointerDown={select} onPointerMove={event => { if (event.pointerType === 'mouse') select(event); }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') setActive(null); }} onKeyDown={keydown} onBlur={() => setActive(null)}>
      <line className="dashboard-chart-grid" x1={left} x2={left} y1={top} y2={bottom} />
      {(sample ? [0, max] : chartTicks(max)).map(tick => <g key={tick}>
        <line className="dashboard-chart-grid" x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} />
        {!sample && <text x={left - offset} y={y(tick) + offset} textAnchor="end">{formatNumber(tick)}</text>}
      </g>)}
      {bars.map((bar, index) => {
        const height = barHeight(bar);
        const label = labelIndices.has(index) && !sample ? shortLabel(bar.date, period) : '';
        const halfLabel = label.length * charWidth / 2;
        const labelX = Math.max(halfLabel, Math.min(width - halfLabel, x(index) + barWidth / 2));
        return <g key={bar.date || index}>
          {!future(bar) && <rect className={`dashboard-chart-bar${!bar.value ? ' is-zero' : ''}${index === active ? ' is-active' : ''}`}
            x={x(index)} y={bottom - height} width={barWidth} height={height} rx={radius} />}
          {label && <text className={future(bar) ? 'dashboard-chart-future' : 'dashboard-chart-x-label'} x={labelX}
            y={labelY}
            textAnchor="middle">{label}</text>}
        </g>;
      })}
    </svg>}
    {!sample && selected && <div className="dashboard-chart-tooltip" role="status"
      style={{ '--dashboard-tooltip-position': `${(x(active) + barWidth / 2) / width * 100}%`,
        '--dashboard-tooltip-y': `${bottom - barHeight(selected)}px` }}>
      {formatVisitDate(selected.date, period === 'year' ? { month: 'long', year: 'numeric' } : { day: 'numeric', month: 'short', year: 'numeric' })}
      {' · '}{formatNumber(selected.value)} {selected.value === 1 ? 'visit' : 'visits'}
    </div>}
  </div>;
}
