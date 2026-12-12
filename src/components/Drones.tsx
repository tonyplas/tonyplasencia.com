import type { CSSProperties } from "react";

// The skyline and its moving foreground share the same coordinate system.
const flight = [
  [212, 22, 0.83, 135, 84],
  [387, -47, 0.68, 187, -63],
  [515, 3, 1.16, 194, 52],
  [691, -39, 0.83, 163, -65],
  [781, 39, 0.7, 101, 53],
  [947, -14, 1.08, 148, 69],
  [1254, 11, 0.88, 142, -103],
];
// Keep all seven silhouettes inside the narrow center crop on phones.
const compact = [
  [450, 14],
  [529, -46],
  [566, 40],
  [663, -29],
  [764, 29],
  [866, -17],
  [980, 10],
];
const daylight = [
  [285, 47, 0.57, 0, 66],
  [545, 36, 0.62, 0, -63],
  [905, 39, 0.75, 0, 61],
  [1248, 28, 0.45, 0, -43],
];

export default function Drones({ terminal }: { terminal: boolean }) {
  return (
    <g className="airspace">
      <defs>
        <linearGradient id="shaft" x2="0" y2="1">
          <stop stopColor="#afffe0" stopOpacity=".84" />
          <stop offset=".16" stopColor="#44ffad" stopOpacity=".48" />
          <stop offset=".7" stopColor="#23ff9e" stopOpacity=".17" />
          <stop offset="1" stopColor="#3dffae" stopOpacity=".04" />
        </linearGradient>
        <radialGradient id="pool">
          <stop stopColor="#b4ffdc" stopOpacity=".63" />
          <stop offset="1" stopColor="#4cfdb0" stopOpacity="0" />
        </radialGradient>
        <g id="airframe" stroke="var(--rotor)" strokeLinejoin="round">
          <path
            d="M-24-6h5l2 6 9 1 1 4-14-3ZM24-6h-5l-2 6-9 1-1 4 14-3Z"
            fill="var(--hull)"
            strokeWidth="1.7"
          />
          <g strokeLinecap="round">
            <path d="M-35-7h26M9-7h26" strokeWidth="2" />
            <path d="M-30-9h18M13-9h17" strokeWidth=".8" opacity=".7" />
          </g>
          <path
            d="M-13-2-6-6H6l7 4-5 9H-8Z"
            strokeWidth="1.6"
            fill="var(--hull)"
          />
          <path d="m-6 4-3 7h-5m20-7 3 7h5" strokeWidth="1.6" />
          <path d="M-10-1H10L6 2H-6Z" fill="var(--rotor)" stroke="none" />
          <circle cy="7" r="3.4" fill="var(--lamp)" stroke="var(--hull)" />
          <circle cx="-21" cy="-3" r="2.2" stroke="none" fill="#ff6946" />
          <circle cx="21" cy="-3" r="2.2" stroke="none" fill="var(--lamp)" />
        </g>
      </defs>
      {(terminal ? flight : daylight).map(([x, y, size, height, drift], i) => (
        <g
          key={x}
          className="drone"
          transform={`translate(${x} ${y})`}
          style={
            terminal
              ? ({
                  "--compact-x": compact[i][0] + "px",
                  "--compact-y": compact[i][1] + "px",
                } as CSSProperties)
              : undefined
          }
        >
          <g
            className="drift"
            style={
              {
                "--drift": drift + "px",
                "--pace": 10 + (i % 4) * 3 + "s",
                "--phase": -i * 4.23 + "s",
              } as CSSProperties
            }
          >
            <g className="hovercraft">
              {terminal && (
                <g transform={`translate(0 ${size * 7})`}>
                  <g className="shaft">
                    <path
                      d={`M-1 0H1L${height * 0.17} ${height}H${-height * 0.17}Z`}
                      fill="url(#shaft)"
                    />
                    <ellipse
                      cy={height}
                      rx={height * 0.2}
                      ry="6"
                      fill="url(#pool)"
                    />
                  </g>
                  <circle r={17 * size} fill="url(#pool)" />
                </g>
              )}
              <use href="#airframe" transform={`scale(${size})`} />
            </g>
          </g>
        </g>
      ))}
    </g>
  );
}

export function TerminalSky() {
  return (
    <g className="terminal-sky">
      <defs>
        <pattern
          id="survey"
          width="80"
          height="80"
          patternUnits="userSpaceOnUse"
        >
          <path d="M0 80V0H80" stroke="#6efab5" opacity=".18" />
          <path
            d="M0 5V0H5m70 0h5v5M0 75v5h5m70 0h5v-5"
            stroke="#78ffc3"
            opacity=".5"
          />
        </pattern>
        <radialGradient id="aura">
          <stop stopColor="#41ffad" stopOpacity=".42" />
          <stop offset="1" stopColor="#10e887" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="eclipse" x2=".25" y2="1">
          <stop stopColor="#102522" />
          <stop offset="1" stopColor="#0e5441" />
        </linearGradient>
      </defs>
      <path fill="url(#survey)" d="M0-86h1440v274H0z" />
      <circle fill="url(#aura)" cx="633" cy="73" r="145" />
      <circle
        cx="633"
        cy="73"
        r="59"
        fill="url(#eclipse)"
        stroke="#a2ffce"
        strokeWidth="1.6"
      />
      <path d="M636 14A59 59 0 1 0 692 74 55 55 0 0 1 636 14Z" fill="#acffd8" />
      <circle
        cx="633"
        cy="73"
        r="67"
        stroke="#4ff7a5"
        strokeWidth="1.9"
        strokeDasharray="1 6"
        opacity=".54"
      />
      <path
        d="M526 89h236M544 94h73m40 13h36m-177 7h227"
        stroke="#82ffce"
        strokeWidth="1.2"
        opacity=".33"
      />
      {Array.from({ length: 93 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 127) % 1440}
          cy={((i * i * 17 + i * 29) % 165) - 76}
          r={i % 4 === 0 ? 1.5 : 0.85}
          fill="#8affbf"
          opacity={0.18 + (i % 5) * 0.125}
        />
      ))}
    </g>
  );
}
