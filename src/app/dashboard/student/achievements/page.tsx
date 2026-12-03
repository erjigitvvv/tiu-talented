"use client";

import { useState, useEffect } from "react";
import { PlusCircle, Trophy, FileCheck, ExternalLink, AlertCircle, CheckCircle2, Clock, XCircle, X, Upload } from "lucide-react";
import { ACHIEVEMENT_CATEGORIES } from "@/lib/constants";

export default function StudentAchievementsPage() {
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    category: ACHIEVEMENT_CATEGORIES[0],
    description: "",
    proofUrl: "",
    imageUrl: "",
    dateAchieved: new Date().toISOString().split("T")[0],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const loadAchievements = () => {
    setLoading(true);
    fetch("/api/achievements")
      .then((res) => res.json())
      .then((data) => {
        if (data.achievements) setAchievements(data.achievements);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAchievements();
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Faqat rasm faylini tanlang (JPG, PNG, WebP)");
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      setError("Sertifikat rasmi hajmi 1.5 MB dan oshmasligi kerak");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFormData((prev) => ({ ...prev, imageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/achievements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Yutuqni yuklashda xatolik yuz berdi");
        setSubmitting(false);
        return;
      }

      setSuccessMsg("Yutuq muvaffaqiyatli yuklandi va bo'lim tekshiruviga yuborildi!");
      setShowModal(false);
      setFormData({
        title: "",
        category: ACHIEVEMENT_CATEGORIES[0],
        description: "",
        proofUrl: "",
        imageUrl: "",
        dateAchieved: new Date().toISOString().split("T")[0],
      });
      loadAchievements();
      setTimeout(() => setSuccessMsg(""), 5000);
    } catch {
      setError("Aloqa xatosi yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight flex items-center space-x-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <span>Mening Yutuqlarim va Sertifikatlarim</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Yangi yutuq yuklang. Bo&apos;lim xodimi tekshirib tasdiqlagach, profilingizga rasmiy ball qo&apos;shiladi
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="neu-btn-primary px-5 py-3 rounded-xl text-white font-bold text-xs sm:text-sm flex items-center justify-center space-x-2 self-start sm:self-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Yangi yutuq qo&apos;shish</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 bg-emerald-50/90 border border-emerald-200/90 rounded-2xl text-xs sm:text-sm text-emerald-800 font-semibold flex items-center space-x-2 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Yutuqlar Ro'yxati */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Yuklanmoqda...</div>
      ) : achievements.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto shadow-xs">
            <Trophy className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base">Hozircha yutuqlar yo&apos;q</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Sertifikatingiz, hakaton diplomi yoki ilmiy maqolangiz bormi? Uni yuklang va ball to&apos;plang!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className="glass-neu-card p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-tiu-100 text-tiu-800 border border-tiu-200/60 shadow-xs">
                    {ach.category}
                  </span>
                  <span className="text-xs text-slate-400">
                    Sana: {new Date(ach.dateAchieved).toLocaleDateString("uz-UZ")}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{ach.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">{ach.description}</p>

                {ach.adminFeedback && (
                  <div
                    className={`text-xs px-3 py-1.5 rounded-lg border inline-block font-medium shadow-xs ${
                      ach.status === "APPROVED"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-100"
                        : "bg-red-50 text-red-800 border-red-100"
                    }`}
                  >
                    Bo&apos;lim izohi: {ach.adminFeedback}
                  </div>
                )}
              </div>

              <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 gap-3">
                <div>
                  {ach.status === "APPROVED" && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 inline-flex items-center space-x-1 shadow-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Tasdiqlandi (+{ach.points} ball)</span>
                    </span>
                  )}
                  {ach.status === "PENDING" && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 inline-flex items-center space-x-1 shadow-xs">
                      <Clock className="w-3.5 h-3.5 text-amber-600" />
                      <span>Tekshiruvda</span>
                    </span>
                  )}
                  {ach.status === "REJECTED" && (
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 inline-flex items-center space-x-1 shadow-xs">
                      <XCircle className="w-3.5 h-3.5 text-red-600" />
                      <span>Rad etildi</span>
                    </span>
                  )}
                </div>

                {ach.proofUrl && (
                  <a
                    href={ach.proofUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 text-xs font-semibold text-tiu-800 hover:underline"
                  >
                    <span>Dalil hujjati</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Yangi Yutuq Qo'shish Modali */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4">
          <div className="glass-panel rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
              <h3 className="font-bold text-slate-900 text-lg">Yangi Yutuq Yuklash</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center space-x-2 shadow-xs">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Yutuq yoki Sertifikat Nomi *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Masalan: Respublika Dasturlash Olimpiadasi 1-o'rin"
                  className="neu-sunken w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Toifasi *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="neu-sunken w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600/30"
                  >
                    {ACHIEVEMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                    Erishilgan sana *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.dateAchieved}
                    onChange={(e) => setFormData({ ...formData, dateAchieved: e.target.value })}
                    className="neu-sunken w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Batafsil Tavsifi *
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Musobaqa qayerda o'tkazildi, nechanchi o'rin bo'ldi, loyiha nimadan iborat..."
                  className="neu-sunken w-full p-3.5 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600/30"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Dalil hujjati / Sertifikat havolasi (Google Drive, Cloud yoki fayl linki) *
                </label>
                <input
                  type="url"
                  required
                  value={formData.proofUrl}
                  onChange={(e) => setFormData({ ...formData, proofUrl: e.target.value })}
                  placeholder="https://drive.google.com/... yoki sertifikat linki"
                  className="neu-sunken w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600/30"
                />
                <span className="text-[11px] text-slate-400 block mt-1">
                  Bo&apos;lim xodimi tekshirishi uchun havola ochiq bo&apos;lishi kerak
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Sertifikat yoki yutuq rasmi (ixtiyoriy)
                </label>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="https://... rasm linki yoki pastdan fayl tanlang"
                    className="neu-sunken w-full px-3.5 py-2.5 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-tiu-600/30"
                  />
                  <label className="neu-btn-white w-full py-2 px-3 rounded-xl text-xs font-bold text-tiu-800 flex items-center justify-center space-x-2 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Qurilmadan rasm yuklash (max 1.5 MB)</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {formData.imageUrl && (
                    <div className="relative h-28 w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                      <img
                        src={formData.imageUrl}
                        alt="Sertifikat ko'rinishi"
                        className="w-full h-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, imageUrl: "" })}
                        aria-label="Rasmni tozalash"
                        className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-white/90 text-slate-600 flex items-center justify-center shadow"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="neu-btn-primary flex-grow py-3 px-4 rounded-xl text-white font-bold text-xs sm:text-sm disabled:opacity-50"
                >
                  {submitting ? "Yuklanmoqda..." : "Tekshiruvga yuborish"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="neu-btn-white py-3 px-4 rounded-xl text-slate-600 font-semibold text-xs"
                >
                  Bekor qilish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
