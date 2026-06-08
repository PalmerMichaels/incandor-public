import type {
  ActionProposal,
  DeviceProfile,
  MockIntegration,
  PaymentProfile,
  RiskBand,
  RiskEvaluation,
  RiskPolicy,
  RiskSignal,
  SeedData,
  SessionCase
} from "./domain";

const clampScore = (score: number): number => Math.max(0, Math.min(100, Math.round(score)));

const signalSeverity = (points: number): RiskBand => {
  if (points >= 22) return "escalate";
  if (points >= 14) return "review";
  if (points >= 7) return "monitor";
  return "observe";
};

const makeSignal = (
  id: string,
  label: string,
  source: RiskSignal["source"],
  points: number,
  evidence: string,
  fairnessNote = "Use as context only; do not infer protected traits or make automatic decisions."
): RiskSignal => ({
  id,
  label,
  source,
  severity: signalSeverity(points),
  points,
  evidence,
  fairnessNote
});

export const bandFromScore = (score: number, policy: RiskPolicy): RiskBand => {
  if (score >= policy.escalationThreshold) return "escalate";
  if (score >= policy.reviewThreshold) return "review";
  if (score >= policy.monitorThreshold) return "monitor";
  return "observe";
};

export const queueFromBand = (band: RiskBand): string => {
  switch (band) {
    case "escalate":
      return "Manual escalation queue";
    case "review":
      return "Analyst review queue";
    case "monitor":
      return "Monitoring queue";
    case "observe":
      return "Observation queue";
  }
};

export const findDevice = (data: SeedData, deviceId: string): DeviceProfile => {
  const device = data.devices.find((item) => item.id === deviceId);
  if (!device) throw new Error(`Missing synthetic device ${deviceId}`);
  return device;
};

export const findPayment = (data: SeedData, paymentId: string): PaymentProfile => {
  const payment = data.payments.find((item) => item.id === paymentId);
  if (!payment) throw new Error(`Missing synthetic payment ${paymentId}`);
  return payment;
};

export const findIntegrations = (data: SeedData, integrationIds: string[]): MockIntegration[] =>
  integrationIds.map((id) => {
    const integration = data.integrations.find((item) => item.id === id);
    if (!integration) throw new Error(`Missing mocked integration ${id}`);
    return integration;
  });

const buildSignals = (session: SessionCase, device: DeviceProfile, payment: PaymentProfile): RiskSignal[] => {
  const signals: RiskSignal[] = [];
  const maxVelocity = Math.max(...session.events.map((event) => event.velocityPerMinute));
  const paymentAttempts = session.events.filter((event) => event.type === "payment_attempt").length;

  if (session.accountTenureDays < 7) {
    signals.push(
      makeSignal(
        `${session.id}-account-tenure`,
        "New synthetic account context",
        "rule",
        9,
        `${session.accountTenureDays} day account tenure in sample data`
      )
    );
  }

  if (device.fingerprintAgeDays < 3) {
    signals.push(
      makeSignal(
        `${session.id}-fresh-device`,
        "Fresh device fingerprint",
        "rule",
        15,
        `${device.label} has ${device.fingerprintAgeDays} day fingerprint age`
      )
    );
  }

  if (device.knownSyntheticAccounts >= 4) {
    signals.push(
      makeSignal(
        `${session.id}-shared-device`,
        "Device linked to several synthetic accounts",
        "rule",
        13,
        `${device.knownSyntheticAccounts} synthetic accounts share this device context`,
        "Shared devices can be legitimate; require human review before any friction."
      )
    );
  }

  if (device.geoShiftKm >= 1000) {
    signals.push(
      makeSignal(
        `${session.id}-geo-shift`,
        "Large synthetic geo shift",
        "integration",
        12,
        `${device.geoShiftKm} km shift in mocked telemetry`,
        "Location data can be noisy and sensitive; use only with privacy review."
      )
    );
  }

  if (device.automationHints > 0) {
    signals.push(
      makeSignal(
        `${session.id}-automation`,
        "Automation-shaped session hints",
        "rule",
        10 + device.automationHints * 4,
        `${device.automationHints} synthetic automation hints on ${device.type}`
      )
    );
  }

  if (payment.ageDays <= 2) {
    signals.push(
      makeSignal(
        `${session.id}-fresh-payment`,
        "Fresh payment instrument",
        "integration",
        12,
        `${payment.label} is ${payment.ageDays} days old in mocked payment data`
      )
    );
  }

  if (!payment.billingRegionMatches) {
    signals.push(
      makeSignal(
        `${session.id}-billing-region`,
        "Billing region mismatch",
        "integration",
        11,
        "Mock payment rail reports a synthetic billing-region mismatch",
        "Region mismatches can reflect relocation or travel; never use alone."
      )
    );
  }

  if (payment.syntheticDisputeProximity !== "none") {
    const pointsByProximity = { low: 5, medium: 10, high: 17 } as const;
    signals.push(
      makeSignal(
        `${session.id}-dispute-proximity`,
        "Synthetic dispute proximity",
        "integration",
        pointsByProximity[payment.syntheticDisputeProximity],
        `${payment.syntheticDisputeProximity} proximity marker from mocked payment rail`
      )
    );
  }

  if (maxVelocity >= 8) {
    signals.push(
      makeSignal(
        `${session.id}-velocity`,
        "Rapid event pacing",
        "rule",
        Math.min(20, 6 + maxVelocity),
        `Peak synthetic event velocity is ${maxVelocity} events per minute`
      )
    );
  }

  if (paymentAttempts >= 2) {
    signals.push(
      makeSignal(
        `${session.id}-payment-retry`,
        "Repeated payment attempts",
        "rule",
        10,
        `${paymentAttempts} payment attempts in the synthetic session`
      )
    );
  }

  const modelScore =
    session.modelSignals.behavioralAnomaly * 18 +
    session.modelSignals.graphDistance * 14 +
    session.modelSignals.botLikelihood * 18;

  if (modelScore >= 12) {
    signals.push(
      makeSignal(
        `${session.id}-model-blend`,
        "Model-style behavioral anomaly",
        "model",
        modelScore,
        `Synthetic anomaly blend ${modelScore.toFixed(1)} from behavior, graph distance, and bot-likelihood inputs`,
        "Model-style signals need bias, drift, and explainability review before any real deployment."
      )
    );
  }

  return signals;
};

