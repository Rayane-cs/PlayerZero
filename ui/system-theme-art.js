const WORLD_ART = {
  inscription: {
    corner: `
      <path class="art-accent" d="M0.75 82V24L24 0.75H82" />
      <path class="art-antique" d="M5 78V26L26 5H78" />
      <path class="art-secondary" d="M9 74V27L27 9H74" />
      <path class="art-antique" d="M1 52h10m0-12 7-7m12-22V1m10 10-7 7" />
      <path class="art-accent" d="M16 40V25l9-9h15" />
      <polygon class="art-fill-surface" points="21,21 28,14 35,21 28,28" />
      <polygon class="art-accent" points="21,21 28,14 35,21 28,28" />
      <polygon class="art-secondary-fill" points="24.5,21 28,17.5 31.5,21 28,24.5" />
      <path class="art-antique" d="M46 15h18m-49 31v18" />
      <path class="art-secondary" d="M50 20h10m-30 20v10" />
    `,
    crown: `
      <path class="art-antique" d="M10 24H92l12-10h52l12 10H250" />
      <path class="art-accent" d="M28 24 58 18h36l16-14h40l16 14h36l30 6" />
      <path class="art-secondary" d="M72 21h28l18-13h24l18 13h28" />
      <polygon class="art-fill-surface" points="130,3 145,18 130,29 115,18" />
      <polygon class="art-accent" points="130,3 145,18 130,29 115,18" />
      <polygon class="art-secondary-fill" points="130,10 137,18 130,23 123,18" />
      <path class="art-antique" d="M106 24l10-10m48 10-10-10M46 21h18m132 0h18" />
    `,
    base: `
      <path class="art-antique" d="M14 6h68l10 10h36l10-10h68" />
      <path class="art-accent" d="M36 9h52l14 11h16l14-11h52" />
      <polygon class="art-secondary-fill" points="110,6 116,12 110,18 104,12" />
      <path class="art-secondary" d="M68 13h22m40 0h22" />
    `,
    rail: `
      <path class="art-antique" d="M12 4v38M12 78v38" />
      <path class="art-accent" d="M12 40l7 20-7 20-7-20z" />
      <polygon class="art-secondary-fill" points="12,53 16,60 12,67 8,60" />
      <path class="art-secondary" d="M17 18v14m0 56v14" />
    `,
    seal: `
      <polygon class="art-accent" points="24,4 42,36 6,36" />
      <polygon class="art-antique" points="24,11 36,33 12,33" />
      <circle class="art-secondary" cx="24" cy="25" r="5" />
      <circle class="art-secondary-fill" cx="24" cy="25" r="2" />
      <path class="art-accent" d="M24 2v4M8 10l4 3m28-3-4 3M4 25h4m32 0h4" />
    `,
    pattern: `
      <path stroke="var(--system-accent)" stroke-width="0.7" fill="none" d="M0 32 32 0 64 32 32 64Z" />
      <path stroke="var(--system-secondary)" stroke-width="0.6" fill="none" d="M16 32 32 16 48 32 32 48Z" />
      <path stroke="var(--system-antique)" stroke-width="0.6" fill="none" d="M0 16h12m40 0h12M0 48h12m40 0h12M32 0v8m0 48v8" />
    `,
  },
  rose: {
    corner: `
      <path class="art-accent" d="M0.75 82V24L24 0.75H82" />
      <path class="art-antique" d="M5 78V27C6 15 15 6 27 5h51" />
      <path class="art-secondary" d="M9 72V29c1-11 9-19 20-20h43" />
      <path class="art-accent" d="M16 30c0-9 7-13 13-13-2 7-6 11-13 13zm13-13c9 0 13 7 13 13-7-2-11-6-13-13z" />
      <polygon class="art-secondary-fill" points="21,21 26,16 31,21 26,26" />
      <path class="art-antique" d="M46 14c8 4 16 4 24 0M14 46c4 8 4 16 0 24" />
    `,
    crown: `
      <path class="art-antique" d="M20 24c30-2 52-6 76-14 14 10 22 10 34 2 12 8 20 8 34-2 24 8 46 12 76 14" />
      <path class="art-accent" d="M130 4c-11 6-11 16 0 24 11-8 11-18 0-24z" />
      <path class="art-secondary" d="M114 16c6-7 12-7 16 0 4-7 10-7 16 0" />
      <circle class="art-secondary-fill" cx="130" cy="17" r="3.2" />
    `,
    base: `
      <path class="art-antique" d="M26 8c28 2 52 6 84 12 32-6 56-10 84-12" />
      <path class="art-accent" d="M96 12c6 6 10 8 14 9 4-1 8-3 14-9" />
      <circle class="art-secondary-fill" cx="110" cy="13" r="2.5" />
    `,
    rail: `
      <path class="art-antique" d="M12 6c5 14-5 28 0 42 5 14-5 28 0 42" />
      <path class="art-accent" d="M12 48c6 6 6 18 0 24-6-6-6-18 0-24z" />
      <circle class="art-secondary-fill" cx="12" cy="60" r="2.5" />
    `,
    seal: `
      <path class="art-accent" d="M24 6c9 7 9 18 0 26-9-8-9-19 0-26z" />
      <path class="art-secondary" d="M10 18c8-3 12 2 14 8 2-6 6-11 14-8-2 10-8 15-14 18-6-3-12-8-14-18z" />
      <circle class="art-secondary-fill" cx="24" cy="21" r="2.5" />
    `,
    pattern: `
      <circle stroke="var(--system-accent)" stroke-width="0.6" fill="none" cx="32" cy="32" r="20" />
      <path stroke="var(--system-secondary)" stroke-width="0.55" fill="none" d="M32 4c10 12 10 44 0 56M4 32c12-10 44-10 56 0" />
    `,
  },
  fortress: {
    corner: `
      <path class="art-accent" d="M0.75 82V24L24 0.75H82" />
      <path class="art-antique" d="M5 78V28h12V17h11V5h50" />
      <path class="art-secondary" d="M9 74V32h13V22h10V9h42" />
      <rect class="art-fill-surface" x="15" y="15" width="13" height="13" />
      <rect class="art-accent" x="15" y="15" width="13" height="13" />
      <rect class="art-secondary-fill" x="18.5" y="18.5" width="6" height="6" />
      <path class="art-antique" d="M46 16h14v-6h12m-56 38v14h-6v12" />
    `,
    crown: `
      <path class="art-antique" d="M24 24h58v-8h14v8h14V12h40v12h14v-8h14v8h58" />
      <path class="art-accent" d="M74 20h34l10-12h24l10 12h34" />
      <polygon class="art-secondary-fill" points="130,10 138,18 130,26 122,18" />
    `,
    base: `
      <path class="art-antique" d="M20 8h58v8h16V8h32v8h16V8h58" />
      <rect class="art-secondary-fill" x="106" y="8" width="8" height="8" />
    `,
    rail: `
      <path class="art-antique" d="M8 6v36h8v36H8v36" />
      <rect class="art-accent" x="7" y="51" width="10" height="18" />
      <rect class="art-secondary-fill" x="10" y="56" width="4" height="8" />
    `,
    seal: `
      <path class="art-accent" d="M8 12h8v6h8v-6h8v6h8v-6h8v14l-20 14L8 26z" />
      <polygon class="art-secondary" points="24,18 32,26 24,34 16,26" />
      <circle class="art-secondary-fill" cx="24" cy="26" r="2.2" />
    `,
    pattern: `
      <path stroke="var(--system-accent)" stroke-width="0.65" fill="none" d="M0 16h32v16h32M0 48h32V32h32M16 0v32M48 32v32" />
      <path stroke="var(--system-secondary)" stroke-width="0.5" fill="none" d="M28 12l4-4 4 4-4 4z" />
    `,
  },
  botanical: {
    corner: `
      <path class="art-accent" d="M0.75 82V24L24 0.75H82" />
      <path class="art-antique" d="M5 78C5 44 12 22 30 10c12-5 26-5 48-5" />
      <path class="art-secondary" d="M9 70c2-24 9-39 26-48 10-5 20-13 38-13" />
      <path class="art-accent" d="M15 30c7-11 18-15 28-15-4 11-15 17-28 15z" />
      <circle class="art-secondary-fill" cx="26" cy="24" r="3" />
    `,
    crown: `
      <path class="art-antique" d="M24 24c38-2 68-8 88-16 12 8 24 8 36 0 20 8 50 14 88 16" />
      <path class="art-accent" d="M130 4c-9 8-9 18 0 24 9-6 9-16 0-24zm-22 14c10-6 18-2 22 6 4-8 12-12 22-6" />
      <circle class="art-secondary-fill" cx="130" cy="17" r="3" />
    `,
    base: `
      <path class="art-antique" d="M24 8c36 4 64 10 86 12 22-2 50-8 86-12" />
      <path class="art-secondary" d="M98 11c8 5 16 5 24 0" />
      <circle class="art-secondary-fill" cx="110" cy="13" r="2.5" />
    `,
    rail: `
      <path class="art-antique" d="M12 6c-6 18 6 36 0 54s6 36 0 54" />
      <path class="art-accent" d="M12 46c8 8 8 20 0 28-8-8-8-20 0-28z" />
      <circle class="art-secondary-fill" cx="12" cy="60" r="2.5" />
    `,
    seal: `
      <path class="art-accent" d="M24 6c10 10 10 24 0 34-10-10-10-24 0-34z" />
      <path class="art-secondary" d="M10 24c8-6 18-6 28 0-10 6-20 6-28 0z" />
      <circle class="art-secondary-fill" cx="24" cy="24" r="3" />
    `,
    pattern: `
      <path stroke="var(--system-accent)" stroke-width="0.6" fill="none" d="M0 32c16-18 48-18 64 0-16 18-48 18-64 0z" />
      <path stroke="var(--system-secondary)" stroke-width="0.5" fill="none" d="M32 0c18 16 18 48 0 64-18-16-18-48 0-64z" />
    `,
  },
  geometry: {
    corner: `
      <path class="art-accent" d="M0.75 82V24L24 0.75H82" />
      <path class="art-antique" d="M5 78V26L26 5H78" />
      <path class="art-secondary" d="M9 72V27L27 9H72" />
      <polygon class="art-fill-surface" points="26,12 31,20 39,25 31,30 26,38 21,30 13,25 21,20" />
      <polygon class="art-accent" points="26,12 31,20 39,25 31,30 26,38 21,30 13,25 21,20" />
      <polygon class="art-secondary-fill" points="26,19 29.5,25 26,31 22.5,25" />
      <path class="art-antique" d="M46 18l7-7 7 7-7 7zM18 46l-7 7 7 7 7-7z" />
    `,
    crown: `
      <path class="art-antique" d="M18 24h82l16-16 14 8 14-8 16 16h82" />
      <polygon class="art-accent" points="130,3 136,12 146,18 136,24 130,33 124,24 114,18 124,12" />
      <circle class="art-secondary-fill" cx="130" cy="18" r="3" />
    `,
    base: `
      <path class="art-antique" d="M22 9h64l14 10 10-6 10 6 14-10h64" />
      <polygon class="art-secondary-fill" points="110,6 115,12 110,18 105,12" />
    `,
    rail: `
      <path class="art-antique" d="M12 4v36l8 20-8 20v36" />
      <polygon class="art-accent" points="12,48 19,60 12,72 5,60" />
      <circle class="art-secondary-fill" cx="12" cy="60" r="2.5" />
    `,
    seal: `
      <polygon class="art-accent" points="24,4 29,15 41,11 33,22 44,24 33,28 41,37 29,33 24,44 19,33 7,37 15,28 4,24 15,22 7,11 19,15" />
      <circle class="art-secondary" cx="24" cy="24" r="6" />
      <circle class="art-secondary-fill" cx="24" cy="24" r="2.5" />
    `,
    pattern: `
      <polygon stroke="var(--system-accent)" stroke-width="0.6" fill="none" points="32,4 40,24 60,32 40,40 32,60 24,40 4,32 24,24" />
      <rect stroke="var(--system-secondary)" stroke-width="0.5" fill="none" x="14" y="14" width="36" height="36" />
    `,
  },
  marble: {
    corner: `
      <path class="art-accent" d="M0.75 82V24L24 0.75H82" />
      <path class="art-antique" d="M5 78V26h15V6h58" />
      <path class="art-secondary" d="M9 74V30h16V9h49" />
      <path class="art-accent" d="M16 16h18v10H24v8h-8z" />
      <path class="art-antique" d="M44 11v9h11V11h11m-55 33h9v11H11v11" />
      <circle class="art-secondary-fill" cx="22" cy="22" r="2.6" />
    `,
    crown: `
      <path class="art-antique" d="M22 24h70L130 6l38 18h70" />
      <path class="art-accent" d="M98 22 130 9l32 13" />
      <circle class="art-secondary" cx="130" cy="18" r="6" />
      <circle class="art-secondary-fill" cx="130" cy="18" r="2.5" />
    `,
    base: `
      <path class="art-antique" d="M24 9h62l12 9h24l12-9h62" />
      <path class="art-secondary" d="M98 14h24" />
    `,
    rail: `
      <path class="art-antique" d="M9 6v108M15 6v108" />
      <rect class="art-accent" x="7" y="52" width="10" height="16" />
      <circle class="art-secondary-fill" cx="12" cy="60" r="2.2" />
    `,
    seal: `
      <path class="art-accent" d="M8 18 24 7l16 11H8zm4 4v15m8-15v15m8-15v15m8-15v15M6 40h36" />
      <circle class="art-secondary-fill" cx="24" cy="14" r="2" />
    `,
    pattern: `
      <path stroke="var(--system-accent)" stroke-width="0.6" fill="none" d="M0 16h64M0 48h64M16 0v64M48 0v64" />
      <path stroke="var(--system-antique)" stroke-width="0.55" fill="none" d="M22 22h20v20H22z" />
    `,
  },
  stone: {
    corner: `
      <path class="art-accent" d="M0.75 82V24L24 0.75H82" />
      <path class="art-antique" d="M5 78V27L27 5h51" />
      <path class="art-secondary" d="M9 70V29L29 9h41" />
      <path class="art-antique" d="M18 42l9-13 13-9m-7 20 9-7m-18-14 5 5" />
      <polygon class="art-secondary-fill" points="26,21 31,26 26,31 21,26" />
    `,
    crown: `
      <path class="art-antique" d="M20 24h78l14-14 18 5 18-5 14 14h78" />
      <path class="art-accent" d="M112 22l18-16 18 16-18 8z" />
      <polygon class="art-secondary-fill" points="130,12 135,18 130,24 125,18" />
    `,
    base: `
      <path class="art-antique" d="M20 8h68l10 10 12-5 12 5 10-10h68" />
      <polygon class="art-secondary-fill" points="110,7 115,12 110,17 105,12" />
    `,
    rail: `
      <path class="art-antique" d="M12 6v36l-5 9 10 18-5 9v36" />
      <polygon class="art-secondary-fill" points="12,54 16,60 12,66 8,60" />
    `,
    seal: `
      <polygon class="art-accent" points="16,6 32,6 40,22 30,42 18,42 8,22" />
      <path class="art-secondary" d="M24 12v24m-7-14 14-4m-14 12 14-4" />
      <circle class="art-secondary-fill" cx="24" cy="24" r="2.5" />
    `,
    pattern: `
      <path stroke="var(--system-accent)" stroke-width="0.6" fill="none" d="M0 24 22 12 44 28 64 16M12 64l18-24 22 10" />
      <path stroke="var(--system-secondary)" stroke-width="0.5" fill="none" d="M28 26l6-6 6 6-6 6z" />
    `,
  },
};

