"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Search,
  Ticket,
  XCircle,
} from "lucide-react";

interface AdminVoucherItem {
  id: string;
  perkTitle: string;
  costCoins: number;
  voucherCode: string;
  status: "ISSUED" | "FULFILLED" | "CANCELLED";
  redeemedAt: string;
  fulfilledAt: string | null;
  user: {
    id: string;
    email: string | null;
    phone: string | null;
    profile: {
      fullName: string;
      faculty: string;
      groupName: string;
    } | null;
  };
}

export default function DepartmentVouchersPage() {
  const [vouchers, setVouchers] = useState<AdminVoucherItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ISSUED" | "FULFILLED" | "CANCELLED">("ALL");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const loadVouchers = async (q = query, st = statusFilter) => {
    setLoading(true);
    setErrorMsg("");
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (st !== "ALL") params.set("status", st);
      const res = await fetch(`/api/admin/vouchers?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Yuklashda xatolik");
        return;
      }
      setVouchers(data.vouchers || []);
    } catch {
      setErrorMsg("Server bilan aloqa uzildi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVouchers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const handleAction = async (id: string, action: "FULFILL" | "CANCEL") => {
    setBusyId(id);
    setErrorMsg("");
    try {
      const res = await fetch("/api/admin/vouchers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Amalni bajarishda xatolik");
        return;
      }
      await loadVouchers();
    } catch {
      setErrorMsg("Server bilan aloqa uzildi");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/dashboard/department"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1D4ED8] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Bo&apos;lim paneli</span>
          </Link>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Ticket className="w-6 h-6 text-[#2563EB]" />
            <span>TIU-Perks Vaucherlari</span>
          </h1>
          <p className="text-xs text-slate-500">
            Talabalar almashtirgan sovrin vaucher kodlarini tekshirish va topshirish (305-xona)
          </p>
        </div>
      </div>

      {/* Search & Status Tabs */}
      <div className="glass-panel rounded-2xl p-4 space-y-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadVouchers();
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Vaucher kodi (TIU-2026-...) yoki talaba ismi..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2.5 rounded-xl bg-[#2563EB] text-white text-xs font-extrabold hover:bg-[#1D4ED8]"
          >
            Qidirish
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["ALL", "Barchasi"],
              ["ISSUED", "Kutilmoqda"],
              ["FULFILLED", "Topshirildi"],
              ["CANCELLED", "Bekor qilingan"],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter(key)}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold transition-all ${
                statusFilter === key
                  ? "bg-[#2563EB] text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* Vouchers List */}
      <div className="space-y-3">
        {loading ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-xs text-slate-500">
            Yuklanmoqda...
          </div>
        ) : vouchers.length === 0 ? (
          <div className="glass-panel rounded-2xl p-8 text-center text-xs text-slate-500">
            Vaucherlar topilmadi.
          </div>
        ) : (
          vouchers.map((v) => (
            <div
              key={v.id}
              className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-xs font-black text-[#1D4ED8] tracking-wider">
                    {v.voucherCode}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10.5px] font-extrabold ${
                      v.status === "FULFILLED"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : v.status === "CANCELLED"
                        ? "bg-red-50 text-red-700 border border-red-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    {v.status === "FULFILLED"
                      ? "Topshirildi"
                      : v.status === "CANCELLED"
                      ? "Bekor qilingan"
                      : "Kutilmoqda"}
                  </span>
                  <span className="text-[11px] font-bold text-slate-400">
                    -{v.costCoins} TIU-Coin
                  </span>
                </div>

                <div className="text-sm font-black text-slate-900">
                  {v.perkTitle}
                </div>
                <div className="text-xs text-slate-600">
                  <strong>{v.user.profile?.fullName || v.user.email}</strong>
                  {v.user.profile?.groupName
                    ? ` • ${v.user.profile.groupName}`
                    : ""}
                  {v.user.profile?.faculty ? ` • ${v.user.profile.faculty}` : ""}
                </div>
                <div className="text-[11px] text-slate-400">
                  Olingan: {new Date(v.redeemedAt).toLocaleString("uz-UZ")}
                </div>
              </div>

              {v.status === "ISSUED" && (
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    disabled={busyId === v.id}
                    onClick={() => handleAction(v.id, "FULFILL")}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Topshirildi</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === v.id}
                    onClick={() => handleAction(v.id, "CANCEL")}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-extrabold hover:bg-red-100 disabled:opacity-50"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Bekor qilish</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
