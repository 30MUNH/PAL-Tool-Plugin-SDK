import {
  diffManifests,
  effectiveCapabilities,
  evaluateInvocation
} from "./packages/sdk/index.mjs";

const manifest = await fetch("./examples/acme-crm/pal.plugin.json").then((r) => r.json());
const next = await fetch("./examples/acme-crm/pal.plugin.next.json").then((r) => r.json());
const grant = {
  consented: ["customers.read", "tickets.create"],
  workspace: ["customers.read", "tickets.create"],
  agent: ["customers.read", "tickets.create"],
  network: ["api.acme.example"]
};

document.querySelector("#manifest").textContent = JSON.stringify(manifest, null, 2);
document.querySelector("#plugin-summary").innerHTML = [
  ["Plugin", `${manifest.name}<br><span>${manifest.id}</span>`],
  ["Version", manifest.version],
  ["Runtime", manifest.runtime.type.toUpperCase()],
  ["Authentication", manifest.auth.type === "oauth2" ? "OAuth 2" : manifest.auth.type],
  ["Tools", String(manifest.tools.length)],
  ["Capabilities", String(manifest.permissions.capabilities.length)],
  ["Allowed domains", String(manifest.permissions.network.length)]
].map(([label, value]) => `<div><strong>${label}</strong><span>${value}</span></div>`).join("");
document.querySelector("#effective").textContent = effectiveCapabilities({
  declared: manifest.permissions.capabilities,
  consented: grant.consented,
  workspace: grant.workspace,
  agent: grant.agent
}).join("\n");

document.querySelector("#tools").innerHTML = manifest.tools.map((tool) => `
  <article class="tool-card">
    <header>
      <h3>${tool.name}</h3>
      <span class="risk-pill risk-${tool.effect}">${tool.effect.toUpperCase()}</span>
    </header>
    <p>${tool.description}</p>
    <dl>
      <div><dt>Risk</dt><dd>${tool.effect === "read" ? "Low risk" : "External side effect"}</dd></div>
      <div><dt>PAL capability</dt><dd>${tool.requiredCapabilities.join(", ")}</dd></div>
      <div><dt>Provider OAuth scope</dt><dd>${tool.requiredScopes.join(", ") || "none"}</dd></div>
      <div><dt>Confirmation</dt><dd>${tool.confirmation === "required" ? "Required" : "None"}</dd></div>
      <div><dt>External side effect</dt><dd>${tool.externalSideEffect ? "Yes" : "No"}</dd></div>
      <div><dt>Idempotency</dt><dd>${tool.idempotency === "required" ? "Required" : "None"}</dd></div>
      <div><dt>Audit</dt><dd>${tool.audit === "required" ? "Required" : "Standard"}</dd></div>
    </dl>
  </article>
`).join("");

const form = document.querySelector("#runner-form");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(form);
  const toolName = data.get("tool");
  const scenario = data.get("scenario");
  const isTicket = toolName === "ticket_create";
  const input = scenario === "invalid-input"
    ? { email: "bad", unexpected: true }
    : isTicket
      ? { customerId: "cus_1042", subject: "Cannot access workspace", priority: "urgent" }
      : { email: "rhea@example.com" };
  const activeGrant = {
    ...grant,
    agent: scenario === "missing-permission" ? ["customers.read"] : grant.agent,
    network: scenario === "denied-network" ? [] : grant.network
  };
  const scopes = scenario === "missing-scope" ? ["customers.read"] : ["customers.read", "tickets.write"];
  const result = evaluateInvocation({
    manifest,
    toolName,
    input,
    grant: activeGrant,
    authScopes: scopes,
    confirmed: scenario !== "no-confirmation" && data.get("confirmed") === "on",
    simulate: ["invalid-output", "timeout", "oversized"].includes(scenario) ? scenario : "success",
    idempotencyKey: isTicket ? "pal:run_20260811:call_001" : undefined
  });
  renderResult(result);
});

document.querySelector("#diff-btn").addEventListener("click", () => {
  const diff = diffManifests(manifest, next);
  document.querySelector("#diff").textContent = JSON.stringify(diff, null, 2);
  document.querySelector("#diff-cards").innerHTML = diff.changes.map((change) => {
    const label = {
      permission_added: "NEW PERMISSION",
      scope_added: "NEW OAUTH SCOPE",
      tool_removed: "BREAKING",
      tool_added: "NEW TOOL",
      contract_version_changed: "BREAKING"
    }[change.type] || change.type.toUpperCase();
    return `<div class="${change.breaking || change.consentRequired ? "needs-action" : ""}"><strong>${label}</strong><span>${change.value}</span></div>`;
  }).join("");
});

