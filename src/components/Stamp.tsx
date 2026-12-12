type Scene = "car" | "cards" | "terminal" | "moon";
const inks = {
  car: "#a63e24",
  cards: "#155349",
  terminal: "#433873",
  moon: "#17385a",
};
const perforation =
  "M0 0" +
  [
    "h3a3 3 0 0 0 6 0h3".repeat(24),
    "v3a3 3 0 0 0 0 6v3".repeat(17),
    "h-3a3 3 0 0 0 -6 0h-3".repeat(24),
    "v-3a3 3 0 0 0 0 -6v-3".repeat(17),
  ].join("") +
  "Z";

export default function Stamp({
  scene,
  year,
  company,
}: {
  scene: Scene;
  year: string;
  company: string;
}) {
  const ink = inks[scene];
  return (
    <svg viewBox="0 0 288 204" aria-hidden="true">
      <path fill="#fffdf4" d={perforation} />
      <rect x="11" y="11" width="266" height="182" fill={ink} />
      <svg
        x="14"
        y="14"
        width="260"
        height="142"
        style={{ overflow: "hidden" }}
        viewBox="0 0 260 142"
      >
        {scene === "car" ? (
          <Drive />
        ) : scene === "cards" ? (
          <Assets />
        ) : scene === "terminal" ? (
          <Agent />
        ) : (
          <Orbit />
        )}
      </svg>
      <g fill="#fff8e2" fontWeight="590" letterSpacing=".4">
        <text x="21" y="181" fontSize={scene === "cards" ? 17 : 19}>
          {company}
        </text>
        <text
          x="265"
          y="181"
          fontSize="18"
          textAnchor="end"
          fontVariant="tabular-nums"
        >
          {year}
        </text>
      </g>
    </svg>
  );
}
function Drive() {
  return (
    <g>
      <rect width="260" height="142" fill="#ffc17e" />
      <circle cx="170" cy="42" r="34" fill="#fff1bd" />
      <path
        d="M0 23h72m-47 6h62m105-7h63m-34 4h40m-178 24h54m16-5h-35"
        stroke="#fff2c2"
        strokeWidth="2.5"
      />
      <path
        d="M0 72 33 51 62 63 99 58 132 69 181 55 214 59 260 40V96H0Z"
        fill="#e48c5a"
      />
      <path
        d="M0 80 39 74 101 75 144 84 181 78 208 66 260 60V93H0Z"
        fill="#bc5640"
      />
      <path d="M0 91h260v19H0z" fill="#7baaaa" />
      <path
        d="M0 95h260m-191 6h48m55-3h62"
        stroke="#ffe59e"
        strokeWidth="1.8"
      />
      <g stroke="#ac3821" fill="none">
        <path
          d="M-2 61Q40 55 69 15Q125 99 181 42Q219 77 263 69"
          strokeWidth="1.9"
        />
        <path d="M0 65 260 81" strokeWidth="4" />
        <path d="M65 94V14M73 94V14M178 92V40M184 92V40" strokeWidth="3.2" />
        <path
          d="M65 20h8m-8 10h8m-8 10h8m-8 10h8m-8 10h8m-8 14h8m-8 10h8m105-41h6m-6 9h6m-6 9h6m-6 9h6m-6 12h6"
          strokeWidth="2"
        />
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d={
              "M" +
              (77 + i * 6.5) +
              " " +
              (27 + 7.98 * i - 0.477 * i * i) +
              "V" +
              (70 + i * 0.4)
            }
            strokeWidth=".9"
          />
        ))}
      </g>
      <path
        d="M0 38l22 15 4 14 17-2 19 24 21 8h35l8 8H0Zm260-13-20 2-9 28-14 5-14 29-19 5v11h76Z"
        fill="#34475a"
      />
      <path
        d="M0 62 39 91 57 95 77 104H0Zm260-11-22 15-13 22-37 17h72Z"
        fill="#202f40"
      />
      <path d="M0 105h260v37H0z" fill="#9e4433" />
      <path
        d="M0 108h260m-232 19h38m132 0h44m-68 9h31"
        stroke="#ffb16e"
        strokeWidth="3"
      />
      <g fill="#172c3d">
        <path d="M0 106h20L30 34H26l-10 72zm240 0h7l-7-65h-4Z" />
        {[28, 238].map((x, i) => (
          <g
            key={x}
            transform={
              "translate(" +
              x +
              " " +
              (34 + i * 6) +
              ") scale(" +
              (i ? -0.74 : 1) +
              " .8)"
            }
          >
            <path d="M0 1Q-14-18-32 2q13-5 17 1l11-1Q-19 3-23 24q7-9 11-8l10-12Q-10 18-2 26L2 6q5 1 13 18Q17 8 7 3l19 6 6-1Q22-6 7-3L24-9l5 1Q17-23 1-6Q-5-22-18-21Z" />
          </g>
        ))}
      </g>
      <g data-motif="drive">
        <g fill="#172c3d">
          <ellipse cx="131" cy="126" rx="74" ry="5" opacity=".55" />
          <path d="M66 114l5-14 24-6 15-15q18-5 39 0l19 15 22 4 5 12v6H67Z" />
        </g>
        <path d="M69 103l27-7 17-15h34l21 15 22 4 2 8H68Z" fill="#336282" />
        <path d="M100 96l15-13h12v13zm31 0V83h15l17 13z" fill="#ffd38d" />
        <path d="M70 103h120M69 115h124" stroke="#ffdc91" strokeWidth="1.7" />
        <path d="M70 107h9" stroke="#ff7648" strokeWidth="4" />
        <path d="M183 104h10" stroke="#fff2cd" strokeWidth="5" />
        {[91, 169].map((x) => (
          <g key={x}>
            <circle cx={x} cy="116" r="12" fill="#142a3c" />
            <circle cx={x} cy="116" r="6.5" fill="#ffe6bc" />
            <circle cx={x} cy="116" r="3.5" fill="#445972" />
          </g>
        ))}
      </g>
    </g>
  );
}
function Assets() {
  return (
    <g>
      <rect width="260" height="142" fill="#81cbb0" />
      <path d="M0 92 95 40 165 68 260 18V142H0Z" fill="#449781" />
      <path d="M0 113 58 94 128 102 260 63V142H0Z" fill="#26665e" />
      <path
        d="M-10 62 62 24 110 32 205 11 280 58M-8 94 54 71 168 40 222 52 267 33M-11 134l61-12 69-17 84 17 62-25"
        stroke="#f4ffe0"
        strokeWidth="1.4"
        strokeDasharray="4 5"
        fill="none"
      />
      {[
        [-1, 76],
        [0, 130],
        [1, 184],
      ].map(([n, x]) => (
        <g
          key={x}
          data-motif={n === 0 ? "center" : n === 1 ? "right" : "left"}
          transform={
            "translate(" + x + " " + (n ? 78 : 65) + ") rotate(" + n * 17 + ")"
          }
        >
          <rect
            x="-38"
            y="-47"
            rx="4"
            width="82"
            height="106"
            fill="#113e40"
            opacity=".5"
          />
          <rect
            x="-41"
            y="-52"
            rx="4"
            width="82"
            height="105"
            fill="#fff6d8"
            stroke="#144945"
            strokeWidth="1.8"
          />
          <path fill={n === 1 ? "#e88c57" : "#80c3b0"} d="M-35-45h70v71h-70z" />
          <circle
            cx={n === 1 ? 14 : -9}
            cy="-23"
            r="14"
            fill={n === 1 ? "#ffe198" : "#ffd88a"}
          />
          <path d="M-35-4-7-16 7-10 35-28V26H-35z" fill="#399381" />
          <path d="M-35 9 9-7 22-2 35-8V26H-35Z" fill="#20595a" />
          <path d="M-35 9q10-7 17-1t18 3q17-6 35 3v12h-70Z" fill="#183c43" />
          <path d="M-7 16h21L4-19ZM-19 17H-6l-7-20Z" fill="#153f40" />
          <path
            d="M-30 35h29m-29 7h15m28-7h17m-17 7h17"
            stroke="#40897b"
            strokeWidth="3.5"
          />
        </g>
      ))}
      <g transform="translate(130 116)">
        <rect
          x="-35"
          y="-15"
          width="70"
          height="30"
          rx="15"
          fill="#133d40"
          stroke="#b8f0ca"
          strokeWidth="2"
        />
        <path
          d="m-11-6-9 6 9 6m14-15-6 18m14-15 9 6-9 6"
          stroke="#ffdda2"
          strokeLinecap="round"
          strokeWidth="3"
          fill="none"
        />
      </g>
      <path
        d="m22 11 3 9 9 3-9 3-3 9-3-9-9-3 9-3zm207 72 4 14 14 4-14 4-4 14-4-14-14-4 14-4z"
        fill="#fff8c7"
      />
      <circle cx="240" cy="28" r="4" fill="#fffdea" />
      <circle cx="14" cy="89" r="4" fill="#fffdea" />
    </g>
  );
}

