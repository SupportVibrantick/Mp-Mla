import { CanvasElement } from "@/types/creative";

export function ShapeSvgRenderer({ elem }: { elem: CanvasElement }) {
  const primary = elem.backgroundColor || "#1e3a8a";
  const accent = elem.accentColor || "#ea580c";

  if (elem.shapeType === "circle") {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: primary,
          borderRadius: "50%",
        }}
      />
    );
  }

  if (elem.shapeType === "tricolor_strip") {
    return (
      <div className="w-full h-full flex flex-col overflow-hidden">
        <div className="flex-1 bg-[#FF9933]" />
        <div className="flex-1 bg-white" />
        <div className="flex-1 bg-[#138808]" />
      </div>
    );
  }

  if (elem.shapeType === "divider") {
    return (
      <div
        style={{
          width: "100%",
          height: "3px",
          backgroundColor: primary,
          marginTop: "auto",
          marginBottom: "auto",
          borderRadius: "999px",
        }}
      />
    );
  }

  // Modern sweeping campaign top wave (inspired by bold campaign posters)
  if (elem.shapeType === "wave_top") {
    return (
      <svg
        viewBox="0 0 1080 520"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        {/* Outer accent ribbon */}
        <path
          d="M0,0 L1080,0 L1080,145 C890,260 660,115 470,275 C310,410 140,425 0,365 Z"
          fill={accent}
        />
        {/* Inner white separator */}
        <path
          d="M0,0 L1080,0 L1080,115 C885,225 655,88 465,245 C305,378 135,390 0,330 Z"
          fill="#ffffff"
        />
        {/* Main deep primary wave */}
        <path
          d="M0,0 L710,0 C745,145 645,255 460,295 C300,330 135,355 0,295 Z"
          fill={primary}
        />
      </svg>
    );
  }

  // Sweeping bottom-right campaign ribbon
  if (elem.shapeType === "wave_bottom") {
    return (
      <svg
        viewBox="0 0 1080 320"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <path
          d="M360,320 C560,190 790,110 1080,75 L1080,320 Z"
          fill={accent}
        />
        <path
          d="M425,320 C610,205 825,135 1080,105 L1080,320 Z"
          fill="#ffffff"
        />
        <path
          d="M465,320 C645,220 845,155 1080,132 L1080,320 Z"
          fill={primary}
        />
      </svg>
    );
  }

  // Organic painted brush-stroke highlight behind Hindi/campaign text
  if (elem.shapeType === "brush_highlight") {
    return (
      <svg
        viewBox="0 0 560 150"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id={`brush-${elem.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.96" />
            <stop offset="55%" stopColor={accent} stopOpacity="0.92" />
            <stop offset="100%" stopColor={primary} stopOpacity="0.88" />
          </linearGradient>
        </defs>
        <path
          d="M28,26 C115,12 310,16 520,18 L548,28 L525,44 L554,58 L522,76 L546,96 L512,118 C360,136 160,138 22,126 L4,110 L26,92 L6,74 L30,54 L10,38 Z"
          fill={`url(#brush-${elem.id})`}
        />
      </svg>
    );
  }

  // Festive marigold flower & mango-leaf toran garland
  if (elem.shapeType === "marigold_garland") {
    const flowers = [
      { cx: 34, cy: 36, r: 22, c: "#f97316" },
      { cx: 74, cy: 58, r: 21, c: "#fbbf24" },
      { cx: 118, cy: 76, r: 22, c: "#ea580c" },
      { cx: 164, cy: 88, r: 20, c: "#f59e0b" },
      { cx: 212, cy: 92, r: 21, c: "#f97316" },
      { cx: 260, cy: 84, r: 20, c: "#fbbf24" },
      { cx: 306, cy: 68, r: 21, c: "#ea580c" },
      { cx: 350, cy: 46, r: 20, c: "#f59e0b" },
      { cx: 390, cy: 22, r: 18, c: "#f97316" },
      // Hanging side drops
      { cx: 26, cy: 82, r: 17, c: "#fbbf24" },
      { cx: 26, cy: 120, r: 16, c: "#ea580c" },
      { cx: 26, cy: 156, r: 15, c: "#f59e0b" },
      { cx: 26, cy: 190, r: 14, c: "#f97316" },
    ];
    return (
      <svg viewBox="0 0 420 220" className="w-full h-full block overflow-visible">
        {/* Green mango leaves */}
        <path d="M90,42 Q110,10 135,34 Q112,56 90,42 Z" fill="#15803d" />
        <path d="M185,62 Q210,30 232,56 Q208,76 185,62 Z" fill="#16a34a" />
        <path d="M275,44 Q302,16 322,42 Q298,62 275,44 Z" fill="#15803d" />
        {/* Marigold blossoms */}
        {flowers.map((f, i) => (
          <g key={i}>
            <circle cx={f.cx} cy={f.cy} r={f.r} fill={f.c} />
            <circle cx={f.cx} cy={f.cy} r={f.r * 0.65} fill="#fde047" opacity="0.55" />
            <circle cx={f.cx} cy={f.cy} r={f.r * 0.3} fill="#c2410c" opacity="0.6" />
          </g>
        ))}
      </svg>
    );
  }

  // Soft crowd silhouette & warm fade along bottom
  if (elem.shapeType === "crowd_fade") {
    return (
      <svg
        viewBox="0 0 1080 240"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id={`crowd-${elem.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={primary} stopOpacity="0.06" />
            <stop offset="70%" stopColor={primary} stopOpacity="0.22" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.92" />
          </linearGradient>
        </defs>
        <path
          d="M0,240 L0,145 Q30,110 55,140 Q85,95 115,135 Q145,105 175,142 Q210,85 245,135 Q280,100 315,145 Q350,90 385,138 Q420,105 455,142 Q495,88 535,138 Q575,98 615,145 Q655,90 695,140 Q735,102 775,142 Q815,88 855,138 Q895,100 935,142 Q975,92 1015,138 Q1050,110 1080,142 L1080,240 Z"
          fill={`url(#crowd-${elem.id})`}
        />
      </svg>
    );
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: primary,
        borderRadius: `${elem.borderRadius || 0}px`,
      }}
    />
  );
}
