"use client";

import { useEffect, useState } from "react";
import { getSupabase, isSupabaseConfigured } from "@design/lib/supabase/client";

/**
 * Auth is optional. With Supabase unconfigured this renders a short note
 * explaining that projects live in this browser only; with it configured it
 * handles magic-link sign in and sign out.
 */
export function AuthBar({ onAuthChange }: { onAuthChange?: () => void }) {
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "anon" | "sent" | "in" | "error">(
    isSupabaseConfigured ? "loading" : "anon"
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    const supabase = getSupabase();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setUserEmail(data.user.email ?? null);
        setStatus("in");
      } else {
        setStatus("anon");
      }
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user.email ?? null);
      setStatus(session ? "in" : "anon");
      onAuthChange?.();
    });
    return () => sub.subscription.unsubscribe();
  }, [onAuthChange]);

  if (!isSupabaseConfigured) {
    return (
      <p className="text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
        Projects are saved in this browser.{" "}
        <span style={{ color: "var(--text-secondary)" }}>
          Add Supabase credentials for accounts and share links.
        </span>
      </p>
    );
  }

  if (status === "loading") {
    return (
      <span className="text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
        Checking session…
      </span>
    );
  }

  if (status === "in") {
    return (
      <div className="flex items-center gap-3">
        <span className="text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
          {userEmail}
        </span>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={async () => {
            await getSupabase()?.auth.signOut();
          }}
        >
          Sign out
        </button>
      </div>
    );
  }

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase || !email.trim()) return;
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin + (process.env.NEXT_PUBLIC_DESIGN_HOME ? "/auth/callback?next=/projects" : "/projects") },
    });
    if (error) {
      setStatus("error");
      setMessage(error.message);
    } else {
      setStatus("sent");
      setMessage(`Check ${email.trim()} for a sign-in link.`);
    }
  }

  if (status === "sent") {
    return (
      <p role="status" className="text-[0.8125rem]" style={{ color: "var(--color-ok-500)" }}>
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={signIn} className="flex flex-wrap items-center gap-2">
      <label htmlFor="auth-email" className="sr-only">
        Email address
      </label>
      <input
        id="auth-email"
        type="email"
        required
        className="field"
        placeholder="you@studio.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{ minHeight: "44px", width: "220px" }}
      />
      <button type="submit" className="btn btn-secondary">
        Send sign-in link
      </button>
      {status === "error" ? (
        <span role="alert" className="text-[0.8125rem]" style={{ color: "var(--color-danger-600)" }}>
          {message}
        </span>
      ) : null}
    </form>
  );
}
