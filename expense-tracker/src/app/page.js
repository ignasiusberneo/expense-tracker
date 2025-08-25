"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import TransactionForm from "@/components/TransactionForm";
import TransactionList from "@/components/TransactionList";
import ChartOverview from "@/components/ChartOverview";
import Summary from "@/components/Summary";

export default function Dashboard() {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [reloadKey, setReloadKey] = useState(0); // bump to refresh Summary after changes

  useEffect(() => {
    // Check session on first load
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) router.replace("/auth/login");
      setSession(data.session);
    });
    // Listen to auth changes (optional)
    const { data: sub } = supabase.auth.onAuthStateChange((_event, sess) => {
      if (!sess) router.replace("/auth/login");
      setSession(sess);
    });
    return () => sub.subscription.unsubscribe();
  }, [router]);

  const logout = async () => {
    await supabase.auth.signOut();
    router.replace("/auth/login");
  };

  const exportCSV = async () => {
    const { data } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", session.user.id)
      .order("date", { ascending: false });

    const header = ["date", "type", "category", "amount", "note"];
    const rows = (data || []).map((i) => [
      i.date,
      i.type,
      i.category,
      i.amount,
      (i.note || "").replace(/,/g, " "),
    ]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "transactions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!session) return null; // or a spinner

  return (
    <main className="max-w-5xl mx-auto p-6 space-y-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Expense Tracker</h1>
        <div className="flex items-center gap-4">
          <button onClick={exportCSV} className="text-sm underline">
            Export CSV
          </button>
          <button onClick={logout} className="text-sm underline">
            Logout
          </button>
        </div>
      </header>

      <Summary userId={session.user.id} reloadKey={reloadKey} />

      <section className="grid md:grid-cols-3 gap-4">
        <div className="md:col-span-1">
          <TransactionForm
            userId={session.user.id}
            onCreated={() => setReloadKey((k) => k + 1)}
          />
        </div>
        <div className="md:col-span-2">
          <ChartOverview key={reloadKey} userId={session.user.id} />
        </div>
      </section>

      <TransactionList
        userId={session.user.id}
        reloadKey={reloadKey}
        onChanged={() => setReloadKey((k) => k + 1)}
      />
    </main>
  );
}