function Stars() {
  return (
    <g fill="#fff3cd">
      {Array.from({ length: 50 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 67) % 260}
          cy={(i * 17 + i * i * 9) % 139}
          r={i % 5 === 0 ? 1.4 : 0.7}
        />
      ))}
      <path d="M31 19q1 10 9 10-8 0-9 10-1-10-9-10 8 0 9-10Zm186 26q1 10 9 10-8 0-9 10-1-10-9-10 8 0 9-10Zm-27-36 1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" />
    </g>
  );
}

function Agent() {
  return (
    <g>
      <rect width="260" height="142" fill="#574487" />
      <Stars />
      <path
        d="M0 82 48 60 60 69 138 64 181 83 219 70 260 41V142H0Z"
        fill="#b883b0"
      />
      <path
        d="M0 98 26 83 47 90 78 77 188 107 224 85 234 87 260 70V142H0Z"
        fill="#372e67"
      />
      <path d="M0 107h260v35H0z" fill="#251e4c" />
      <path
        d="M0 112h260M0 120h260M0 133h260M50 107l-55 35m84-35-42 35m77-35-17 35m112-35 55 35m-84-35 42 35m-77-35 17 35"
        fill="none"
        stroke="#796aaa"
        strokeWidth="1.6"
      />
      <g stroke="#231d46" strokeWidth="2">
        <path
          d="M55 28Q56 20 75 12h117q12 0 12 10v65l-18 21H55Z"
          fill="#a3a4ce"
        />
        <rect x="54" y="20" width="133" height="89" rx="9" fill="#f4e5cf" />
        <rect x="64" y="29" width="113" height="62" rx="7" fill="#222046" />
        <path d="M63 99h26m3 0h5m3 0h5" strokeWidth="3" />
        <circle cx="169" cy="99" r="3.4" stroke="none" fill="#e5694a" />
        <path d="M52 113h135l9 15v5H42v-5Z" fill="#ddcfec" />
        <path d="M42 128h154M55 118h128m-132 5h136" strokeWidth="2.8" />
        <path d="M61 120h119" strokeDasharray="2 7" strokeWidth="8" />
      </g>
      <path
        d="m74 42 7 6-7 6m12 0h11"
        stroke="#ffdaa3"
        strokeWidth="3"
        fill="none"
      />
      <path
        data-motif="trade"
        pathLength="1"
        d="m77 82 18-12 7 6 20-17 9 5 23-23m-13 0h13v13"
        stroke="#9bf2cd"
        strokeWidth="3.3"
        fill="none"
      />
      <path
        d="M158 73h28l10-10h21q9 0 9 9v10q0 9-9 9h-59q-8 0-8-9t8-9"
        fill="#ffbf85"
        stroke="#372e67"
        strokeWidth="2"
      />
      <path
        d="M170 82h4m11 0h4m11 0h4"
        stroke="#372e67"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </g>
  );
}

