import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";

const fmtDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("en-KE", {
    weekday: "long", month: "short", day: "numeric",
  });

export default function OwnerPanel() {
  const [pin, setPin]         = useState("");
  const [authed, setAuthed]   = useState(false);
  const [slots, setSlots]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("09:00");
  const [error, setError]     = useState("");
  const [saving, setSaving]   = useState(false);

  const login = () => {
    if (pin === "1234") { setAuthed(true); setError(""); fetchSlots(); }
    else setError("Incorrect PIN. Try again.");
  };

  const fetchSlots = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("slots")
      .select("*")
      .order("date", { ascending: true });
    if (!error) setSlots(data);
    setLoading(false);
  };

  const addSlot = async () => {
    if (!newDate || !newTime) return;
    setSaving(true);
    const { data, error } = await supabase
      .from("slots")
      .insert({ date: newDate, time: newTime, booked: false })
      .select()
      .single();
    if (!error) {
      setSlots((s) => [...s, data]);
      setNewDate("");
    }
    setSaving(false);
  };

  const removeSlot = async (id) => {
    await supabase.from("slots").delete().eq("id", id);
    setSlots((s) => s.filter((sl) => sl.id !== id));
  };

  if (!authed) return (
    <div className="max-w-sm mx-auto px-6 pt-20">
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔐</div>
        <h2 className="font-serif text-2xl font-bold text-neutral-100 mb-2">Owner Login</h2>
        <p className="text-neutral-400 text-sm">Enter your admin PIN to manage availability</p>
      </div>
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6">
        <label className="text-xs text-neutral-500 block mb-2">Admin PIN</label>
        <input
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && login()}
          placeholder="Enter PIN"
          className="w-full bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-brand text-sm mb-4"
        />
        {error && <p className="text-red-400 text-xs mb-4">{error}</p>}
        <button
          onClick={login}
          className="w-full bg-brand text-white py-3 rounded-full font-medium text-sm hover:opacity-90 transition"
        >
          Login →
        </button>
        <p className="text-xs text-neutral-600 text-center mt-4">Demo PIN: 1234</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-6 pt-8 pb-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="font-serif text-3xl font-bold text-neutral-100">Owner Panel</h2>
          <p className="text-neutral-400 text-sm mt-1">Manage your available slots</p>
        </div>
        <button
          onClick={() => setAuthed(false)}
          className="text-xs text-neutral-500 border border-neutral-700 rounded-full px-4 py-2 hover:border-brand transition"
        >
          Logout
        </button>
      </div>

      {/* Add slot */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 mb-8">
        <div className="text-sm font-medium text-neutral-300 mb-4">Add new time slot</div>
        <div className="flex gap-3 flex-wrap">
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="flex-1 min-w-36 bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 focus:outline-none focus:border-brand text-sm"
          />
          <input
            type="time"
            value={newTime}
            onChange={(e) => setNewTime(e.target.value)}
            className="flex-1 min-w-28 bg-neutral-800 border border-neutral-700 rounded-xl px-4 py-3 text-neutral-100 focus:outline-none focus:border-brand text-sm"
          />
          <button
            onClick={addSlot}
            disabled={!newDate || saving}
            className="bg-brand text-white px-6 py-3 rounded-xl text-sm font-medium hover:opacity-90 transition disabled:opacity-40"
          >
            {saving ? "Saving..." : "+ Add"}
          </button>
        </div>
      </div>

      {/* Slots list */}
      <div className="text-xs text-neutral-500 uppercase tracking-widest mb-4">
        All slots ({slots.length})
      </div>

      {loading && (
        <p className="text-neutral-600 text-sm text-center py-8">Loading slots...</p>
      )}

      {!loading && slots.length === 0 && (
        <p className="text-neutral-600 text-sm text-center py-8">No slots added yet.</p>
      )}

      <div className="flex flex-col gap-3">
        {slots.map((s) => (
          <div key={s.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex justify-between items-center">
            <div>
              <div className="font-medium text-neutral-100 text-sm">{fmtDate(s.date)}</div>
              <div className="text-neutral-400 text-xs mt-1">{s.time}</div>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-xs px-3 py-1 rounded-full font-medium ${s.booked ? "bg-red-900/40 text-red-400" : "bg-green-900/40 text-green-400"}`}>
                {s.booked ? "Booked" : "Available"}
              </span>
              {!s.booked && (
                <button
                  onClick={() => removeSlot(s.id)}
                  className="text-xs text-neutral-600 hover:text-red-400 border border-neutral-700 hover:border-red-400 rounded-full px-3 py-1 transition"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}