const ICON_MARKUP = {
  info: `<polygon points="16,3 28,16 16,29 4,16" /><path d="M16 11v6m0 4v1" />`,
  notice: `<polygon points="16,3 28,16 16,29 4,16" /><path d="M16 11v6m0 4v1" />`,
  world: `<polygon points="16,4 29,26 3,26" /><polygon class="icon-accent" points="16,12 22,23 10,23" /><circle class="icon-fill" cx="16" cy="19" r="1.6" />`,
  warning: `<polygon points="16,4 29,27 3,27" /><path d="M16 12v7m0 4v1.5" />`,
  damage: `<path d="M18 3 7 17h8l-1 12 11-16h-8z" />`,
  discovery: `<path d="M16 3l3.5 9.5L29 16l-9.5 3.5L16 29l-3.5-9.5L3 16l9.5-3.5z" /><circle class="icon-fill" cx="16" cy="16" r="2.2" />`,
  reward: `<path d="M10 6h12v6a6 6 0 0 1-12 0V6z" /><path d="M10 8H6v3a4 4 0 0 0 4 4m12-7h4v3a4 4 0 0 1-4 4m-6 3v6m-5 0h10" />`,
  story: `<polygon points="16,3 27,10 27,22 16,29 5,22 5,10" /><circle class="icon-accent" cx="16" cy="16" r="4.5" /><circle class="icon-fill" cx="16" cy="16" r="1.8" />`,
  quest: `<path d="M7 5h18v22H7z" /><path d="M11 11h10m-10 5h10m-10 5h6" />`,
  questMain: `<polygon points="16,3 28,15 16,29 4,15" /><polygon class="icon-accent" points="16,9 22,15 16,22 10,15" /><circle class="icon-fill" cx="16" cy="15" r="2" />`,
  questSide: `<path d="M8 5h14l4 4v18H8z" /><path d="M22 5v4h4M12 14h8m-8 5h6" />`,
  questDone: `<polygon points="16,3 27,9.5 27,22.5 16,29 5,22.5 5,9.5" /><path class="icon-accent" d="m10.5 16.5 3.5 3.5 7.5-8" />`,
  portrait: `<polygon points="16,3 27,8 26,18 16,29 6,18 5,8" /><circle cx="16" cy="13" r="4" /><path d="M9.5 24c1.6-3.5 4-5 6.5-5s4.9 1.5 6.5 5" />`,
  health: `<path d="M16 27S5 20.5 5 12.2A5.8 5.8 0 0 1 16 8.8a5.8 5.8 0 0 1 11 3.4C27 20.5 16 27 16 27z" />`,
  energy: `<polygon points="16,3 26,16 16,29 6,16" /><circle class="icon-fill" cx="16" cy="16" r="3" />`,
  level: `<path d="M6 23h20l-2-11-5 5-3-8-3 8-5-5z" /><path d="M7 26h18" />`,
  realm: `<circle cx="16" cy="16" r="11" /><path d="M5 16h22M16 5c4 3.5 4 18.5 0 22M16 5c-4 3.5-4 18.5 0 22" />`,
  identity: `<rect x="6" y="5" width="20" height="22" rx="2" /><circle cx="16" cy="13" r="3" /><path d="M11 22c1-2.5 2.8-3.8 5-3.8s4 1.3 5 3.8" />`,
  move: `<path d="M5 16h22m-5-5 5 5-5 5M10 11l-5 5 5 5" />`,
  jump: `<path d="M16 26V6m-6 6 6-6 6 6" /><path class="icon-accent" d="M8 26h16" />`,
  climb: `<path d="M10 4v24M22 4v24M10 10h12M10 16h12M10 22h12" />`,
  dash: `<path d="m18 3-9 14h7l-1 12 9-14h-7z" />`,
  attack: `<path d="M25 6 11 20m-5 5 5-5m-2-3 4 4M7 7l18 18" />`,
  weapon: `<path d="M24 5 11 18l3 3L27 8V5zM9 20l-3 3 3 3 3-3" />`,
  relic: `<polygon points="16,4 26,12 22,26 10,26 6,12" /><circle class="icon-accent" cx="16" cy="15" r="3.5" />`,
  garment: `<path d="M10 6 6 11v7h4v9h12v-9h4v-7l-4-5-3 3h-6z" />`,
  slotEmpty: `<polygon points="16,5 27,16 16,27 5,16" /><circle cx="16" cy="16" r="2" />`,
  audio: `<path d="M7 13v6h5l7 5V8l-7 5z" /><path class="icon-accent" d="M23 11.5a6.5 6.5 0 0 1 0 9M25.5 9a10 10 0 0 1 0 14" />`,
  interface: `<rect x="4" y="6" width="24" height="16" rx="1" /><path d="M12 26h8m-4-4v4" /><path class="icon-accent" d="M9 12h14m-14 4h8" />`,
  dock: `<polygon points="16,3 29,16 16,29 3,16" /><circle class="icon-accent" cx="16" cy="16" r="4" /><path d="M16 7v3m0 12v3M7 16h3m12 0h3" />`,
  close: `<path d="m8 8 16 16M24 8 8 24" />`,
  compass: `<circle cx="16" cy="16" r="12" /><polygon points="16,6 19,16 16,26 13,16" /><circle class="icon-fill" cx="16" cy="16" r="2" />`,
  markerInscription: `<polygon points="16,5 27,25 5,25" /><circle class="icon-fill" cx="16" cy="19" r="2" />`,
  markerRose: `<path d="M16 5c7 6 7 15 0 22-7-7-7-16 0-22z" /><circle class="icon-fill" cx="16" cy="15" r="2.2" />`,
  markerFortress: `<path d="M6 10h4v4h4v-4h4v4h4v-4h4v15H6z" />`,
  markerBotanical: `<path d="M16 5c8 8 8 16 0 22-8-6-8-14 0-22z" /><path d="M16 9v14" />`,
  markerGeometry: `<polygon points="16,4 20,12 28,16 20,20 16,28 12,20 4,16 12,12" />`,
  markerMarble: `<path d="M7 12 16 6l9 6H7zm3 3v10m6-10v10m6-10v10M6 26h20" />`,
  markerStone: `<polygon points="11,6 21,6 25,26 7,26" /><path d="M16 10v12" />`,
};

