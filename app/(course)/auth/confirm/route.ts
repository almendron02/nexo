import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";
import { safeNextPath } from "@/lib/auth-navigation";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type") as EmailOtpType | null;
  const cookieStore = await cookies();
  const next = safeNextPath(cookieStore.get("nexo-auth-next")?.value, "/dashboard");

  if (tokenHash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });

    if (!error) {
      const response = NextResponse.redirect(new URL(next, request.url));
      response.cookies.delete("nexo-auth-email");
      response.cookies.delete("nexo-auth-next");
      return response;
    }
  }

  const errorUrl = new URL("/auth/sign-in", request.url);
  errorUrl.searchParams.set("error", "confirmation");
  const response = NextResponse.redirect(errorUrl);
  response.cookies.delete("nexo-auth-email");
  response.cookies.delete("nexo-auth-next");
  return response;
}
