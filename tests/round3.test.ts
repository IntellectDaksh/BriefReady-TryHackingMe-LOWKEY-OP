import assert from "node:assert/strict";
import { runDeterministicAudit } from "../src/lib/briefready/deterministicEngine";
import { sha256Hex, makeRoomSlug } from "../src/lib/briefready/roomCrypto";
import { computeCalibratedFactor, scanCustomLexicon } from "../src/lib/briefready/studioProfile";
import {
  exportContractPacketMarkdown,
  exportJiraCsv,
  exportLinearJson,
  exportNotionMarkdown,
} from "../src/lib/briefready/taskBridges";

// 1. SHA-256 deterministic hash + room slug
const h1 = sha256Hex({ a: 1, b: "test" });
const h2 = sha256Hex({ a: 1, b: "test" });
assert.equal(h1.length, 64);
assert.equal(h1, h2, "SHA-256 hash must be deterministic");
assert.equal(makeRoomSlug().length, 8);

// 2. Effort calibration math
const cal = computeCalibratedFactor(
  [
    { id: "1", discipline: "web", estimatedHours: 20, actualHours: 30, multiplierUsed: 1.5, createdAt: "" },
    { id: "2", discipline: "web", estimatedHours: 10, actualHours: 15, multiplierUsed: 1.2, createdAt: "" },
    { id: "3", discipline: "video", estimatedHours: 10, actualHours: 50, multiplierUsed: 1.0, createdAt: "" },
  ],
  "web"
);
assert.equal(cal.sampleCount, 2);
assert.equal(cal.factor, 1.5);

// 3. Custom studio lexicon scanner
const sampleAudit = runDeterministicAudit("Need a website ASAP with 3 pages: Home, About, Contact.");
const customHits = scanCustomLexicon(
  sampleAudit.rawText,
  [{ id: "r1", phrase: "ASAP", prompt: "Give exact target launch date.", category: "timeline" }],
  sampleAudit.items
);
assert.ok(customHits.length <= 1);

// 4. Task & Contract Export Bridges
const linear = JSON.parse(exportLinearJson(sampleAudit, 80, ["Custom ERP integration"]));
assert.equal(linear.schema, "briefready.linear.v1");
assert.ok(linear.issues.length > 0);
assert.ok(linear.outOfScopeShield.includes("Custom ERP integration"));

const jiraCsv = exportJiraCsv(sampleAudit);
assert.ok(jiraCsv.startsWith("Summary,Issue Type,Priority,Description,Labels"));

const notionMd = exportNotionMarkdown(sampleAudit, 80);
assert.ok(notionMd.includes("## Deliverables Checklist"));
assert.ok(notionMd.includes("## Out-of-Scope"));

const contractMd = exportContractPacketMarkdown(sampleAudit, 80, [], {
  roomSlug: "abcd1234",
  contentHash: h1,
});
assert.ok(contractMd.includes(h1));
assert.ok(contractMd.includes("Client Signature:"));

console.log("All Round 3 unit tests passed!");
