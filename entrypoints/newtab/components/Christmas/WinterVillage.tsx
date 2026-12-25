function Pine({ x, y, scale }: { x: number; y: number; scale: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="-4" y="-20" width="8" height="22" rx="2" fill="#885c45" />
      {[0, -16, -31].map((offset, i) => (
        <g
          key={offset}
          transform={`translate(0 ${offset}) scale(${1 - i * 0.16})`}
        >
          <path
            fill="#196353"
            d="M-23-15-4-47Q0-53 4-47L23-15Q25-9 15-10H-15Q-25-9-23-15"
          />
          <path fill="#409878" d="M-19-19-2-47Q0-50 2-47L19-19Q0-11-19-19" />
          <path
            fill="#fffdf1"
            d="M-16-25-3-49Q0-54 3-49L16-25Q18-19 7-24Q1-17-5-22Q-20-17-16-25"
          />
        </g>
      ))}
      <circle cx="-6" cy="-30" r="3" fill="#ffce58" />
      <circle cx="8" cy="-16" r="3.4" fill="#ff7873" />
      <circle cx="5" cy="-48" r="2.6" fill="#ffce58" />
    </g>
  );
}

export default function WinterVillage() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 146" width="100%">
      <rect width="400" height="140" fill="#206d6b" />
      <path fill="#ffebaa" d="M311 20a17 17 0 1 0 19 23 18 18 0 0 1-19-23" />
      {Array.from({ length: 38 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 97) % 400}
          cy={6 + ((i * 37) % 90)}
          r={i % 3 ? 1.2 : 2.2}
          fill="#ecfffa"
        />
      ))}
      {[
        [55, 36],
        [144, 24],
        [276, 53],
        [358, 65],
      ].map(([x, y]) => (
        <path
          key={x}
          transform={`translate(${x} ${y})`}
          fill="#ffde84"
          d="M0-8 2-2 7 0 2 2 0 8-2 2-7 0-2-2Z"
        />
      ))}
      <path fill="#79bbac" d="M0 82Q43 46 110 81T269 79Q328 58 400 85V140H0Z" />
      <path fill="#d1eee6" d="M0 91Q67 66 144 96T290 91Q350 70 400 94V140H0Z" />
      <Pine x={57} y={110} scale={0.72} />
      <Pine x={339} y={105} scale={0.58} />
      <Pine x={268} y={103} scale={0.78} />
      <path
        fill="#fffdf1"
        d="M0 97Q35 120 91 107Q199 83 301 108Q355 118 400 95V146H0Z"
      />
      <g stroke="#774b37" strokeWidth="3" strokeLinejoin="round">
        <path fill="#e39367" d="M216 64V40H229V65" />
        <path
          stroke="#fffdf1"
          strokeLinecap="round"
          strokeWidth="6"
          d="M215 39H230"
        />
        <path fill="#ffc582" d="M160 77 201 43 241 77V110H160Z" />
        <path
          fill="#db514b"
          d="M150 77 195 38Q201 33 207 38L251 77 245 85 201 51 156 85Z"
        />
        <path
          fill="none"
          stroke="#fffdf1"
          strokeWidth="9"
          strokeLinecap="round"
          d="M150 76 195 37Q201 32 207 37L251 76"
        />
        <path fill="#479576" d="M190 111V91A11 11 0 0 1 212 91V111Z" />
        <circle cx="201" cy="68" r="6" fill="#fffabc" />
        {[168, 219].map((x) => (
          <g key={x} transform={`translate(${x} 84)`}>
            <rect width="15" height="15" rx="3" fill="#fff99e" />
            <path strokeWidth="2" d="M7.5 0V15M0 7.5H15" />
          </g>
        ))}
      </g>
      <circle cx="206" cy="98" r="2" fill="#ffdd72" />
      <path
        fill="#daefe9"
        d="M192 112Q220 121 178 129Q153 134 166 146H206Q187 142 206 134Q244 122 210 112Z"
      />
      <path
        fill="none"
        stroke="#e6fff2"
        strokeWidth="6"
        strokeLinecap="round"
        opacity=".6"
        d="M222 28q-9-6 0-11t-1-11"
      />
      <Pine x={101} y={121} scale={1.16} />
      <Pine x={132} y={126} scale={0.64} />
      <Pine x={304} y={121} scale={1} />
      <path
        fill="#ffda65"
        stroke="#ffda65"
        strokeLinejoin="round"
        strokeWidth="3"
        d="M101 17 104 24 112 25 106 31 107 38 101 34 94 38 96 30 90 25 98 24Z"
      />
    </svg>
  );
}
