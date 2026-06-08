export type RiskBand = "observe" | "monitor" | "review" | "escalate";

export type IntegrationKind = "identity" | "payment" | "application";

export type IntegrationStatus = "mocked-live" | "mocked-delayed" | "mocked-offline";

export type EventType =
  | "login"
  | "profile_update"
  | "checkout"
  | "payment_attempt"
  | "device_change"
  | "support_contact"
  | "session_pause";

export interface BehavioralEvent {
  id: string;
  type: EventType;
  occurredAt: string;
  velocityPerMinute: number;
  channel: "web" | "mobile" | "api";
  description: string;
}

export interface DeviceProfile {
  id: string;
  label: string;
  type: "desktop" | "mobile" | "tablet" | "headless-test-client";
  fingerprintAgeDays: number;
  knownSyntheticAccounts: number;
  geoShiftKm: number;
  automationHints: number;
  networkType: "residential" | "mobile" | "datacenter-lab" | "shared-wifi";
}

export interface PaymentProfile {
  id: string;
  label: string;
  instrumentType: "card" | "wallet" | "bank-link" | "store-credit";
  ageDays: number;
  billingRegionMatches: boolean;
  syntheticDisputeProximity: "none" | "low" | "medium" | "high";
}

export interface ModelSignals {
  behavioralAnomaly: number;
  graphDistance: number;
  botLikelihood: number;
}

export interface SessionCase {
  id: string;
  syntheticUser: string;
  journey: string;
  startedAt: string;
  accountTenureDays: number;
  deviceId: string;
  paymentId: string;
  integrationIds: string[];
  modelSignals: ModelSignals;
  events: BehavioralEvent[];
  teamWorkflow: string[];
  contextNotes: string[];
}

export interface MockIntegration {
  id: string;
  name: string;
  kind: IntegrationKind;
  status: IntegrationStatus;
  lastMockSync: string;
  sampleSignal: string;
  usesCredentials: false;
  liveNetworkCalls: false;
}

export interface RiskPolicy {
  monitorThreshold: number;
  reviewThreshold: number;
  escalationThreshold: number;
  requireManualApproval: true;
  fairnessReviewRequired: boolean;
}

export interface RiskSignal {
  id: string;
  label: string;
  source: "rule" | "model" | "integration";
  severity: RiskBand;
  points: number;
  evidence: string;
  fairnessNote: string;
}

export interface ActionProposal {
  id: string;
  title: string;
  rationale: string;
  manualApprovalRequired: true;
  mockedIntegrationId?: string;
}

export interface RiskEvaluation {
  sessionId: string;
  score: number;
  band: RiskBand;
  queue: string;
  summary: string;
  signals: RiskSignal[];
  proposals: ActionProposal[];
}

export interface SeedData {
  policy: RiskPolicy;
  sessions: SessionCase[];
  devices: DeviceProfile[];
  payments: PaymentProfile[];
  integrations: MockIntegration[];
  disclaimer: string;
}
