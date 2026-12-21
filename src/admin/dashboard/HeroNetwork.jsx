import React, { useEffect, useRef, useState } from 'react';

const nodes = [
  [222, 72], [246, 128], [269, 43], [286, 169], [310, 91], [329, 132],
  [351, 55], [372, 106], [394, 161], [414, 69], [436, 124], [458, 48],
  [478, 91], [492, 151], [340, 190], [254, 193], [451, 188], [388, 35],
  [233, 34], [276, 213], [302, 25], [325, 180], [362, 204], [401, 28],
  [427, 205], [468, 174], [499, 36], [299, 59], [443, 82], [376, 78]
];

const edges = nodes.flatMap(([x, y], index) => {
  const nearby = nodes.slice(index + 1).map(([nextX, nextY], offset) => ({
    index: index + 1 + offset,
    distance: Math.hypot(nextX - x, nextY - y)
  })).filter(edge => edge.distance < 88).sort((a, b) => a.distance - b.distance).slice(0, 2);
  return nearby.map(edge => [index, edge.index]);
});

export default function HeroNetwork() {
  const visual = useRef(null);
  const [pointer, setPointer] = useState(null);
  useEffect(() => {
    const element = visual.current;
    const surface = element?.parentElement;
    if (!element || !surface) return undefined;
    function move(event) {
      const rect = element.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * 520;
      const y = (event.clientY - rect.top) / rect.height * 240;
      if (x < 140 || x > 520 || y < 0 || y > 240) { setPointer(null); return; }
      setPointer({ x, y });
    }
    function leave() { setPointer(null); }
    surface.addEventListener('pointermove', move);
    surface.addEventListener('pointerleave', leave);
    return () => {
      surface.removeEventListener('pointermove', move);
      surface.removeEventListener('pointerleave', leave);
    };
  }, []);
  const pointerLinks = pointer ? nodes.map(([x, y], index) => ({ index, distance: Math.hypot(pointer.x - x, pointer.y - y) }))
    .filter(node => node.distance < 160).sort((a, b) => a.distance - b.distance).slice(0, 4) : [];

  return <svg ref={visual} className="dashboard-hero-network" viewBox="0 0 520 240" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="hero-network-dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.15" fill="var(--dashboard-accent)" fillOpacity=".22" /></pattern>
      <linearGradient id="hero-network-wash" x1="0" x2="1"><stop stopColor="var(--dashboard-accent-soft)" stopOpacity="0" /><stop offset=".52" stopColor="var(--dashboard-accent-soft)" stopOpacity=".7" /><stop offset="1" stopColor="var(--dashboard-accent-soft)" stopOpacity="0" /></linearGradient>
      <linearGradient id="hero-network-flow" x1="0" x2="1"><stop stopColor="var(--dashboard-accent)" stopOpacity=".12" /><stop offset=".45" stopColor="var(--dashboard-accent)" /><stop offset="1" stopColor="var(--dashboard-accent-hover)" stopOpacity=".4" /></linearGradient>
    </defs>
    <rect width="520" height="240" fill="url(#hero-network-dots)" />
    <rect x="100" width="145" height="240" fill="url(#hero-network-wash)" />
    <path className="dashboard-network-divider" d="M244 0 V240" />
    <g className="dashboard-network-lines">{edges.map(([start, end]) => <line key={`${start}-${end}`} className={start >= 16 || end >= 16 ? 'is-phone-sparse' : ''} x1={nodes[start][0]} y1={nodes[start][1]} x2={nodes[end][0]} y2={nodes[end][1]} />)}</g>
    <path className="dashboard-network-flow" pathLength="1000" d="M 218 138 C 258 126, 279 56, 318 72 S 364 164, 405 128 S 455 43, 510 78" />
    <g className="dashboard-network-pointer-links">{pointerLinks.map(({ index }) => <line key={index} className={index >= 16 ? 'is-phone-sparse' : ''} x1={pointer.x} y1={pointer.y} x2={nodes[index][0]} y2={nodes[index][1]} />)}</g>
    <g className="dashboard-network-nodes">{nodes.map(([x, y], index) => <circle key={index} className={index >= 16 ? 'is-phone-sparse' : ''} cx={x} cy={y} r={index % 4 === 0 ? 3.6 : 2.8} />)}</g>
    {pointer && pointerLinks.length > 0 && <circle className="dashboard-network-pointer" cx={pointer.x} cy={pointer.y} r="3.3" />}
  </svg>;
}
