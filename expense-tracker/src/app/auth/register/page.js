"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (error) return setError(error.message);
    router.push("/");
  };

  return (
    <main className="grid place-items-center min-h-screen p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-3 bg-white p-6 rounded-2xl shadow"
      >
        <h1 className="text-xl font-bold">Create account</h1>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <input
          className="w-full border p-2 rounded"
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className="w-full border p-2 rounded"
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          disabled={loading}
          className="w-full p-2 rounded bg-black text-white"
        >
          {loading ? "Creating..." : "Register"}
        </button>
        <p className="text-sm text-center">
          Have an account?{" "}
          <a className="underline" href="/auth/login">
            Login
          </a>
        </p>
      </form>
    </main>
  );
}
