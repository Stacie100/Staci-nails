export default function About() {
  return (
    <div className="max-w-2xl mx-auto px-6 pt-8 pb-12">
      <h2 className="font-serif text-3xl font-bold text-neutral-100 mb-2">
        About Us
      </h2>
      <p className="text-neutral-400 text-sm mb-10">
        The story behind Staci Nails
      </p>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 mb-6">
        <div className="text-4xl mb-4">💅</div>
        <h3 className="font-serif text-xl font-bold text-neutral-100 mb-3">
          Our story
        </h3>
        <p className="text-neutral-400 text-sm leading-relaxed">
          Staci Nails was born from a passion for beautiful, well-crafted nails
          and a love for making clients feel their best. Based in Nairobi, we
          bring professional nail care with a personal touch — every appointment
          is tailored to you.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {[
          { icon: "✨", label: "Trained professionals" },
          { icon: "🔒", label: "Deposit secured booking" },
          { icon: "⏱️", label: "Always on time" },
          { icon: "💚", label: "M-Pesa payments" },
        ].map((f) => (
          <div key={f.label} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 text-center">
            <div className="text-2xl mb-2">{f.icon}</div>
            <div className="text-xs text-neutral-400">{f.label}</div>
          </div>
        ))}
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <h3 className="font-serif text-lg font-bold text-neutral-100 mb-4">
          Get in touch
        </h3>
        <div className="flex flex-col gap-3">
          {[
            { icon: "📍", label: "Location", value: "Nairobi, Kenya" },
            { icon: "📞", label: "Phone", value: "+254 7XX XXX XXX" },
            { icon: "📸", label: "Instagram", value: "@stacinails" },
          ].map((c) => (
            <div key={c.label} className="flex items-center gap-3">
              <span className="text-xl">{c.icon}</span>
              <div>
                <div className="text-xs text-neutral-500">{c.label}</div>
                <div className="text-sm text-neutral-200">{c.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}