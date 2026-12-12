// Three line prints for the Panopticon series. Use a common plot area so the
// illustrations work at both index and article sizes.
const lines = (n: number) => Array.from({ length: n }, (_, i) => i);
function Eye() {
  return (
    <g>
      <g opacity=".46">
        {lines(12).map((i) => (
          <path key={i} d={`M${110 + i * 23} 133 L${-228 + i * 86} 220`} />
        ))}
        {[134, 141, 151, 164, 182, 207].map((y) => (
          <path key={y} d={"M0 " + y + "h480"} />
        ))}
      </g>
      <path d="M166 168L227 94h25l62 74Z" fill="currentColor" opacity=".14" />
      <path strokeDasharray="4 4" d="M166 168 227 94M314 168 252 94" />
      <ellipse
        cx="240"
        cy="169"
        rx="74"
        ry="10"
        fill="currentColor"
        fillOpacity=".13"
      />
      <ellipse
        cx="240"
        cy="169"
        rx="34"
        ry="4"
        fill="currentColor"
        fillOpacity=".4"
      />
      <path
        d="M119 86Q240-18 361 86Q240 192 119 86Z"
        strokeWidth="2.4"
        fill="#09271f"
      />
      <path d="M119 86Q240 2 361 86M119 86Q240 174 361 86" opacity=".5" />
      <circle cx="240" cy="86" r="49" strokeDasharray="1 3" strokeWidth="4" />
      {lines(32).map((i) => (
        <path
          key={i}
          transform={`rotate(${i * 11.25} 240 86)`}
          d="M240 43v11"
          opacity=".75"
        />
      ))}
      <circle
        cx="240"
        cy="86"
        r="28"
        strokeWidth="2"
        fill="currentColor"
        fillOpacity=".32"
      />
      <circle
        cx="240"
        cy="86"
        r="13"
        fill="currentColor"
        className="phosphor"
      />
      <circle cx="253" cy="75" r="4" fill="#ecffef" />
      <path d="M33 86h74m266 0h74M240 10v17m-11-8h22" strokeDasharray="3 5" />
    </g>
  );
}
function Orbit() {
  return (
    <g transform="translate(240 105) rotate(-19)">
      <g stroke="#3b9071" strokeDasharray="4 4">
        <path d="M-239 0H239M0-106v212" />
        <ellipse rx="210" ry="44" />
      </g>
      <circle r="79" fill="#092a22" strokeWidth="2" />
      <g opacity=".67">
        {[21, 41, 58, 71].map((x) => (
          <ellipse key={x} rx={x} ry="79" />
        ))}
        {[0, 15, 30, 45, 59, 70, 76].flatMap((y) =>
          (y === 0 ? [0] : [y, -y]).map((v) => (
            <path
              key={v}
              d={`M-${Math.sqrt(6241 - y * y).toFixed(2)} ${v}H${Math.sqrt(6241 - y * y).toFixed(2)}`}
            />
          )),
        )}
      </g>
      <path
        d="M-77-22C-23-30 69-31 111-25C257-4 151 29 0 29S-244-2-77-22"
        fill="none"
        strokeWidth="2.6"
      />
      <path
        d="M-172 4Q-149 27 0 29Q113 29 157 11"
        stroke="#ebfff7"
        strokeWidth="2"
      />
      <circle cx="157" cy="11" r="6" fill="currentColor" className="phosphor" />
      <circle cx="157" cy="11" r="11" opacity=".6" />
      <path d="M-80 0a80 80 0 0 1 80-80" strokeWidth="4" stroke="#b2ffcf" />
      <path
        d="m-125-58h14m-7-7v14M112 62h8m-4-4v8M-194-11h10m-5-5v10"
        strokeWidth="2"
      />
    </g>
  );
}
function Bid() {
  return (
    <g>
      {lines(9).map((i) => (
        <path
          key={i}
          d={`M18 ${31 + i * 18}H103L${157 + Math.abs(4 - i) * 4} ${88 + 4 * i}H${213}`}
          opacity={i === 4 ? 1 : 0.34}
          strokeWidth={i === 4 ? 2.5 : 1.25}
        />
      ))}
      {lines(9).map((i) => (
        <path
          key={i}
          d={`M271 ${88 + 4 * i}H316L379 ${31 + i * 18}H462`}
          opacity={i === 1 ? 1 : 0.34}
          strokeWidth={i === 1 ? 2.5 : 1.25}
        />
      ))}
      {[54, 78, 410, 440].map((x) => (
        <circle
          key={x}
          cx={x}
          cy={x > 300 ? 49 : 103}
          r="3.8"
          fill="currentColor"
        />
      ))}
      <circle cx="240" cy="104" r="78" strokeDasharray="1 5" strokeWidth="3" />
      <circle cx="240" cy="104" r="65" fill="#071a16" strokeWidth="1.5" />
      <circle cx="240" cy="104" r="55" fill="#103e2d" strokeWidth="2" />
      <path
        d="M255 86c-5-8-32-10-32 5 0 16 34 9 34 25 0 16-29 15-36 4m19-51v70"
        stroke="#acfcd2"
        strokeWidth="5"
      />
      <path
        d="M279 120l7 70 17-21 16 29 14-8-18-28 27-3Z"
        strokeWidth="2.5"
        fill="#06231b"
      />
      <path
        d="M286 132l5 41 14-14 19-2z"
        fill="currentColor"
        className="phosphor"
      />
    </g>
  );
}
const illustrations = [Eye, Orbit, Bid];
export default function EssayArt({ index }: { index: number }) {
  const Drawing = illustrations[index];
  return (
    <svg
      className="essay-art"
      viewBox="0 0 480 210"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
    >
      <path
        opacity=".65"
        d="M12 30V12h18M450 12h18v18M12 180v18h18m420 0h18v-18"
        strokeWidth="2"
      />
      <Drawing />
    </svg>
  );
}
