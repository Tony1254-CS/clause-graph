import { randomBytes, createHash } from "node:crypto";
import { queryOne, transaction } from "./db.server";

const hash = (token: string) => createHash("sha256").update(token).digest("hex");
export async function createWorkspaceInvitation(
  orgId: string,
  userId: string,
  email: string,
  fullName: string | null,
) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 86400_000).toISOString();
  await queryOne(
    `INSERT INTO public.workspace_invitations(org_id,email,full_name,token_hash,created_by,expires_at)
    VALUES ($1,$2,$3,$4,$5,$6) ON CONFLICT(org_id,email) DO UPDATE
    SET full_name=EXCLUDED.full_name,token_hash=EXCLUDED.token_hash,created_by=EXCLUDED.created_by,expires_at=EXCLUDED.expires_at,accepted_at=NULL`,
    [orgId, email.toLowerCase(), fullName, hash(token), userId, expiresAt],
  );
  return { ok: true, token, expiresAt };
}
export async function getWorkspaceInvitation(token: string, email: string) {
  return queryOne<{ org_id: string; org_name: string }>(
    `SELECT i.org_id,o.name AS org_name FROM public.workspace_invitations i
    JOIN public.organizations o ON o.id=i.org_id WHERE token_hash=$1 AND lower(i.email)=lower($2) AND accepted_at IS NULL AND expires_at>now()`,
    [hash(token), email],
  );
}
export async function acceptWorkspaceInvitation(token: string, userId: string, email: string) {
  return transaction(async (client) => {
    const result = await client.query<{ id: string; org_id: string }>(
      `SELECT id,org_id FROM public.workspace_invitations
      WHERE token_hash=$1 AND lower(email)=lower($2) AND accepted_at IS NULL AND expires_at>now() FOR UPDATE`,
      [hash(token), email],
    );
    const invite = result.rows[0];
    if (!invite)
      throw new Error(
        "Invitation is invalid, expired, already accepted, or belongs to another email.",
      );
    const current = await client.query<{ org_id: string }>(
      "SELECT org_id FROM public.profiles WHERE id=$1 FOR UPDATE",
      [userId],
    );
    const oldOrg = current.rows[0]?.org_id;
    if (!oldOrg) throw new Error("Workspace profile not found.");
    if (oldOrg !== invite.org_id) {
      const activity = await client.query<{ populated: boolean }>(
        `SELECT
        EXISTS(SELECT 1 FROM public.contracts WHERE org_id=$1) OR
        EXISTS(SELECT 1 FROM public.profiles WHERE org_id=$1 AND id<>$2) OR
        EXISTS(SELECT 1 FROM public.simulation_runs WHERE org_id=$1) AS populated`,
        [oldOrg, userId],
      );
      if (activity.rows[0]?.populated)
        throw new Error(
          "This account already has an active workspace. Use a separate email to join this team.",
        );
      await client.query("SELECT assert_within_quota($1,'invite_teammate')", [invite.org_id]);
      await client.query("UPDATE public.profiles SET org_id=$1 WHERE id=$2", [
        invite.org_id,
        userId,
      ]);
      await client.query("DELETE FROM public.user_roles WHERE user_id=$1 AND org_id=$2", [
        userId,
        oldOrg,
      ]);
    }
    await client.query(
      "INSERT INTO public.user_roles(user_id,org_id,role) SELECT $1,$2,'member' WHERE NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=$1 AND org_id=$2) ON CONFLICT DO NOTHING",
      [userId, invite.org_id],
    );
    await client.query("UPDATE public.workspace_invitations SET accepted_at=now() WHERE id=$1", [
      invite.id,
    ]);
    return { ok: true };
  });
}