document.querySelectorAll("[data-run]").forEach((link) => {
  link.addEventListener("click", () => {
    const form = document.querySelector("#runner-form");
    const action = link.dataset.run;
    form.elements.tool.value = action === "lookup" ? "customer_lookup" : "ticket_create";
    form.elements.scenario.value = action === "lookup" ? "success" : action;
    form.requestSubmit();
  });
});

function renderResult(result) {
  document.querySelector("#trace").innerHTML = result.trace.map((item) => `
    <li class="${item.ok ? "pass" : result.code === "CONFIRMATION_REQUIRED" ? "action" : "bad"}">
      <span class="dot"></span>
      <span><strong>${item.name}</strong><em>${item.ok ? "PASS" : result.code === "CONFIRMATION_REQUIRED" ? "REQUIRES ACTION" : "DENY"}</em><br>${item.detail}</span>
    </li>
  `).join("");
  document.querySelector("#output").textContent = JSON.stringify(result.allowed ? result.output : { denied: result.reason, code: result.code }, null, 2);
  document.querySelector("#audit-log").textContent = JSON.stringify(result.audit || { event: "tool.invocation.denied", code: result.code, reason: result.reason }, null, 2);
}

form.dispatchEvent(new Event("submit"));
document.querySelector("#diff-btn").click();

// Initialize mermaid for doc viewer (diagrams render on demand, not on page load)
if (typeof mermaid !== "undefined") {
  mermaid.initialize({ startOnLoad: false, theme: "default" });
}

// Doc viewer — renders .md and .json links in-portal with Mermaid diagram support
const docViewer = document.querySelector("#doc-viewer");
if (docViewer) {
  const docTitle = document.querySelector("#doc-viewer-title");
  const docContent = document.querySelector("#doc-viewer-content");

  document.querySelector("#doc-viewer-close").addEventListener("click", () => { docViewer.hidden = true; });
  docViewer.addEventListener("click", (e) => { if (e.target === docViewer) docViewer.hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !docViewer.hidden) docViewer.hidden = true; });

  const docLinks = document.querySelectorAll(
    '.doc-list a[href$=".md"], .doc-list a[href$=".json"], .top-actions a[href$=".md"]'
  );

  docLinks.forEach((link) => {
    link.addEventListener("click", async (e) => {
      e.preventDefault();
      const url = link.getAttribute("href");
      docTitle.textContent = link.querySelector("strong")?.textContent || url.split("/").pop();
      docContent.innerHTML = "<p style='color:var(--muted)'>Loading\u2026</p>";
      docViewer.hidden = false;

      try {
        let res = await fetch(url);
        if (!res.ok && (url === "README.md" || url.endsWith("/README.md"))) {
          res = await fetch("docs/readme.md");
        }
        if (!res.ok) throw new Error(`${res.status} ${res.statusText || "Not Found"}`);
        const text = await res.text();

        if (url.endsWith(".json")) {
          docContent.innerHTML = `<pre>${escapeHtml(JSON.stringify(JSON.parse(text), null, 2))}</pre>`;
          return;
        }

        // Render markdown
        if (typeof marked !== "undefined" && marked.parse) {
          docContent.innerHTML = marked.parse(text);
        } else {
          docContent.innerHTML = `<pre>${escapeHtml(text)}</pre>`;
          return;
        }

        // Render mermaid code blocks as visual diagrams
        if (typeof mermaid !== "undefined") {
          const codeBlocks = docContent.querySelectorAll("code.language-mermaid");
          for (let i = 0; i < codeBlocks.length; i++) {
            const pre = codeBlocks[i].closest("pre");
            const source = codeBlocks[i].textContent;
            const id = `mmd-${Date.now()}-${i}`;
            try {
              const { svg } = await mermaid.render(id, source);
              const wrapper = document.createElement("div");
              wrapper.className = "mermaid-rendered";
              wrapper.innerHTML = svg;
              pre.replaceWith(wrapper);
            } catch (err) {
              console.warn("Mermaid render failed for block", i, err);
            }
          }
        }
      } catch (err) {
        docContent.innerHTML = `<p style="color:var(--red)">Failed to load: ${escapeHtml(err.message)}</p>`;
      }
    });
  });
}

function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
