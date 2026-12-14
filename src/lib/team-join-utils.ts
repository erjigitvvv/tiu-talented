export const MAX_ACTIVE_TEAMS_PER_STUDENT = 3;
export const REJECTION_COOLDOWN_DAYS = 7;

export const REJECT_REASON_PRESETS = [
  "Bu rol hozir band",
  "Jamoa tarkibi to'lgan",
  "Amaliy tajriba yetarli emas",
  "Hozircha boshqa yo'nalish kerak",
];

export interface ParsedJoinPayload {
  motivation: string;
  portfolioUrl: string | null;
  rejectReason: string | null;
  rejectedAt: string | null;
}

export function parseJoinPayload(raw: string | null | undefined): ParsedJoinPayload {
  if (!raw || !raw.trim()) {
    return {
      motivation: "",
      portfolioUrl: null,
      rejectReason: null,
      rejectedAt: null,
    };
  }

  const trimmed = raw.trim();
  if (trimmed.startsWith("{")) {
    try {
      const obj = JSON.parse(trimmed) as Partial<ParsedJoinPayload>;
      return {
        motivation: typeof obj.motivation === "string" ? obj.motivation : "",
        portfolioUrl:
          typeof obj.portfolioUrl === "string" && obj.portfolioUrl.trim()
            ? obj.portfolioUrl.trim()
            : null,
        rejectReason:
          typeof obj.rejectReason === "string" && obj.rejectReason.trim()
            ? obj.rejectReason.trim()
            : null,
        rejectedAt:
          typeof obj.rejectedAt === "string" && obj.rejectedAt.trim()
            ? obj.rejectedAt.trim()
            : null,
      };
    } catch {
      // Fall through to plain text
    }
  }

  return {
    motivation: trimmed,
    portfolioUrl: null,
    rejectReason: null,
    rejectedAt: null,
  };
}

export function encodeJoinPayload(payload: ParsedJoinPayload): string {
  return JSON.stringify({
    motivation: payload.motivation.trim(),
    portfolioUrl: payload.portfolioUrl?.trim() || null,
    rejectReason: payload.rejectReason?.trim() || null,
    rejectedAt: payload.rejectedAt || null,
  });
}

export function getCooldownRemainingDays(
  rejectedAtIso: string | null | undefined,
  fallbackIso?: string | Date | null
): number {
  const ref = rejectedAtIso
    ? new Date(rejectedAtIso)
    : fallbackIso
    ? new Date(fallbackIso)
    : null;
  if (!ref || Number.isNaN(ref.getTime())) return 0;

  const msElapsed = Date.now() - ref.getTime();
  const cooldownMs = REJECTION_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
  if (msElapsed >= cooldownMs) return 0;

  return Math.max(1, Math.ceil((cooldownMs - msElapsed) / (24 * 60 * 60 * 1000)));
}
