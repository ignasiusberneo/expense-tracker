"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { formatIDR } from "@/lib/money";

export default function Summary({ userId, reloadKey }) {
  const [income, setIncome] = useState(0);
  const [expense, setExpense] = useState(0);

  const load = async () => {
    const { data } = await supabase
      .from("transactions")
      .select("amount,type")
      .eq("user_id", userId);
    const inc = (data || [])
      .filter((i) => i.type === "income")
      .reduce((s, i) => s + Number(i.amount), 0);
    const exp = (data || [])
      .filter((i) => i.type === "expense")
      .reduce((s, i) => s + Number(i.amount), 0);
    setIncome(inc);
    setExpense(exp);
  };

  useEffect(() => {
    if (userId) load();
  }, [userId, reloadKey]);

  const balance = income - expense;

  return (
    <section className="grid md:grid-cols-3 gap-4">
      <div className="bg-white rounded-2xl shadow p-4">
        <div className="text-sm text-gray-500">Balance</div>
        <div className="text-2xl font-bold">{formatIDR(balance)}</div>
      </div>
      <div className="bg-white rounded-2xl shadow p-4">
        <div className="text-sm text-gray-500">Income</div>
        <div className="text-2xl font-bold text-green-700">
          {formatIDR(income)}
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow p-4">
        <div className="text-sm text-gray-500">Expenses</div>
        <div className="text-2xl font-bold text-red-600">
          {formatIDR(expense)}
        </div>
      </div>
    </section>
  );
}
