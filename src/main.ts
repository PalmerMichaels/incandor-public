import "./styles.css";
import type { RiskBand, RiskPolicy, SessionCase } from "./domain";
import { seedData } from "./data/seed";
import {
  evaluateSession,
  evaluateSessions,
  findDevice,
  findPayment,
  formatPercent,
  getSessionById,
  searchSessions
} from "./riskEngine";

type QueueFilter = "all" | RiskBand;

interface AppState {
  selectedSessionId: string;
  query: string;
  queueFilter: QueueFilter;
  policy: RiskPolicy;
}

const state: AppState = {
  selectedSessionId: seedData.sessions[0].id,
  query: "",
  queueFilter: "all",
  policy: { ...seedData.policy }
};

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Missing #app root");
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const bandLabel = (band: RiskBand): string =>
  ({
    observe: "Observe",
    monitor: "Monitor",
    review: "Review",
    escalate: "Escalate"
  })[band];

const bandOrder: RiskBand[] = ["observe", "monitor", "review", "escalate"];

const metricCard = (label: string, value: string, detail: string): string => `
  <article class="metric-card">
    <span>${escapeHtml(label)}</span>
    <strong>${escapeHtml(value)}</strong>
    <small>${escapeHtml(detail)}</small>
  </article>
`;

const renderPolicyControls = (): string => `
  <section class="panel policy-panel" aria-labelledby="policy-title">
    <div class="section-heading">
      <p>Policy Controls</p>
      <h2 id="policy-title">Manual routing thresholds</h2>
    </div>
    <div class="slider-grid">
      <label>
        <span>Monitor ${state.policy.monitorThreshold}</span>
        <input data-policy="monitorThreshold" type="range" min="5" max="45" value="${state.policy.monitorThreshold}" />
      </label>
      <label>
        <span>Review ${state.policy.reviewThreshold}</span>
        <input data-policy="reviewThreshold" type="range" min="30" max="70" value="${state.policy.reviewThreshold}" />
      </label>
      <label>
        <span>Escalate ${state.policy.escalationThreshold}</span>
        <input data-policy="escalationThreshold" type="range" min="55" max="95" value="${state.policy.escalationThreshold}" />
      </label>
    </div>
    <div class="policy-flags">
      <span>Manual approval required</span>
      <span>Fairness review ${state.policy.fairnessReviewRequired ? "enabled" : "disabled"}</span>
      <span>No automated enforcement</span>
    </div>
  </section>
`;

const renderIntegrations = (): string => `
  <section class="panel" aria-labelledby="integrations-title">
    <div class="section-heading">
      <p>Mocked Integrations</p>
      <h2 id="integrations-title">Identity, payment, and app signals</h2>
    </div>
    <div class="integration-list">
      ${seedData.integrations
        .map(
          (integration) => `
          <article class="integration-card">
            <div>
              <strong>${escapeHtml(integration.name)}</strong>
              <span>${escapeHtml(integration.kind)}</span>
            </div>
            <p>${escapeHtml(integration.sampleSignal)}</p>
            <small>${escapeHtml(integration.status)} · no credentials · no live calls</small>
          </article>
        `
        )
        .join("")}
    </div>
  </section>
`;

const renderQueueTabs = (): string => `
  <div class="queue-tabs" role="tablist" aria-label="Queue filter">
    ${["all", ...bandOrder]
      .map((filter) => {
        const isSelected = state.queueFilter === filter;
        const label = filter === "all" ? "All" : bandLabel(filter as RiskBand);
        return `<button class="tab ${isSelected ? "active" : ""}" data-filter="${filter}" type="button">${label}</button>`;
      })
      .join("")}
  </div>
`;

