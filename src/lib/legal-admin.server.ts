import { queryOne } from "./db.server";

export async function assertLegalDataAdmin(userId: string) {
  const account = await queryOne<{ email: string }>("SELECT email FROM auth.users WHERE id=$1", [
    userId,
  ]);
  if (!account || account.email.toLowerCase() === "judge@clausegraph.ai") {
    throw new Error(
      "Only private, configured legal-data maintainers can change the global legal corpus.",
    );
  }
  const users = (process.env.LEGAL_DATA_ADMIN_USER_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (users.includes(userId)) return;
  const orgId = process.env.LEGAL_DATA_ADMIN_ORG_ID;
  if (orgId) {
    const row = await queryOne<{ allowed: boolean }>(
      "SELECT EXISTS(SELECT 1 FROM public.profiles p JOIN public.user_roles r ON r.user_id=p.id AND r.org_id=p.org_id WHERE p.id=$1 AND p.org_id=$2 AND r.role='admin') AS allowed",
      [userId, orgId],
    );
    if (row?.allowed) return;
  }
  throw new Error("Only configured legal-data maintainers can change the global legal corpus.");
}