function Orbit() {
  return (
    <g>
      <rect width="260" height="142" fill="#193155" />
      <Stars />
      <circle cx="138" cy="54" r="49" fill="#245283" />
      <circle cx="138" cy="54" r="41" fill="#508caa" />
      <circle cx="138" cy="54" r="34" fill="#fff2b1" />
      <path
        d="M104 50h68m-65-8h35m-21 21h50m-63 6h40"
        strokeWidth="3"
        stroke="#ffce79"
        opacity=".7"
      />
      <circle cx="156" cy="42" r="6" fill="#ffce79" opacity=".7" />
      <circle cx="123" cy="56" r="4" fill="#ffce79" opacity=".8" />
      <path
        d="M-20 146Q128-2 282 146"
        fill="#235984"
        stroke="#94d5d0"
        strokeWidth="4"
      />
      <g stroke="#69adbe" strokeWidth="1.4" fill="none">
        <path d="M13 142Q132 44 245 142M70 142Q130 20 185 142M130 70v75M43 97q77 33 169-1M12 123q106 33 240 0M80 81q49 17 97-1" />
      </g>
      <g fill="none" stroke="#ffca86" strokeWidth="2.6">
        <path
          data-motif="route"
          pathLength="1"
          d="M40 117Q49-44 171 105M171 105Q234-9 229 120"
        />
        <path
          d="M42 117Q4 29 93 103M96 106Q192-65 229 120"
          strokeWidth="1.6"
          strokeDasharray="4 4"
        />
      </g>
      {[
        [40, 117],
        [171, 105],
        [229, 120],
        [94, 104],
      ].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="9.5" fill="#ffe9ab" opacity=".27" />
          <circle
            cx={x}
            cy={y}
            r="5"
            fill="#f9804c"
            stroke="#fff1c2"
            strokeWidth="2"
          />
        </g>
      ))}
    </g>
  );
}