const renderSessionList = (sessions: SessionCase[]): string => {
  const visibleSessions = searchSessions(sessions, state.query).filter((session) => {
    if (state.queueFilter === "all") return true;
    return evaluateSession(session, seedData, state.policy).band === state.queueFilter;
  });

  return `
    <section class="panel queue-panel" aria-labelledby="queue-title">
      <div class="section-heading queue-heading">
        <div>
          <p>Review Queue</p>
          <h2 id="queue-title">Synthetic session cases</h2>
        </div>
        <input id="search" type="search" value="${escapeHtml(state.query)}" placeholder="Search sessions, devices, notes" />
      </div>
      ${renderQueueTabs()}
      <div class="session-list">
        ${visibleSessions
          .map((session) => {
            const evaluation = evaluateSession(session, seedData, state.policy);
            return `
            <button class="session-card ${session.id === state.selectedSessionId ? "selected" : ""}" data-session-id="${session.id}" type="button">
              <span class="risk-pill ${evaluation.band}">${bandLabel(evaluation.band)}</span>
              <strong>${escapeHtml(session.journey)}</strong>
              <small>${escapeHtml(session.syntheticUser)} · ${escapeHtml(evaluation.queue)}</small>
              <div class="score-row"><span>Risk score</span><b>${evaluation.score}</b></div>
            </button>
          `;
          })
          .join("")}
      </div>
    </section>
  `;
};

const renderContextGraph = (session: SessionCase): string => {
  const device = findDevice(seedData, session.deviceId);
  const payment = findPayment(seedData, session.paymentId);
  const nodes = [
    { label: session.syntheticUser, meta: "Synthetic account" },
    { label: device.label, meta: `${device.type}, ${device.networkType}` },
    { label: payment.label, meta: `${payment.instrumentType}, ${payment.ageDays}d` },
    { label: `${session.events.length} events`, meta: "Mock product telemetry" }
  ];

  return `
    <section class="panel" aria-labelledby="graph-title">
      <div class="section-heading">
        <p>Context Graph</p>
        <h2 id="graph-title">Synthetic relationship map</h2>
      </div>
      <div class="graph-strip">
        ${nodes
          .map(
            (node, index) => `
          <div class="graph-node">
            <span>${index + 1}</span>
            <strong>${escapeHtml(node.label)}</strong>
            <small>${escapeHtml(node.meta)}</small>
          </div>
        `
          )
          .join("<div class=\"graph-link\"></div>")}
      </div>
      <ul class="note-list">
        ${session.contextNotes.map((note) => `<li>${escapeHtml(note)}</li>`).join("")}
      </ul>
    </section>
  `;
};

const renderSessionDetail = (): string => {
  const session = getSessionById(seedData, state.selectedSessionId);
  const evaluation = evaluateSession(session, seedData, state.policy);
  const device = findDevice(seedData, session.deviceId);
  const payment = findPayment(seedData, session.paymentId);

  return `
    <section class="detail-stack">
      <article class="panel detail-hero">
        <div>
          <span class="risk-pill ${evaluation.band}">${bandLabel(evaluation.band)}</span>
          <h2>${escapeHtml(session.journey)}</h2>
          <p>${escapeHtml(evaluation.summary)}</p>
        </div>
        <div class="score-orb" aria-label="Risk score ${evaluation.score}">
          <span>${evaluation.score}</span>
          <small>score</small>
        </div>
      </article>

      <div class="detail-grid">
        <section class="panel" aria-labelledby="signals-title">
          <div class="section-heading">
            <p>Explainability</p>
            <h2 id="signals-title">Signals behind the queue</h2>
          </div>
          <div class="signal-list">
            ${evaluation.signals
              .map(
                (signal) => `
              <article class="signal-card">
                <div>
                  <strong>${escapeHtml(signal.label)}</strong>
                  <span>${escapeHtml(signal.source)} · +${Math.round(signal.points)}</span>
                </div>
                <p>${escapeHtml(signal.evidence)}</p>
                <small>${escapeHtml(signal.fairnessNote)}</small>
              </article>
            `
              )
              .join("")}
          </div>
        </section>

        <section class="panel" aria-labelledby="actions-title">
          <div class="section-heading">
            <p>Agent Proposals</p>
            <h2 id="actions-title">Human-approved next steps</h2>
          </div>
          <div class="proposal-list">
            ${evaluation.proposals
              .map(
                (proposal) => `
              <article class="proposal-card">
                <strong>${escapeHtml(proposal.title)}</strong>
                <p>${escapeHtml(proposal.rationale)}</p>
                <small>Manual approval required${proposal.mockedIntegrationId ? ` · ${escapeHtml(proposal.mockedIntegrationId)}` : ""}</small>
              </article>
            `
              )
              .join("")}
          </div>
        </section>
      </div>

      <div class="detail-grid">
        ${renderContextGraph(session)}
        <section class="panel" aria-labelledby="workflow-title">
          <div class="section-heading">
            <p>Team Workflow</p>
            <h2 id="workflow-title">Analyst checklist</h2>
          </div>
          <ol class="workflow-list">
            ${session.teamWorkflow.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}
          </ol>
          <div class="profile-pair">
            <span>Device</span><strong>${escapeHtml(device.label)}</strong>
            <span>Payment</span><strong>${escapeHtml(payment.label)}</strong>
            <span>Model anomaly</span><strong>${formatPercent(session.modelSignals.behavioralAnomaly)}</strong>
          </div>
        </section>
      </div>
    </section>
  `;
};