export function getWorldArt(ornament) {
  return WORLD_ART[ornament] || WORLD_ART.inscription;
}

export function createPatternMarkup(ornament, patternId) {
  const art = getWorldArt(ornament);
  return `
    <svg class="system-pattern-layer" aria-hidden="true">
      <defs>
        <pattern id="${patternId}" width="64" height="64" patternUnits="userSpaceOnUse">
          ${art.pattern}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#${patternId})" />
    </svg>
  `;
}

export function createFrameOrnamentsMarkup(ornament, instanceId) {
  const art = getWorldArt(ornament);
  const patternId = `system-bg-pattern-${instanceId}`;
  return `
    <div class="system-frame-texture" aria-hidden="true">
      ${createPatternMarkup(ornament, patternId)}
    </div>
    <div class="system-frame-inner-bezel" aria-hidden="true"></div>
    <div class="system-frame-ornaments" aria-hidden="true">
      <svg class="system-corner system-corner-tl" viewBox="0 0 84 84">${art.corner}</svg>
      <svg class="system-corner system-corner-tr" viewBox="0 0 84 84">${art.corner}</svg>
      <svg class="system-corner system-corner-bl" viewBox="0 0 84 84">${art.corner}</svg>
      <svg class="system-corner system-corner-br" viewBox="0 0 84 84">${art.corner}</svg>
      <svg class="system-crown" viewBox="0 0 260 36">${art.crown}</svg>
      <svg class="system-base-seal" viewBox="0 0 220 24">${art.base}</svg>
      <svg class="system-rail system-rail-left" viewBox="0 0 24 120">${art.rail}</svg>
      <svg class="system-rail system-rail-right" viewBox="0 0 24 120">${art.rail}</svg>
    </div>
  `;
}

