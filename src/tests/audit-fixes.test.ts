import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { getJwtSigningKey } from "../lib/jwt-secret.server";
import { validateExtractedClauses } from "../lib/extraction-validation";
import { buildDossierSnapshot, createDossierPdf } from "../lib/pdf-dossier";

test("Auth fails closed without a strong production signing key", () => {
  const mode = process.env.NODE_ENV,
    key = process.env.JWT_SECRET;
  try {
    process.env.NODE_ENV = "production";
    delete process.env.JWT_SECRET;
    assert.throws(getJwtSigningKey, /required/);
    process.env.JWT_SECRET = "short";
    assert.throws(getJwtSigningKey, /unique random/);
    process.env.NODE_ENV = "test";
    delete process.env.JWT_SECRET;
    const first = getJwtSigningKey();
    assert.equal(first.length, 48);
    assert.deepEqual(getJwtSigningKey(), first);
  } finally {
    if (mode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = mode;
    if (key === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = key;
  }
});
test("Extraction retains source wording and rejects invented clauses", () => {
  const text = "Processor shall notify the Controller within 24 hours.";
  const result = validateExtractedClauses(
    { clauses: [{ text, linked_regs: ["REAL", "invented"] }] },
    text,
    new Set(["REAL"]),
  );
  assert.deepEqual(result, [{ text, linked_regs: ["REAL"] }]);
  assert.throws(
    () =>
      validateExtractedClauses(
        { clauses: [{ text: "Processor shall notify within 72 hours." }] },
        text,
        new Set(),
      ),
    /source document/,
  );
  assert.throws(() => validateExtractedClauses({ clauses: [] }, text, new Set()), /No clauses/);
});
test("Dossier preserves zeroes, leaves unknowns unmeasured and hashes actual data", async () => {
  const snapshot = buildDossierSnapshot(
    { orgName: "Empty QA", contractCount: 0, totalValuation: 0, frameworkCount: 0 },
    "2026-12-15T00:00:00.000Z",
  );
  assert.equal(snapshot.contractCount, 0);
  assert.equal(snapshot.totalValuation, 0);
  assert.equal(snapshot.totalExposure, null);
  assert.equal(snapshot.healthScore, null);
  const {
    snapshot: actual,
    digest,
    doc,
  } = await createDossierPdf({
    orgName: "Empty QA",
    contractCount: 0,
    totalValuation: 0,
    frameworkCount: 0,
  });
  assert.equal(digest, createHash("sha256").update(JSON.stringify(actual)).digest("hex"));
  assert.match(doc.output(), /0/);
  assert.doesNotMatch(doc.output(), /450,000|66970001|X892/);
});
