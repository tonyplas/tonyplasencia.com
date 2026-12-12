import Drones, { TerminalSky } from "./Drones";
import SkySwitch from "./SkySwitch";

// The middle 750 units are in frame even on a phone.
const horizon = 185;
function buildings(
  x: number,
  widths: number[],
  heights: number[],
  far = false,
) {
  let left = x;
  return heights.map((height, i) => {
    const w = widths[i % widths.length];
    const start = left;
    left += w;
    const rows = Math.floor((height - 6) / 7),
      cols = Math.floor((w - 4) / 6);
    const windows = [[], [], []] as string[][];
    if (!far) {
      for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
          const k = (col * 17 + row * 29 + i * 11 + row * col * 3) % 13;
          if (k < 8)
            windows[k < 2 ? 0 : k < 6 ? 1 : 2].push(
              "M" + (3 + col * 6) + " " + (5 + row * 7) + "h3v3h-3z",
            );
        }
      }
    }
    return (
      <g
        transform={"translate(" + start + " " + (horizon - height) + ")"}
        key={i}
      >
        <path
          d={"M0 0h" + w + "v" + height + "H0Z"}
          fill={i % 2 ? "var(--quay)" : "var(--facade)"}
        />
        <path
          d={"M0 0h" + Math.round(0.21 * w) + "v" + height + "H0Z"}
          fill="var(--glint)"
          opacity=".3"
        />
        {i % 3 !== 1 && (
          <path d={"M4 0v-4h" + Math.floor(w / 2) + "v4"} fill="var(--quay)" />
        )}
        {windows.map((path, n) => (
          <path
            key={n}
            d={path.join("")}
            className={n === 0 ? "window-lit" : undefined}
            fill={n === 1 ? "var(--wall)" : "var(--light)"}
            opacity={n === 2 ? 0.4 : 0.78}
          />
        ))}
      </g>
    );
  });
}
function Bridge() {
  return (
    <g>
      <g stroke="var(--steel)" strokeWidth="1.25">
        <path
          strokeWidth="3"
          d="M-4 134Q74 115 126 40Q280 227 434 40Q501 133 638 156"
        />
        <path
          opacity=".6"
          d="M-4 128Q68 105 115 45Q269 220 423 45Q500 142 638 154"
        />
        {Array.from({ length: 63 }, (_, i) => {
          const x = 6 + i * 10;
          const y =
            x < 126
              ? 134 - 94 * (x / 126) ** 1.75
              : x < 434
                ? 133.5 - 93.5 * ((x - 280) / 154) ** 2
                : 40 + 116 * (1 - ((638 - x) / 204) ** 2.16);
          return (
            <path
              key={x}
              opacity=".86"
              d={"M" + x + " " + y + "V" + (143 + x * 0.022)}
            />
          );
        })}
      </g>
      {[115, 423].map((x) => (
        <g key={x} transform={"translate(" + x + " 0)"}>
          <path
            d="M-5 185 0 43H4L1 185M1 46 11 38M1 65 11 57M0 85l11-9M0 105l11-8M0 125l11-8M0 145l11-8M0 166l11-9"
            fill="var(--facade)"
            stroke="var(--facade)"
            strokeWidth="2"
          />
          <path
            d="M3 46 11 58 2 65 11 77 1 85 11 97 0 105 11 117 0 125 11 138 0 146 11 158 0 166 11 182"
            stroke="var(--steel)"
            strokeWidth="1.5"
          />
          <path
            fill="var(--steel)"
            d="M6 185 8 37h6l1 148ZM-11 177h32v9h-32zM-3 172h20v5H-3Z"
          />
          <path stroke="var(--glint)" d="M14 38l1 132M2 44v13" />
          <path stroke="var(--steel)" d="M11 32v6M2 38v5" strokeWidth="1.7" />
          <circle cx="11" cy="32" r="1.8" fill="#f46032" />
        </g>
      ))}
      <g transform="matrix(1 .022 0 1 0 143)" stroke="var(--steel)">
        <path d="M0 1H747" strokeWidth="4" />
        <path d="M0 7H748" strokeWidth="2.5" />
        <path
          d={Array.from(
            { length: 62 },
            (_, i) => "M" + i * 12 + " 7l6-6 6 6",
          ).join("")}
          strokeWidth="1.6"
        />
        <path
          d="M39 6v37M223 6v33M343 6v32M539 6v30M605 6v23M680 6v22"
          strokeWidth="5"
        />
        <path
          d="M5-2h6m59 0h3m85 0h6m78 0h3m72 0h5m65 0h6m38 0h5m63 0h4"
          stroke="var(--light)"
          strokeWidth="2"
          className="traffic"
        />
      </g>
    </g>
  );
}
function Waterfront() {
  return (
    <>
      <g opacity=".61">
        {buildings(
          780,
          [21, 35, 16, 12, 30, 26, 18],
          [
            33, 53, 39, 63, 53, 82, 40, 52, 36, 58, 38, 59, 68, 45, 89, 65, 97,
            102, 70, 52, 48, 38, 76, 33, 45, 69, 48, 32, 67, 45,
          ],
          true,
        )}
      </g>
      {buildings(
        885,
        [18, 29, 31, 27, 34, 23, 39, 25],
        [
          42, 36, 70, 87, 50, 45, 87, 90, 42, 58, 83, 69, 88, 104, 76, 50, 62,
          84, 64, 36, 18, 75,
        ],
      )}
      <g fill="var(--steel)">
        <path d="M1084 184V79h6V59h7V48h6l10-25 10 25h6v11h7v20h6v105Z" />
        <path
          d="M1113 12v18m-30 50h60m-51-20h42m-37-11h32"
          stroke="var(--steel)"
          strokeWidth="2"
        />
        <path
          d="M1084 80h8v104h-8zM1090 59h7v21h-7zM1097 48h5v11h-5zM1103 48l10-25-4 25Z"
          fill="var(--glint)"
          opacity=".68"
        />
        <circle cx="1114" cy="69" r="6.5" fill="var(--light)" />
        <path
          d="M1114 65v4l3 2"
          stroke="var(--steel)"
          fill="none"
          strokeWidth="1.5"
        />
        <path
          d="M1098 84v70m8-70v70m8-70v70m8-70v70m8-70v70"
          stroke="var(--facade)"
          strokeWidth="3"
        />
        <path
          d="M1094 80h50m-43-21h34"
          stroke="var(--light)"
          strokeWidth="1.2"
        />
      </g>
      <use href="#crane" x="765" />
      <use href="#crane" x="849" />
      <use href="#crane" transform="translate(915 37) scale(.80)" />
      {buildings(
        915,
        [22, 28, 42, 23, 38, 22],
        [
          30, 36, 42, 32, 23, 38, 50, 29, 38, 42, 48, 62, 50, 21, 38, 50, 16,
          25, 24,
        ],
      )}
      <g transform="translate(1010 85)">
        <path d="M-3 84V5l6-8h11l6 8v79Z" fill="var(--steel)" />
        <rect
          width="17"
          height="82"
          rx="6"
          fill="#c54a2d"
          stroke="#ffce95"
          strokeWidth="1.1"
        />
        {"OAKLAND".split("").map((l, i) => (
          <text
            key={i}
            fill="#fff0bc"
            x="8.5"
            y={12 + i * 10.6}
            fontFamily="sans-serif"
            textAnchor="middle"
            fontSize="10"
            fontWeight="700"
          >
            {l}
          </text>
        ))}
      </g>
      <path
        fill="var(--steel)"
        d="M0 186v-28l21-6 13 8v4l31 1 29 10 45 3 48 7zm666 0v-6h22v-9l17-4h37v-11h32v9h9v-6h36v4h10v-6h19v7h30v-11l19-7 14 6v9h29v-4h15v9h68v-8h11v-9h29v16h35v8h36v-13h28v6h49v-14h36v9h56v-5h72v-10h29v23h37v17Z"
      />
      <path
        d="M710 173h23m65-7h16m55 7h15m13 0h23m125-8h13m113 6h12m95-2h15m18 0h36"
        stroke="var(--light)"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
    </>
  );
}
export default function CityScene({
  terminal = false,
}: {
  terminal?: boolean;
}) {
  return (
    <SkySwitch terminal={terminal}>
      <svg
        viewBox={terminal ? "0 -86 1440 328" : "0 0 1440 242"}
        preserveAspectRatio="xMidYMax slice"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="sunset" x2="0" y2="1">
            <stop stopColor="var(--background)" />
            <stop stopColor="var(--mist)" offset=".52" />
            <stop stopColor="var(--dusk)" offset="1" />
          </linearGradient>
          <linearGradient id="water" x2="0" y2="1">
            <stop stopColor="var(--waterline)" />
            <stop stopColor="var(--depth)" offset="1" />
          </linearGradient>
          <linearGradient id="disc" x2="0" y2="1">
            <stop stopColor="#ff8042" />
            <stop offset="1" stopColor="#eda55b" />
          </linearGradient>
          <g
            id="bird"
            stroke="var(--steel)"
            strokeWidth="1.6"
            strokeLinecap="round"
          >
            <path d="M-9-3Q-2-4 0 1Q3-4 8-3" />
          </g>
          <g
            id="crane"
            stroke="var(--steel)"
            strokeWidth="2.8"
            strokeLinejoin="round"
          >
            <path d="M-21 185l10-51h22l10 51m-36-34h30m-26-17 7-53 15 53m-19-33 9 12-11 17m15 2-9-10-3 11M-52 121h88M-52 124h89M-52 122  -4 81l38 41M-33 121l29-40 23 40" />
            <path d="M-4 75v8m-40 40v16m3-16v16" strokeWidth="1.4" />
            <path d="M-21 125h35v10h-35zm46-11h14v14H25Z" fill="var(--steel)" />
            <path d="M-19 129h9" stroke="var(--light)" strokeWidth="3" />
            <circle cx="-4" cy="75" r="1.6" fill="#ed6032" stroke="none" />
          </g>
        </defs>
        <path
          fill="url(#sunset)"
          d={terminal ? "M0-86h1440v273H0Z" : "M0 0h1440v187H0z"}
        />
        {terminal ? (
          <TerminalSky />
        ) : (
          <>
            <g className="daylight">
              <circle
                cx="623"
                cy="118"
                r="56"
                fill="url(#disc)"
                className="gold-disc"
              />
              <path
                d="M34 91h116m-65-11h50m42 4h47m20 27h141m93-24h89m-55 6h79m47-3h72m-50 10h218m-106-34h142m-71-7h34m142 14h68m119-9h208m-134 8h219M28 127h80m55-9h150"
                stroke="#fffbeb"
                strokeWidth="2.5"
                opacity=".69"
              />
              <path
                d="M45 66q15-6 50-5t53 5zm433 58q24-4 39-3 29-12 72 0t48 3zM677 73q24-3 38-3 40-11 66-2l55 5zm489-20q67-10 88-9t109 9z"
                fill="#fff7e5"
              />
              <use href="#bird" x="728" y="48" />
              <use href="#bird" transform="translate(701 31) scale(.72)" />
              <use href="#bird" transform="translate(759 36) scale(.58)" />
              <use href="#bird" x="197" y="48" />
              <use href="#bird" transform="translate(218 56) scale(.6)" />
            </g>
            <g className="after-dark" fill="#f8f2d2">
              <path
                d="M616 42a34 34 0 1 0 37 44 34 34 0 0 1-37-44Z"
                className="moon"
              />
              {Array.from({ length: 115 }, (_, i) => (
                <circle
                  key={i}
                  cx={(i * 83) % 1440}
                  cy={((i * 53 + i * i * 13) % 113) + 3}
                  r={i % 7 === 0 ? 1.5 : 0.8}
                  opacity={0.35 + (i % 4) * 0.13}
                />
              ))}
              <path
                stroke="#fffdde"
                d="M506 47h8m-4-4v8m217 14h9m-4-4v8m188-39h10m-5-5v10m358-3h10m-5-5v10"
              />
              <path
                d="M680 14l32 8"
                stroke="#fff3ca"
                strokeWidth="1.4"
                className="meteor"
              />
            </g>
          </>
        )}
        <path
          fill="var(--ridge)"
          d="M0 117 49 113 61 116 141 97 189 109 243 103 302 118 373 119 393 114 440 126 496 117 572 144 593 141 625 150 675 137 695 138 775 100 810 105 855 89 899 93 924 81 953 86 981 71 1085 87 1165 54 1186 58 1243 39 1275 43 1286 38 1335 58 1440 35V187H0Z"
        />
        <path
          fill="var(--hills)"
          d="M0 117 76 145 120 135 193 129 230 138 278 135 340 144 400 134 446 140 479 136 547 147 589 162 618 159 647 151 684 154 758 127 798 129 862 102 894 106 913 95 980 110 1042 84 1100 97 1177 89 1240 62 1290 73 1388 66 1440 82v105H0Z"
        />
        <path
          fill="var(--wall)"
          opacity=".8"
          d="M0 137 52 148 116 146 163 158 290 153 427 161 543 166 600 170 649 167 761 151 822 155 920 147 1100 96 1244 109 1440 80v107H0Z"
        />
        {terminal && (
          <g opacity=".52">
            {buildings(
              5,
              [25, 19, 43, 16, 20],
              [66, 39, 52, 42, 32, 32, 47, 31, 23, 33, 21, 28, 19, 34, 15],
            )}
          </g>
        )}
        <g className="bay-bridge">
          <Bridge />
        </g>
        <g className="waterfront">
          <Waterfront />
        </g>
        <path d="M0 185h1440v58H0z" fill="url(#water)" />
        <path
          d="M0 186h1440M38 194h138m78-4h156m251 3h356m147-3h230"
          stroke="var(--steel)"
          strokeWidth="2"
          opacity=".65"
        />
        {Array.from({ length: 118 }, (_, i) => (
          <path
            key={i}
            d={
              "M" +
              ((i * 187) % 1440) +
              " " +
              (187 + ((i * 19 + i * i * 7) % 53)) +
              "h" +
              (5 + ((i * 13) % 48))
            }
            stroke={i % 3 === 1 ? "var(--light)" : "var(--steel)"}
            strokeWidth={(i % 2) + 1}
            opacity={0.15 + 0.08 * (i % 4)}
          />
        ))}
        <g stroke="var(--light)" className="glitter" opacity=".92">
          {Array.from({ length: 23 }, (_, i) => (
            <path
              key={i}
              strokeWidth={(i % 3) + 1}
              d={
                "M" +
                (552 + ((i * 29) % 93)) +
                " " +
                (187 + ((i * 7 + (i % 3) * 4) % 52)) +
                "h" +
                (10 + ((i * 27) % 57))
              }
            />
          ))}
        </g>
        <g className="ferry">
          <path
            d="M350 215h120m-83 4h80m-50-7h47m-85 10h10"
            stroke="var(--light)"
            strokeWidth="2"
          />
          <path d="M421 202h75l-10 12h-55Z" fill="var(--steel)" />
          <path d="M430 201v-10h50l5 10zm11-11 4-7h22l5 7Z" fill="#ffe8bb" />
          <path
            d="M435 196h45m-32-9h19"
            stroke="#314659"
            strokeWidth="4"
            strokeDasharray="5 2"
          />
          <path d="M454 183v-9" stroke="var(--steel)" strokeWidth="2" />
          <path d="M427 209h64" stroke="#ed6139" strokeWidth="3" />
        </g>
        <Drones terminal={terminal} />
      </svg>
    </SkySwitch>
  );
}