export function createWorldSealSvg(ornament, className = "") {
  const art = getWorldArt(ornament);
  return `<svg class="${className}" viewBox="0 0 48 48" aria-hidden="true">${art.seal}</svg>`;
}

export function createSystemIcon(name, className = "") {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("viewBox", "0 0 32 32");
  svg.setAttribute("aria-hidden", "true");
  svg.classList.add("system-icon");
  if (className) {
    for (const cls of className.split(/\s+/).filter(Boolean)) {
      svg.classList.add(cls);
    }
  }
  svg.innerHTML = ICON_MARKUP[name] || ICON_MARKUP.info;
  return svg;
}

export function createCompassRoseSvg(ornament) {
  const ticks = Array.from({ length: 24 }, (_, index) => {
    const angle = index * 15;
    const major = index % 6 === 0;
    const y2 = major ? 18 : 14;
    return `<line x1="60" y1="8" x2="60" y2="${y2}" transform="rotate(${angle} 60 60)" class="${major ? "compass-tick-major" : "compass-tick"}" />`;
  }).join("");

  const centerSeal = getWorldArt(ornament).seal;
  return `
    <svg class="system-compass-rose" viewBox="0 0 120 120" aria-hidden="true">
      <circle cx="60" cy="60" r="54" class="compass-ring-outer" />
      <circle cx="60" cy="60" r="46" class="compass-ring-inner" />
      <circle cx="60" cy="60" r="30" class="compass-ring-core" />
      ${ticks}
      <polygon points="60,10 66,48 60,55 54,48" class="compass-needle-north" />
      <polygon points="60,110 66,72 60,65 54,72" class="compass-needle-south" />
      <polygon points="10,60 48,54 55,60 48,66" class="compass-needle-axis" />
      <polygon points="110,60 72,54 65,60 72,66" class="compass-needle-axis" />
      <polygon points="26,26 52,46 46,52" class="compass-minor-point" />
      <polygon points="94,26 74,52 68,46" class="compass-minor-point" />
      <polygon points="26,94 46,68 52,74" class="compass-minor-point" />
      <polygon points="94,94 68,74 74,68" class="compass-minor-point" />
      <g transform="translate(42, 42) scale(0.75)">${centerSeal}</g>
    </svg>
  `;
}

export function getWorldMarkerIconName(ornament) {
  const map = {
    inscription: "markerInscription",
    rose: "markerRose",
    fortress: "markerFortress",
    botanical: "markerBotanical",
    geometry: "markerGeometry",
    marble: "markerMarble",
    stone: "markerStone",
  };
  return map[ornament] || "markerInscription";
}
