const pictures = {
  car: Drive,
  cafe: Lunch,
  house: House,
  cards: Assets,
  terminal: Agent,
  moon: Orbit,
};
type Scene = keyof typeof pictures;
const inks = {
  car: "#a63e24",
  cafe: "#8d372e",
  house: "#28506d",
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
  const Picture = pictures[scene];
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
        <Picture />
      </svg>
      <g fill="#fff8e2" fontWeight="590" letterSpacing=".4">
        <text x="21" y="181" fontSize={scene === "cards" ? 18 : 21}>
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

function Lunch() {
  return (
    <g>
      <rect width="260" height="142" fill="#22515b" />
      <path d="M0 23h260v24L0 92Z" fill="#173846" />
      <path d="M0 39h260v51L0 109Z" fill="#41827e" />
      <path
        d="M0 102 73 39h16l-78 68Zm10 4 85-67h6l-82 68ZM154 101l75-62h38l-84 68Z"
        fill="#6aada0"
      />
      <path d="M18 24v85m195 0V22" stroke="#153949" strokeWidth="8" />
      <path d="M0 107h260v35H0Z" fill="#ec9754" />
      <path d="M0 108h260M3 131h45m167 5h36" stroke="#ffdb93" strokeWidth="4" />
      <ellipse cx="119" cy="124" rx="94" ry="8" fill="#af5137" />
      <path
        d="M0 6h260v25Q247 50 234 32Q221 50 208 32Q195 50 182 32Q169 50 156 32Q143 50 130 32Q117 50 104 32Q91 50 78 32Q65 50 52 32Q39 50 26 32Q13 50 0 32Z"
        fill="#102f41"
        opacity=".6"
      />
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i} transform={"translate(" + i * 26 + " 0)"}>
          <path
            d="M0 0h26v25Q13 44 0 25Z"
            fill={i % 2 ? "#f7cc89" : "#a83225"}
          />
          <path d="M0 0h26v19H0Z" fill={i % 2 ? "#fff1cc" : "#ef5a35"} />
        </g>
      ))}
      <g fill="#ffe9b5">
        <path d="m40 43 2 7 8 3-8 2-2 8-3-8-8-2 8-3ZM200 57l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" />
      </g>
      <path
        d="M232 94Q208 87 217 69Q231 73 232 89Q222 48 244 46Q252 62 236 86Q246 67 262 74Q254 93 232 94Z"
        fill="#183e43"
      />
      <path
        d="M232 96Q215 96 209 80Q219 77 232 93Q229 72 241 63Q244 77 235 92Q245 80 257 84Q249 97 232 96Z"
        fill="#8abe71"
      />
      <path d="M217 93h32l-4 22h-24Z" fill="#b14229" />
      <path d="M217 93h21l-2 22h-15Z" fill="#ff7648" />
      <path d="M215 93h36" stroke="#ffe7ae" strokeWidth="4" />
      <g stroke="#542e27" strokeLinejoin="round" strokeWidth="2.7">
        <path
          d="M77 62V50c0-17 32-17 32 0v12"
          fill="none"
          stroke="#ffc67a"
          strokeWidth="6"
        />
        <path d="M44 51h87l5 70H41Z" fill="#c97a3f" />
        <path d="M44 51h72l2 70H41Z" fill="#ffda89" />
        <path
          d="m128 59 1 52-10 9"
          fill="none"
          stroke="#99502d"
          strokeWidth="1.9"
        />
        <path
          d="M61 60V49c0-21 36-21 36 0v11"
          fill="none"
          stroke="#ad552c"
          strokeWidth="5"
        />
      </g>
      <circle cx="79" cy="89" r="21" fill="#d4442c" />
      <path
        d="M79 101Q57 85 70 80Q75 79 79 85Q83 79 88 80Q101 85 79 101Z"
        fill="#fff2c7"
      />
      <g stroke="#fff5ce" fill="none" strokeWidth="3.8" strokeLinecap="round">
        <path data-motif="steam" d="M158 64c7-10-12-8-2-22" />
        <path data-motif="steam" d="M174 62c5-7-9-10 0-18" />
      </g>
      <g stroke="#143845" strokeWidth="2.5" strokeLinejoin="round">
        <path d="M141 78h48l-6 48h-36Z" fill="#ffedc6" />
        <path d="M142 86h46l-3 29h-40Z" fill="#138274" />
        <path d="M138 80v-6h4l2-6h42l2 6h4v6Z" fill="#fff4de" />
      </g>
      <path d="M157 104q1-13 15-12 1 14-15 15m1-1 13-13" fill="#ffe2a2" />
    </g>
  );
}
function House() {
  return (
    <g>
      <rect width="260" height="142" fill="#86c0d3" />
      <path d="M0 63h260v79H0Z" fill="#ffc080" />
      <path d="M0 48h260v16H0Z" fill="#ffd096" />
      <circle cx="208" cy="39" r="28" fill="#fff0b5" />
      <path
        d="M-5 21h75m-40 6h55m91 6h26m18 7h40"
        stroke="#fff7d3"
        strokeWidth="3"
      />
      <path d="m0 66 47-19 27 16 38-10 83 19 38-15 27-3v85H0Z" fill="#648b92" />
      <path d="M0 75 26 67l40 16 74-36 50 31 70-12v76H0Z" fill="#38647a" />
      <path d="M0 108h260v34H0Z" fill="#619065" />
      {[19, 42, 237, 216].map((x, i) => (
        <g
          key={x}
          transform={"translate(" + x + " " + [28, 51, 32, 55][i] + ")"}
        >
          <path d="M0 95V52" stroke="#533b38" strokeWidth="5" />
          <path d="M0 0C-13 12-30 72 0 70C28 70 12 14 0 0Z" fill="#164852" />
          <path d="M0 0Q-21 40 0 61L3 28 11 39Q7 12 0 0" fill="#36836c" />
        </g>
      ))}
      <path d="M56 57h147v62H56Z" fill="#597d96" />
      <path d="M163 21h17v32h-17Z" fill="#b54b32" />
      <path d="M160 21h23" stroke="#803a29" strokeWidth="6" />
      <path d="m49 60 32-29h103l29 29Z" fill="#2a4261" />
      <path d="M52 60h157v6H52Z" fill="#fff3ca" />
      <path d="M70 118V51l47-36 47 36v67" fill="#f5b867" />
      <path d="m70 59 47-35 47 35v8l-47-33-47 33Z" fill="#d27b48" />
      <path
        d="m58 57 59-47 59 47"
        stroke="#213c5b"
        strokeWidth="12"
        fill="none"
        strokeLinejoin="round"
      />
      <path
        d="m57 61 60-47 60 47"
        stroke="#ffefcb"
        strokeWidth="6"
        fill="none"
        strokeLinejoin="round"
      />
      <circle
        cx="117"
        cy="46"
        r="11"
        stroke="#fff5d2"
        strokeWidth="4"
        fill="#2f5067"
      />
      <circle data-motif="light" cx="117" cy="46" r="6" fill="#ffcd73" />
      <path d="M54 68h153v49H54Z" fill="#355d70" />
      <path d="M67 74h98v43H67Z" fill="#b65336" />
      <path d="M47 72 66 60h130l18 12Z" fill="#254261" />
      <path
        d="M50 72h163M63 73v45m102-45v45m34-45v45"
        stroke="#ffefcb"
        strokeWidth="5"
      />
      <path
        d="M103 118V78h27v40"
        stroke="#fff2cf"
        strokeWidth="4"
        fill="#ec6039"
      />
      <path d="M109 84h15v11h-15Z" fill="#263d58" />
      <circle cx="124" cy="103" r="2" fill="#ffefbb" />
      {[73, 136, 174].map((x) => (
        <g key={x} transform={"translate(" + x + " 81)"}>
          <path
            data-motif="light"
            d="M0 0h18v24H0Z"
            fill="#ffcd73"
            stroke="#fff0c8"
            strokeWidth="3"
          />
          <path d="M9 0v24M0 9h18" stroke="#844335" strokeWidth="2" />
        </g>
      ))}
      <path d="M50 117h158v9H50Z" fill="#18364b" />
      <path
        d="M0 108Q9 96 27 105Q46 92 56 108Q80 100 93 122H0Zm260 13H149Q155 102 174 110Q179 96 201 106Q224 94 232 107Q251 92 260 99Z"
        fill="#1b5a56"
      />
      <path
        d="M0 120q36-20 75 1l23 10H0Zm260-4q-28-17-48 1-26-9-76 14h124Z"
        fill="#2b7764"
      />
      <path d="M96 117h41l22 25H74Z" fill="#ffce91" />
      <path d="M95 119h43m-49 7h55m-63 8h70" stroke="#ab6651" strokeWidth="4" />
      <path
        d="M0 140q52-21 91-17l-22 19H0zm260 2h-95l-20-20q40 5 115-4Z"
        fill="#264e55"
      />
    </g>
  );
}
