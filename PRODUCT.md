# Product

## Platform

web

## Stack

Static HTML/CSS/JavaScript portal plus a lightweight local SDK package so reviewers can run it without installing a framework.

## Users

Primary users are PAL platform reviewers and third-party developers evaluating how a future PAL plugin SDK could work. They need to inspect contracts, security controls, and deterministic tool behavior quickly.

## Product Purpose

This project turns a PAL Tool/Plugin SDK design challenge into a working, reviewer-friendly artifact: a proposed SDK contract, sample plugin, policy engine, simulator, security model, and interactive portal.

## Positioning

The core mechanism is a trusted policy pipeline that treats LLM output, plugin code, plugin responses, and external APIs as untrusted while deterministic PAL control-plane code handles schemas, capabilities, auth boundaries, confirmations, network policy, version diffs, and audit.

## Operating Context

Reviewers should complete the golden path in 3-5 minutes from the browser, then inspect the SDK and docs if needed. Developers should understand the conceptual workflow from plugin initialization through validation, testing, publishing, installation, invocation, and audit.

## Capabilities and Constraints

The portal and SDK are implemented locally with deterministic fixtures. Current MindPal capabilities must be separated from proposed platform extensions. No real OAuth provider, registry service, hosted sandbox, or external CRM API is implemented.

## Evidence on Hand

Public MindPal evidence is recorded in `docs/pal-grounding.md`; unverified or future capabilities are labeled as proposed.

## Product Principles

- Trusted code decides policy; the model only requests tool calls.
- Least privilege is an intersection, not an install-time blanket.
- Secrets stay outside model context and audit logs.
- Version upgrades cannot silently expand permissions or break contracts.
- Reviewers should see working behavior before reading source code.

