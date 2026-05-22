import { useState } from "react";
import { PRODUCTS, fmtPrice } from "../constants/data";
import { sendStkPush } from "../services/mpesa";

const DELIVERY_FEE = 100;

export default function Shop() {
  const [cart, setCart]               = useState([]);
  const [view, setView]               = useState("shop");
  const [firstName, setFirstName]     = useState("");
  const [lastName, setLastName]       = useState("");
  const [phone, setPhone]             = useState("");
  const [area, setArea]               = useState("");
  const [building, setBuilding]       = useState("");
  const [sacco, setSacco]             = useState("");
  const [stkStep, setStkStep]         = useState("idle");
  const [timer, setTimer]             = useState(30);
  const [intervalRef, setIntervalRef] = useState(null);

  const cartCount  = cart.reduce((s, i) => s + i.qty, 0);
  const subtotal   = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const grandTotal = subtotal + DELIVERY_FEE;

  const addToCart = (p) => setCart((c) => {
    const ex = c.find((i) => i.id === p.id);
    return ex
      ? c.map((i) => i.id === p.id ? { ...i, qty: i.qty + 1 } : i)
      : [...c, { ...p, qty: 1 }];
  });

  const updateQty = (id, delta) =>
    setCart((c) =>
      c.map((i) => i.id === id ? { ...i, qty: i.qty + delta } : i)
       .filter((i) => i.qty > 0)
    );

  const cartHasItem = (id) => cart.find((i) => i.id === id);

  const cancelPayment = () => {
    if (intervalRef) { clearInterval(intervalRef); setIntervalRef(null); }
    setStkStep("idle");
    setTimer(30);
  };

  const handlePay = async () => {
    if (phone.length < 10) return;
    setStkStep("waiting");

    try {
      await sendStkPush({
        phone,
        amount: grandTotal,
        bookingId: `SHOP-${Date.now()}`,
      });

      let t = 30;
      setTimer(30);
      const interval = setInterval(() => {
        t--;
        setTimer(t);
        if (t <= 0) {
          clearInterval(interval);
          setIntervalRef(null);
          setStkStep("idle");
          setView("done");
        }
      }, 1000);
      setIntervalRef(interval);

    } catch (err) {
      console.error("Shop STK push failed:", err);
      setStkStep("error");
    }
  };

  const deliveryReady =
    firstName && lastName &&
    phone.length >= 10 &&
    area && building && sacco;

  // ── Done ────────────────────────────────────────────────────────────────
  if (view === "done") return (
    <div className="max-w-2xl mx-auto px-6 pt-20 text-center">
      <div className="text-6xl mb-6">🎉</div>
      <h2 className="font-serif text-3xl font-bold text-neutral-100 mb-3">
        Order placed!
      </h2>
      <p className="text-neutral-400 mb-2">Your beauty essentials are on the way.</p>
      <p className="text-neutral-500 text-sm mb-1">
        Delivering to {building}, {area}
      </p>
      <p className="text-neutral-500 text-sm mb-10">
        Near {sacco} stage · {fmtPrice(grandTotal)} paid via M-Pesa ✓
      </p>
      <button
        onClick={() => {
          setCart([]); setView("shop");
          setFirstName(""); setLastName("");
          setPhone(""); setArea("");
          setBuilding(""); setSacco("");
          setStkStep("idle");
        }}
        className="bg-brand text-white px-8 py-3 rounded-full text-sm font-medium hover:opacity-90 transition"
      >
        Continue shopping
      </button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-6 pt-8 pb-24">

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="font-serif text-3xl font-bold text-neutral-100">Beauty Shop</h2>
          <p className="text-neutral-400 text-sm mt-1">Nail & hand care essentials</p>
        </div>
        <button
          onClick={() => setView(view === "shop" ? "cart" : "shop")}
          className="relative border border-neutral-700 rounded-full px-4 py-2 text-sm text-neutral-300 hover:border-brand transition flex items-center gap-2"
        >
          🛍 Cart
          {cartCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-brand text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
              {cartCount}
            </span>
          )}
        </button>
      </div>

      {/* ── Shop view ─────────────────────────────────────────────────────── */}
      {view === "shop" && (
        <div className="grid grid-cols-2 gap-4">
          {PRODUCTS.map((p) => (
            <div
              key={p.id}
              className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden"
            >
              {/* Product image */}
              <div className="w-full h-48 overflow-hidden">
                <img
                  src={p.img}
                  alt={p.name}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Product details */}
              <div className="p-5 flex justify-between items-center">
                <div>
                  <div className="font-serif font-bold text-neutral-100">{p.name}</div>
                  <div className="text-xs text-neutral-500 mt-0.5">{p.desc}</div>
                  <div className="text-brand font-semibold mt-1 text-sm">{fmtPrice(p.price)}</div>
                </div>
                {cartHasItem(p.id) ? (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => updateQty(p.id, -1)}
                      className="w-8 h-8 rounded-full border border-neutral-700 text-neutral-300 hover:border-brand hover:text-brand transition flex items-center justify-center"
                    >
                      −
                    </button>
                    <span className="text-neutral-100 font-medium w-4 text-center">
                      {cart.find((i) => i.id === p.id)?.qty}
                    </span>
                    <button
                      onClick={() => updateQty(p.id, 1)}
                      className="w-8 h-8 rounded-full border border-neutral-700 text-neutral-300 hover:border-brand hover:text-brand transition flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => addToCart(p)}
                    className="border border-brand text-brand rounded-full px-4 py-2 text-sm hover:bg-brand hover:text-white transition"
                  >
                    + Add
                  </button>
                )}
              </div>
            </div>
          ))}

          {cartCount > 0 && (
            <button
              onClick={() => setView("cart")}
              className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-brand text-white px-8 py-3 rounded-full text-sm font-medium shadow-lg hover:opacity-90 transition flex items-center gap-2 z-40"
            >
              View cart · {cartCount} item{cartCount > 1 ? "s" : ""} · {fmtPrice(subtotal)}
            </button>
          )}
        </div>
      )}

      {/* ── Cart view ─────────────────────────────────────────────────────── */}
      {view === "cart" && (
        <div>
          <button
            onClick={() => setView("shop")}
            className="text-sm text-brand mb-6 hover:underline"
          >
            ← Back to shop
          </button>

          {cart.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-4xl mb-4">🛍</div>
              <p className="text-neutral-500 text-sm">Your cart is empty.</p>
              <button onClick={() => setView("shop")} className="mt-4 text-brand text-sm hover:underline">
                Browse products
              </button>
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 mb-6">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex justify-between items-center"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{item.emoji}</span>
                      <div>
                        <div className="text-sm font-medium text-neutral-100">{item.name}</div>
                        <div className="text-xs text-neutral-500">{fmtPrice(item.price)} each</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => updateQty(item.id, -1)}
                        className="w-7 h-7 rounded-full border border-neutral-700 text-neutral-300 hover:border-brand flex items-center justify-center text-sm"
                      >
                        −
                      </button>
                      <span className="text-neutral-100 font-medium w-4 text-center text-sm">
                        {item.qty}
                      </span>
                      <button
                        onClick={() => updateQty(item.id, 1)}
                        className="w-7 h-7 rounded-full border border-neutral-700 text-neutral-300 hover:border-brand flex items-center justify-center text-sm"
                      >
                        +
                      </button>
                      <span className="text-brand font-semibold text-sm min-w-16 text-right">
                        {fmtPrice(item.price * item.qty)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order summary */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 mb-6">
                <div className="text-xs text-neutral-500 uppercase tracking-widest mb-4">
                  Order summary
                </div>
                <div className="flex justify-between text-sm text-neutral-400 mb-2">
                  <span>Subtotal ({cartCount} item{cartCount > 1 ? "s" : ""})</span>
                  <span>{fmtPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-neutral-400 mb-2">
                  <span>Delivery fee</span>
                  <span>{fmtPrice(DELIVERY_FEE)}</span>
                </div>
                <div className="border-t border-neutral-800 mt-3 pt-3 flex justify-between">
                  <span className="text-neutral-100 font-medium">Total</span>
                  <span className="text-brand font-bold text-lg">{fmtPrice(grandTotal)}</span>
                </div>
              </div>

              <button
                onClick={() => setView("delivery")}
                className="w-full bg-brand text-white py-4 rounded-full font-medium text-sm hover:opacity-90 transition"
              >
                Proceed to delivery details →
              </button>
            </>
          )}
        </div>
      )}

      {/* ── Delivery view ─────────────────────────────────────────────────── */}
      {view === "delivery" && (
        <div>
          <button
            onClick={() => setView("cart")}
            className="text-sm text-brand mb-6 hover:underline"
          >
            ← Back to cart
          </button>

          <h3 className="font-serif text-xl font-bold text-neutral-100 mb-6">
            Delivery details
          </h3>

          <div className="flex flex-col gap-4 mb-6">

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

            <div>
              <label className="text-xs text-neutral-500 block mb-2">Phone number</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="07XXXXXXXX"
                maxLength={12}
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-brand text-sm"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-500 block mb-2">Area / Estate</label>
              <input
                value={area}
                onChange={(e) => setArea(e.target.value)}
                placeholder="e.g. Kasarani, Kilimani, Westlands"
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-brand text-sm"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-500 block mb-2">Building / Landmark</label>
              <input
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
                placeholder="e.g. Nextgen Mall, Apartment 4B"
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-brand text-sm"
              />
            </div>

            <div>
              <label className="text-xs text-neutral-500 block mb-2">
                Nearest matatu sacco / stage
              </label>
              <input
                value={sacco}
                onChange={(e) => setSacco(e.target.value)}
                placeholder="e.g. Super Metro, Githurai 45, Citi Hoppa"
                className="w-full bg-neutral-900 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-brand text-sm"
              />
              <p className="text-xs text-neutral-600 mt-1">
                Type the matatu sacco or stage nearest to you
              </p>
            </div>
          </div>

          {deliveryReady && (
            <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 mb-6">
              <div className="text-xs text-neutral-500 uppercase tracking-widest mb-4">
                Order & delivery summary
              </div>
              <div className="flex justify-between text-sm text-neutral-400 mb-2">
                <span>Name</span>
                <span className="text-neutral-100">{firstName} {lastName}</span>
              </div>
              <div className="flex justify-between text-sm text-neutral-400 mb-2">
                <span>Location</span>
                <span className="text-neutral-100 text-right max-w-44">{building}, {area}</span>
              </div>
              <div className="flex justify-between text-sm text-neutral-400 mb-2">
                <span>Matatu stage</span>
                <span className="text-neutral-100 text-right max-w-44">{sacco}</span>
              </div>
              <div className="flex justify-between text-sm text-neutral-400 mb-2">
                <span>Subtotal</span>
                <span>{fmtPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm text-neutral-400 mb-2">
                <span>Delivery fee</span>
                <span>{fmtPrice(DELIVERY_FEE)}</span>
              </div>
              <div className="border-t border-neutral-800 mt-3 pt-3 flex justify-between">
                <span className="text-neutral-100 font-medium">Total to pay</span>
                <span className="text-brand font-bold text-lg">{fmtPrice(grandTotal)}</span>
              </div>
            </div>
          )}

          {stkStep === "idle" && (
            <button
              onClick={handlePay}
              disabled={!deliveryReady}
              className="w-full bg-green-600 hover:bg-green-500 text-white py-4 rounded-full font-medium text-sm transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              💚 Pay {fmtPrice(grandTotal)} via M-Pesa →
            </button>
          )}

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

          {stkStep === "error" && (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">❌</div>
              <div className="font-medium text-neutral-100 mb-2">Payment failed</div>
              <div className="text-sm text-neutral-400 mb-6">
                Please check your number and try again.
              </div>
              <button
                onClick={() => setStkStep("idle")}
                className="w-full border border-neutral-700 text-white py-4 rounded-full text-sm hover:bg-neutral-800 transition"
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