"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { safeNextPath } from "@/lib/auth-navigation";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = { error: string | null };

const initialError: AuthActionState = { error: null };

function readCredentials(formData: FormData) {
  return {
    email: String(formData.get("email") ?? "").trim().toLocaleLowerCase(),
    password: String(formData.get("password") ?? ""),
  };
}

function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function signInAction(_state: AuthActionState = initialError, formData: FormData): Promise<AuthActionState> {
  void _state;
  const { email, password } = readCredentials(formData);
  const next = safeNextPath(formData.get("next"));

  if (!validEmail(email) || !password) return { error: "Enter a valid email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { error: "That email and password do not match an account." };
  redirect(next);
}

export async function signUpAction(_state: AuthActionState = initialError, formData: FormData): Promise<AuthActionState> {
  void _state;
  const { email, password } = readCredentials(formData);
  const next = safeNextPath(formData.get("next"), "/module/1");

  if (!validEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < 12) return { error: "Use at least 12 characters for your password." };
  if (formData.get("terms") !== "accepted") return { error: "Please accept the Terms of Use and acknowledge the Privacy Notice." };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) return { error: error.message };
  if (data.session) redirect(next);

  const cookieStore = await cookies();
  cookieStore.set("nexo-auth-email", email, {
    httpOnly: true,
    maxAge: 60 * 60,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  cookieStore.set("nexo-auth-next", next, {
    httpOnly: true,
    maxAge: 60 * 60,
    path: "/",
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/auth/check-email");
}

export async function resendConfirmationAction(_formData: FormData) {
  void _formData;
  const cookieStore = await cookies();
  const email = cookieStore.get("nexo-auth-email")?.value ?? "";

  if (!validEmail(email)) redirect("/auth/sign-up");

  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email });
  redirect(`/auth/check-email?status=${error ? "error" : "sent"}`);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
