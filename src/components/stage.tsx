// Small SVG building blocks for lesson walkthrough stages (viewBox 640 x 360).
// Everything fades and moves with CSS transitions (see .stage rules in globals.css).

import type { ReactNode } from "react";

export const C = {
  accent: "var(--a-500)",
  accentSoft: "var(--a-100)",
  teal: "var(--a-2)",
  tealSoft: "#ccfbf1",
  ink: "var(--n-800)",
  muted: "var(--n-500)",
  line: "var(--n-300)",
  paper: "#fffdf8",
  red: "#e11d48",
  redSoft: "#ffe4e6",
  green: "#059669",
  greenSoft: "#d1fae5",
  sky: "#0284c7",
  skySoft: "#e0f2fe",
  amber: "#d97706",
  amberSoft: "#fef3c7",
};

export function Show({ when, children, delay = 0 }: { when: boolean; children: ReactNode; delay?: number }) {
  return (
    <g
      className="st-fade"
      style={{ opacity: when ? 1 : 0, transitionDelay: when ? `${delay}ms` : "0ms" }}
      aria-hidden={!when}
    >
      {children}
    </g>
  );
}

export function Box({
  x,
  y,
  w = 120,
  h = 56,
  label,
  sub,
  fill = C.paper,
  stroke = C.line,
  active = false,
  icon,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label: string;
  sub?: string;
  fill?: string;
  stroke?: string;
  active?: boolean;
  icon?: string;
}) {
  return (
    <g className="st-move" style={{ transform: `translate(${x}px, ${y}px)` }}>
      {active && (
        <rect
          x={-5}
          y={-5}
          width={w + 10}
          height={h + 10}
          rx={16}
          fill="none"
          stroke={C.accent}
          strokeWidth={2}
          className="st-pulse"
        />
      )}
      <rect
        width={w}
        height={h}
        rx={12}
        fill={fill}
        stroke={active ? C.accent : stroke}
        strokeWidth={active ? 2 : 1.5}
      />
      <text x={w / 2} y={sub ? h / 2 - 3 : h / 2 + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill={C.ink}>
        {icon ? `${icon} ` : ""}
        {label}
      </text>
      {sub && (
        <text x={w / 2} y={h / 2 + 14} textAnchor="middle" fontSize={11} fill={C.muted}>
          {sub}
        </text>
      )}
    </g>
  );
}

/** An arrow from a to b. With `flow`, little dots stream along it. */
export function Arrow({
  a,
  b,
  color = C.muted,
  flow = false,
  dashed = false,
  label,
  curve = 0,
  width = 2,
}: {
  a: [number, number];
  b: [number, number];
  color?: string;
  flow?: boolean;
  dashed?: boolean;
  label?: string;
  curve?: number;
  width?: number;
}) {
  const mx = (a[0] + b[0]) / 2;
  const my = (a[1] + b[1]) / 2;
  // perpendicular offset for a curved arrow
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const cx = mx - (dy / len) * curve;
  const cy = my + (dx / len) * curve;
  const d = `M${a[0]},${a[1]} Q${cx},${cy} ${b[0]},${b[1]}`;
  // arrowhead direction from control point to end
  const ang = Math.atan2(b[1] - cy, b[0] - cx);
  const head = (o: number) => `${b[0] - 9 * Math.cos(ang + o)},${b[1] - 9 * Math.sin(ang + o)}`;
  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeDasharray={dashed ? "5 5" : undefined}
        strokeLinecap="round"
      />
      <polygon points={`${b[0]},${b[1]} ${head(0.45)} ${head(-0.45)}`} fill={color} />
      {flow && (
        <path
          d={d}
          fill="none"
          stroke={color}
          strokeWidth={width + 3}
          strokeLinecap="round"
          strokeDasharray="1 16"
          className="st-flow"
          opacity={0.85}
        />
      )}
      {label && (
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize={11.5} fill={C.muted} fontWeight={500}>
          {label}
        </text>
      )}
    </g>
  );
}

export function Label({
  x,
  y,
  children,
  size = 12,
  color = C.muted,
  anchor = "middle",
  weight = 500,
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  color?: string;
  anchor?: "start" | "middle" | "end";
  weight?: number;
}) {
  return (
    <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={color} fontWeight={weight}>
      {children}
    </text>
  );
}

/** A small rounded tag, e.g. a number travelling along a wire. */
export function Tag({
  x,
  y,
  text,
  fill = C.accentSoft,
  color = C.ink,
}: {
  x: number;
  y: number;
  text: string;
  fill?: string;
  color?: string;
}) {
  const w = Math.max(28, text.length * 7.2 + 14);
  return (
    <g className="st-move" style={{ transform: `translate(${x - w / 2}px, ${y - 11}px)` }}>
      <rect width={w} height={22} rx={11} fill={fill} />
      <text
        x={w / 2}
        y={15}
        textAnchor="middle"
        fontSize={11.5}
        fontWeight={600}
        fill={color}
        fontFamily="var(--font-geist-mono)"
      >
        {text}
      </text>
    </g>
  );
}
