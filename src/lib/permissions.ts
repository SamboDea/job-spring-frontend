// src/lib/permissions.ts
import { createAccessControl } from "better-auth/plugins/access";
import { adminAc, defaultStatements } from "better-auth/plugins/admin/access";

export const statement = {
  ...defaultStatements, // built-in user and session actions
  company: ["view", "approve"],
  job: ["view", "create", "edit", "delete"],
  application: ["apply", "view", "manage"],
  report: ["view", "export"],
  settings: ["manage"],
} as const;

export const ac = createAccessControl(statement);

export const admin = ac.newRole({
  ...adminAc.statements,
  company: ["view", "approve"],
  job: ["view", "create", "edit", "delete"],
  application: ["apply", "view", "manage"],
  report: ["view", "export"],
  settings: ["manage"],
});

export const company = ac.newRole({
  job: ["view", "create", "edit"],
  application: ["view", "manage"],
  report: ["view"],
});

export const candidate = ac.newRole({
  job: ["view"],
  application: ["apply", "view"],
});
