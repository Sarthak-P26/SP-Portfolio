import React, { useEffect, useId, useRef, useState } from 'react';
import { chartLabelIndices, formatVisitDate, isFutureMonth, MONTH_LABELS } from './visitorAnalytics.js';
import { formatNumber } from './widgetState.js';

const width = 1000;
const left = 56;
const right = 18;

function shortLabel(date, period) {
  if (period === 'year') return MONTH_LABELS[Number(date.slice(5, 7)) - 1];
  if (period === '7') return formatVisitDate(date, { weekday: 'short' });
  return formatVisitDate(date, { day: 'numeric', month: 'short' });
}

function curve(points) {
  if (!points.length) return '';
  // Visitor buckets are discrete counts; straight segments avoid implying
  // intermediate values that the underlying daily/monthly data does not have.
  return points.map((point, index) => `${index ? 'L' : 'M'} ${point.x} ${point.y}`).join(' ');
}

export default function VisitorArea({ points, period, today, summary }) {
  const [active, setActive] = useState(null);
  const [dimensions, setDimensions] = useState({ width: 1000, height: 360, labelSize: 14 });
  const chartRef = useRef(null);
  const unique = useId().replaceAll(':', '');
  useEffect(() => {
    const element = chartRef.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(([entry]) => {
      const measuredWidth = entry.contentRect.width;
      const nextHeight = entry.contentRect.height / Math.max(1, measuredWidth) * width;
      const labelPixels = Number.parseFloat(getComputedStyle(element).getPropertyValue('--dashboard-chart-label-size')) || 14;
      if (Number.isFinite(nextHeight) && nextHeight > 0) setDimensions({
        width: measuredWidth,
        height: Math.round(nextHeight),
        labelSize: labelPixels * width / Math.max(1, measuredWidth)
      });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const height = dimensions.height;
  const scale = width / Math.max(1, dimensions.width);
  const top = Math.max(28, height * 0.1);
  const bottom = height - Math.max(48, height * 0.13);
  const values = points;
  const future = point => period === 'year' && isFutureMonth(point.date, today);
  const max = Math.max(1, ...values.map(point => point.value));
  const chartLeft = left + formatNumber(max).length * dimensions.labelSize * 0.62 + 12 * scale;
  const plotWidth = width - chartLeft - right;
  const x = index => values.length < 2 ? chartLeft + plotWidth / 2 : chartLeft + index * plotWidth / (values.length - 1);
  const y = value => bottom - value / max * (bottom - top);
  const plotted = values.map((point, index) => ({ x: x(index), y: y(point.value), ...point }));
  const visiblePoints = plotted.filter(point => !future(point));
  const linePath = curve(visiblePoints);
  const areaPath = linePath ? `${linePath} L ${visiblePoints.at(-1).x} ${bottom} L ${visiblePoints[0].x} ${bottom} Z` : '';
  const labels = chartLabelIndices(period, values.length, values.length > 14 || dimensions.width < 600);
  const selected = active == null ? null : values[active];
  const label = selected ? (period === 'year' ? formatVisitDate(selected.date, { month: 'long', year: 'numeric' }) : formatVisitDate(selected.date, { day: 'numeric', month: 'short', year: 'numeric' })) : '';
  function select(event) {
    if (!values.length) return;
    const box = event.currentTarget.getBoundingClientRect();
    const valueX = (event.clientX - box.left) / box.width * width;
    if (valueX < chartLeft || valueX > width - right) { setActive(null); return; }
    const index = Math.max(0, Math.min(values.length - 1, Math.round((valueX - chartLeft) / plotWidth * (values.length - 1))));
    setActive(future(values[index]) ? null : index);
  }
  function keydown(event) {
    if (event.key === 'Escape') { setActive(null); return; }
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    setActive(index => {
      const next = index == null ? 0 : Math.max(0, Math.min(values.length - 1, index + (event.key === 'ArrowRight' ? 1 : -1)));
      return future(values[next]) ? index : next;
    });
  }
  const dataMax = Math.max(0, ...values.map(point => point.value));
  const ticks = dataMax === 0 ? [0] : dataMax < 2 ? [dataMax, 0] : [dataMax, Math.round(dataMax / 2), 0];
  return <div ref={chartRef} className="dashboard-visitor-chart">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={summary} tabIndex={0}
      onPointerDown={select} onPointerMove={event => { if (event.pointerType === 'mouse') select(event); }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') setActive(null); }} onKeyDown={keydown} onBlur={() => setActive(null)}>
      <defs><linearGradient id={`visitor-fill-${unique}`} x1="0" x2="0" y1="0" y2="1">
        <stop offset="0%" stopColor="var(--dashboard-accent)" stopOpacity=".16" />
        <stop offset="100%" stopColor="var(--dashboard-accent)" stopOpacity="0" />
      </linearGradient></defs>
      {ticks.map((tick, index) => {
        const lineY = y(tick);
        return <g key={`${tick}-${index}`}>
          <line className="dashboard-chart-grid" x1={chartLeft} x2={width - right} y1={lineY} y2={lineY}
            strokeDasharray={`${4 * scale} ${6 * scale}`} strokeWidth={scale} />
          <text className="dashboard-chart-y-label" style={{ fontSize: dimensions.labelSize }} x={chartLeft - 10} y={lineY + 5 * scale} textAnchor="end">{formatNumber(tick)}</text>
        </g>;
      })}
      <g>
        {areaPath && <path d={areaPath} fill={`url(#visitor-fill-${unique})`} />}
        {linePath && <path className="dashboard-visitor-line" d={linePath} style={{ strokeWidth: 3 * scale }} />}
        {visiblePoints.map((point, index) => <circle key={index} className="dashboard-area-dot" cx={point.x} cy={point.y}
          r={(index === active ? 7 : point.value > 0 ? 5 : 3.5) * scale} style={{ strokeWidth: 1.5 * scale }} />)}
      </g>
      {active != null && selected && <><line className="dashboard-area-cursor" x1={x(active)} x2={x(active)} y1={top} y2={bottom} strokeDasharray={`${4 * scale} ${4 * scale}`} style={{ strokeWidth: 1.5 * scale }} /><circle className="dashboard-area-active-dot" cx={x(active)} cy={y(selected.value)} r={7 * scale} style={{ strokeWidth: 2.5 * scale }} /></>}
    </svg>
    <div className="dashboard-chart-axis-labels" aria-hidden="true">
      {values.map((point, index) => labels.has(index) && point.date && <span key={`label-${point.date}`} className={future(point) ? 'dashboard-chart-future' : ''}
        style={{ left: `${x(index) / width * 100}%` }}>{shortLabel(point.date, period)}</span>)}
    </div>
    {selected && <div className="dashboard-chart-tooltip" role="status">{label} · {formatNumber(selected.value)} {selected.value === 1 ? 'visit' : 'visits'}</div>}
  </div>;
}
