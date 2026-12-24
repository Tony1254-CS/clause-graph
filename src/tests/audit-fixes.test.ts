import test from "node:test";
import assert from "node:assert/strict";
import { getJwtSigningKey } from "../lib/jwt-secret.server";
import { buildComplianceDossier } from "../lib/pdf-dossier";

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
test("The risk report prints only the figures it was given", () => {
  const empty = buildComplianceDossier({
    orgName: "Empty QA",
    contractCount: 0,
    totalValuation: 0,
    frameworkCount: 0,
    findings: [],
  }).output();
  assert.match(empty, /0 contracts worth \$0, checked against 0 laws/);
  assert.match(empty, /No simulation has been run yet/);
  assert.doesNotMatch(empty, /450,000|66970001|X892/);
});
