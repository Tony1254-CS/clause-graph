import { createServerFn } from "@tanstack/react-start";
import { requireAuth } from "./auth-middleware";

export const inviteTeammate = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input: { email: string; fullName?: string }) => {
    const email = String(input?.email ?? "")
      .trim()
      .toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) throw new Error("Valid email required");
    return { email, fullName: String(input?.fullName ?? "").trim() || null };
  })
  .handler(async ({ data, context }) => {
    const { userId, orgId } = context;

    if (!orgId) throw new Error("Organization not found");
    if (context.user.email === "judge@clausegraph.ai")
      throw new Error(
        "Team invitations require a private workspace. The demo workspace is shared.",
      );

    const { assertAdmin } = await import("./team.server");
    const { createWorkspaceInvitation } = await import("./team-invites.server");
    await assertAdmin(userId, orgId);
    return createWorkspaceInvitation(orgId, userId, data.email, data.fullName);
  });

export const removeTeammate = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator((input: { userId: string }) => {
    const id = String(input?.userId ?? "");
    if (!id) throw new Error("userId required");
    return { userId: id };
  })
  .handler(async ({ data, context }) => {
    const { userId, orgId } = context;
    if (data.userId === userId) throw new Error("Cannot remove yourself");
    if (!orgId) throw new Error("Organization not found");

    const { assertAdmin } = await import("./team.server");
    const { transaction } = await import("./db.server");

    await assertAdmin(userId, orgId);

    // Remove role and profile for this workspace in PostgreSQL
    await transaction(async (client) => {
      await client.query(`DELETE FROM public.user_roles WHERE user_id = $1 AND org_id = $2`, [
        data.userId,
        orgId,
      ]);
      await client.query(`DELETE FROM public.profiles WHERE id = $1 AND org_id = $2`, [
        data.userId,
        orgId,
      ]);
    });

    return { ok: true };
  });
