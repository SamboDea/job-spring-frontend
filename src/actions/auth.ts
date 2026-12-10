"use server";

import { auth } from "@/src/lib/auth";
import { pool } from "@/src/lib/db";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth";
import type { Candidate } from "@/src/features/candidate/personal-information/types";
import {
  createCandidate,
  getCandidateByUserId,
} from "@/src/features/candidate/personal-information/action";

// `unverified` + `email` let the UI show a "verify your email" alert
// (and optionally a "Resend" / "Go to verify page" button)
export type AuthState = {
  error: string | null;
  unverified?: boolean;
  email?: string;
};

const BASE_URL = process.env.BETTER_AUTH_URL!;

function applySetCookies(
  res: Response,
  store: Awaited<ReturnType<typeof cookies>>,
) {
  for (const raw of res.headers.getSetCookie()) {
    const [pair, ...attrs] = raw.split(";").map((s) => s.trim());
    const i = pair.indexOf("=");
    if (i < 1) continue;

    const name = pair.slice(0, i);
    const value = decodeURIComponent(pair.slice(i + 1));

    const opts: Record<string, any> = {};
    for (const a of attrs) {
      const [k, v] = a.split("=");
      switch (k.toLowerCase()) {
        case "path":
          opts.path = v;
          break;
        case "max-age":
          opts.maxAge = Number(v);
          break;
        case "expires":
          opts.expires = new Date(v);
          break;
        case "httponly":
          opts.httpOnly = true;
          break;
        case "secure":
          opts.secure = true;
          break;
        case "samesite":
          opts.sameSite = v.toLowerCase();
          break;
      }
    }
    store.set(name, value, opts);
  }
}

export async function signUpAction(
  prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = (formData.get("name") as string)?.trim();
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const role = (formData.get("role") as string) ?? "candidate";

  const allowedRoles = ["candidate", "company"] as const;
  type AllowedRole = (typeof allowedRoles)[number];

  if (!name || !email || !password) {
    return { error: "All fields are required." };
  }

  if (!allowedRoles.includes(role as AllowedRole)) {
    return { error: "Please select a valid account type." };
  }

  // ---- Check if this email already exists, and whether it's verified ----
  try {
    const { rows } = await pool.query(
      `SELECT "emailVerified" FROM "user" WHERE email = $1`,
      [email],
    );

    if (rows.length > 0) {
      if (rows[0].emailVerified) {
        return {
          error:
            "This email is already registered and verified. Please sign in.",
        };
      }
      return {
        error:
          "This email is already registered but not verified yet. Please check your inbox to verify it.",
        unverified: true,
        email,
      };
    }
  } catch (err) {
    console.error("Failed to check existing user:", err);
    return { error: "Something went wrong. Please try again." };
  }

  try {
    const result = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        callbackURL: "/sign-in",
      },
      headers: await headers(),
    });

    if (result?.user?.id) {
      await pool.query(`UPDATE "user" SET role = $1 WHERE id = $2`, [
        role,
        result.user.id,
      ]);

      if (role === "candidate") {
        try {
          const existing = await getCandidateByUserId(result.user.id);
          if (!existing) {
            await createCandidate({}, result.user.id);
          }
        } catch (err) {
          console.error("Failed to create candidate record:", err);
        }
      }
    }
  } catch (error) {
    console.error("Better Auth signup error:", error);

    if (error instanceof APIError) {
      if (error.status === 429) {
        return {
          error: "Too many attempts. Please wait a moment and try again.",
        };
      }

      return {
        error: error.message || "Registration failed. Please try again.",
      };
    }

    return { error: "Registration failed. Please try again." };
  }

  redirect(`/verify-email?email=${encodeURIComponent(email)}`);
}

export async function signInAction(
  prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = (formData.get("email") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email and password are required." };
  }

  const incomingHeaders = await headers();
  const res = await fetch(`${BASE_URL}/api/auth/sign-in/email`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      cookie: incomingHeaders.get("cookie") ?? "",
      "x-forwarded-for": incomingHeaders.get("x-forwarded-for") ?? "",
      origin: BASE_URL,
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json().catch(() => null);

  if (res.status === 429) {
    return { error: "Too many attempts. Please wait a moment and try again." };
  }

  // ---- Email not verified yet ----
  if (res.status === 403 || data?.code === "EMAIL_NOT_VERIFIED") {
    return {
      error:
        "Your email is not verified yet. We've sent a new verification link, please check your inbox.",
      unverified: true,
      email,
    };
  }

  if (!res.ok) {
    return { error: "Invalid email or password." };
  }

  applySetCookies(res, await cookies());

  const userId: string | undefined = data?.user?.id;
  if (!userId) {
    return { error: "Something went wrong. Please try again." };
  }

  let userRole = "candidate";
  try {
    const { rows } = await pool.query(`SELECT role FROM "user" WHERE id = $1`, [
      userId,
    ]);
    userRole = rows[0]?.role ?? "candidate";
  } catch (err) {
    console.error("Failed to read user role:", err);
    return { error: "Something went wrong. Please try again." };
  }

  if (userRole === "candidate") {
    let existingCandidate: Candidate | null;
    try {
      existingCandidate = await getCandidateByUserId(userId);
    } catch (err) {
      console.error("Failed to check candidate:", err);
      return { error: "Something went wrong. Please try again." };
    }

    if (!existingCandidate) redirect("/onboarding");
    redirect("/profile");
  }

  redirect("/dashboard");
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/sign-in");
}
