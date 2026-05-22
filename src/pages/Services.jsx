import { Link } from "react-router-dom";
import { SERVICES, fmtPrice, fmtDur } from "../constants/data";

export default function Services() {
  return (
    <div className="max-w-2xl mx-auto px-6 pt-8 pb-12">
      <h2 className="font-serif text-3xl font-bold text-neutral-100 mb-2">
        Our Services
      </h2>
      <p className="text-neutral-400 text-sm mb-8">
        Professional nail treatments by trained technicians
      </p>

      <div className="flex flex-col gap-4">
        {SERVICES.map((s, i) => (
          <div
            key={s.id}
            className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <span className="text-xs text-brand font-medium tracking-widest uppercase">
                  0{i + 1}
                </span>
                <h3 className="font-serif text-xl font-bold text-neutral-100 mt-1">
                  {s.name}
                </h3>
              </div>
              <div className="text-right">
                <div className="text-brand font-bold text-xl">{fmtPrice(s.price)}</div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-neutral-500 border border-neutral-700 rounded-full px-3 py-1">
                ⏱ {fmtDur(s.duration)}
              </span>
              <span className="text-xs text-neutral-500">
                Deposit: {fmtPrice(Math.ceil(s.price * 0.4))}
              </span>
            </div>

            <Link
              to="/book"
              className="mt-4 w-full block text-center border border-brand text-brand rounded-full py-2.5 text-sm hover:bg-brand hover:text-white transition-all"
            >
              Book this service →
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}