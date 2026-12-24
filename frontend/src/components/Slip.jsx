import { useId } from "react";

/* Liquid-clay section edges. Both are coloured with text-* (currentColor) and
   positioned by the caller, overlapping the neighbouring section by a pixel. */

/** Slip welling up from the bottom of a section. */
export const SlipRise = ({ className = "", flip = false }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 1440 220"
    preserveAspectRatio="none"
    className={`pointer-events-none absolute inset-x-0 -bottom-px h-[clamp(70px,13vw,210px)] w-full fill-current ${
      flip ? "-scale-x-100" : ""
    } ${className}`}
  >
    <path d="M0 220V128C52 112 78 158 146 146S246 84 322 98 432 58 506 66 634 14 724 30 846 4 934 24 1034 78 1112 64 1206 118 1276 100 1376 158 1440 122V220Z" />
    <ellipse cx="66" cy="78" rx="34" ry="17" transform="rotate(-28 66 78)" />
    <ellipse cx="1352" cy="62" rx="46" ry="15" transform="rotate(24 1352 62)" />
    <ellipse cx="1296" cy="30" rx="13" ry="8" />
  </svg>
);

const TILE = 1400;
// [drip width, drip length, gap width, gap height]; widths add up to TILE
const DRIPS = [
  [64, 96, 58, 8], [88, 150, 66, 12], [54, 84, 92, 2], [72, 118, 50, 14], [96, 110, 74, 6],
  [58, 160, 62, 12], [80, 104, 100, 0], [66, 84, 54, 10], [90, 132, 70, 12], [60, 90, 46, 8],
];
const DRIP_PATH = (() => {
  let x = 0;
  const steps = DRIPS.map(([width, length, gap, height]) => {
    x += width + gap;
    return `V${length - width / 2}a${width / 2} ${width / 2} 0 0 0 ${width} 0V${height + gap / 2}a${gap / 2} ${gap / 2} 0 0 1 ${gap} 0`;
  });
  return `M0 0${steps.join("")}V0Z`;
})();

/** Glaze running down from the section above. */
export const GlazeDrips = ({ className = "" }) => {
  const id = useId();
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-x-0 -top-px h-[170px] w-[170%] origin-top-left scale-60 md:w-full md:scale-100 ${className}`}
    >
      <defs>
        <pattern id={id} width={TILE} height="170" patternUnits="userSpaceOnUse">
          <path d={DRIP_PATH} className="fill-current" />
        </pattern>
      </defs>
      <rect width="100%" height="170" fill={`url(#${id})`} />
    </svg>
  );
};
