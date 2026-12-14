"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Coffee,
  Gift,
  HelpCircle,
  Lock,
  MapPin,
  Medal,
  ShoppingBag,
  Sparkles,
  Ticket,
  X,
} from "lucide-react";
import {
  GAMIFICATION_TIERS,
  GamificationSummary,
  TiuPerkItem,
} from "@/lib/gamification";
import { RedeemedPerkRecord } from "@/lib/tiu-coins-store";
import TiuCoinIcon from "@/components/TiuCoinIcon";
import TierBadgeIcon from "@/components/TierBadgeIcon";

const MEDAL_TONE_CLASSES: Record<string, string> = {
  blue: "bg-blue-50 text-[#1D4ED8] border-blue-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  violet: "bg-violet-50 text-violet-700 border-violet-200",
  sky: "bg-sky-50 text-sky-700 border-sky-200",
};

export default function TmaRewardsClient({
  summary,
  perks,
  initialRedemptions,
}: {
  summary: GamificationSummary;
  perks: TiuPerkItem[];
  initialRedemptions: RedeemedPerkRecord[];
}) {
  const [availableCoins, setAvailableCoins] = useState(summary.availableCoins);
  const [redemptions, setRedemptions] =
    useState<RedeemedPerkRecord[]>(initialRedemptions);
  const [category, setCategory] = useState<
    "ALL" | "MERCH" | "KAMPUS" | "KARYERA"
  >("ALL");
  const [guideOpen, setGuideOpen] = useState(false);
  const [selectedPerk, setSelectedPerk] = useState<TiuPerkItem | null>(null);
  const [lastRedeemed, setLastRedeemed] = useState<RedeemedPerkRecord | null>(
    null
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const filteredPerks =
    category === "ALL" ? perks : perks.filter((p) => p.category === category);

  const handleConfirmRedeem = async (perk: TiuPerkItem) => {
    setErrorMsg("");
    setBusyId(perk.id);
    try {
      const res = await fetch("/api/tma/rewards/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ perkId: perk.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Almashtirishda xatolik");
        return;
      }
      setAvailableCoins(data.availableCoins);
      setRedemptions((prev) => [data.redemption, ...prev]);
      setLastRedeemed(data.redemption);
      window.dispatchEvent(
        new CustomEvent("tma:push-notification", {
          detail: {
            title: `Vaucher olindi: ${perk.title}`,
            message: `Kod: ${data.redemption.voucherCode} (-${perk.costCoins} TIU-Coin)`,
            link: "/tma/rewards",
          },
        })
      );
    } catch {
      setErrorMsg("Server bilan aloqa uzildi");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-xl mx-auto px-4 pt-4 pb-10 space-y-4">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/tma/home"
          className="tma-neu-chip inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-2xl text-xs font-extrabold text-[#1D4ED8]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Asosiy</span>
        </Link>

        <button
          type="button"
          onClick={() => setGuideOpen((v) => !v)}
          className="tma-neu-chip inline-flex items-center space-x-1.5 px-3 py-2 rounded-2xl text-[11px] font-extrabold text-slate-700 hover:text-[#1D4ED8]"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#2563EB]" />
          <span>Qanday ishlaydi?</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${
              guideOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>

      {/* Collapsible Student Guide: How TIU-Coin, Medals & Perks Work */}
      {guideOpen && (
        <section className="tma-glass-card rounded-[26px] p-4 space-y-3 border border-blue-200/80 animate-tma-fade-up">
          <h2 className="text-xs font-black uppercase tracking-wider text-[#1D4ED8] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>TIU-Coin va Medallar qanday ishlaydi?</span>
          </h2>
          <div className="space-y-2 text-xs text-slate-600 leading-relaxed">
            <div className="p-2.5 rounded-2xl bg-white/80 border border-slate-100">
              <strong className="text-slate-900">1. Ball va TIU-Coin yig&apos;ing:</strong>{" "}
              Profilni to&apos;ldirish (+90 coin), yutuqlarni tasdiqlatish, jamoa va tanlovlarda qatnashish orqali avtomatik TIU-Coin olasiz.
            </div>
            <div className="p-2.5 rounded-2xl bg-white/80 border border-slate-100">
              <strong className="text-slate-900">2. Raqamli Medallar oching:</strong>{" "}
              Har bir ochilgan medal (+50 dan +150 gacha) qo&apos;shimcha TIU-Coin bonusi beradi va profilingizda ko&apos;rinadi.
            </div>
            <div className="p-2.5 rounded-2xl bg-white/80 border border-slate-100">
              <strong className="text-slate-900">3. TIU-Perks Do&apos;konida almashtiring:</strong>{" "}
              Katalogdan TIU Hoodie, Futbolka, Termos, Bloknot yoki imtiyoz tanlab <strong>Almashtirish</strong>ni bosing — darhol maxsus <strong>Vaucher kodi</strong> beriladi va Telegram botga yuboriladi. Kodni 305-xonada ko&apos;rsatib sovg&apos;angizni olasiz!
            </div>
          </div>
        </section>
      )}

      {/* 1. TIU-Coin Wallet & Tier Progress Card */}
      <section className="rounded-[28px] bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E3A8A] p-5 text-white space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-extrabold uppercase tracking-wider">
              <TiuCoinIcon size={15} />
              <span>TIU-Coin Hamyon</span>
            </span>
            <div className="text-3xl font-black tracking-tight flex items-center gap-2 pt-1">
              <TiuCoinIcon size={34} className="ring-2 ring-amber-300/80" />
              <span>{availableCoins}</span>
              <span className="text-xs font-bold text-blue-200 self-end pb-1">
                TIU-Coin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-right text-[11px] text-blue-100">
            <div className="space-y-0.5">
              <div>
                Unvon: <strong className="text-white">{summary.tier.name}</strong>
              </div>
              <div>
                Medallar:{" "}
                <strong className="text-amber-300">
                  {summary.unlockedMedalsCount} / {summary.medals.length}
                </strong>
              </div>
            </div>
            <TierBadgeIcon tier={summary.tier} size={52} />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-bold text-blue-100">
            <span>{summary.tier.name}</span>
            <span>
              {summary.nextTier
                ? `${summary.nextTier.name} gacha ${summary.pointsToNextTier} ball`
                : "Maksimal daraja!"}
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 transition-all duration-500"
              style={{ width: `${summary.progressPercent}%` }}
            />
          </div>
        </div>
      </section>

      {/* 2. TIU-Perks Visual Mini-Store Catalog (2-Column Grid) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-1">
          <h1 className="text-base font-black text-slate-900 flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-[#2563EB]" />
            <span>TIU-Perks Do&apos;koni</span>
          </h1>
          <span className="text-[11px] font-bold text-slate-500">
            {filteredPerks.length} ta sovrin
          </span>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(["ALL", "MERCH", "KAMPUS", "KARYERA"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-[11px] font-extrabold whitespace-nowrap transition-all ${
                category === cat
                  ? "tma-royal-btn"
                  : "tma-neu-chip text-slate-600"
              }`}
            >
              {cat === "ALL"
                ? "Barchasi"
                : cat === "MERCH"
                ? "TIU Merch"
                : cat === "KAMPUS"
                ? "Kampus"
                : "Karyera"}
            </button>
          ))}
        </div>

        {/* 2-Column Product Catalog Grid */}
        <div className="grid grid-cols-2 gap-3">
          {filteredPerks.map((perk) => {
            const canAfford = availableCoins >= perk.costCoins;
            return (
              <article
                key={perk.id}
                onClick={() => {
                  setErrorMsg("");
                  setLastRedeemed(null);
                  setSelectedPerk(perk);
                }}
                className="tma-glass-card rounded-[24px] p-2.5 flex flex-col justify-between gap-2.5 cursor-pointer group active:scale-[0.98] transition-transform"
              >
                <div>
                  {/* 1:1 Product Image or Clean Icon Cover */}
                  <div className="relative aspect-square w-full rounded-[18px] overflow-hidden bg-white">
                    {perk.imageUrl ? (
                      <img
                        src={perk.imageUrl}
                        alt={perk.title}
                        className="w-full h-full object-contain p-1 transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#2563EB]/12 via-blue-50 to-indigo-100 flex items-center justify-center text-[#1D4ED8]">
                        {perk.category === "KAMPUS" ? (
                          <Coffee className="w-10 h-10" />
                        ) : (
                          <Briefcase className="w-10 h-10" />
                        )}
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[9px] font-extrabold uppercase text-slate-700">
                      {perk.category}
                    </span>
                  </div>

                  <div className="pt-2 px-0.5 space-y-1">
                    <h3 className="text-xs sm:text-[13px] font-black text-slate-900 leading-snug line-clamp-2">
                      {perk.title}
                    </h3>
                    <div className="inline-flex items-center gap-1.5 text-xs font-black text-amber-600">
                      <TiuCoinIcon size={16} />
                      <span>{perk.costCoins} coin</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className={`w-full py-2 rounded-xl text-[11px] font-extrabold transition-all ${
                    canAfford
                      ? "tma-royal-btn"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {canAfford ? "Almashtirish" : "Ko'rish"}
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2.5. Darajalar va Unvonlar (4 Tier Showcase) */}
      <section className="tma-glass-card rounded-[26px] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-[#2563EB]" />
            <span>Darajalar va Unvonlar</span>
          </h2>
          <Link
            href="/tma/ranks"
            className="text-[11px] font-extrabold text-[#1D4ED8] hover:underline"
          >
            Batafsil →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {GAMIFICATION_TIERS.map((tierItem, idx) => {
            const currentIdx = GAMIFICATION_TIERS.findIndex(
              (t) => t.key === summary.tier.key
            );
            const isCurrent = tierItem.key === summary.tier.key;
            const isUnlocked = idx <= currentIdx;
            const rangeText = tierItem.nextMinPoints
              ? `${tierItem.minPoints} – ${tierItem.nextMinPoints - 1} ball`
              : `${tierItem.minPoints}+ ball`;

            return (
              <Link
                key={tierItem.key}
                href="/tma/ranks"
                className={`rounded-2xl p-2.5 border transition-all flex items-center gap-2.5 active:scale-[0.98] ${
                  isCurrent
                    ? "bg-blue-50/90 border-[#2563EB] ring-1 ring-[#2563EB]/30"
                    : isUnlocked
                    ? "bg-white/90 border-slate-200/80"
                    : "bg-slate-50/80 border-slate-200/70 opacity-70"
                }`}
              >
                <div className="relative flex-shrink-0">
                  <TierBadgeIcon
                    tier={tierItem}
                    size={48}
                    className={!isUnlocked ? "grayscale-[45%]" : ""}
                  />
                  {!isUnlocked && (
                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-slate-700 text-white flex items-center justify-center ring-2 ring-white">
                      <Lock className="w-2.5 h-2.5" />
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black text-slate-900 truncate">
                    {tierItem.name}
                  </div>
                  <div className="text-[10px] font-bold text-slate-500">
                    {rangeText}
                  </div>
                  {isCurrent && (
                    <span className="inline-block mt-0.5 text-[9.5px] font-extrabold text-[#1D4ED8]">
                      Joriy unvon
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3. Raqamli Medallar (Digital Medals) */}
      <section className="tma-glass-card rounded-[26px] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
            <Medal className="w-4 h-4 text-[#2563EB]" />
            <span>Raqamli Medallar</span>
          </h2>
          <span className="text-[11px] font-extrabold text-[#1D4ED8]">
            {summary.unlockedMedalsCount}/{summary.medals.length} ochilgan
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {summary.medals.map((medal) => (
            <div
              key={medal.id}
              className={`rounded-2xl p-3 border space-y-1.5 transition-all ${
                medal.unlocked
                  ? MEDAL_TONE_CLASSES[medal.tone]
                  : "bg-slate-50/80 text-slate-400 border-slate-200/80 opacity-75"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                {medal.unlocked ? (
                  <Award className="w-4 h-4 flex-shrink-0" />
                ) : (
                  <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                )}
                <span className="text-[10px] font-black">
                  +{medal.coinBonus} coin
                </span>
              </div>
              <div className="text-xs font-black leading-tight">
                {medal.title}
              </div>
              <p className="text-[10px] opacity-85 leading-snug">
                {medal.shortDesc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Mening Vaucherlarim */}
      {redemptions.length > 0 && (
        <section className="tma-glass-card rounded-[26px] p-4 space-y-2.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
            <Ticket className="w-4 h-4" />
            <span>Mening Vaucherlarim ({redemptions.length})</span>
          </h2>
          <div className="space-y-2">
            {redemptions.map((rdm) => (
              <div
                key={rdm.id}
                className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-slate-900 truncate flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">{rdm.perkTitle}</span>
                  </div>
                  <div className="text-[10.5px] text-slate-500 mt-0.5 flex items-center gap-1.5 flex-wrap">
                    <span>
                      {new Date(rdm.redeemedAt).toLocaleDateString("uz-UZ")} • -
                      {rdm.costCoins} TIU-Coin
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[9.5px] font-extrabold ${
                        rdm.status === "FULFILLED"
                          ? "bg-emerald-100 text-emerald-700"
                          : rdm.status === "CANCELLED"
                          ? "bg-red-100 text-red-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {rdm.status === "FULFILLED"
                        ? "Topshirildi"
                        : rdm.status === "CANCELLED"
                        ? "Bekor qilingan"
                        : "Faol"}
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-white border border-emerald-200 text-[11px] font-black text-emerald-800 tracking-wide flex-shrink-0">
                  {rdm.voucherCode}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Product Detail & Confirm Redemption Modal */}
      {selectedPerk && (
        <div
          onClick={() => setSelectedPerk(null)}
          className="fixed inset-0 z-[105] bg-slate-950/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[28px] overflow-hidden animate-tma-fade-up"
          >
            {lastRedeemed ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border-2 border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <Gift className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-black text-slate-900">
                    Tabriklaymiz! Vaucher tayyor
                  </h3>
                  <p className="text-xs text-slate-500">
                    <strong>{lastRedeemed.perkTitle}</strong> uchun vaucher
                    kodingiz Telegram botga ham yuborildi.
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block">
                    Vaucher kodi
                  </span>
                  <div className="text-2xl font-black text-emerald-900 tracking-widest mt-1">
                    {lastRedeemed.voucherCode}
                  </div>
                </div>
                {selectedPerk.pickupInfo && (
                  <p className="text-[11px] text-slate-500 inline-flex items-center justify-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB] flex-shrink-0" />
                    <span>{selectedPerk.pickupInfo}</span>
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedPerk(null)}
                  className="tma-royal-btn w-full py-3 rounded-2xl text-xs font-extrabold"
                >
                  Yopish
                </button>
              </div>
            ) : (
              <div>
                {/* Product Image Header */}
                <div className="relative h-60 w-full bg-white border-b border-slate-100">
                  {selectedPerk.imageUrl ? (
                    <img
                      src={selectedPerk.imageUrl}
                      alt={selectedPerk.title}
                      className="w-full h-full object-contain p-2"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#2563EB]/15 via-blue-50 to-indigo-100 flex items-center justify-center text-[#1D4ED8]">
                      <Gift className="w-14 h-14" />
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedPerk(null)}
                    aria-label="Yopish"
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-slate-700 flex items-center justify-center shadow-sm"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/95 text-amber-600 text-xs font-black inline-flex items-center gap-1.5 shadow-sm">
                    <TiuCoinIcon size={18} />
                    <span>{selectedPerk.costCoins} TIU-Coin</span>
                  </span>
                </div>

                <div className="p-5 space-y-3.5">
                  <div>
                    <h3 className="text-base font-black text-slate-900">
                      {selectedPerk.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1">
                      {selectedPerk.description}
                    </p>
                  </div>

                  {selectedPerk.pickupInfo && (
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 text-[11px] text-slate-600 flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#2563EB] flex-shrink-0 mt-0.5" />
                      <span>{selectedPerk.pickupInfo}</span>
                    </div>
                  )}

                  {/* Balance Calculation */}
                  <div className="p-3 rounded-2xl bg-blue-50/70 border border-blue-100 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-600">
                      Sizning balansingiz:
                    </span>
                    <span className="font-black text-[#1D4ED8]">
                      {availableCoins} TIU-Coin
                    </span>
                  </div>

                  {errorMsg && (
                    <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedPerk(null)}
                      className="tma-neu-chip py-3 rounded-2xl text-xs font-extrabold text-slate-700"
                    >
                      Bekor qilish
                    </button>
                    <button
                      type="button"
                      disabled={
                        availableCoins < selectedPerk.costCoins ||
                        busyId === selectedPerk.id
                      }
                      onClick={() => handleConfirmRedeem(selectedPerk)}
                      className="tma-royal-btn py-3 rounded-2xl text-xs font-extrabold disabled:opacity-50"
                    >
                      {busyId === selectedPerk.id
                        ? "Yuklanmoqda..."
                        : availableCoins < selectedPerk.costCoins
                        ? `Yana ${selectedPerk.costCoins - availableCoins} coin kerak`
                        : "Almashtirish"}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
