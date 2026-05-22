import { Link } from "react-router-dom";
import { SERVICES, fmtPrice, fmtDur } from "../constants/data";

export default function Home() {
  return (
    <div className="max-w-2xl mx-auto">

      {/* ── Hero ── */}
      <section className="px-6 pt-16 pb-12 text-center">
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-neutral-800 dark:bg-neutral-800 border-2 border-brand flex items-center justify-center">
            {/* swap img below once you have a logo file */}
            <span className="text-3xl">💅</span>
          </div>
        </div>

        <p className="text-xs tracking-[0.2em] uppercase text-neutral-400 mb-3">
          Welcome to
        </p>

        <h1 className="font-serif text-4xl font-bold text-white dark:text-white text-neutral-900 mb-4 leading-tight">
          STACI NAILS
        </h1>

        <p className="text-neutral-400 text-sm mb-8">
          Let's get glam, shall we?
        </p>

        {/* CTA Button */}
        <Link
          to="/book"
          className="inline-flex items-center gap-2 bg-neutral-100 dark:bg-neutral-100 text-neutral-900 font-medium px-8 py-4 rounded-full text-sm hover:bg-white transition-colors w-full justify-center max-w-sm"
        >
          📅 Book an Appointment →
        </Link>

        {/* Pill badges */}
        <div className="flex flex-wrap justify-center gap-2 mt-6">
          {[
            { icon: "⏱️", text: "Instant confirmation" },
            { icon: "🔒", text: "Deposit secured booking" },
            { icon: "✨", text: "Trained professionals" },
          ].map((b) => (
            <span
              key={b.text}
              className="flex items-center gap-1.5 text-xs text-neutral-300 border border-neutral-700 rounded-full px-4 py-2"
            >
              {b.icon} {b.text}
            </span>
          ))}
        </div>

        {/* Rating */}
        <div className="flex items-center justify-center gap-2 mt-6">
          <span className="text-brand text-sm">★★★★★</span>
          <span className="text-white font-medium text-sm">4.8</span>
          <span className="text-neutral-400 text-sm">(100 clients)</span>
        </div>
      </section>

      {/* ── Services ── */}
      <section className="px-6 pb-12">
        <h2 className="font-serif text-2xl font-bold text-center text-neutral-100 dark:text-neutral-100 mb-2">
          Our Services
        </h2>
        <p className="text-center text-neutral-400 text-sm mb-6">
          Select a service below to check availability and book your slot.
        </p>

        <div className="flex flex-col gap-4">
          {SERVICES.map((s) => (
            <Link
              to="/book"
              key={s.id}
              className="group relative overflow-hidden rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-brand transition-all duration-300 p-5 flex justify-between items-center"
            >
              <div>
                <h3 className="font-serif text-lg font-bold text-neutral-100 mb-1">
                  {s.name}
                </h3>
                <span className="text-xs text-neutral-400 border border-neutral-700 rounded-full px-3 py-1">
                  ⏱ {fmtDur(s.duration)}
                </span>
              </div>
              <div className="text-right">
                <div className="text-brand font-semibold text-lg">
                  {fmtPrice(s.price)}
                </div>
                <div className="text-neutral-500 text-xs mt-1">
                  +40% deposit
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="px-6 pb-16">
        <h2 className="font-serif text-2xl font-bold text-center text-neutral-100 mb-2">
          How it works
        </h2>
        <p className="text-center text-neutral-400 text-sm mb-6">
          Book your appointment in 3 simple steps
        </p>
        <div className="flex flex-col gap-4">
          {[
            { step: "01", title: "Choose a service", desc: "Pick from our professional nail treatments" },
            { step: "02", title: "Pick a time slot", desc: "Browse available dates & times that suit you" },
            { step: "03", title: "Pay 40% via M-Pesa", desc: "STK push to your phone — fast & secure" },
          ].map((s) => (
            <div
              key={s.step}
              className="flex items-start gap-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-5"
            >
              <span className="font-serif text-3xl font-bold text-brand opacity-60 leading-none mt-1">
                {s.step}
              </span>
              <div>
                <div className="font-medium text-neutral-100 mb-1">{s.title}</div>
                <div className="text-sm text-neutral-400">{s.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}