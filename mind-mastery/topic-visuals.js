/* ==========================================================================
   Mind Mastery – Topic-Specific Visual Illustration Engine
   Cohesive, zero-dependency editorial SVG scenes for:
   - All 16 Chapters (unique non-duplicated visuals + fallbacks)
   - All 18 Speaking & Communication Sub-Lessons
   - All 80 Practical Techniques (5 per chapter across 16 chapters)
   ========================================================================== */

(function () {
  function escXml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * 24 hand-crafted SVG scene motifs representing educational growth concepts.
   */
  function renderSceneArt(scene, c1, c2, accent) {
    switch (scene) {
      case "thought-clarity":
        return `
          <circle cx="240" cy="185" r="76" fill="#ffffff" fill-opacity="0.16" stroke="#ffffff" stroke-width="3" stroke-dasharray="10 8"/>
          <circle cx="240" cy="185" r="46" fill="#ffffff" fill-opacity="0.22"/>
          <path d="M350 185 L470 185" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-dasharray="8 8"/>
          <path d="M454 170 L474 185 L454 200" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="505" y="110" width="165" height="150" rx="22" fill="#ffffff" fill-opacity="0.92"/>
          <circle cx="545" cy="152" r="10" fill="${accent}"/>
          <rect x="568" y="146" width="76" height="12" rx="6" fill="${c1}" fill-opacity="0.35"/>
          <circle cx="545" cy="188" r="10" fill="${c2}"/>
          <rect x="568" y="182" width="66" height="12" rx="6" fill="${c1}" fill-opacity="0.35"/>
          <circle cx="545" cy="224" r="10" fill="#10b981"/>
          <rect x="568" y="218" width="54" height="12" rx="6" fill="${c1}" fill-opacity="0.35"/>`;

      case "brain-dump":
        return `
          <rect x="210" y="74" width="380" height="272" rx="24" fill="#ffffff" fill-opacity="0.94"/>
          <rect x="242" y="112" width="180" height="16" rx="8" fill="${c1}" fill-opacity="0.82"/>
          <rect x="242" y="148" width="300" height="12" rx="6" fill="${c1}" fill-opacity="0.24"/>
          <rect x="242" y="176" width="275" height="12" rx="6" fill="${c1}" fill-opacity="0.24"/>
          <rect x="242" y="204" width="220" height="12" rx="6" fill="${c1}" fill-opacity="0.24"/>
          <circle cx="256" cy="252" r="18" fill="${c2}" fill-opacity="0.22" stroke="${c2}" stroke-width="4"/>
          <rect x="288" y="246" width="140" height="14" rx="7" fill="${c2}" fill-opacity="0.75"/>
          <path d="M510 245 L585 168 L608 191 L533 268 L502 276 Z" fill="${accent}"/>`;

      case "action-timer":
        return `
          <circle cx="400" cy="210" r="126" fill="#ffffff" fill-opacity="0.16"/>
          <circle cx="400" cy="210" r="98" fill="#ffffff" fill-opacity="0.95"/>
          <path d="M400 128 A82 82 0 0 1 482 210" fill="none" stroke="${accent}" stroke-width="14" stroke-linecap="round"/>
          <line x1="400" y1="210" x2="400" y2="152" stroke="${c1}" stroke-width="7" stroke-linecap="round"/>
          <line x1="400" y1="210" x2="448" y2="210" stroke="${c2}" stroke-width="6" stroke-linecap="round"/>
          <circle cx="400" cy="210" r="9" fill="${c1}"/>
          <rect x="372" y="88" width="56" height="18" rx="9" fill="#ffffff" fill-opacity="0.9"/>`;

      case "schedule-clock":
        return `
          <rect x="175" y="110" width="210" height="196" rx="22" fill="#ffffff" fill-opacity="0.92"/>
          <rect x="175" y="110" width="210" height="46" rx="22" fill="${c2}" fill-opacity="0.88"/>
          <circle cx="280" cy="222" r="46" fill="${c1}" fill-opacity="0.12" stroke="${c1}" stroke-width="5"/>
          <path d="M280 198 L280 222 L298 232" fill="none" stroke="${c1}" stroke-width="5" stroke-linecap="round"/>
          <rect x="430" y="128" width="210" height="162" rx="22" fill="#ffffff" fill-opacity="0.22" stroke="#ffffff" stroke-width="2"/>
          <path d="M465 186 L585 186 M465 224 L545 224 M465 256 L515 256" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>`;

      case "thought-label":
        return `
          <ellipse cx="265" cy="185" rx="115" ry="72" fill="#ffffff" fill-opacity="0.22"/>
          <circle cx="220" cy="276" r="14" fill="#ffffff" fill-opacity="0.28"/>
          <circle cx="192" cy="306" r="8" fill="#ffffff" fill-opacity="0.25"/>
          <rect x="430" y="125" width="220" height="118" rx="20" fill="#ffffff" fill-opacity="0.95"/>
          <path d="M465 182 L488 205 L530 158" fill="none" stroke="#10b981" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
          <rect x="550" y="166" width="70" height="14" rx="7" fill="${c1}" fill-opacity="0.35"/>
          <rect x="550" y="192" width="52" height="12" rx="6" fill="${c2}" fill-opacity="0.5"/>`;

      case "scale-balance":
        return `
          <line x1="400" y1="100" x2="400" y2="320" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
          <rect x="330" y="314" width="140" height="18" rx="9" fill="#ffffff" fill-opacity="0.92"/>
          <line x1="230" y1="145" x2="570" y2="145" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
          <path d="M230 145 L186 236 L274 236 Z" fill="#ffffff" fill-opacity="0.25" stroke="#ffffff" stroke-width="3"/>
          <path d="M570 145 L526 236 L614 236 Z" fill="#ffffff" fill-opacity="0.88"/>
          <circle cx="400" cy="145" r="14" fill="${accent}"/>`;

      case "reframe-prism":
        return `
          <polygon points="400,90 540,305 260,305" fill="#ffffff" fill-opacity="0.2" stroke="#ffffff" stroke-width="4"/>
          <line x1="120" y1="215" x2="318" y2="215" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
          <line x1="478" y1="196" x2="680" y2="146" stroke="#fde047" stroke-width="8" stroke-linecap="round"/>
          <line x1="486" y1="216" x2="680" y2="216" stroke="#6ee7b7" stroke-width="8" stroke-linecap="round"/>
          <line x1="478" y1="236" x2="680" y2="286" stroke="#93c5fd" stroke-width="8" stroke-linecap="round"/>`;

      case "ladder-steps":
        return `
          <path d="M120 365 L290 365 L290 295 L410 295 L410 225 L530 225 L530 155 L680 155 L680 365 Z" fill="#ffffff" fill-opacity="0.18"/>
          <path d="M150 365 L290 365 L290 295 L410 295 L410 225 L530 225 L530 155 L670 155" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="350" cy="245" r="24" fill="${accent}"/>
          <circle cx="595" cy="105" r="28" fill="#fde047" fill-opacity="0.9"/>`;

      case "courage-sunrise":
        return `
          <circle cx="400" cy="240" r="115" fill="#fde047" fill-opacity="0.28"/>
          <circle cx="400" cy="240" r="76" fill="#fef08a" fill-opacity="0.88"/>
          <path d="M60 320 L250 185 L395 290 L535 160 L740 320 L740 420 L60 420 Z" fill="#ffffff" fill-opacity="0.24"/>
          <path d="M180 350 Q400 295 620 350" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round" stroke-dasharray="14 10"/>`;

      case "shield-calm":
        return `
          <path d="M400 78 L535 130 L535 225 C535 295 470 342 400 364 C330 342 265 295 265 225 L265 130 Z" fill="#ffffff" fill-opacity="0.22" stroke="#ffffff" stroke-width="5"/>
          <path d="M400 112 L505 152 L505 222 C505 276 456 312 400 330 C344 312 295 276 295 222 L295 152 Z" fill="#ffffff" fill-opacity="0.9"/>
          <path d="M356 222 L388 254 L452 184" fill="none" stroke="${c2}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;

      case "break-leaf":
        return `
          <circle cx="400" cy="210" r="130" fill="#ffffff" fill-opacity="0.14"/>
          <path d="M295 315 C295 170 400 100 535 100 C535 235 450 320 295 315 Z" fill="#ffffff" fill-opacity="0.92"/>
          <path d="M285 322 Q395 225 510 125" fill="none" stroke="${c2}" stroke-width="7" stroke-linecap="round"/>
          <path d="M375 245 L445 235 M415 205 L425 148" stroke="${c2}" stroke-width="5" stroke-linecap="round"/>`;

      case "stress-gauge":
        return `
          <path d="M220 285 A180 180 0 0 1 580 285" fill="none" stroke="#ffffff" stroke-opacity="0.28" stroke-width="26" stroke-linecap="round"/>
          <path d="M220 285 A180 180 0 0 1 395 105" fill="none" stroke="#6ee7b7" stroke-width="26" stroke-linecap="round"/>
          <line x1="400" y1="285" x2="318" y2="165" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
          <circle cx="400" cy="285" r="22" fill="#ffffff"/>
          <circle cx="400" cy="285" r="10" fill="${c1}"/>`;

      case "moon-sleep":
        return `
          <path d="M445 108 A110 110 0 1 0 532 282 A88 88 0 1 1 445 108 Z" fill="#fef08a" fill-opacity="0.92"/>
          <circle cx="245" cy="145" r="6" fill="#ffffff"/>
          <circle cx="290" cy="235" r="4" fill="#ffffff"/>
          <circle cx="575" cy="135" r="7" fill="#ffffff"/>
          <circle cx="620" cy="220" r="5" fill="#ffffff"/>
          <path d="M120 340 Q280 295 440 335 T720 320" fill="none" stroke="#ffffff" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round"/>`;

      case "hourglass-pause":
        return `
          <rect x="300" y="88" width="200" height="18" rx="9" fill="#ffffff" fill-opacity="0.92"/>
          <rect x="300" y="314" width="200" height="18" rx="9" fill="#ffffff" fill-opacity="0.92"/>
          <path d="M322 106 L478 106 L418 205 L478 314 L322 314 L382 205 Z" fill="#ffffff" fill-opacity="0.22" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>
          <path d="M342 308 L458 308 L400 248 Z" fill="#fde047" fill-opacity="0.88"/>
          <circle cx="400" cy="210" r="6" fill="#fde047"/>`;

      case "dialogue-warm":
        return `
          <rect x="165" y="102" width="265" height="130" rx="26" fill="#ffffff" fill-opacity="0.94"/>
          <polygon points="215,232 255,232 205,270" fill="#ffffff" fill-opacity="0.94"/>
          <rect x="200" y="142" width="165" height="14" rx="7" fill="${c1}" fill-opacity="0.5"/>
          <rect x="200" y="172" width="120" height="14" rx="7" fill="${c1}" fill-opacity="0.28"/>
          <rect x="380" y="185" width="255" height="122" rx="26" fill="#ffffff" fill-opacity="0.25" stroke="#ffffff" stroke-width="3"/>
          <polygon points="575,307 535,307 585,342" fill="#ffffff" fill-opacity="0.25"/>
          <rect x="416" y="224" width="160" height="14" rx="7" fill="#ffffff"/>
          <rect x="416" y="252" width="110" height="14" rx="7" fill="#ffffff" fill-opacity="0.72"/>`;

      case "growth-sprout":
        return `
          <path d="M160 340 Q400 300 640 340" fill="none" stroke="#ffffff" stroke-opacity="0.45" stroke-width="8" stroke-linecap="round"/>
          <path d="M400 322 L400 175" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
          <path d="M400 232 C320 225 275 165 290 112 C355 112 395 165 400 232 Z" fill="#86efac" fill-opacity="0.94"/>
          <path d="M400 202 C480 195 525 135 510 82 C445 82 405 135 400 202 Z" fill="#ffffff" fill-opacity="0.94"/>
          <circle cx="400" cy="140" r="18" fill="#fde047"/>`;

      case "breath-orbit":
        return `
          <circle cx="400" cy="210" r="145" fill="none" stroke="#ffffff" stroke-opacity="0.22" stroke-width="3" stroke-dasharray="10 10"/>
          <circle cx="400" cy="210" r="106" fill="#ffffff" fill-opacity="0.16"/>
          <circle cx="400" cy="210" r="68" fill="#ffffff" fill-opacity="0.88"/>
          <circle cx="400" cy="210" r="30" fill="${c2}" fill-opacity="0.85"/>
          <circle cx="520" cy="128" r="12" fill="#fde047"/>
          <circle cx="280" cy="292" r="10" fill="#99f6e4"/>`;

      case "five-senses":
        return `
          <circle cx="400" cy="210" r="138" fill="#ffffff" fill-opacity="0.1"/>
          <circle cx="400" cy="210" r="98" fill="#ffffff" fill-opacity="0.16"/>
          <circle cx="400" cy="210" r="52" fill="#ffffff" fill-opacity="0.92"/>
          <circle cx="400" cy="96" r="24" fill="#ffffff" fill-opacity="0.9"/>
          <circle cx="508" cy="175" r="24" fill="#ffffff" fill-opacity="0.9"/>
          <circle cx="468" cy="302" r="24" fill="#ffffff" fill-opacity="0.9"/>
          <circle cx="332" cy="302" r="24" fill="#ffffff" fill-opacity="0.9"/>
          <circle cx="292" cy="175" r="24" fill="#ffffff" fill-opacity="0.9"/>
          <circle cx="400" cy="210" r="18" fill="${accent}"/>`;

      case "habit-chain":
        return `
          <rect x="175" y="168" width="145" height="84" rx="42" fill="none" stroke="#ffffff" stroke-width="18"/>
          <rect x="300" y="168" width="145" height="84" rx="42" fill="none" stroke="#fde047" stroke-width="18"/>
          <rect x="425" y="168" width="145" height="84" rx="42" fill="none" stroke="#ffffff" stroke-width="18"/>
          <circle cx="622" cy="210" r="28" fill="#6ee7b7"/>
          <path d="M610 210 L620 220 L638 198" fill="none" stroke="#065f46" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;

      case "target-focus":
        return `
          <circle cx="400" cy="210" r="130" fill="#ffffff" fill-opacity="0.18"/>
          <circle cx="400" cy="210" r="92" fill="#ffffff" fill-opacity="0.9"/>
          <circle cx="400" cy="210" r="56" fill="${c1}" fill-opacity="0.22"/>
          <circle cx="400" cy="210" r="24" fill="${accent}"/>
          <line x1="518" y1="92" x2="412" y2="198" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
          <polygon points="402,208 424,202 408,186" fill="#ffffff"/>`;

      case "voice-wave":
        return `
          <circle cx="245" cy="210" r="64" fill="#ffffff" fill-opacity="0.92"/>
          <rect x="228" y="176" width="34" height="54" rx="17" fill="${c1}"/>
          <path d="M214 218 A31 31 0 0 0 276 218" fill="none" stroke="${c2}" stroke-width="6" stroke-linecap="round"/>
          <line x1="245" y1="249" x2="245" y2="266" stroke="${c2}" stroke-width="6" stroke-linecap="round"/>
          <rect x="355" y="175" width="18" height="70" rx="9" fill="#ffffff" fill-opacity="0.9"/>
          <rect x="395" y="135" width="18" height="150" rx="9" fill="#fde047"/>
          <rect x="435" y="155" width="18" height="110" rx="9" fill="#ffffff" fill-opacity="0.9"/>
          <rect x="475" y="122" width="18" height="176" rx="9" fill="#99f6e4"/>
          <rect x="515" y="165" width="18" height="90" rx="9" fill="#ffffff" fill-opacity="0.9"/>
          <rect x="555" y="185" width="18" height="50" rx="9" fill="#ffffff" fill-opacity="0.72"/>`;

      case "stage-podium":
        return `
          <polygon points="400,55 245,355 555,355" fill="#ffffff" fill-opacity="0.14"/>
          <rect x="330" y="210" width="140" height="132" rx="14" fill="#ffffff" fill-opacity="0.92"/>
          <circle cx="400" cy="148" r="30" fill="#ffffff" fill-opacity="0.96"/>
          <rect x="355" y="186" width="90" height="24" rx="12" fill="${c2}"/>
          <circle cx="220" cy="312" r="22" fill="#ffffff" fill-opacity="0.35"/>
          <circle cx="580" cy="312" r="22" fill="#ffffff" fill-opacity="0.35"/>`;

      case "listening-ear":
        return `
          <circle cx="290" cy="210" r="88" fill="#ffffff" fill-opacity="0.22"/>
          <circle cx="290" cy="210" r="56" fill="#ffffff" fill-opacity="0.92"/>
          <path d="M276 196 C276 174 312 174 312 204 C312 222 292 226 292 242" fill="none" stroke="${c1}" stroke-width="8" stroke-linecap="round"/>
          <path d="M405 162 A72 72 0 0 1 405 258" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>
          <path d="M448 134 A110 110 0 0 1 448 286" fill="none" stroke="#99f6e4" stroke-width="8" stroke-linecap="round"/>
          <path d="M492 108 A145 145 0 0 1 492 312" fill="none" stroke="#ffffff" stroke-opacity="0.55" stroke-width="7" stroke-linecap="round"/>`;

      case "team-bridge":
        return `
          <circle cx="240" cy="172" r="36" fill="#ffffff" fill-opacity="0.94"/>
          <circle cx="560" cy="172" r="36" fill="#ffffff" fill-opacity="0.94"/>
          <circle cx="400" cy="126" r="30" fill="#fde047"/>
          <line x1="274" y1="162" x2="370" y2="134" stroke="#ffffff" stroke-width="6" stroke-dasharray="8 6"/>
          <line x1="526" y1="162" x2="430" y2="134" stroke="#ffffff" stroke-width="6" stroke-dasharray="8 6"/>
          <path d="M180 302 C180 245 300 245 300 302" fill="#ffffff" fill-opacity="0.3"/>
          <path d="M500 302 C500 245 620 245 620 302" fill="#ffffff" fill-opacity="0.3"/>
          <path d="M265 288 Q400 226 535 288" fill="none" stroke="#86efac" stroke-width="9" stroke-linecap="round"/>`;

      case "compass-lead":
      default:
        return `
          <circle cx="400" cy="210" r="126" fill="#ffffff" fill-opacity="0.18"/>
          <circle cx="400" cy="210" r="96" fill="#ffffff" fill-opacity="0.95"/>
          <polygon points="400,130 426,210 400,192 374,210" fill="${accent}"/>
          <polygon points="400,290 426,210 400,228 374,210" fill="${c1}" fill-opacity="0.45"/>
          <circle cx="400" cy="210" r="10" fill="${c1}"/>`;
    }
  }

  function createTopicIllustration(options) {
    const {
      scene = "compass-lead",
      c1 = "#4338ca",
      c2 = "#0d9488",
      accent = "#f59e0b",
      badge = ""
    } = options || {};
    const safeBadge = escXml(badge).slice(0, 48);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" role="img" aria-hidden="true">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="420" rx="28" fill="url(#bg)"/>
      <circle cx="110" cy="80" r="145" fill="#ffffff" fill-opacity="0.07"/>
      <circle cx="715" cy="360" r="165" fill="#ffffff" fill-opacity="0.08"/>
      <path d="M0 345 Q240 285 470 338 T800 315 L800 420 L0 420 Z" fill="#ffffff" fill-opacity="0.1"/>
      ${renderSceneArt(scene, c1, c2, accent)}
      ${safeBadge ? `
        <rect x="34" y="348" width="${Math.min(732, Math.max(170, safeBadge.length * 10 + 48))}" height="38" rx="19" fill="#0f172a" fill-opacity="0.34"/>
        <text x="58" y="373" fill="#ffffff" font-family="Noto Sans Telugu, Inter, Segoe UI, sans-serif" font-size="16" font-weight="600">${safeBadge}</text>
      ` : ""}
    </svg>`;
    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  // Distinct topic visual metadata for all 16 chapters
  const CHAPTER_VISUALS = {
    overthinking: { scene: "thought-clarity", c1: "#2563eb", c2: "#0d9488", accent: "#f59e0b" },
    "negative-thinking": { scene: "reframe-prism", c1: "#4f46e5", c2: "#ec4899", accent: "#fbbf24" },
    fear: { scene: "ladder-steps", c1: "#312e81", c2: "#d97706", accent: "#fde047" },
    stress: { scene: "break-leaf", c1: "#047857", c2: "#0284c7", accent: "#6ee7b7" },
    anger: { scene: "hourglass-pause", c1: "#0f766e", c2: "#3b82f6", accent: "#fbbf24" },
    confidence: { scene: "growth-sprout", c1: "#4338ca", c2: "#059669", accent: "#f59e0b" },
    "emotional-intelligence": { scene: "dialogue-warm", c1: "#be185d", c2: "#4f46e5", accent: "#fde047" },
    mindfulness: { scene: "breath-orbit", c1: "#0d9488", c2: "#1d4ed8", accent: "#f59e0b" },
    discipline: { scene: "target-focus", c1: "#1e3a8a", c2: "#0891b2", accent: "#f97316" },
    "mind-transformation": { scene: "schedule-clock", c1: "#065f46", c2: "#4f46e5", accent: "#fbbf24" },
    "speaking-skills": { scene: "stage-podium", c1: "#4338ca", c2: "#0284c7", accent: "#fbbf24" },
    "communication-skills": { scene: "team-bridge", c1: "#0f766e", c2: "#2563eb", accent: "#f59e0b" },
    "social-skills": { scene: "dialogue-warm", c1: "#e11d48", c2: "#4338ca", accent: "#fbbf24" },
    "listening-skills": { scene: "listening-ear", c1: "#115e59", c2: "#4f46e5", accent: "#38bdf8" },
    "body-language": { scene: "shield-calm", c1: "#3730a3", c2: "#059669", accent: "#fbbf24" },
    "leadership-decision-making": { scene: "compass-lead", c1: "#1e1b4b", c2: "#0d9488", accent: "#f59e0b" }
  };

  // Dedicated visual scene specs for all 80 Practical Techniques (5 per chapter)
  const TECH_VISUAL_SPECS = {
    overthinking: [
      { scene: "thought-clarity", c1: "#3b82f6", c2: "#1d4ed8", accent: "#f59e0b" },
      { scene: "brain-dump", c1: "#0d9488", c2: "#2563eb", accent: "#f97316" },
      { scene: "action-timer", c1: "#4f46e5", c2: "#0284c7", accent: "#10b981" },
      { scene: "schedule-clock", c1: "#1e40af", c2: "#0f766e", accent: "#fbbf24" },
      { scene: "thought-label", c1: "#4338ca", c2: "#059669", accent: "#38bdf8" }
    ],
    "negative-thinking": [
      { scene: "thought-label", c1: "#6366f1", c2: "#db2777", accent: "#fde047" },
      { scene: "scale-balance", c1: "#4f46e5", c2: "#0d9488", accent: "#f59e0b" },
      { scene: "dialogue-warm", c1: "#7c3aed", c2: "#2563eb", accent: "#34d399" },
      { scene: "team-bridge", c1: "#db2777", c2: "#4f46e5", accent: "#fbbf24" },
      { scene: "reframe-prism", c1: "#4338ca", c2: "#0891b2", accent: "#f59e0b" }
    ],
    fear: [
      { scene: "courage-sunrise", c1: "#312e81", c2: "#d97706", accent: "#fef08a" },
      { scene: "ladder-steps", c1: "#4f46e5", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "breath-orbit", c1: "#0284c7", c2: "#4f46e5", accent: "#34d399" },
      { scene: "shield-calm", c1: "#1e3a8a", c2: "#059669", accent: "#fbbf24" },
      { scene: "growth-sprout", c1: "#4338ca", c2: "#d97706", accent: "#fde047" }
    ],
    stress: [
      { scene: "stress-gauge", c1: "#0f766e", c2: "#2563eb", accent: "#34d399" },
      { scene: "break-leaf", c1: "#059669", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "target-focus", c1: "#2563eb", c2: "#4338ca", accent: "#f97316" },
      { scene: "breath-orbit", c1: "#0891b2", c2: "#047857", accent: "#fde047" },
      { scene: "moon-sleep", c1: "#1e1b4b", c2: "#0f766e", accent: "#fef08a" }
    ],
    anger: [
      { scene: "stress-gauge", c1: "#b45309", c2: "#0f766e", accent: "#fde047" },
      { scene: "hourglass-pause", c1: "#0d9488", c2: "#1d4ed8", accent: "#fbbf24" },
      { scene: "dialogue-warm", c1: "#0f766e", c2: "#4338ca", accent: "#34d399" },
      { scene: "team-bridge", c1: "#2563eb", c2: "#059669", accent: "#fbbf24" },
      { scene: "shield-calm", c1: "#115e59", c2: "#312e81", accent: "#38bdf8" }
    ],
    confidence: [
      { scene: "habit-chain", c1: "#4338ca", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "growth-sprout", c1: "#059669", c2: "#2563eb", accent: "#fde047" },
      { scene: "scale-balance", c1: "#4f46e5", c2: "#7c3aed", accent: "#34d399" },
      { scene: "brain-dump", c1: "#0284c7", c2: "#4338ca", accent: "#f59e0b" },
      { scene: "stage-podium", c1: "#312e81", c2: "#059669", accent: "#fbbf24" }
    ],
    "emotional-intelligence": [
      { scene: "reframe-prism", c1: "#be185d", c2: "#4f46e5", accent: "#fde047" },
      { scene: "hourglass-pause", c1: "#4338ca", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "scale-balance", c1: "#0f766e", c2: "#7c3aed", accent: "#38bdf8" },
      { scene: "listening-ear", c1: "#1d4ed8", c2: "#0d9488", accent: "#34d399" },
      { scene: "team-bridge", c1: "#db2777", c2: "#0f766e", accent: "#fbbf24" }
    ],
    mindfulness: [
      { scene: "break-leaf", c1: "#0d9488", c2: "#047857", accent: "#fde047" },
      { scene: "breath-orbit", c1: "#0284c7", c2: "#0d9488", accent: "#99f6e4" },
      { scene: "five-senses", c1: "#4338ca", c2: "#0d9488", accent: "#f59e0b" },
      { scene: "moon-sleep", c1: "#1e3a8a", c2: "#0f766e", accent: "#fde047" },
      { scene: "courage-sunrise", c1: "#0f766e", c2: "#6366f1", accent: "#fef08a" }
    ],
    discipline: [
      { scene: "target-focus", c1: "#1e40af", c2: "#0891b2", accent: "#f97316" },
      { scene: "action-timer", c1: "#4338ca", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "shield-calm", c1: "#0f172a", c2: "#2563eb", accent: "#38bdf8" },
      { scene: "habit-chain", c1: "#047857", c2: "#4f46e5", accent: "#fde047" },
      { scene: "ladder-steps", c1: "#312e81", c2: "#059669", accent: "#fbbf24" }
    ],
    "mind-transformation": [
      { scene: "schedule-clock", c1: "#047857", c2: "#0284c7", accent: "#fbbf24" },
      { scene: "brain-dump", c1: "#4338ca", c2: "#0d9488", accent: "#f59e0b" },
      { scene: "courage-sunrise", c1: "#1e3a8a", c2: "#059669", accent: "#fde047" },
      { scene: "thought-clarity", c1: "#6366f1", c2: "#0f766e", accent: "#fbbf24" },
      { scene: "habit-chain", c1: "#059669", c2: "#4338ca", accent: "#6ee7b7" }
    ],
    "speaking-skills": [
      { scene: "stage-podium", c1: "#4338ca", c2: "#0284c7", accent: "#fbbf24" },
      { scene: "thought-label", c1: "#0d9488", c2: "#4f46e5", accent: "#34d399" },
      { scene: "hourglass-pause", c1: "#312e81", c2: "#0891b2", accent: "#fde047" },
      { scene: "voice-wave", c1: "#2563eb", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "courage-sunrise", c1: "#4f46e5", c2: "#059669", accent: "#fef08a" }
    ],
    "communication-skills": [
      { scene: "scale-balance", c1: "#0f766e", c2: "#2563eb", accent: "#fbbf24" },
      { scene: "dialogue-warm", c1: "#0284c7", c2: "#4338ca", accent: "#34d399" },
      { scene: "compass-lead", c1: "#4f46e5", c2: "#0d9488", accent: "#f59e0b" },
      { scene: "team-bridge", c1: "#059669", c2: "#2563eb", accent: "#fde047" },
      { scene: "shield-calm", c1: "#312e81", c2: "#0f766e", accent: "#38bdf8" }
    ],
    "social-skills": [
      { scene: "team-bridge", c1: "#e11d48", c2: "#4338ca", accent: "#fbbf24" },
      { scene: "shield-calm", c1: "#1e3a8a", c2: "#0d9488", accent: "#34d399" },
      { scene: "dialogue-warm", c1: "#be185d", c2: "#0f766e", accent: "#fde047" },
      { scene: "courage-sunrise", c1: "#4f46e5", c2: "#db2777", accent: "#fef08a" },
      { scene: "scale-balance", c1: "#0d9488", c2: "#4338ca", accent: "#fbbf24" }
    ],
    "listening-skills": [
      { scene: "listening-ear", c1: "#115e59", c2: "#2563eb", accent: "#38bdf8" },
      { scene: "hourglass-pause", c1: "#4338ca", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "reframe-prism", c1: "#0f766e", c2: "#6366f1", accent: "#fde047" },
      { scene: "thought-clarity", c1: "#2563eb", c2: "#059669", accent: "#fbbf24" },
      { scene: "dialogue-warm", c1: "#312e81", c2: "#0d9488", accent: "#34d399" }
    ],
    "body-language": [
      { scene: "courage-sunrise", c1: "#3730a3", c2: "#059669", accent: "#fef08a" },
      { scene: "ladder-steps", c1: "#1e40af", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "dialogue-warm", c1: "#4338ca", c2: "#0284c7", accent: "#34d399" },
      { scene: "breath-orbit", c1: "#0f766e", c2: "#4f46e5", accent: "#fbbf24" },
      { scene: "five-senses", c1: "#312e81", c2: "#0891b2", accent: "#fde047" }
    ],
    "leadership-decision-making": [
      { scene: "team-bridge", c1: "#1e1b4b", c2: "#0d9488", accent: "#fbbf24" },
      { scene: "compass-lead", c1: "#312e81", c2: "#0284c7", accent: "#f59e0b" },
      { scene: "growth-sprout", c1: "#047857", c2: "#4338ca", accent: "#fde047" },
      { scene: "thought-clarity", c1: "#1d4ed8", c2: "#0f766e", accent: "#fbbf24" },
      { scene: "target-focus", c1: "#4338ca", c2: "#059669", accent: "#f97316" }
    ]
  };

  // Dedicated visual scene specs for all 18 interactive Sub-Lessons (Speaking 1-8, Communication 1-10)
  const SUBLESSON_VISUAL_SPECS = {
    "sp-1": { scene: "dialogue-warm", c1: "#4338ca", c2: "#0d9488", accent: "#fbbf24" },
    "sp-2": { scene: "action-timer", c1: "#0f766e", c2: "#2563eb", accent: "#fde047" },
    "sp-3": { scene: "reframe-prism", c1: "#2563eb", c2: "#7c3aed", accent: "#34d399" },
    "sp-4": { scene: "thought-label", c1: "#4f46e5", c2: "#059669", accent: "#fbbf24" },
    "sp-5": { scene: "stage-podium", c1: "#312e81", c2: "#0284c7", accent: "#fde047" },
    "sp-6": { scene: "voice-wave", c1: "#0891b2", c2: "#4338ca", accent: "#fbbf24" },
    "sp-7": { scene: "courage-sunrise", c1: "#7c3aed", c2: "#0d9488", accent: "#fef08a" },
    "sp-8": { scene: "breath-orbit", c1: "#047857", c2: "#2563eb", accent: "#fbbf24" },
    "cm-1": { scene: "dialogue-warm", c1: "#0d9488", c2: "#2563eb", accent: "#fbbf24" },
    "cm-2": { scene: "growth-sprout", c1: "#be185d", c2: "#4338ca", accent: "#fde047" },
    "cm-3": { scene: "team-bridge", c1: "#2563eb", c2: "#059669", accent: "#fbbf24" },
    "cm-4": { scene: "scale-balance", c1: "#312e81", c2: "#0d9488", accent: "#fef08a" },
    "cm-5": { scene: "target-focus", c1: "#1e40af", c2: "#4f46e5", accent: "#f97316" },
    "cm-6": { scene: "listening-ear", c1: "#0f766e", c2: "#1d4ed8", accent: "#38bdf8" },
    "cm-7": { scene: "hourglass-pause", c1: "#4338ca", c2: "#059669", accent: "#fbbf24" },
    "cm-8": { scene: "shield-calm", c1: "#1e3a8a", c2: "#0d9488", accent: "#34d399" },
    "cm-9": { scene: "thought-clarity", c1: "#0284c7", c2: "#7c3aed", accent: "#fde047" },
    "cm-10": { scene: "stage-podium", c1: "#047857", c2: "#4338ca", accent: "#fbbf24" }
  };

  window.MIND_MASTERY_VISUALS = {
    createChapterVisual(chapterId, label) {
      const spec = CHAPTER_VISUALS[chapterId] || { scene: "compass-lead", c1: "#4338ca", c2: "#0d9488", accent: "#f59e0b" };
      return createTopicIllustration({ ...spec, badge: label });
    },
    createTechniqueVisual(chapterId, techIndex, label) {
      const arr = TECH_VISUAL_SPECS[chapterId] || [];
      const spec = arr[techIndex] || CHAPTER_VISUALS[chapterId] || { scene: "compass-lead", c1: "#4338ca", c2: "#0d9488", accent: "#f59e0b" };
      return createTopicIllustration({ ...spec, badge: label });
    },
    createSubLessonVisual(subId, label) {
      const spec = SUBLESSON_VISUAL_SPECS[subId] || { scene: "dialogue-warm", c1: "#4338ca", c2: "#0d9488", accent: "#fbbf24" };
      return createTopicIllustration({ ...spec, badge: label });
    }
  };
})();
