import { betterAuth } from "better-auth";
import { customSession, admin } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { APIError, createAuthMiddleware, isAPIError } from "better-auth/api";
import { pool } from "./db";
import { sendMail } from "./sendMail";
import { sendTelegram, escapeHtml } from "./telegram";

const MAX_FAILS = 3;
const LOCK_MINUTES = 15;
const LOCK_MS = LOCK_MINUTES * 60 * 1000;

export const auth = betterAuth({
  database: pool,

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    requireEmailVerification: true,
    resetPasswordTokenExpiresIn: 3600,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      void sendMail({
        to: user.email,
        subject: "Reset your JobSpring password",
        html: `
          <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
              <h2 style="color: #111;">Reset your password</h2>
              <p style="color: #555;">
                  We received a request to reset the password for your JobSpring account.
                  Click the button below to choose a new password. This link expires in 1 hour.
              </p>
              <a href="${url}" style="display:inline-block; margin-top:16px; padding:12px 24px; border-radius:12px; background: linear-gradient(135deg, #07c4ec 0%, #71dd37 100%); color:#fff; font-weight:600; text-decoration:none;">
                  Reset Password
              </a>
              <p style="color: #999; font-size: 12px; margin-top: 24px;">
                  If you didn't request this, you can safely ignore this email.
              </p>
          </div>
          `,
      });
    },
  },

  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      void sendMail({
        to: user.email,
        subject: "Verify your email address - JobSpring",
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
            <h2 style="color: #07c4ec;">Verify your email address</h2>
            <p style="color: #555;">
              Thanks for signing up for JobSpring! Please verify your email
              address by clicking the button below.
            </p>
            <a href="${url}" style="
              display: inline-block;
              margin-top: 16px;
              padding: 12px 24px;
              border-radius: 12px;
              background: linear-gradient(135deg, #07c4ec 0%, #71dd37 100%);
              color: #fff;
              font-weight: 600;
              text-decoration: none;
            ">
              Verify Email
            </a>
            <p style="color: #999; font-size: 12px; margin-top: 24px;">
              If you didn't create an account with JobSpring, you can safely ignore this email.
            </p>
          </div>
        `,
      });
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
  },

  session: {
    expiresIn: 60 * 60 * 2,
    updateAge: 60 * 5,
    cookieCache: { enabled: true, maxAge: 60 },
  },

  user: {
    additionalFields: {
      failedAttempts: { type: "number", defaultValue: 0, input: false },
      lockedUntil: { type: "date", required: false, input: false },
    },
  },

  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 10 },
      "/sign-up/email": { window: 60, max: 5 },
      "/request-password-reset": { window: 60, max: 3 },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") return;

      const email = ctx.body?.email;
      if (typeof email !== "string") return;

      const found = await ctx.context.internalAdapter.findUserByEmail(email);
      const user: any = found?.user;
      if (!user?.lockedUntil) return;

      const lockedUntil = new Date(user.lockedUntil);

      if (lockedUntil > new Date()) {
        const minutes = Math.ceil((lockedUntil.getTime() - Date.now()) / 60000);
        throw new APIError("FORBIDDEN", {
          message: `Too many failed attempts. Try again in ${minutes} minute(s).`,
        });
      }

      // Lock expired: fresh set of tries
      await ctx.context.internalAdapter.updateUser(user.id, {
        failedAttempts: 0,
        lockedUntil: null,
      });
    }),

    after: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-in/email") return;

      const email = ctx.body?.email;
      if (typeof email !== "string") return;

      const found = await ctx.context.internalAdapter.findUserByEmail(email);
      const user: any = found?.user;
      if (!user) return;

      const returned = ctx.context.returned;

      if (isAPIError(returned)) {
        if (returned.statusCode !== 401) return;

        const attempts = (user.failedAttempts ?? 0) + 1;
        await ctx.context.internalAdapter.updateUser(user.id, {
          failedAttempts: attempts,
          lockedUntil:
            attempts >= MAX_FAILS ? new Date(Date.now() + LOCK_MS) : null,
        });
      } else if (user.failedAttempts > 0 || user.lockedUntil) {
        await ctx.context.internalAdapter.updateUser(user.id, {
          failedAttempts: 0,
          lockedUntil: null,
        });
      }
    }),
  },

  databaseHooks: {
    session: {
      create: {
        after: async (session, ctx) => {
          const found = await ctx?.context.internalAdapter.findUserById(
            session.userId,
          );
          const user: any = found;
          if (!user) return;

          const time = new Date().toLocaleString("en-GB", {
            timeZone: "Asia/Phnom_Penh",
          });

          void sendTelegram(
            [
              "🔐 <b>New login</b>",
              `👤 ${escapeHtml(user.name ?? "-")}`,
              `📧 ${escapeHtml(user.email)}`,
              `🏷 Role: ${escapeHtml(user.role ?? "candidate")}`,
              `🌐 IP: ${escapeHtml(session.ipAddress ?? "unknown")}`,
              `💻 ${escapeHtml(session.userAgent ?? "unknown")}`,
              `🕒 ${time}`,
            ].join("\n"),
          );
        },
      },
    },
  },

  plugins: [
    admin({ defaultRole: "candidate" }),

    customSession(async ({ user, session }) => ({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
        image: user.image,
        role: (user as any).role ?? "candidate",
        banned: (user as any).banned ?? false,
        banReason: (user as any).banReason ?? null,
        banExpires: (user as any).banExpires ?? null,
      },
      session: {
        expiresAt: session.expiresAt,
      },
    })),

    nextCookies(),
  ],
});
