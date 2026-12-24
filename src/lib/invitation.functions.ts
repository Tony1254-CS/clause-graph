import { createServerFn } from "@tanstack/react-start";
import { requireAuth } from "./auth-middleware";
const validate = (input: { token: string }) => {
  if (!/^[a-f0-9]{64}$/.test(input?.token ?? "")) throw new Error("Invalid invitation link.");
  return { token: input.token };
};
export const getInvitationFn = createServerFn({ method: "GET" })
  .middleware([requireAuth])
  .validator(validate)
  .handler(async ({ data, context }) => {
    const { getWorkspaceInvitation } = await import("./team-invites.server");
    const invitation = await getWorkspaceInvitation(data.token, context.user.email);
    if (!invitation)
      throw new Error(
        "Invitation is invalid, expired or belongs to another email. Sign in with the invited email.",
      );
    return invitation;
  });
export const acceptInvitationFn = createServerFn({ method: "POST" })
  .middleware([requireAuth])
  .validator(validate)
  .handler(async ({ data, context }) => {
    const { acceptWorkspaceInvitation } = await import("./team-invites.server");
    return acceptWorkspaceInvitation(data.token, context.userId, context.user.email);
  });
