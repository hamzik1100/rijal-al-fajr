import createIntlMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { FEATURES } from "@/lib/features";
import { refreshSession } from "@/lib/supabase/proxy-session";

const handleI18n = createIntlMiddleware(routing);

const ADMIN_PATH = new RegExp(`^/(${routing.locales.join("|")})/admin(?:/|$)`);
// Admin pages reachable without a session: sign-in and the invite / password-reset landing page.
const ADMIN_PUBLIC_PATH = new RegExp(`^/(${routing.locales.join("|")})/admin/(login|set-password)/?$`);
// The member dashboard. /account/password stays open: it is the landing page of reset links.
const MEMBER_PATH = new RegExp(`^/(${routing.locales.join("|")})/account/?$`);

export default async function proxy(request: NextRequest) {
  // 1. Locale routing: redirects "/" → "/ar", sets the locale cookie/header.
  const intlResponse = handleI18n(request);
  if (intlResponse.headers.get("location")) return intlResponse;

  // 2. Keep the Supabase session fresh on every page request.
  const { response, userId } = await refreshSession(request, intlResponse);

  // 3. Optimistic guards. Pages re-verify the user (and role) server-side.
  const { pathname } = request.nextUrl;
  if (!userId) {
    const locale = pathname.split("/")[1];
    if (ADMIN_PATH.test(pathname) && !ADMIN_PUBLIC_PATH.test(pathname)) {
      return redirectWithCookies(request, response, `/${locale}/admin/login`);
    }
    if (FEATURES.accounts && MEMBER_PATH.test(pathname)) {
      return redirectWithCookies(request, response, `/${locale}/sign-in`, { next: "/account" });
    }
  }

  return response;
}

function redirectWithCookies(request: NextRequest, response: NextResponse, pathname: string, search?: Record<string, string>) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = search ? `?${new URLSearchParams(search)}` : "";
  const redirect = NextResponse.redirect(url);
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  // Everything except API routes, Next internals, Vercel internals and files with an extension.
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
