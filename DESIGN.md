# Design

The product uses a MindPal-referenced developer-console world for a security/platform reviewer. It favors focused inspection views, status labels, visible policy traces, explicit trust boundaries, and code blocks where they prove behavior.

## Visual System

- Background: official public MindPal references use `#FAFAFA`-like workspace surfaces with white chrome.
- Text: Sora when available, then system UI; monospace only for JSON, commands, and code-like audit output.
- Color roles: MindPal-referenced dark purple and indigo for primary/proposed states, green implemented/pass, amber simulated/requires-action, red denial/escalation.
- Shape: rounded-lg controls and panels, subtle borders, compact status labels, and pale primary-tinted surfaces.

## Layout

The page is a single reviewer workbench with a sticky translucent top product bar and a left console rail on desktop, plus horizontal rail navigation on mobile. Sections are focused views: overview, plugin, runner, permissions, auth, sandbox, versions, developer workflow, security, audit, and docs. Raw JSON is available behind disclosure rather than driving the primary hierarchy.

## Interaction

The Tool Runner is the signature interaction. Reviewers choose a tool and a failure mode, or click the overview golden path, then see each deterministic trusted-control-plane step marked as pass, deny, or requires action.

## Accessibility

The interface keeps native controls, visible labels, strong text contrast, keyboard-focus-compatible controls, and responsive single-column collapse.
