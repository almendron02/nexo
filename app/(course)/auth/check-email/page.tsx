import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { resendConfirmationAction } from "@/app/(course)/auth/actions";

export const metadata: Metadata = { title: "Check your email" };

export default async function CheckEmailPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;

  return (
    <div className="auth-message-page">
      <Mail aria-hidden="true" />
      <p className="eyebrow">One quick step</p>
      <h1>Check your email.</h1>
      <p>Open the confirmation message from Nexo, then follow its link to finish creating your account.</p>
      <form action={resendConfirmationAction}>
        <button type="submit">Resend verification email</button>
      </form>
      {status === "sent" ? <p className="auth-message-status is-success" role="status">A fresh verification email is on its way.</p> : null}
      {status === "error" ? <p className="auth-message-status is-error" role="alert">We could not resend it yet. Wait a minute, then try again.</p> : null}
      <Link href="/auth/sign-in">Back to sign in <ArrowRight aria-hidden="true" /></Link>
    </div>
  );
}
