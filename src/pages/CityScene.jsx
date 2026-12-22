// Original drawing of a street: sun, buildings, trees and a moving garbage truck
export default function CityScene() {
  return (
    <svg className="scene" viewBox="0 0 800 300" role="img" aria-label="A garbage truck driving through a clean street">
      <rect width="800" height="300" fill="#aee3f5" />
      <circle className="sun" cx="690" cy="60" r="34" fill="#f2b134" />
      <g className="cloud" fill="#fff"><ellipse cx="120" cy="55" rx="48" ry="18" /><ellipse cx="150" cy="44" rx="30" ry="20" /></g>
      {[['#4c956c', 40, 110], ['#1b5e3b', 150, 70], ['#7fb069', 280, 125], ['#0b6e69', 420, 90], ['#4c956c', 560, 130]].map(([c, x, y]) => (
        <g key={x}>
          <rect x={x} y={y} width="90" height={225 - y} fill={c} />
          {[0, 1].map(i => [0, 1, 2].map(j => <rect key={i + '-' + j} x={x + 14 + j * 24} y={y + 16 + i * 32} width="14" height="18" fill="#e8f5ec" />))}
        </g>
      ))}
      {[20, 260, 530, 760].map(x => (
        <g className="tree" key={x}><rect x={x - 4} y="185" width="8" height="45" fill="#6b4423" /><circle cx={x} cy="175" r="26" fill="#2f8f4e" /></g>
      ))}
      <rect y="225" width="800" height="75" fill="#3d3a4d" />
      <path d="M0 265H800" stroke="#fff" strokeWidth="5" strokeDasharray="35 25" />
      <g className="truck">
        <rect x="0" y="195" width="110" height="58" rx="8" fill="#1f9d55" />
        <path d="M114 210h34l22 24v19h-56z" fill="#f2b134" />
        <rect x="122" y="216" width="22" height="15" fill="#dff6ff" />
        <text x="55" y="232" textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">EcoNexa</text>
        {[28, 82, 145].map(x => <g key={x}><circle cx={x} cy="255" r="15" fill="#111" /><circle cx={x} cy="255" r="6" fill="#ccc" /></g>)}
      </g>
    </svg>
  );
}
