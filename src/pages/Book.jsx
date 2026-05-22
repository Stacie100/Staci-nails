import { useState, useEffect } from "react";
import { SERVICES, fmtPrice, fmtDur } from "../constants/data";
import { supabase } from "../services/supabase";
import { sendStkPush } from "../services/mpesa";

const fmtDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-KE", {
    weekday: "long", month: "short", day: "numeric",
  });

export default function Book() {
  const [slots, setSlots]                     = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [step, setStep]                       = useState(1);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedSlot, setSelectedSlot]       = useState(null);
  const [firstName, setFirstName]             = useState("");
  const [lastName, setLastName]               = useState("");
  const [phone, setPhone]                     = useState("");
  const [stkStep, setStkStep]                 = useState("idle");
  const [timer, setTimer]                     = useState(60);
  const [intervalRef, setIntervalRef]         = useState(null);

  const deposit   = selectedService ? Math.ceil(selectedService.price * 0.4) : 0;
  const remaining = selectedService ? selectedService.price - deposit : 0;

  useEffect(() => {
    fetchSlots();
  }, []);

  const fetchSlots = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("slots")
      .select("*")
      .order("date", { ascending: true });
    if (!error) setSlots(data);
    setLoading(false);
  };

  const available = slots.filter((s) => !s.booked);
  const grouped   = available.reduce((acc, s) => {
    (acc[s.date] = acc[s.date] || []).push(s);
    return acc;
  }, {});

  const cancelPayment = () => {
    if (intervalRef) {
      clearInterval(intervalRef);
      setIntervalRef(null);
    }
    setStkStep("idle");
    setTimer(60);
  };

  const sendStk = async () => {
    if (phone.length < 10) return;
    setStkStep("waiting");

    try {
      const result = await sendStkPush({ phone, amount: deposit, bookingId: selectedSlot.id });
      const checkoutRequestId = result.checkoutRequestId;

      let t = 60;
      setTimer(60);

      const interval = setInterval(async () => {
        t--;
        setTimer(t);

        try {
          const res = await fetch(
            `${import.meta.env.VITE_API_URL}/api/mpesa/status/${checkoutRequestId}`,
            { headers: { "ngrok-skip-browser-warning": "true" } }
          );
          const data = await res.json();

          if (data.status === "confirmed") {
            clearInterval(interval);
            setIntervalRef(null);

            await supabase.from("bookings").insert({
              slot_id:       selectedSlot.id,
              service_id:    selectedService.id,
              service_name:  selectedService.name,
              service_price: selectedService.price,
              deposit_paid:  deposit,
              client_name:   `${firstName} ${lastName}`,
              client_phone:  phone,
            });

            setStkStep("done");
          } else if (data.status === "failed") {
            clearInterval(interval);
            setIntervalRef(null);
            setStkStep("error");
          }
          // ✅ "pending" and "not_found" → keep polling silently
        } catch (_) {
          // network hiccup → keep polling silently
        }

        if (t <= 0) {
          clearInterval(interval);
          setIntervalRef(null);
          setStkStep("error");
        }
      }, 1000);

      setIntervalRef(interval);

    } catch (error) {
      console.error("STK Push failed:", error);
      setStkStep("error");
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center pt-32">
      <div className="text-neutral-500 text-sm">Loading available slots...</div>
    </div>
  );

  if (stkStep === "done") return (
    <div className="max-w-2xl mx-auto px-6 pt-20 text-center">
      <div className="text-6xl mb-6">💅</div>
      <h2 className="font-serif text-3xl font-bold text-neutral-100 mb-3">
        You're all booked!
      </h2>
      <p className="text-neutral-400 mb-2">
        {selectedService?.name} · {fmtDate(selectedSlot?.date)} at {selectedSlot?.time}
      </p>
      <p className="text-neutral-500 text-sm mb-2">
        Deposit of {fmtPrice(deposit)} paid via M-Pesa ✓
      </p>
      <p className="text-neutral-500 text-sm mb-10">
        Remaining {fmtPrice(remaining)} payable at the salon
      </p>
      <button
        onClick={() => {
          setStep(1); setSelectedService(null); setSelectedSlot(null);
          setFirstName(""); setLastName(""); setPhone("");
          setStkStep("idle"); fetchSlots();
        }}
        className="bg-brand text-white px-8 py-3 rounded-full text-sm font-medium hover:opacity-90 transition"
      >
        Book another appointment
      </button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-6 pt-8 pb-12">
      <h2 className="font-serif text-3xl font-bold text-neutral-100 mb-1">
        Book Appointment
      </h2>
      <p className="text-neutral-400 text-sm mb-8">
        40% deposit required to confirm your slot via M-Pesa
      </p>

      {/* Step indicators */}
      <div className="flex items-center gap-2 mb-10">
        {["Service", "Slot", "Details", "Pay"].map((label, i) => (
          <div key={label} className="flex items-center gap-2 flex-1">
            <div className={`flex items-center gap-2 ${i + 1 <= step ? "text-brand" : "text-neutral-600"}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border ${
                i + 1 < step
                  ? "bg-brand border-brand text-white"
                  : i + 1 === step
                  ? "border-brand text-brand"
                  : "border-neutral-700 text-neutral-600"
              }`}>
                {i + 1 < step ? "✓" : i + 1}
              </div>
              <span className="text-xs hidden sm:block">{label}</span>
            </div>
            {i < 3 && <div className={`h-px flex-1 ${i + 1 < step ? "bg-brand" : "bg-neutral-800"}`} />}
          </div>
        ))}
      </div>

      {/* Step 1 — Choose service */}
      {step === 1 && (
        <div className="flex flex-col gap-3">
          {SERVICES.map((s) => (
            <button
              key={s.id}
              onClick={() => { setSelectedService(s); setStep(2); }}
              className="flex justify-between items-center bg-neutral-900 border border-neutral-800 hover:border-brand rounded-2xl p-5 transition-all text-left"
            >
              <div>
                <div className="font-serif font-bold text-neutral-100 mb-1">{s.name}</div>
                <div className="text-xs text-neutral-500 border border-neutral-700 rounded-full px-3 py-1 inline-block">
                  ⏱ {fmtDur(s.duration)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-brand font-semibold">{fmtPrice(s.price)}</div>
                <div className="text-neutral-600 text-xs mt-1">
                  deposit {fmtPrice(Math.ceil(s.price * 0.4))}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Step 2 — Choose slot */}
      {step === 2 && (
        <div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-6 flex justify-between items-center">
            <div>
              <div className="text-xs text-neutral-500 mb-1">Selected service</div>
              <div className="font-medium text-neutral-100">{selectedService?.name}</div>
            </div>
            <button onClick={() => setStep(1)} className="text-xs text-brand hover:underline">
              Change
            </button>
          </div>

          {Object.keys(grouped).length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-4">📅</div>
              <p className="text-neutral-500 text-sm">No available slots right now.</p>
              <p className="text-neutral-600 text-xs mt-2">Check back soon or contact us directly.</p>
            </div>
          ) : (
            Object.entries(grouped).map(([date, daySlots]) => (
              <div key={date} className="mb-6">
                <div className="text-xs text-neutral-500 uppercase tracking-widest mb-3">
                  {fmtDate(date)}
                </div>
                <div className="flex flex-wrap gap-3">
                  {daySlots.map((slot) => (
                    <button
                      key={slot.id}
                      onClick={() => { setSelectedSlot(slot); setStep(3); }}
                      className="border border-neutral-700 hover:border-brand text-neutral-200 rounded-xl px-5 py-3 text-sm transition-all hover:text-brand"
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Step 3 — Personal details */}
      {step === 3 && (
        <div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <div className="text-xs text-neutral-500">Service</div>
              <button onClick={() => setStep(1)} className="text-xs text-brand hover:underline">
                Change
              </button>
            </div>
            <div className="font-medium text-neutral-100">{selectedService?.name}</div>
            <div className="text-sm text-neutral-400 mt-1">
              {fmtDate(selectedSlot?.date)} at {selectedSlot?.time}
            </div>
          </div>

          <div className="flex flex-col gap-4 mb-8">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-neutral-500 block mb-2">First name</label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="e.g. Staci"
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-brand text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-neutral-500 block mb-2">Last name</label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="e.g. Wambui"
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-brand text-sm"
                />
              </div>
            </div>
          </div>

          <button
            disabled={!firstName || !lastName}
            onClick={() => setStep(4)}
            className="w-full bg-brand text-white py-4 rounded-full font-medium text-sm hover:opacity-90 transition disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Continue to payment →
          </button>
        </div>
      )}

      {/* Step 4 — Payment */}
      {step === 4 && (
        <div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 mb-6">
            <div className="text-xs text-neutral-500 mb-4 uppercase tracking-widest">
              Booking summary
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-neutral-400">{selectedService?.name}</span>
              <span className="text-neutral-100">{fmtPrice(selectedService?.price)}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-neutral-400">
                {fmtDate(selectedSlot?.date)} · {selectedSlot?.time}
              </span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-neutral-400">Client</span>
              <span className="text-neutral-100">{firstName} {lastName}</span>
            </div>
            <div className="border-t border-neutral-800 mt-4 pt-4 flex justify-between">
              <span className="text-neutral-300 font-medium">Deposit due (40%)</span>
              <span className="text-brand font-bold text-lg">{fmtPrice(deposit)}</span>
            </div>
            <div className="text-xs text-neutral-600 mt-1 text-right">
              Remaining {fmtPrice(remaining)} at the salon
            </div>
          </div>

          {/* idle — phone input + pay button */}
          {stkStep === "idle" && (
            <>
              <div className="mb-4">
                <label className="text-xs text-neutral-500 block mb-2">
                  Safaricom phone number
                </label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="07XXXXXXXX or 01XXXXXXXX"
                  maxLength={12}
                  className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-brand text-sm"
                />
              </div>
              <button
                onClick={sendStk}
                disabled={phone.length < 10}
                className="w-full bg-green-600 hover:bg-green-500 text-white py-4 rounded-full font-medium text-sm transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                💚 Send M-Pesa STK Push → {fmtPrice(deposit)}
              </button>
              <button
                onClick={() => setStep(3)}
                className="w-full mt-3 border border-neutral-700 text-neutral-400 py-3 rounded-full text-sm hover:bg-neutral-800 transition"
              >
                ← Back to details
              </button>
            </>
          )}

          {/* waiting — countdown + cancel */}
          {stkStep === "waiting" && (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">📱</div>
              <div className="font-medium text-neutral-100 mb-2">Check your phone</div>
              <div className="text-sm text-neutral-400 mb-6">
                Enter your M-Pesa PIN on the prompt sent to {phone}
              </div>
              <div className="w-16 h-16 rounded-full border-2 border-brand flex items-center justify-center mx-auto mb-6">
                <span className="text-brand font-bold text-xl">{timer}</span>
              </div>
              <div className="text-xs text-neutral-600 mb-8">seconds remaining</div>
              <button
                onClick={cancelPayment}
                className="w-full border border-red-900 text-red-400 py-3 rounded-full text-sm hover:bg-red-950 transition"
              >
                Cancel payment
              </button>
            </div>
          )}

          {/* error — failed */}
          {stkStep === "error" && (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">❌</div>
              <div className="font-medium text-neutral-100 mb-2">Payment failed</div>
              <div className="text-sm text-neutral-400 mb-6">
                Please check your number and try again.
              </div>
              <button
                onClick={() => setStkStep("idle")}
                className="w-full border border-neutral-700 text-white py-4 rounded-full font-medium text-sm hover:bg-neutral-800 transition"
              >
                Try again
              </button>
            </div>
          )}

        </div>
      )}
    </div>
  );
}