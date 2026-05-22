import { useState } from "react";
import { sendStkPush } from "../../services/mpesa";

export default function StkPushModal({ amount, bookingId, selectedSlot, onSuccess, onClose }) {
  const [phone, setPhone] = useState("07");
  const [step, setStep] = useState("enter"); // enter | waiting | success | error
  const [timer, setTimer] = useState(20);

  const handlePay = async () => {
    if (phone.length < 10) return;
    setStep("waiting");

    try {
      await sendStkPush({ phone, amount, bookingId });

      // Countdown timer
      let count = 20;
      const interval = setInterval(() => {
        count--;
        setTimer(count);
        if (count <= 0) {
          clearInterval(interval);
          setStep("success");
          onSuccess();
        }
      }, 1000);

    } catch (error) {
      console.error("STK Push failed:", error);
      setStep("error");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 w-full max-w-sm">

        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <span className="text-lg font-semibold">M-Pesa Payment</span>
          {step === "enter" && (
            <button onClick={onClose} className="text-neutral-400 hover:text-white text-xl">✕</button>
          )}
        </div>

        {/* Amount */}
        <div className="bg-neutral-800 rounded-xl p-4 mb-5 text-center">
          <div className="text-sm text-neutral-400 mb-1">40% deposit</div>
          <div className="text-3xl font-bold text-green-400">
            KES {amount.toLocaleString()}
          </div>
        </div>

        {/* Step: Enter phone */}
        {step === "enter" && (
          <>
            <label className="text-sm text-neutral-400 block mb-2">
              Safaricom phone number
            </label>
            <input
              value={phone}
              onChange={e => setPhone(e.target.value)}
              maxLength={12}
              placeholder="07XXXXXXXX"
              className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-white mb-4 focus:outline-none focus:border-brand"
            />
            <button
              onClick={handlePay}
              disabled={phone.length < 10}
              className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors"
            >
              Send STK Push →
            </button>
          </>
        )}

        {/* Step: Waiting */}
        {step === "waiting" && (
          <div className="text-center">
            <div className="text-5xl mb-4">📱</div>
            <div className="font-semibold mb-2">Check your phone</div>
            <div className="text-sm text-neutral-400 mb-6">
              Enter your M-Pesa PIN on the prompt sent to {phone}
            </div>
            <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center mx-auto text-2xl font-bold text-green-400">
              {timer}
            </div>
            <div className="text-xs text-neutral-500 mt-2">seconds remaining</div>
          </div>
        )}

        {/* Step: Success */}
        {step === "success" && (
          <div className="text-center">
            <div className="text-5xl mb-4">✅</div>
            <div className="font-semibold mb-2">Payment confirmed!</div>
            <div className="text-sm text-neutral-400">Your appointment is booked.</div>
          </div>
        )}

        {/* Step: Error */}
        {step === "error" && (
          <div className="text-center">
            <div className="text-5xl mb-4">❌</div>
            <div className="font-semibold mb-2">Payment failed</div>
            <div className="text-sm text-neutral-400 mb-4">
              Please check your number and try again.
            </div>
            <button
              onClick={() => setStep("enter")}
              className="w-full border border-neutral-700 text-white py-3 rounded-xl hover:bg-neutral-800 transition-colors"
            >
              Try again
            </button>
          </div>
        )}

      </div>
    </div>
  );
}