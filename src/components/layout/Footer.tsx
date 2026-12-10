import Link from "next/link";
import { Mail, Phone, MapPin, Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-tiu-950 text-slate-200 border-t-[4px] border-slate-950 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand info */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center space-x-3">
              <img
                src="/images/tiu-logo.png"
                alt="Tashkent International University"
                className="h-10 w-auto object-contain brightness-0 invert"
              />
              <span className="font-pixel font-bold text-2xl text-white tracking-wider">
                TIU TALENTED
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Toshkent Xalqaro Universiteti (TIU) iqtidorli talabalarini aniqlash, qo&apos;llab-quvvatlash va loyiha jamoalarini shakllantirish pixel portali.
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="font-pixel text-amber-400 text-base font-bold tracking-wider uppercase mb-4">
              [ PLATFORMA ]
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li>
                <Link href="/" className="hover:text-amber-300 transition-colors">
                  &gt; Asosiy sahifa
                </Link>
              </li>
              <li>
                <Link href="/teams" className="hover:text-amber-300 transition-colors">
                  &gt; Jamoalar Katalogi
                </Link>
              </li>
              <li>
                <Link href="/talents" className="hover:text-amber-300 transition-colors">
                  &gt; Iqtidorlilar
                </Link>
              </li>
              <li>
                <Link href="/opportunities" className="hover:text-amber-300 transition-colors">
                  &gt; Tanlovlar va Grantlar
                </Link>
              </li>
            </ul>
          </div>

          {/* Departments */}
          <div>
            <h4 className="font-pixel text-amber-400 text-base font-bold tracking-wider uppercase mb-4">
              [ MAS&apos;UL BO&apos;LIM ]
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-3">
              Iqtidorli talabalar bilan ishlash bo&apos;limi talabalar yutuqlarini rasmiy tasdiqlaydi, jamoalarni muvofiqlashtiradi va grant tanlovlarini o&apos;tkazadi.
            </p>
            <div className="inline-block px-3 py-1.5 bg-amber-400 text-slate-950 font-pixel font-bold text-xs border-2 border-slate-950 shadow-[3px_3px_0_#000]">
              TIU Bosh binosi, 3-qavat, 305-xona
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-pixel text-amber-400 text-base font-bold tracking-wider uppercase mb-4">
              [ ALOQA ]
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-300">
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-amber-400" />
                <span>talented@tiu.uz</span>
              </li>
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-amber-400" />
                <span>+998 (71) 200-00-01</span>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>Toshkent shahri, TIU kampusi</span>
              </li>
              <li className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-amber-400" />
                <span>tiu.uz</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t-2 border-tiu-800 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 font-pixel">
          <p>© {new Date().getFullYear()} TIU TALENTED // PIXEL EDITION</p>
          <p className="mt-2 sm:mt-0">Toshkent Xalqaro Universiteti rasmiy portali</p>
        </div>
      </div>
    </footer>
  );
}
