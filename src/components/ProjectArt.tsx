import { ReadingLink } from "./Reading";
import { Still } from "./Miniature";
import { projectSets } from "@/lib/districts";
import type { Project } from "@/lib/projects";

const sky = Array.from({ length: 74 }, (_, i) => (
  <rect
    key={i}
    x={(i * 171) % 480}
    y={(i * 43) % 163}
    width={i % 6 ? 1 : 2}
    height={i % 6 ? 1 : 2}
    fill="currentColor"
    opacity={0.3 + (i % 4) * 0.15}
  />
));
function Garage() {
  return (
    <g>
      <path
        fill="#915b5a"
        d="M0 167V94h28V60h15v32h12v-8h18V62h30v39h30v66zm320 0V92h23V72h15V45h29v40h13V67h16V40h24v35h40v92Z"
      />
      {Array.from({ length: 24 }, (_, i) => (
        <path
          key={i}
          d={
            "M" +
            (i < 12 ? 38 + (i % 3) * 11 : 420 + (i % 3) * 11) +
            " " +
            (98 - (i % 4) * 9) +
            "h4"
          }
          stroke={i % 2 ? "#b47e6f" : "#ffcf83"}
          strokeWidth="4"
        />
      ))}
      <path fill="#23354a" d="M0 141h480v49H0z" />
      <path
        d="M0 155h480M0 167h120m220 0h140M66 182h347"
        stroke="#637686"
        strokeWidth="2"
      />
      <path
        fill="#d48358"
        stroke="#f6c07b"
        strokeWidth="2"
        d="M105 151V63h270v88Z"
      />
      <path
        fill="#304554"
        stroke="#754842"
        strokeWidth="2"
        d="M99 79V55h282v24Z"
      />
      <path d="M100 60h280M100 74h280" stroke="#fa9a5b" strokeWidth="2" />
      <path
        d="M157 71V30h166v41z"
        fill="#af3c26"
        stroke="#ffeeae"
        strokeWidth="3"
      />
      <text
        x="240"
        y="58"
        textAnchor="middle"
        fill="#fff3c9"
        fontFamily="monospace"
        fontWeight="bold"
        fontSize="21"
        letterSpacing="2"
      >
        DAD’S SHOP
      </text>
      {[121, 259].map((x) => (
        <g key={x} transform={"translate(" + x + " 88)"}>
          <rect width="100" height="63" fill="#14293b" />
          <path
            d="M0 3h100M0 9h100M0 15h100"
            stroke="#8d7864"
            strokeWidth="4"
          />
          <path d="M9 21h82" stroke="#ffda8f" strokeWidth="3" />
          <path d="M9 23h82l9 39H0Z" fill="#f9c77b" opacity=".17" />
          <path d="M6 63V39h13v24m56 0V30h12v33" fill="#854537" />
          <path
            d="M6 42h13M6 46h13M6 50h13M75 34h12M75 39h12"
            stroke="#142537"
            strokeWidth="2"
          />
          <g className="shutter">
            <rect width="100" height="42" fill="#496078" />
            {[0, 7, 14, 21, 28, 35, 42].map((y) => (
              <path
                key={y}
                d={"M0 " + y + "h100"}
                stroke="#23374a"
                strokeWidth="2"
              />
            ))}
          </g>
        </g>
      ))}
      <path
        fill="#2e4a60"
        stroke="#ffd299"
        strokeWidth="2"
        d="M226 151v-35h26v35z"
      />
      <path d="M231 121h16v12h-16Z" fill="#ffbc73" />
      <g className="car">
        <path className="beam" d="M260 143l75 12-74 3z" fill="#fbd891" />
        <path
          fill="#7bc2c6"
          d="M141 157v-15l7-6h13l14-13h43l19 13 21 3 5 7v11z"
        />
        <path d="M168 136l11-10h16v10zm31 0v-10h16l15 10z" fill="#172f46" />
        <path d="M140 151h122" stroke="#31758b" strokeWidth="3" />
        <path d="M142 143h9" stroke="#fa8955" strokeWidth="5" />
        <path d="M251 144h10" stroke="#fff3c9" strokeWidth="5" />
        {[165, 239].map((x) => (
          <g key={x}>
            <circle cx={x} cy="155" r="10" fill="#050e0d" />
            <circle cx={x} cy="155" r="5" fill="#c5bca2" />
          </g>
        ))}
      </g>
      <path
        d="M74 150V50h-9m346 100V17h-8m8 12h16m-16 13h23m-28-13h-9M0 40Q22 63 74 50M411 29Q440 44 480 37"
        stroke="#1a2b40"
        strokeWidth="3"
        fill="none"
      />
    </g>
  );
}
export function ProjectArt({ slug }: { slug: Project["slug"] }) {
  return (
    <svg
      viewBox="0 0 480 190"
      className={"art " + slug}
      aria-hidden="true"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
    >
      {sky}
      {slug === "dads-shop" && (
        <>
          <circle cx="395" cy="55" r="30" fill="#ffde94" />
          <Garage />
        </>
      )}
      {slug === "vela" && (
        <g stroke="currentColor" transform="translate(240 95) rotate(-19)">
          {[0, 24, 48, 72, 96, 120, 144, 168].map((a) => (
            <ellipse
              key={a}
              rx="67"
              ry="40"
              opacity=".36"
              transform={"rotate(" + a + ")"}
            />
          ))}
          <ellipse rx="153" ry="28" opacity=".68" />
          <ellipse rx="179" ry="39" opacity=".3" />
          <g className="orbits">
            <circle cx="124" cy="-16" r="5" fill="currentColor" />
            <circle cx="-159" cy="18" r="2.5" fill="currentColor" />
          </g>
          <path
            className="core"
            fill="currentColor"
            d="M0-39Q3-3 31 0 3 3 0 39-3 3-31 0-3-3 0-39Z"
          />
        </g>
      )}
      {slug === "cascade" && (
        <g stroke="currentColor" transform="translate(240 45)">
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              style={{ "--row": i } as React.CSSProperties}
              d={"M0 " + (i * 11 - 33) + "l92 33-92 33-92-33Z"}
              fill="#112429"
              opacity={1 - i * 0.066}
            />
          ))}
        </g>
      )}
      {slug === "playbook" && (
        <g stroke="currentColor">
          {Array.from({ length: 24 }, (_, i) => (
            <path
              key={i}
              d={
                "M" +
                (i * 10 + 124) +
                " " +
                (145 - i * 4 + Math.sin(i * 0.74) * 20) +
                "v-23"
              }
              strokeWidth="5"
              opacity={i % 4 ? 0.65 : 0.3}
            />
          ))}
          <path
            d="M97 154l120-45 50 8 104-79m-24 1 25-2-6 24"
            strokeWidth="3"
          />
        </g>
      )}
      {slug === "call-your-clanker" && (
        <g stroke="currentColor" strokeWidth="3">
          {Array.from({ length: 62 }, (_, i) => {
            const h =
              7 +
              Math.abs(
                Math.sin(i * 0.37) * Math.sin(i * 0.84) * Math.sin(i * 0.051),
              ) *
                122;
            return (
              <path
                key={i}
                style={{ animationDelay: -(i % 9) * 0.12 + "s" }}
                d={"M" + (i * 5 + 87) + " " + (95 - h / 2) + "v" + h}
              />
            );
          })}
        </g>
      )}
      {slug === "character-studio" && (
        <g fill="currentColor">
          {[0, 1, 2].map((n) => (
            <g
              key={n}
              transform={
                "translate(" + (144 + n * 96) + " " + (80 - 25 * (n % 2)) + ")"
              }
              opacity={n === 1 ? 1 : 0.48}
            >
              <path d="M-6-19h12v8h6V0h12v30h-48V0h12v-11h6Zm-25 26h-7v18h7zm62 0h7v18h-7zM-18 36h12v13h-12zm24 0h12v13H6z" />
              <path d="M-17 6h34v15h-34Z" fill="#162334" />
              <path d="M-11 10h6v7h-6zm16 0h6v7H5Z" />
            </g>
          ))}
        </g>
      )}
      {slug === "ad-video-pipeline" && (
        <g stroke="currentColor" transform="rotate(-8 240 95)">
          {[0, 1, 2].map((i) => (
            <rect
              x={135 + i * 20}
              y={25 + i * 12}
              width="156"
              height="98"
              rx="3"
              key={i}
              fill="#271f23"
            />
          ))}
          <path d="M232 74v50l44-25z" fill="currentColor" />
        </g>
      )}
    </svg>
  );
}

export function ProjectCard({ project: p }: { project: Project }) {
  return (
    <ReadingLink href={"/projects/" + p.slug} className="project">
      <span className="district-tile">
        <Still name={projectSets[p.slug]} />
      </span>
      <div className="project-info">
        <h3>
          {p.name} <span className="arrow" aria-hidden="true" />
        </h3>
        <small>{p.status}</small>
      </div>
      <p>{p.summary}</p>
    </ReadingLink>
  );
}
