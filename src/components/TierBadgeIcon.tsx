import React from "react";
import { GamificationTier } from "@/lib/gamification";

interface TierBadgeIconProps {
  tier: Pick<GamificationTier, "key" | "name" | "imageUrl">;
  size?: number;
  className?: string;
}

const TIER_RING_CLASSES: Record<GamificationTier["key"], string> = {
  STARTER: "ring-slate-300/80",
  ACTIVE: "ring-blue-400/80",
  EXPERT: "ring-indigo-400/80",
  ELITE: "ring-amber-400/90",
};

export default function TierBadgeIcon({
  tier,
  size = 44,
  className = "",
}: TierBadgeIconProps) {
  return (
    <span
      title={tier.name}
      className={`inline-flex items-center justify-center rounded-2xl overflow-hidden flex-shrink-0 bg-black ring-2 ${TIER_RING_CLASSES[tier.key]} ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={tier.imageUrl}
        alt={tier.name}
        width={size}
        height={size}
        className="w-full h-full object-contain p-0.5"
      />
    </span>
  );
}

interface StudentTierPillProps {
  tier: Pick<GamificationTier, "key" | "name" | "imageUrl" | "badgeClass">;
  size?: "xs" | "sm";
  className?: string;
}

export function StudentTierPill({
  tier,
  size = "sm",
  className = "",
}: StudentTierPillProps) {
  const iconSize = size === "xs" ? 16 : 20;
  return (
    <span
      title={`Unvon: ${tier.name}`}
      className={`inline-flex items-center gap-1 rounded-full font-extrabold leading-none flex-shrink-0 ${
        size === "xs"
          ? "pl-0.5 pr-2 py-0.5 text-[9.5px]"
          : "pl-1 pr-2.5 py-0.5 text-[10.5px]"
      } ${tier.badgeClass} ${className}`}
    >
      <span
        className="inline-flex items-center justify-center rounded-full overflow-hidden bg-black flex-shrink-0"
        style={{ width: iconSize, height: iconSize }}
      >
        <img
          src={tier.imageUrl}
          alt={tier.name}
          width={iconSize}
          height={iconSize}
          className="w-full h-full object-contain"
        />
      </span>
      <span className="truncate">{tier.name}</span>
    </span>
  );
}

interface InlineTierMedallionProps {
  tier: Pick<GamificationTier, "key" | "name" | "imageUrl">;
  size?: number;
  className?: string;
}

export function InlineTierMedallion({
  tier,
  size = 24,
  className = "",
}: InlineTierMedallionProps) {
  return (
    <span
      title={tier.name}
      aria-label={tier.name}
      className={`inline-flex items-center justify-center rounded-full overflow-hidden flex-shrink-0 bg-black animate-tma-medallion-spin ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={tier.imageUrl}
        alt={tier.name}
        width={size}
        height={size}
        className="w-full h-full object-contain"
      />
    </span>
  );
}
