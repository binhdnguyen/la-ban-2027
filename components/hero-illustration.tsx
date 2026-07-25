export function HeroIllustration() {
  return (
    <figure className="hero-art" aria-label="Minh họa người dẫn đường và la bàn quyết định">
      <svg viewBox="0 0 640 720" role="img">
        <title>Người dẫn đường trước la bàn năm tiêu chí</title>
        <defs>
          <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="2" className="hero-art__dot" />
          </pattern>
          <clipPath id="portrait-clip">
            <path d="M142 90h390v530H142z" />
          </clipPath>
        </defs>
        <path className="hero-art__frame" d="M112 66h414l66 70v502l-72 44H112L48 610V132Z" />
        <path className="hero-art__slash" d="M78 596 536 84M120 660 578 148" />
        <path className="hero-art__speed" d="m74 230 122-80M54 278l154-102M436 644l132-86M464 670l92-60" />
        <g clipPath="url(#portrait-clip)">
          <rect x="142" y="90" width="390" height="530" fill="url(#dots)" opacity=".34" />
          <path className="hero-art__hair-back" d="M243 479c-52-87-35-222 17-294 60-83 179-80 224 15 30 64 23 176-22 274l-55-12-25-97-103 103Z" />
          <path className="hero-art__neck" d="m310 423-20 78 101 40 28-124Z" />
          <path className="hero-art__face" d="M282 228c17-60 116-75 161-12 27 38 18 124-18 175-27 39-74 57-108 24-40-39-55-118-35-187Z" />
          <path className="hero-art__hair" d="M250 261c-8-95 58-161 142-150 61 8 103 55 109 125-32-28-61-42-105-47-22 41-66 70-146 72Z" />
          <path className="hero-art__hair" d="M281 224c-23 61-19 123 8 190l-37 55c-44-103-37-203 29-245ZM452 225c30 79 18 157-28 231l51 26c58-109 48-215-23-257Z" />
          <path className="hero-art__eye" d="M308 299c19-13 40-14 61-2-20 13-40 14-61 2ZM393 294c17-10 33-9 49 4-18 9-34 8-49-4Z" />
          <path className="hero-art__nose" d="m377 311-8 40 22 4" />
          <path className="hero-art__mouth" d="M348 379c22 12 44 11 65-3" />
          <path className="hero-art__jacket" d="M186 620c13-87 59-136 125-151l68 58 37-68c87 18 130 73 138 161Z" />
          <path className="hero-art__jacket-line" d="m310 469 30 151M416 459l-49 161" />
        </g>
        <g className="hero-art__compass" transform="translate(155 520)">
          <circle cx="0" cy="0" r="86" />
          <circle cx="0" cy="0" r="60" />
          <path d="M0-100V100M-100 0h200M-71-71 71 71M71-71-71 71" />
          <path className="hero-art__needle" d="m-10 17 12-56 23-27-11 56-24 27Z" />
          <circle cx="0" cy="0" r="7" />
        </g>
        <g className="hero-art__annotation">
          <path d="M90 96h84M90 108h52M472 585h92M493 598h71" />
          <text x="79" y="84">CASE / 2027</text>
          <text x="470" y="574">NORTH: FIT</text>
        </g>
      </svg>
      <figcaption>Minh họa gốc · nghiên cứu là nhân vật chính</figcaption>
    </figure>
  );
}
