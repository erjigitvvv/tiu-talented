export interface TeamRolePreset {
  key: string;
  fullTitle: string;
  shortBadge: string;
  tone: "blue" | "indigo" | "emerald" | "violet" | "amber" | "sky" | "slate";
}

export const MAX_ROLE_BADGE_CHARS = 15; // Strict 14-16 char target
export const MAX_CUSTOM_ROLE_CHARS = 40;

export const PRESET_TEAM_ROLES: TeamRolePreset[] = [
  { key: "LEADER", fullTitle: "Jamoa sardori", shortBadge: "Jamoa sardori", tone: "blue" },
  { key: "VICE_LEADER", fullTitle: "Vitse-sardor", shortBadge: "Vitse-sardor", tone: "indigo" },
  { key: "DEVELOPER", fullTitle: "Dasturchi", shortBadge: "Dasturchi", tone: "emerald" },
  { key: "DESIGNER", fullTitle: "UI/UX Dizayner", shortBadge: "UI/UX Dizayner", tone: "violet" },
  { key: "ANALYST", fullTitle: "Ma'lumotlar tahlilchisi", shortBadge: "Tahlilchi", tone: "sky" },
  { key: "RESEARCHER", fullTitle: "Ilmiy tadqiqotchi", shortBadge: "Tadqiqotchi", tone: "emerald" },
  { key: "SPEAKER", fullTitle: "Spiker va taqdimotchi", shortBadge: "Spiker", tone: "amber" },
  { key: "MENTOR", fullTitle: "Jamoa mentori", shortBadge: "Mentor", tone: "amber" },
  { key: "MEMBER", fullTitle: "Jamoa a'zosi", shortBadge: "Jamoa a'zosi", tone: "slate" },
];

const PRESET_MAP = new Map<string, TeamRolePreset>(
  PRESET_TEAM_ROLES.map((item) => [item.key, item])
);

const TONE_CLASSES: Record<TeamRolePreset["tone"], string> = {
  blue: "bg-blue-500/12 text-[#1D4ED8] border border-blue-500/20",
  indigo: "bg-indigo-500/12 text-indigo-700 border border-indigo-500/20",
  emerald: "bg-emerald-500/12 text-emerald-700 border border-emerald-500/20",
  violet: "bg-violet-500/12 text-violet-700 border border-violet-500/20",
  amber: "bg-amber-500/14 text-amber-800 border border-amber-500/25",
  sky: "bg-sky-500/12 text-sky-700 border border-sky-500/20",
  slate: "bg-slate-500/10 text-slate-700 border border-slate-400/20",
};

export interface ResolvedTeamRole {
  shortBadge: string;
  fullTitle: string;
  isTruncated: boolean;
  pillClassName: string;
  isPreset: boolean;
}

export function truncateRoleBadge(label: string, maxChars = MAX_ROLE_BADGE_CHARS): string {
  const clean = label.trim().replace(/\s+/g, " ");
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1).trimEnd()}…`;
}

export function sanitizeHybridRoleInput(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (cleaned.length < 2) return null;
  return cleaned.slice(0, MAX_CUSTOM_ROLE_CHARS);
}

export function resolveTeamRoleDisplay(
  rawRole: string | null | undefined,
  isLeader = false
): ResolvedTeamRole {
  if (isLeader) {
    const preset = PRESET_MAP.get("LEADER")!;
    return {
      shortBadge: preset.shortBadge,
      fullTitle: preset.fullTitle,
      isTruncated: false,
      pillClassName: TONE_CLASSES[preset.tone],
      isPreset: true,
    };
  }

  const normalized = (rawRole || "MEMBER").trim();
  const preset = PRESET_MAP.get(normalized.toUpperCase());
  if (preset) {
    const shortBadge = truncateRoleBadge(preset.shortBadge);
    return {
      shortBadge,
      fullTitle: preset.fullTitle,
      isTruncated: preset.fullTitle !== shortBadge,
      pillClassName: TONE_CLASSES[preset.tone],
      isPreset: true,
    };
  }

  const fullTitle = normalized || "Jamoa a'zosi";
  const shortBadge = truncateRoleBadge(fullTitle);
  return {
    shortBadge,
    fullTitle,
    isTruncated: fullTitle !== shortBadge,
    pillClassName: TONE_CLASSES.blue,
    isPreset: false,
  };
}