const renderApp = (): void => {
  const evaluations = evaluateSessions(seedData, state.policy);
  const averageRisk = Math.round(evaluations.reduce((total, item) => total + item.score, 0) / evaluations.length);
  const reviewCount = evaluations.filter((item) => item.band === "review" || item.band === "escalate").length;
  const eventCount = seedData.sessions.reduce((total, session) => total + session.events.length, 0);
  const mockedHealthy = seedData.integrations.filter((integration) => integration.status !== "mocked-offline").length;

  app.innerHTML = `
    <main>
      <header class="hero">
        <nav>
          <strong>Behavioral Risk Operations Sandbox</strong>
          <span>Incandor public clean-room scope</span>
        </nav>
        <div class="hero-copy">
          <p class="eyebrow">Synthetic fraud-ops workspace</p>
          <h1>Review behavioral risk with explainable context, policy controls, and mocked integrations.</h1>
          <p>${escapeHtml(seedData.disclaimer)}</p>
        </div>
        <div class="metrics-grid">
          ${metricCard("Review load", `${reviewCount} cases`, "Review or escalation bands")}
          ${metricCard("Synthetic events", `${eventCount}`, "No private data ingested")}
          ${metricCard("Average risk", `${averageRisk}`, "Bounded 0-100 score")}
          ${metricCard("Mocked services", `${mockedHealthy}/${seedData.integrations.length}`, "No live network calls")}
        </div>
      </header>

      <div class="workspace-grid">
        <aside>
          ${renderPolicyControls()}
          ${renderIntegrations()}
          ${renderSessionList(seedData.sessions)}
        </aside>
        ${renderSessionDetail()}
      </div>

      <footer class="disclaimer-panel">
        <strong>Clean-room and non-regulated-use notice</strong>
        <p>${escapeHtml(seedData.disclaimer)}</p>
      </footer>
    </main>
  `;

  wireEvents();
};

const wireEvents = (): void => {
  document.querySelectorAll<HTMLButtonElement>("[data-session-id]").forEach((button) => {
    button.addEventListener("click", () => {
      state.selectedSessionId = button.dataset.sessionId ?? state.selectedSessionId;
      renderApp();
    });
  });

  document.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.queueFilter = (button.dataset.filter as QueueFilter) ?? "all";
      renderApp();
    });
  });

  document.querySelector<HTMLInputElement>("#search")?.addEventListener("input", (event) => {
    const input = event.target as HTMLInputElement;
    state.query = input.value;
    renderApp();
  });

  document.querySelectorAll<HTMLInputElement>("[data-policy]").forEach((input) => {
    input.addEventListener("input", () => {
      const key = input.dataset.policy as keyof Pick<
        RiskPolicy,
        "monitorThreshold" | "reviewThreshold" | "escalationThreshold"
      >;
      state.policy = {
        ...state.policy,
        [key]: Number(input.value)
      };
      renderApp();
    });
  });
};

renderApp();
