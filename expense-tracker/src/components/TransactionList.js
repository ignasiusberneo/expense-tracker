"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { formatIDR } from "@/lib/money";

// Confirm modal with subtle white overlay (not full black)
function ConfirmModal({ open, onClose, onConfirm, title }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div
        className="absolute inset-0 bg-white/40 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-white rounded-2xl shadow-2xl p-6 w-80 animate-fadeIn">
        <h2 className="text-lg font-semibold mb-4 text-gray-800">{title}</h2>
        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TransactionList({ userId, onChanged, reloadKey }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false });
    if (!error) setItems(data || []);
    setLoading(false);
  };

  // 🔑 refresh when userId OR reloadKey changes
  useEffect(() => {
    if (userId) load();
  }, [userId, reloadKey]);

  const del = async (id) => {
    await supabase.from("transactions").delete().eq("id", id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    onChanged?.();
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow p-4 text-gray-500">
        Loading...
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow overflow-hidden">
      <div className="p-4 border-b font-semibold text-gray-700">
        Recent Transactions
      </div>
      <ul className="divide-y">
        {items.length === 0 && (
          <li className="p-4 text-sm text-gray-500">No transactions yet.</li>
        )}
        {items.map((tx) => (
          <li
            key={tx.id}
            className="p-4 flex items-center justify-between hover:bg-gray-50 transition"
          >
            {/* Left: category, date, note */}
            <div>
              <div className="font-medium text-gray-800">
                {tx.type === "expense" && tx.category
                  ? `${tx.category} · `
                  : ""}
                <span className="text-sm text-gray-500">
                  {new Date(tx.date).toLocaleDateString()}
                </span>
              </div>
              {tx.note && (
                <div className="text-sm text-gray-600">{tx.note}</div>
              )}
            </div>

            {/* Right: amount + delete */}
            <div className="flex items-center gap-4">
              <div
                className={
                  tx.type === "expense"
                    ? "text-red-600 font-semibold"
                    : "text-green-700 font-semibold"
                }
              >
                {tx.type === "expense" ? "-" : "+"}
                {formatIDR(Number(tx.amount))}
              </div>
              <button
                onClick={() => setSelected(tx)}
                className="text-xs underline text-red-600 hover:text-red-700"
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {/* Confirm modal */}
      <ConfirmModal
        open={!!selected}
        title="Are you sure you want to delete this transaction?"
        onClose={() => setSelected(null)}
        onConfirm={() => {
          del(selected.id);
          setSelected(null);
        }}
      />
    </div>
  );
}
