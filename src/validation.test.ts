import assert from "node:assert/strict";
import { seedData } from "./data/seed";
import { bandFromScore, evaluateSession, evaluateSessions, queueFromBand } from "./riskEngine";

const evaluations = evaluateSessions(seedData);

assert.equal(evaluations.length, seedData.sessions.length, "every synthetic session should be evaluated");

for (const evaluation of evaluations) {
  assert.ok(evaluation.score >= 0 && evaluation.score <= 100, `${evaluation.sessionId} score is bounded`);
  assert.equal(evaluation.band, bandFromScore(evaluation.score, seedData.policy), "band follows policy thresholds");
  assert.equal(evaluation.queue, queueFromBand(evaluation.band), "queue follows risk band");
  assert.ok(evaluation.summary.includes("Synthetic") || evaluation.summary.includes("synthetic"), "summary is synthetic");
  assert.ok(evaluation.proposals.length > 0, "each session has at least one proposal or observation");

  for (const proposal of evaluation.proposals) {
    assert.equal(proposal.manualApprovalRequired, true, "proposals require manual approval");
    assert.doesNotMatch(proposal.title.toLowerCase(), /auto.*block|ban|deny/, "proposal is not automated enforcement");
  }
}

const escalated = evaluateSession(seedData.sessions[3], seedData);
assert.equal(escalated.band, "escalate", "lab-client sample should demonstrate escalation routing");
assert.ok(escalated.signals.length >= 6, "escalated sample has explainable context");

const returning = evaluateSession(seedData.sessions[1], seedData);
assert.equal(returning.band, "observe", "returning sample should remain low-touch");

for (const session of seedData.sessions) {
  assert.match(session.id, /^SYN-SESSION-/, "session IDs are synthetic");
  assert.match(session.syntheticUser, /^SYN-USER-/, "user labels are synthetic");
  assert.match(session.deviceId, /^SYN-DEV-/, "device IDs are synthetic");
  assert.match(session.paymentId, /^SYN-PAY-/, "payment IDs are synthetic");
  assert.ok(session.events.every((event) => event.id.startsWith("SYN-EVT-")), "event IDs are synthetic");
}

for (const integration of seedData.integrations) {
  assert.match(integration.id, /^SYN-INT-/, "integration IDs are synthetic");
  assert.equal(integration.usesCredentials, false, "mock integrations use no credentials");
  assert.equal(integration.liveNetworkCalls, false, "mock integrations make no live calls");
}

const disclaimer = seedData.disclaimer.toLowerCase();
const requiredDisclaimerTerms = [
  "clean-room",
  "synthetic data",
  "mocked integrations",
  "not a real fraud determination system",
  "surveillance",
  "regulated identity verification",
  "credit decisions",
  "insurance decisions",
  "employment decisions",
  "privacy",
  "fairness"
];

for (const term of requiredDisclaimerTerms) {
  assert.ok(disclaimer.includes(term), `disclaimer includes ${term}`);
}

assert.equal(seedData.policy.requireManualApproval, true, "policy requires manual approval");
assert.equal(seedData.policy.fairnessReviewRequired, true, "policy requires fairness review");

console.log(`Validated ${evaluations.length} synthetic sessions, ${seedData.integrations.length} mocked integrations, and required disclaimers.`);
