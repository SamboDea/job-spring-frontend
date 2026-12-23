import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/src/i18n/routing";

const intlMiddleware = createMiddleware(routing);

const candidateRoutes = ["/profile", "/my-jobs", "/saved-jobs"];

const companyAndAdminRoutes = [
  "/dashboard",
  "/jobs",
  "/account",
  "/candidates",
  "/companies",
  "/recruiters",
  "/interviews",
  "/messages",
  "/notifications",
  "/reports",
  "/calendar",
  "/saved-candidates",
  "/talent-pool",
  "/applications",
];

const adminOnlyRoutes = ["/admin"];

const genericProtectedRoutes = ["/change-password"];

const authOnlyRoutes = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
];

function getRoleHome(role?: string): string {
  if (role === "admin" || role === "company" || role === "employer") {
    return "/dashboard";
  }
  return "/profile";
}

function stripLocale(pathname: string): string {
  const segments = pathname.split("/");
  const maybeLocale = segments[1];
  if ((routing.locales as readonly string[]).includes(maybeLocale)) {
    const rest = "/" + segments.slice(2).join("/");
    return rest === "/" ? "/" : rest.replace(/\/+$/, "") || "/";
  }
  return pathname;
}

// "/en/dashboard" -> "/en"   |   "/dashboard" -> ""
// Keeps redirects in the user's current locale (no extra intl redirect hop).
function getLocalePrefix(rawPathname: string): string {
  const maybeLocale = rawPathname.split("/")[1];
  return (routing.locales as readonly string[]).includes(maybeLocale)
    ? `/${maybeLocale}`
    : "";
}

// Exact match or a sub-path: "/jobs" matches "/jobs" and "/jobs/1", not "/jobs-board"
function matchesRoute(pathname: string, routes: string[]): boolean {
  return routes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export default async function proxy(request: NextRequest) {
  const { pathname: rawPathname, search } = request.nextUrl;
  const pathname = stripLocale(rawPathname);
  const localePrefix = getLocalePrefix(rawPathname);
  const sessionCookie = getSessionCookie(request);

  const isCandidateRoute = matchesRoute(pathname, candidateRoutes);
  const isCompanyOrAdminRoute = matchesRoute(pathname, companyAndAdminRoutes);
  const isAdminOnlyRoute = matchesRoute(pathname, adminOnlyRoutes);
  const isGenericProtected = matchesRoute(pathname, genericProtectedRoutes);
  const isAuthOnly = matchesRoute(pathname, authOnlyRoutes);

  const isProtected =
    isCandidateRoute ||
    isCompanyOrAdminRoute ||
    isAdminOnlyRoute ||
    isGenericProtected;

  // Response from /api/auth/get-session. Better Auth puts Set-Cookie on it when it
  // (a) refreshes the sliding 2h session, or (b) deletes an expired session cookie.
  // The browser never sees those unless we forward them.
  let sessionRes: Response | undefined;

  const withSessionCookies = (res: NextResponse): NextResponse => {
    if (sessionRes) {
      for (const c of sessionRes.headers.getSetCookie()) {
        res.headers.append("set-cookie", c);
      }
    }
    return res;
  };

  const redirectTo = (path: string) =>
    withSessionCookies(
      NextResponse.redirect(new URL(`${localePrefix}${path}`, request.url)),
    );

  const redirectToSignIn = (reason?: "expired") => {
    const loginUrl = new URL(`${localePrefix}/sign-in`, request.url);
    loginUrl.searchParams.set("redirectTo", `${rawPathname}${search}`);
    if (reason) loginUrl.searchParams.set("reason", reason);
    return withSessionCookies(NextResponse.redirect(loginUrl));
  };

  const next = () => withSessionCookies(intlMiddleware(request));

  // No cookie at all
  if (!sessionCookie && isProtected) {
    return redirectToSignIn();
  }

  if (sessionCookie) {
    try {
      sessionRes = await fetch(
        new URL(
          "/api/auth/get-session",
          process.env.BETTER_AUTH_URL ?? request.url,
        ),
        {
          headers: { cookie: request.headers.get("cookie") ?? "" },
          cache: "no-store",
        },
      );

      if (!sessionRes.ok) {
        return isProtected ? redirectToSignIn() : next();
      }

      const data = await sessionRes.json().catch(() => null);
      const session = data?.session;
      const userRole = data?.user?.role;

      // Cookie exists but the session is gone/expired (2h of no use)
      if (!session) {
        return isProtected ? redirectToSignIn("expired") : next();
      }

      if (isAuthOnly) {
        return redirectTo(getRoleHome(userRole));
      }

      if (isAdminOnlyRoute && userRole !== "admin") {
        return redirectTo("/forbidden");
      }

      if (isCompanyOrAdminRoute) {
        const allowedRoles = ["company", "employer", "admin"];
        if (userRole === "candidate") {
          return redirectTo("/profile");
        }
        if (!allowedRoles.includes(userRole)) {
          return redirectTo("/forbidden");
        }
      }

      if (isCandidateRoute) {
        if (userRole === "company" || userRole === "employer") {
          return redirectTo("/dashboard");
        }
      }
    } catch {
      if (isProtected) {
        return redirectToSignIn();
      }
    }
  }

  return next();
}

export const config = {
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
