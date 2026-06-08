import type { SeedData } from "../domain";

export const seedData: SeedData = {
  policy: {
    monitorThreshold: 24,
    reviewThreshold: 48,
    escalationThreshold: 72,
    requireManualApproval: true,
    fairnessReviewRequired: true
  },
  disclaimer:
    "Clean-room demo with synthetic data and mocked integrations only. This is not a real fraud determination system and is not for surveillance, regulated identity verification, credit decisions, insurance decisions, employment decisions, or other regulated eligibility decisions. Human privacy, fairness, legal, compliance, and security review are required before any real-world use.",
  integrations: [
    {
      id: "SYN-INT-IDENTITY",
      name: "Mock Identity Signals",
      kind: "identity",
      status: "mocked-live",
      lastMockSync: "2026-06-08T09:40:00Z",
      sampleSignal: "Synthetic account history and step-up challenge status",
      usesCredentials: false,
      liveNetworkCalls: false
    },
    {
      id: "SYN-INT-PAYMENT",
      name: "Mock Payment Rail",
      kind: "payment",
      status: "mocked-delayed",
      lastMockSync: "2026-06-08T09:25:00Z",
      sampleSignal: "Synthetic instrument age and region match indicators",
      usesCredentials: false,
      liveNetworkCalls: false
    },
    {
      id: "SYN-INT-APP",
      name: "Mock Product Telemetry",
      kind: "application",
      status: "mocked-live",
      lastMockSync: "2026-06-08T09:47:00Z",
      sampleSignal: "Synthetic journey events and session pacing",
      usesCredentials: false,
      liveNetworkCalls: false
    }
  ],
  devices: [
    {
      id: "SYN-DEV-101",
      label: "Fresh desktop profile",
      type: "desktop",
      fingerprintAgeDays: 1,
      knownSyntheticAccounts: 5,
      geoShiftKm: 2200,
      automationHints: 2,
      networkType: "datacenter-lab"
    },
    {
      id: "SYN-DEV-202",
      label: "Returning mobile profile",
      type: "mobile",
      fingerprintAgeDays: 48,
      knownSyntheticAccounts: 1,
      geoShiftKm: 82,
      automationHints: 0,
      networkType: "mobile"
    },
    {
      id: "SYN-DEV-303",
      label: "Shared household tablet",
      type: "tablet",
      fingerprintAgeDays: 11,
      knownSyntheticAccounts: 3,
      geoShiftKm: 640,
      automationHints: 0,
      networkType: "shared-wifi"
    },
    {
      id: "SYN-DEV-404",
      label: "Lab automation client",
      type: "headless-test-client",
      fingerprintAgeDays: 0,
      knownSyntheticAccounts: 8,
      geoShiftKm: 3100,
      automationHints: 4,
      networkType: "datacenter-lab"
    }
  ],
  payments: [
    {
      id: "SYN-PAY-100",
      label: "New wallet token",
      instrumentType: "wallet",
      ageDays: 1,
      billingRegionMatches: false,
      syntheticDisputeProximity: "medium"
    },
    {
      id: "SYN-PAY-200",
      label: "Established card token",
      instrumentType: "card",
      ageDays: 190,
      billingRegionMatches: true,
      syntheticDisputeProximity: "none"
    },
    {
      id: "SYN-PAY-300",
      label: "Store credit balance",
      instrumentType: "store-credit",
      ageDays: 32,
      billingRegionMatches: true,
      syntheticDisputeProximity: "low"
    },
    {
      id: "SYN-PAY-400",
      label: "Fresh bank link",
      instrumentType: "bank-link",
      ageDays: 2,
      billingRegionMatches: false,
      syntheticDisputeProximity: "high"
    }
  ],
  sessions: [
    {
      id: "SYN-SESSION-1001",
      syntheticUser: "SYN-USER-ALPHA",
      journey: "High-value checkout after device change",
      startedAt: "2026-06-08T08:05:00Z",
      accountTenureDays: 3,
      deviceId: "SYN-DEV-101",
      paymentId: "SYN-PAY-100",
      integrationIds: ["SYN-INT-IDENTITY", "SYN-INT-PAYMENT", "SYN-INT-APP"],
      modelSignals: {
        behavioralAnomaly: 0.78,
        graphDistance: 0.66,
        botLikelihood: 0.52
      },
      events: [
        {
          id: "SYN-EVT-1001-A",
          type: "login",
          occurredAt: "2026-06-08T08:05:02Z",
          velocityPerMinute: 4,
          channel: "web",
          description: "Login from a newly observed synthetic device"
        },
        {
          id: "SYN-EVT-1001-B",
          type: "device_change",
          occurredAt: "2026-06-08T08:06:12Z",
          velocityPerMinute: 7,
          channel: "web",
          description: "Device metadata changed twice inside one synthetic session"
        },
        {
          id: "SYN-EVT-1001-C",
          type: "checkout",
          occurredAt: "2026-06-08T08:07:31Z",
          velocityPerMinute: 12,
          channel: "web",
          description: "High-value cart reached checkout unusually quickly"
        },
        {
          id: "SYN-EVT-1001-D",
          type: "payment_attempt",
          occurredAt: "2026-06-08T08:08:03Z",
          velocityPerMinute: 10,
          channel: "web",
          description: "Payment attempt used a fresh synthetic wallet token"
        }
      ],
      teamWorkflow: [
        "Assign to senior analyst queue",
        "Review step-up challenge proposal",
        "Check fairness note before any customer-facing action"
      ],
      contextNotes: [
        "Synthetic graph links the device to five sample accounts",
        "Mock payment rail reports a region mismatch",
        "No real fraud conclusion is made by this demo"
      ]
    },
    {
      id: "SYN-SESSION-1002",
      syntheticUser: "SYN-USER-BRAVO",
      journey: "Returning customer checkout",
      startedAt: "2026-06-08T08:35:00Z",
      accountTenureDays: 420,
      deviceId: "SYN-DEV-202",
      paymentId: "SYN-PAY-200",
      integrationIds: ["SYN-INT-PAYMENT", "SYN-INT-APP"],
      modelSignals: {
        behavioralAnomaly: 0.14,
        graphDistance: 0.18,
        botLikelihood: 0.08
      },
      events: [
        {
          id: "SYN-EVT-1002-A",
          type: "login",
          occurredAt: "2026-06-08T08:35:09Z",
          velocityPerMinute: 1,
          channel: "mobile",
          description: "Login from a recurring synthetic mobile profile"
        },
        {
          id: "SYN-EVT-1002-B",
          type: "checkout",
          occurredAt: "2026-06-08T08:48:41Z",
          velocityPerMinute: 2,
          channel: "mobile",
          description: "Checkout pace aligns with sample baseline"
        }
      ],
      teamWorkflow: [
        "Observe in low-touch queue",
        "Keep synthetic telemetry for dashboard demonstration"
      ],
      contextNotes: [
        "Established synthetic device and payment profile",
        "No action proposal beyond routine observation"
      ]
    },
    {
      id: "SYN-SESSION-1003",
      syntheticUser: "SYN-USER-CHARLIE",
      journey: "Profile update before medium-value checkout",
      startedAt: "2026-06-08T09:02:00Z",
      accountTenureDays: 38,
      deviceId: "SYN-DEV-303",
      paymentId: "SYN-PAY-300",
      integrationIds: ["SYN-INT-IDENTITY", "SYN-INT-APP"],
      modelSignals: {
        behavioralAnomaly: 0.42,
        graphDistance: 0.39,
        botLikelihood: 0.16
      },
      events: [
        {
          id: "SYN-EVT-1003-A",
          type: "login",
          occurredAt: "2026-06-08T09:02:05Z",
          velocityPerMinute: 2,
          channel: "web",
          description: "Login on a shared synthetic household tablet"
        },
        {
          id: "SYN-EVT-1003-B",
          type: "profile_update",
          occurredAt: "2026-06-08T09:04:20Z",
          velocityPerMinute: 5,
          channel: "web",
          description: "Synthetic contact detail changed before checkout"
        },
        {
          id: "SYN-EVT-1003-C",
          type: "checkout",
          occurredAt: "2026-06-08T09:11:11Z",
          velocityPerMinute: 4,
          channel: "web",
          description: "Checkout follows a profile update and shared device context"
        }
      ],
      teamWorkflow: [
        "Route to standard analyst review",
        "Compare profile-update timing with synthetic baseline",
        "Record whether the mocked step-up would be proportionate"
      ],
      contextNotes: [
        "Shared device context increases review need but is not determinative",
        "Fairness note flags shared-household patterns for careful analyst handling"
      ]
    },
    {
      id: "SYN-SESSION-1004",
      syntheticUser: "SYN-USER-DELTA",
      journey: "Repeated payment attempts from lab client",
      startedAt: "2026-06-08T09:18:00Z",
      accountTenureDays: 1,
      deviceId: "SYN-DEV-404",
      paymentId: "SYN-PAY-400",
      integrationIds: ["SYN-INT-IDENTITY", "SYN-INT-PAYMENT", "SYN-INT-APP"],
      modelSignals: {
        behavioralAnomaly: 0.91,
        graphDistance: 0.83,
        botLikelihood: 0.88
      },
      events: [
        {
          id: "SYN-EVT-1004-A",
          type: "login",
          occurredAt: "2026-06-08T09:18:02Z",
          velocityPerMinute: 9,
          channel: "api",
          description: "Synthetic login from a headless lab client"
        },
        {
          id: "SYN-EVT-1004-B",
          type: "payment_attempt",
          occurredAt: "2026-06-08T09:18:33Z",
          velocityPerMinute: 18,
          channel: "api",
          description: "Rapid payment attempt sequence in sample data"
        },
        {
          id: "SYN-EVT-1004-C",
          type: "payment_attempt",
          occurredAt: "2026-06-08T09:18:58Z",
          velocityPerMinute: 20,
          channel: "api",
          description: "Second rapid payment attempt with a fresh bank link"
        },
        {
          id: "SYN-EVT-1004-D",
          type: "support_contact",
          occurredAt: "2026-06-08T09:20:05Z",
          velocityPerMinute: 8,
          channel: "api",
          description: "Support contact opened immediately after payment failure"
        }
      ],
      teamWorkflow: [
        "Escalate to manual queue",
        "Review mocked identity and payment context side by side",
        "Document why any proposed friction is necessary and proportionate"
      ],
      contextNotes: [
        "Synthetic lab client carries automation hints",
        "Mock payment context shows high synthetic dispute proximity",
        "Analysts must avoid treating this as a real-world fraud finding"
      ]
    }
  ]
};
