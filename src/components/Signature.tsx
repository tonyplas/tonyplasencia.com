// A drawn wordmark. Each path follows the direction of the pen.
export default function Signature() {
  return (
    <svg
      className="signature"
      viewBox="0 0 194 81"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <g transform="rotate(-6 97 40)">
        <path
          pathLength="1"
          className="pen cross-t"
          d="M5 19C-2 16 23 10 47 11C64 11 77 15 89 10"
        />
        <path
          pathLength="1"
          className="pen stem-t"
          d="M46 6C39 14 17 54 20 55C22 57 33 47 45 36"
        />
        <path
          pathLength="1"
          className="pen first-name"
          d="M51 33C49 27 36 39 38 47C40 54 56 40 54 33C53 29 47 35 53 38C58 40 65 34 70 31L60 48C72 34 84 26 82 33C81 37 72 48 78 46C83 45 93 35 97 31C86 47 91 51 111 30C104 42 86 75 72 69C64 65 91 52 122 40"
        />
        <path
          pathLength="1"
          className="pen stem-p"
          d="M153 17C145 25 132 48 124 62"
        />
        <path
          pathLength="1"
          className="pen loop-p"
          d="M127 27C118 27 151 9 174 11C201 13 172 36 137 39C122 41 135 34 145 36"
        />
        <path
          pathLength="1"
          className="pen flourish"
          stroke="var(--orange)"
          strokeWidth="2.9"
          d="M24 65Q63 51 172 55Q122 54 96 59"
        />
      </g>
    </svg>
  );
}
