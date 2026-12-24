import assert from "node:assert/strict";
import { test } from "node:test";
import { scoreBacktest } from "../lib/backtest-score";
import { segmentContract } from "../lib/clause-segmenter";
import { pickLatestMatch } from "../lib/federal-register";
import {
  batchBySize,
  checksAreComplete,
  impactsFromChecks,
  readableText,
  readsWrongSide,
} from "../lib/simulate.server";

test("segmentContract keeps clause text word for word and drops page marks", () => {
  const clauses = segmentContract(
    [
      "9. Price",
      "9.1 Prices are in US dollars and include packing and labels.",
      "Page 2 of 2",
      "9.2 The unit price is firm and shall not be adjusted",
      "on account of any increase in statutory wages.",
      "9.3 Invoices are payable within thirty days of receipt.",
    ].join("\n"),
  );
  assert.equal(clauses.length, 3);
  assert.equal(clauses[0], "9. Price 9.1 Prices are in US dollars and include packing and labels.");
  assert.equal(
    clauses[1],
    "9.2 The unit price is firm and shall not be adjusted on account of any increase in statutory wages.",
  );
});

test("impactsFromChecks sets the severity from the number of costs the company carries", () => {
  const keys = new Map([
    ["K1", "a"],
    ["K2", "b"],
    ["K3", "c"],
    ["K4", "d"],
  ]);
  const index = new Map([
    ["K1-1", { contractId: "a", text: "Seller bears duties." }],
    ["K1-2", { contractId: "a", text: "Price is fixed." }],
    ["K2-1", { contractId: "b", text: "Price is firm despite wages." }],
  ]);
  const impacts = impactsFromChecks(
    {
      checks: [
        { contract: "K1", change: "C1", bearer: "company", clause_ids: ["K1-1"], reason: "r" },
        { contract: "K1", change: "C2", bearer: "company", clause_ids: ["K1-2"], reason: "r" },
        { contract: "K2", change: "C1", bearer: "other_party", clause_ids: [], reason: "r" },
        { contract: "K2", change: "C2", bearer: "company", clause_ids: ["K2-1"], reason: "r" },
        { contract: "K3", change: "C1", bearer: "other_party", clause_ids: [], reason: "r" },
        // Cites a clause of another contract, so it is unclear rather than proven.
        { contract: "K4", change: "C1", bearer: "company", clause_ids: ["K1-1"], reason: "r" },
        { contract: "K9", change: "C1", bearer: "company", clause_ids: ["K1-1"], reason: "r" },
      ],
      amendments: [{ contract: "K2", suggested_amendment: "Price moves with wages." }],
    },
    keys,
    index,
  );
  assert.deepEqual(
    impacts?.map((i) => [i.contract_id, i.severity]),
    [
      ["a", "high"],
      ["b", "medium"],
      ["d", "low"],
    ],
  );
  assert.equal(impacts?.[1].clauses?.[0].text, "Price is firm despite wages.");
  assert.equal(impacts?.[1].suggested_amendment, "Price moves with wages.");
  assert.equal(impactsFromChecks({}, keys, index), null);
});

test("scoreBacktest separates caught, missed, false alarms and cleared", () => {
  const clauses = [
    { id: "C1", risky: true },
    { id: "C2", risky: true },
    { id: "C3" },
    { id: "C4", risky: false },
  ];
  assert.deepEqual(scoreBacktest(clauses, ["C1", "C4"]), {
    caught: ["C1"],
    missed: ["C2"],
    falseAlarms: ["C4"],
    cleared: ["C3"],
  });
});

test("batchBySize keeps the order and the limit", () => {
  assert.deepEqual(batchBySize(["aa", "bb", "cccccc", "d"], 4), [["aa", "bb"], ["cccccc"], ["d"]]);
  assert.deepEqual(batchBySize([], 4), []);
});

test("pickLatestMatch ignores notices about other countries", () => {
  const doc = (title: string, publication_date: string) => ({
    document_number: publication_date,
    title,
    abstract: "x",
    publication_date,
    html_url: "",
    action: null,
    dates: null,
  });
  const found = pickLatestMatch(
    [
      doc("Section 301 Investigation of Mexico", "2026-12-16"),
      doc("Section 301 Investigation of Bangladesh", "2026-03-17"),
      doc("Section 301 Investigation of Bangladesh", "2026-12-03"),
    ],
    ["Section 301", "of Bangladesh"],
  );
  assert.equal(found?.publication_date, "2026-12-03");
});

test("checksAreComplete spots skipped checks and made-up clause keys", () => {
  const index = new Map([["K1-1", { contractId: "a", text: "x" }]]);
  const changes = [{ id: "C1" }, { id: "C2" }];
  const c1 = { contract: "K1", change: "C1", bearer: "company", clause_ids: ["K1-1"] };
  const c2 = { contract: "K1", change: "C2", bearer: "other_party", clause_ids: [] };
  assert.equal(checksAreComplete({ changes, checks: [c1, c2] }, ["K1"], index), true);
  assert.equal(checksAreComplete({ changes, checks: [c1] }, ["K1"], index), false);
  assert.equal(
    checksAreComplete({ changes, checks: [{ ...c1, clause_ids: ["3.2"] }, c2] }, ["K1"], index),
    false,
  );
});

test("readableText swaps internal keys for names and clause numbers", () => {
  const index = new Map([["K1-28", { contractId: "a", text: "9.4 The unit price is firm." }]]);
  const names = new Map([["K1", "Calderwick Brands LLC"]]);
  assert.equal(
    readableText("Clause K1-28 fixes the price in K1.", names, index),
    "Clause 9.4 fixes the price in Calderwick Brands LLC.",
  );
});

test("readsWrongSide catches an answer written for the other party", () => {
  const others = new Map([["K1", "Calderwick Brands LLC"]]);
  const party = (our_company: string) => ({ parties: [{ contract: "K1", our_company }] });
  assert.equal(readsWrongSide(party("Banar Knit Composite Ltd."), others), false);
  assert.equal(readsWrongSide(party("Calderwick Brands, LLC"), others), true);
  assert.equal(readsWrongSide({ parties: [] }, others), true);
  assert.equal(readsWrongSide({}, others), true);
});
