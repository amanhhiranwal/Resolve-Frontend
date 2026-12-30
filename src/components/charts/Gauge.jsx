import { useEffect, useState } from 'react';
import s from './Gauge.module.css';

// A speedometer for a percentage. The needle is one of the brand's construction beams.
const CENTER = 130;
const RADIUS = 92;
const SWEEP = 240; // degrees from 0% to 100%, with the gap at the bottom
const TICKS = [0, 20, 40, 60, 80, 100];
const HOLES = [24, 38, 52, 66];

const angleOf = (percent) => (percent / 100) * SWEEP - SWEEP / 2; // 0 points straight up
function pointAt(percent, radius) {
  const radians = ((angleOf(percent) - 90) * Math.PI) / 180;
  return [CENTER + radius * Math.cos(radians), CENTER + radius * Math.sin(radians)];
}
function arc(to) {
  const [x1, y1] = pointAt(0, RADIUS);
  const [x2, y2] = pointAt(to, RADIUS);
  return `M${x1} ${y1} A${RADIUS} ${RADIUS} 0 ${(to / 100) * SWEEP > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

// `percent` may be null, for when there is nothing to measure yet.
export default function Gauge({ percent, title, detail }) {
  const value = percent ?? 0;
  const [shown, setShown] = useState(0); // starts at 0 so the needle swings up to its value
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(value));
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <figure className={s.gauge}>
      <svg viewBox="0 0 260 224" role="img" aria-label={`${title}: ${percent == null ? 'nothing to measure yet' : `${percent}%`}`}>
        <path className={s.track} d={arc(100)} />
        {value > 0 && <path className={value === 100 ? s.full : s.fill} d={arc(value)} />}
        {TICKS.map((t) => {
          const [x, y] = pointAt(t, RADIUS + 24);
          return <text key={t} className={s.tick} x={x} y={y}>{t}</text>;
        })}
        <g className={s.needle} style={{ transform: `rotate(${angleOf(shown)}deg)` }}>
          <rect x={CENTER - 7} y={CENTER - 76} width="14" height="84" rx="7" />
          {HOLES.map((h) => <circle key={h} className={s.hole} cx={CENTER} cy={CENTER - h} r="2.6" />)}
        </g>
        <circle cx={CENTER} cy={CENTER} r="13" />
        <circle className={s.hole} cx={CENTER} cy={CENTER} r="4.5" />
        <text className={s.value} x={CENTER} y="204">{percent == null ? '–' : `${percent}%`}</text>
      </svg>
      <figcaption><strong>{title}</strong>{detail && <span>{detail}</span>}</figcaption>
    </figure>
  );
}
