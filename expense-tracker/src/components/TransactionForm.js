"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";

export default function TransactionForm({ userId, onCreated }) {
  const [form, setForm] = useState({
    amount: "",
    type: "expense",
    category: "Food",
    note: "",
    date: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      user_id: userId,
      amount: Number(form.amount),
      type: form.type,
      category: form.type === "expense" ? form.category : null, // ✅ only expense has category
      note: form.note || null,
      date: form.date || new Date().toISOString().slice(0, 10),
    };

    const { error } = await supabase.from("transactions").insert([payload]);
    setLoading(false);

    if (error) return setError(error.message);

    // Reset form
    setForm({
      amount: "",
      type: "expense",
      category: "Food",
      note: "",
      date: "",
    });
    onCreated?.();
  };

  return (
    <form
      onSubmit={submit}
      className="grid gap-3 bg-white p-4 rounded-2xl shadow"
    >
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Amount + Type */}
      <div className="grid grid-cols-2 gap-2">
        <input
          className="border p-2 rounded"
          type="number"
          min="0"
          step="1"
          placeholder="Amount"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          required
        />
        <select
          className="border p-2 rounded"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
      </div>

      {/* Category (only show if expense) + Date */}
      <div className="grid grid-cols-2 gap-2">
        {form.type === "expense" ? (
          <select
            className="border p-2 rounded"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            {[
              "Food",
              "Transport",
              "Shopping",
              "Bills",
              "Entertainment",
              "Health",
              "Other",
            ].map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        ) : (
          <div className="border p-2 rounded bg-gray-100 text-gray-500 flex items-center justify-center">
            No category
          </div>
        )}

        <input
          className="border p-2 rounded"
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
        />
      </div>

      {/* Note */}
      <input
        className="border p-2 rounded"
        placeholder="Note (optional)"
        value={form.note}
        onChange={(e) => setForm({ ...form, note: e.target.value })}
      />

      {/* Submit */}
      <button
        disabled={loading}
        className="p-2 rounded bg-black text-white cursor-pointer disabled:opacity-50"
      >
        {loading ? "Saving..." : "Add"}
      </button>
    </form>
  );
}
