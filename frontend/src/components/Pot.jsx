import { useId } from "react";

/* Hand-drawn pots, turned from a few silhouettes and glazes.
   Every silhouette is symmetrical inside a 200 x 240 box. */
const SHAPES = {
  matka: {
    body: "M70 34C76 50 74 58 60 68 22 90 8 126 14 164 20 206 52 232 100 232S180 206 186 164C192 126 178 90 140 68 126 58 124 50 130 34Z",
    rim: [100, 34, 32, 8],
  },
  vase: {
    body: "M66 16C80 40 84 58 74 80 48 104 34 130 38 158 44 192 64 210 70 232H130C136 210 156 192 162 158 166 130 152 104 126 80 116 58 120 40 134 16Z",
    rim: [100, 16, 35, 8],
  },
  bowl: {
    body: "M12 118C14 176 48 218 74 226V234H126V226C152 218 186 176 188 118Z",
    rim: [100, 118, 88, 18],
  },
  surahi: {
    body: "M80 10C86 40 90 62 86 88 50 104 30 134 32 168 36 204 62 226 72 232H128C138 226 164 204 168 168 170 134 150 104 114 88 110 62 114 40 120 10Z",
    rim: [100, 10, 21, 5],
  },
};

const GLAZES = {
  terracotta: { base: "#c4622f", band: "#f3e0bf", dots: "#8a3615" },
  indigo: { base: "#24457f", band: "#f6efdc", dots: "#eba91f" },
  cream: { base: "#f0dfba", band: "#ad4a22", dots: "#24457f" },
  forest: { base: "#2b6156", band: "#f3e0bf", dots: "#eba91f" },
  madder: { base: "#96283a", band: "#f8c653", dots: "#f3e0bf" },
};

// Horizontal bands sag slightly, which is what makes the flat shape read as round
const arc = (y) => `M0 ${y - 12}Q100 ${y + 14} 200 ${y - 12}`;

const Pot = ({ shape = "matka", glaze = "terracotta", className = "" }) => {
  const id = useId();
  const { body, rim: [cx, cy, rx, ry] } = SHAPES[shape];
  const { base, band, dots } = GLAZES[glaze];

  return (
    <svg aria-hidden="true" viewBox="0 0 200 240" className={`overflow-visible ${className}`}>
      <defs>
        <clipPath id={`${id}c`}><path d={body} /></clipPath>
        <linearGradient id={`${id}s`}>
          <stop offset="0" stopColor="#1c0d02" stopOpacity="0.38" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.26" />
          <stop offset="0.52" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#1c0d02" stopOpacity="0.6" />
        </linearGradient>
        <radialGradient id={`${id}g`}>
          <stop stopColor="#3b210a" stopOpacity="0.5" />
          <stop offset="1" stopColor="#3b210a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="136" cy="230" rx="132" ry="17" fill={`url(#${id}g)`} />
      <g clipPath={`url(#${id}c)`} fill="none">
        <rect width="200" height="240" fill={base} />
        <path d={arc(140)} stroke={band} strokeWidth="3" />
        <path d={arc(156)} stroke={band} strokeWidth="15" strokeDasharray="7 9" />
        <path d={arc(156)} stroke={dots} strokeWidth="6" strokeLinecap="round" strokeDasharray="0 16" strokeDashoffset="-11.5" />
        <path d={arc(172)} stroke={band} strokeWidth="3" />
        <path d={arc(188)} stroke={band} strokeWidth="5" strokeLinecap="round" strokeDasharray="0 12" />
        <path d={arc(108)} stroke={dots} strokeWidth="6" strokeLinecap="round" strokeDasharray="0 13" />
        <rect width="200" height="240" fill={`url(#${id}s)`} />
      </g>
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={base} />
      <ellipse cx={cx} cy={cy} rx={rx - 4} ry={ry - 2} fill="#2a1507" />
    </svg>
  );
};

export default Pot;
