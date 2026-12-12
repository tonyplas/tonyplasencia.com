// A gi belt in three layers so the loose ends can settle independently.
export default function Belt() {
  return (
    <svg
      className="belt"
      viewBox="0 0 140 84"
      aria-hidden="true"
      stroke="var(--belt-edge)"
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill="none"
    >
      <g fill="#285da7">
        <path d="M6 13Q66-7 134 13L129 32Q73 15 11 32Z" fill="#1b3c74" />
        <path d="M6 13Q70 32 134 13L132 36Q69 55 8 36Z" />
        <path d="M9 17Q70 34 131 17" stroke="#7cb2ed" strokeWidth="2" />
        <path d="M9 31Q66 48 131 31" stroke="#0f3575" strokeWidth="1.8" />
      </g>
      <g className="belt-left">
        <path d="M70 25Q38 28 6 63L20 79Q38 59 69 43Z" fill="#3276cd" />
        <path
          d="M12 63Q33 42 57 33M20 74Q38 56 57 45"
          stroke="#9ccaff"
          strokeWidth="1.6"
        />
        <path d="M12 57 26 73 48 56 36 38Z" fill="#142033" stroke="none" />
      </g>
      <g className="belt-right">
        <path d="M70 27Q101 30 135 56L121 74Q93 50 63 45Z" fill="#3276cd" />
        <path
          d="M88 35Q113 44 129 57M84 46Q104 54 120 68"
          stroke="#9ccaff"
          strokeWidth="1.6"
        />
        <path d="m112 48 13 9-6 8-13-9z" fill="#ffac5e" stroke="none" />
      </g>
      <g className="belt-knot">
        <path d="M46 25 63 11 91 28 80 49 56 48Z" fill="#164686" />
        <path d="M62 13 95 32 79 49 48 26Z" fill="#397dd3" />
        <path d="m56 26 21 16" stroke="#92bef2" strokeWidth="2" />
        <path d="M55 32 78 10 94 24 68 50Q58 45 55 32Z" fill="#2a69bc" />
        <path
          d="m60 33 18-17m-10 28 20-20"
          stroke="#9bc9fd"
          strokeWidth="1.8"
        />
      </g>
    </svg>
  );
}
