import './ChristmasVillage.css'

// Positions on the roof, marquee and trees in the village image.
const bulbs = [
  [475, 355], [1551, 96], [793, 202], [845, 178], [904, 149], [958, 120],
  [995, 104], [1049, 130], [1090, 149], [1148, 177], [1206, 204], [1260, 227],
  [675, 425], [742, 419], [806, 412], [884, 404], [951, 398], [1010, 394],
  [1078, 401], [1147, 411], [1226, 421], [1297, 429], [1362, 436],
  [705, 492], [829, 482], [928, 475], [1039, 475], [1119, 481], [1260, 491],
  [453, 456], [497, 515], [432, 566], [1547, 206], [1581, 300], [1506, 375],
  [1603, 417], [1528, 492], [1654, 548],
]

export function ChristmasVillage() {
  return (
    <div className="village" aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}seoul-christmas-village.png`} alt="" />
      <svg viewBox="0 0 2048 682.667" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id="bulb">
            <stop stopColor="#fffde3" />
            <stop offset="0.22" stopColor="#ffdf87" stopOpacity=".8" />
            <stop offset="1" stopColor="#ffaf32" stopOpacity="0" />
          </radialGradient>
        </defs>
        {bulbs.map(([x, y], i) => (
          <circle
            key={x}
            cx={x}
            cy={y}
            r={i < 2 ? 22 : 12}
            fill="url(#bulb)"
            style={{ animationDelay: `-${i * 1.37}s` }}
          />
        ))}
      </svg>
    </div>
  )
}
