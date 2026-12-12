import SkySwitch from "./SkySwitch";
// A panorama of the East Bay. Keep the lights stable across server and client renders.
function blocks(
  start: number,
  heights: number[],
  width: number,
  color: string,
) {
  return heights.map((h, i) => {
    const x = start + i * width;
    return (
      <g key={x} transform={"translate(" + x + " " + (93 - h) + ")"}>
        <path fill={color} d={"M0 0 h" + (width - 2) + " v" + h + " H0Z"} />
        <path
          stroke="#28735a"
          strokeWidth="0.65"
          d={"M0 " + h + "V0h" + (width - 2)}
        />
        {Array.from(
          { length: Math.floor((h - 2) / 5) * Math.floor((width - 5) / 5) },
          (_, n) => {
            const cols = Math.floor((width - 5) / 5);
            const light = (n * 53 + i * 19 + Math.floor(n / 3) * 5) % 17;
            return light > 9 ? null : (
              <rect
                key={n}
                className={light === 2 ? "window-lit" : undefined}
                x={3 + (n % cols) * 5}
                y={3 + Math.floor(n / cols) * 5}
                width="2.5"
                height="1.8"
                fill={
                  light === 2 ? "#a1efb1" : light < 5 ? "#53ae81" : "#235d4c"
                }
              />
            );
          },
        )}
      </g>
    );
  });
}