const buildProposals = (
  session: SessionCase,
  band: RiskBand,
  integrations: MockIntegration[],
  signalCount: number
): ActionProposal[] => {
  if (band === "observe") {
    return [
      {
        id: `${session.id}-proposal-observe`,
        title: "Keep in observation log",
        rationale: "Synthetic score is below monitoring threshold; retain context for dashboard continuity only.",
        manualApprovalRequired: true,
        mockedIntegrationId: integrations.find((integration) => integration.kind === "application")?.id
      }
    ];
  }

  const proposals: ActionProposal[] = [
    {
      id: `${session.id}-proposal-notes`,
      title: "Create analyst note bundle",
      rationale: `${signalCount} contextual signals should be reviewed together before any customer-facing decision.`,
      manualApprovalRequired: true,
      mockedIntegrationId: integrations.find((integration) => integration.kind === "application")?.id
    }
  ];

  if (band === "review" || band === "escalate") {
    proposals.push({
      id: `${session.id}-proposal-step-up`,
      title: "Propose proportional step-up check",
      rationale: "A manual reviewer can decide whether a low-friction challenge is appropriate for this synthetic case.",
      manualApprovalRequired: true,
      mockedIntegrationId: integrations.find((integration) => integration.kind === "identity")?.id
    });
  }

  if (band === "escalate") {
    proposals.push({
      id: `${session.id}-proposal-fairness`,
      title: "Require fairness and privacy checkpoint",
      rationale: "High-context cases need a documented review of sensitive-data handling and non-discrimination risk.",
      manualApprovalRequired: true,
      mockedIntegrationId: integrations.find((integration) => integration.kind === "payment")?.id
    });
  }

  return proposals;
};

export const evaluateSession = (session: SessionCase, data: SeedData, policy = data.policy): RiskEvaluation => {
  const device = findDevice(data, session.deviceId);
  const payment = findPayment(data, session.paymentId);
  const integrations = findIntegrations(data, session.integrationIds);
  const signals = buildSignals(session, device, payment);
  const rawScore = signals.reduce((total, signal) => total + signal.points, 0);
  const score = clampScore(rawScore);
  const band = bandFromScore(score, policy);
  const queue = queueFromBand(band);
  const summary =
    band === "observe"
      ? "Synthetic session is routed for observation only; no fraud conclusion is made."
      : `Synthetic session is routed to ${queue.toLowerCase()} based on ${signals.length} contextual signals; human review is required.`;

  return {
    sessionId: session.id,
    score,
    band,
    queue,
    summary,
    signals,
    proposals: buildProposals(session, band, integrations, signals.length)
  };
};

export const evaluateSessions = (data: SeedData, policy = data.policy): RiskEvaluation[] =>
  data.sessions.map((session) => evaluateSession(session, data, policy));

export const getSessionById = (data: SeedData, sessionId: string): SessionCase => {
  const session = data.sessions.find((item) => item.id === sessionId);
  if (!session) throw new Error(`Missing synthetic session ${sessionId}`);
  return session;
};

export const searchSessions = (sessions: SessionCase[], query: string): SessionCase[] => {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return sessions;

  return sessions.filter((session) => {
    const haystack = [
      session.id,
      session.syntheticUser,
      session.journey,
      session.deviceId,
      session.paymentId,
      ...session.contextNotes,
      ...session.events.map((event) => `${event.type} ${event.description}`)
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalized);
  });
};

export const formatPercent = (value: number): string => `${Math.round(value * 100)}%`;
