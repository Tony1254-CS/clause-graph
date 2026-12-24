import { after } from "node:test";
import { getPool } from "../lib/db.server";
import test from "node:test";
import assert from "node:assert/strict";
import { query, queryOne } from "../lib/db.server";
import { registerUser } from "../lib/auth.server";
import {
  createWorkspaceInvitation,
  acceptWorkspaceInvitation,
  getWorkspaceInvitation,
} from "../lib/team-invites.server";
import { assertLegalDataAdmin } from "../lib/legal-admin.server";
import { enqueueJob, failJob, retryJob, cancelJob } from "../lib/jobs.server";

test("Invitations require recipient acceptance, do not create shared-password accounts, and cannot be replayed", async () => {
  const owner = await registerUser({
    email: `owner-${Date.now()}@example.test`,
    password: "Synthetic-QA-password-2026",
  });
  const recipient = await registerUser({
    email: `recipient-${Date.now()}@example.test`,
    password: "Recipient-QA-password-2026",
  });
  const before = await queryOne<{ org_id: string }>(
    "SELECT org_id FROM public.profiles WHERE id=$1",
    [recipient.user.id],
  );
  const invite = await createWorkspaceInvitation(
    owner.user.orgId,
    owner.user.id,
    recipient.user.email,
    null,
  );
  assert.equal(
    (
      await queryOne<{ org_id: string }>("SELECT org_id FROM public.profiles WHERE id=$1", [
        recipient.user.id,
      ])
    )?.org_id,
    before?.org_id,
  );
  assert.equal(await getWorkspaceInvitation(invite.token, owner.user.email), null);
  await assert.rejects(
    () => acceptWorkspaceInvitation(invite.token, owner.user.id, owner.user.email),
    /belongs to another email/,
  );
  await acceptWorkspaceInvitation(invite.token, recipient.user.id, recipient.user.email);
  assert.equal(
    (
      await queryOne<{ org_id: string }>("SELECT org_id FROM public.profiles WHERE id=$1", [
        recipient.user.id,
      ])
    )?.org_id,
    owner.user.orgId,
  );
  await assert.rejects(
    () => acceptWorkspaceInvitation(invite.token, recipient.user.id, recipient.user.email),
    /already accepted/,
  );
  const unknownEmail = `not-created-${Date.now()}@example.test`;
  await createWorkspaceInvitation(owner.user.orgId, owner.user.id, unknownEmail, null);
  assert.equal(await queryOne("SELECT id FROM auth.users WHERE email=$1", [unknownEmail]), null);
  const ids = process.env.LEGAL_DATA_ADMIN_USER_IDS,
    org = process.env.LEGAL_DATA_ADMIN_ORG_ID;
  try {
    delete process.env.LEGAL_DATA_ADMIN_USER_IDS;
    delete process.env.LEGAL_DATA_ADMIN_ORG_ID;
    await assert.rejects(() => assertLegalDataAdmin(recipient.user.id), /maintainers/);
    process.env.LEGAL_DATA_ADMIN_USER_IDS = owner.user.id;
    await assertLegalDataAdmin(owner.user.id);
  } finally {
    if (ids === undefined) delete process.env.LEGAL_DATA_ADMIN_USER_IDS;
    else process.env.LEGAL_DATA_ADMIN_USER_IDS = ids;
    if (org === undefined) delete process.env.LEGAL_DATA_ADMIN_ORG_ID;
    else process.env.LEGAL_DATA_ADMIN_ORG_ID = org;
  }
});
test("Terminal extraction failure, operator retry and cancellation update contract state", async () => {
  const owner = await registerUser({
    email: `job-owner-${Date.now()}@example.test`,
    password: "Synthetic-QA-password-2026",
  });
  const c = await queryOne<{ id: string }>(
    "INSERT INTO public.contracts(org_id,name,counterparty,value,extraction_status,uploaded_by) VALUES($1,'QA lifecycle','Synthetic QA',0,'processing',$2) RETURNING id",
    [owner.user.orgId, owner.user.id],
  );
  assert.ok(c);
  const job = await enqueueJob({
    orgId: owner.user.orgId,
    createdBy: owner.user.id,
    jobType: "CONTRACT_EXTRACTION",
    payload: { contractId: c.id, rawText: "Synthetic clause" },
    maxRetries: 0,
  });
  await failJob(job.id, new Error("Synthetic provider failure"));
  assert.equal(
    (
      await queryOne<{ extraction_status: string }>(
        "SELECT extraction_status FROM public.contracts WHERE id=$1",
        [c.id],
      )
    )?.extraction_status,
    "failed",
  );
  await retryJob(job.id, owner.user.orgId);
  assert.equal(
    (
      await queryOne<{ extraction_status: string }>(
        "SELECT extraction_status FROM public.contracts WHERE id=$1",
        [c.id],
      )
    )?.extraction_status,
    "processing",
  );
  await cancelJob(job.id, owner.user.orgId);
  assert.equal(
    (
      await queryOne<{ extraction_status: string }>(
        "SELECT extraction_status FROM public.contracts WHERE id=$1",
        [c.id],
      )
    )?.extraction_status,
    "failed",
  );
  await query("DELETE FROM public.contracts WHERE id=$1", [c.id]);
});

after(async () => getPool().end());