export default function CityScene() {
  return (
    <SkySwitch>
      <svg
        aria-hidden="true"
        viewBox="0 0 1200 120"
        preserveAspectRatio="xMidYMax slice"
        fill="none"
      >
        <defs>
          <linearGradient id="sunset" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#29172d" stopOpacity="0" />
            <stop offset=".35" stopColor="#884b56" stopOpacity=".7" />
            <stop offset=".72" stopColor="#f18d52" />
            <stop offset="1" stopColor="#f7ba60" />
          </linearGradient>
          <radialGradient id="sunlight">
            <stop stopColor="#ffc873" stopOpacity=".95" />
            <stop offset="1" stopColor="#ff6f43" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="haze" x1="0" x2="0" y1="0" y2="1">
            <stop stopColor="#309362" stopOpacity="0" />
            <stop offset=".78" stopColor="#309362" stopOpacity=".2" />
            <stop offset="1" stopColor="#309362" stopOpacity="0" />
          </linearGradient>
          <g
            id="crane"
            stroke="#409571"
            strokeWidth="1.6"
            strokeLinejoin="round"
          >
            <path d="M0 93 6 63h12l6 30M4 75h17M6 63l3-29 9 29 21-10M-12 56h59M8 35l-19 21M9 34l33 22M11 40l17 16M7 47l-9 9M36 57v11" />
            <rect x="4" y="54" width="16" height="6" fill="#164736" />
            <path d="M9 33v-3" stroke="#ffa479" />
          </g>
          <g id="pylon" fill="#174936" stroke="#65bc8d" strokeWidth="1.2">
            <path d="M0 93 2 22h5L9 93H6L4 37 3 93Z" />
            <path d="M4 22v-3" stroke="#ff9968" />
          </g>
          <g id="star" stroke="#90d8aa" strokeWidth=".9">
            <path d="M-3 0h6M0 -3v6" />
          </g>
        </defs>
        <path fill="url(#haze)" d="M0 10h1200v111H0z" />
        <g className="daylight">
          <rect width="1200" height="94" fill="url(#sunset)" />
          <ellipse
            cx="1014"
            cy="56"
            rx="184"
            ry="48"
            fill="url(#sunlight)"
            className="gold-disc"
          />
          <circle
            cx="1014"
            cy="39"
            r="22"
            fill="#ffde97"
            className="gold-disc"
          />
          <path
            d="M933 40h176m-214 6h87m-43-19h57m22 6h50"
            stroke="#ffb566"
            strokeWidth="1.6"
            opacity=".6"
            className="gold-disc"
          />
        </g>
        <path
          fill="#0c221c"
          className="far-hill"
          d="M0 79 50 70 71 73 160 60 177 62 202 58 248 65 270 66 296 61 350 68 402 62 444 64 492 55 520 57 580 45 609 43 640 54 685 43 737 35 799 46 856 41 905 50 976 39 1041 61 1122 52 1200 40V94H0z"
        />
        <path
          fill="#103226"
          className="near-hill"
          d="M0 81 88 74 213 70 314 77 411 70 438 71 496 66 578 61 610 66 662 55 765 60 808 54 860 65 914 50 943 48 989 54 1048 51 1145 66 1200 52V94H0z"
        />
        <g className="after-dark">
          <g fill="#79b99a">
            {Array.from({ length: 84 }, (_, i) => (
              <rect
                key={i}
                x={(i * 71) % 1200}
                y={1 + ((i * 47) % 63)}
                width={i % 3 === 0 ? 1.7 : 1}
                height="1"
                opacity={0.2 + 0.14 * (i % 5)}
              />
            ))}
          </g>
          <use href="#star" x="194" y="25" />
          <use href="#star" x="485" y="37" />
          <use href="#star" x="838" y="15" />
          <use href="#star" x="1125" y="31" />
          <path
            className="moon"
            d="M1009 10a12 12 0 1 0 13 16 13 13 0 0 1-13-16Z"
            fill="#b2ecc2"
          />
          <path
            d="M260 6l22 6"
            stroke="#baf9ce"
            strokeWidth="1.25"
            className="meteor"
          />
        </g>
        <g stroke="#62ae85" strokeWidth="1.2">
          <path d="M0 62Q58 60 122 23Q249 95 376 23Q440 62 525 69" />
          <path d="M0 67h400l143 5" strokeWidth="3" />
          <path
            d="M0 70h400l143 5M36 70v23M203 70v23M291 70v23M469 74v20"
            stroke="#2b624d"
            strokeWidth="2"
          />
          {Array.from({ length: 56 }, (_, i) => {
            const x = 3 + i * 9;
            const y =
              x < 122
                ? 62 - 39 * (x / 122) ** 2
                : x > 376
                  ? 23 + 46 * (1 - ((525 - x) / 149) ** 1.7)
                  : 59 - 36 * ((x - 249) / 127) ** 2;
            return (
              <path
                key={i}
                d={
                  "M" + x + " " + y + "V" + (67 + Math.max(0, x - 400) * 0.035)
                }
                strokeWidth=".7"
                opacity=".76"
              />
            );
          })}
        </g>
        <use href="#pylon" x="118" />
        <use href="#pylon" x="372" />
        <g stroke="#baf3ba" strokeWidth="1.7" className="traffic">
          <path d="M58 65h4m59 0h2m51 0h5m43 0h2m74 0h3m70 0h6" />
        </g>
        <g opacity=".74">
          {blocks(
            540,
            [
              16, 11, 24, 27, 17, 34, 40, 33, 45, 29, 53, 31, 21, 39, 43, 48,
              32, 28, 17, 24, 16, 20, 21, 24, 29, 20, 15, 11, 17, 12, 22, 24,
              32, 18, 22, 21, 18,
            ],
            18,
            "#123c30",
          )}
        </g>
        <use href="#crane" x="457" y="0" />
        <use href="#crane" x="517" y="0" />
        <g transform="translate(592 18) scale(.8)">
          <use href="#crane" />
        </g>
        <g fill="#143326" stroke="#48936b" strokeWidth="1.3">
          <path d="M749 91V34h3v-9h3l6-13 6 13h3v9h3v57Z" />
          <path d="M761 12V6m-11 28h23m-21-9h18m-20 25h22" />
          <circle cx="761" cy="41" r="4.3" fill="#c2ecc9" />
          <path d="M761 38v3h3M756 55v22m5-22v22m5-22v22" />
        </g>
        {blocks(
          608,
          [
            13, 16, 22, 38, 32, 45, 32, 26, 18, 24, 22, 37, 24, 18, 34, 27, 31,
            15, 14, 7,
          ],
          20,
          "#0a251d",
        )}
        {blocks(1060, [12, 17, 16, 35, 22, 25, 42, 16], 19, "#0a221b")}
        <path
          className="bay"
          fill="#0b1715"
          stroke="#29694d"
          d="M0 94h1200v27H0z"
        />
        {Array.from({ length: 185 }, (_, i) => (
          <rect
            key={i}
            x={(i * 137) % 1200}
            y={95 + ((i * 17) % 23)}
            width={2 + (i % 14)}
            height="1"
            className="ripple"
            fill="#69da96"
            opacity={0.08 + 0.09 * (i % 4)}
          />
        ))}
        <g className="ferry">
          <path
            d="M238 106h49m-27 3h28m-63 0h22"
            stroke="#91cfa9"
            opacity=".35"
          />
          <path d="M277 100h50l-6 6h-38z" fill="#398362" />
          <path d="M284 99v-5h31v5m-23-6v-4h15v4" fill="#52976c" />
          <path
            d="M287 96h27"
            stroke="#cef7b2"
            strokeWidth="2"
            strokeDasharray="3 2"
          />
        </g>
      </svg>
    </SkySwitch>
  );
}
