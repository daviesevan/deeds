# Deeds — Product Requirements Document

*Version 0.1 (draft) · 30 November 2026 · Owner: Davies Evan Odenyo · Status: for validation*

## 1. Overview

**Deeds** is a document intelligence platform that turns messy documents (scans, PDFs, phone photos, statements, claim files) into structured, verifiable data through an API and a review dashboard. It is built for Kenyan regulated businesses, starting with lenders, insurers and the startups that serve them, and it processes everything inside Kenya.

**Working pitch:** *Documents into data, inside Kenya.*

**Why now**

- **Law.** The ODPC’s September 2026 cross-border transfer guidance treats processing personal data on servers outside Kenya as a transfer, and sending personal data to offshore AI models without anonymisation may also qualify. Reducto’s published residency options are the EU and Australia; none is in East Africa.
- **Demand.** Roughly 280 digital credit providers are CBK-licensed, insurers are under IRA pressure to speed up claims (draft guidelines propose acknowledgement within two working days and settlement offers within seven), and law firms are adopting e-filing and AI.
- **Infrastructure.** Kenya-hosted GPU and sovereign cloud capacity now exists at Nairobi data centres, so private inference no longer requires moving data offshore.

*Market figures come from public sources gathered in November 2026 and must be re-verified before any external use.*

## 2. Problem Statement

Operations teams at Kenyan lenders, insurers and law firms retype data from national IDs, KRA PIN certificates, M-Pesa and bank statements, payslips and claim files. This is slow and error-prone, hides fraud signals, and delays decisions. Teams that want to automate face four obstacles:

1. **Compliance risk.** Global document-AI APIs process data offshore, which creates cross-border transfer questions under the Data Protection Act.
2. **Poor local accuracy.** Global tools are tuned for Western documents, not Kenyan formats, stamps, photographed scans or password-protected M-Pesa PDFs.
3. **Cost and payment friction.** Pricing is in USD, billed by card, with no local invoicing or support.
4. **No trust layer.** Output without page-level citations and honest confidence scores cannot be audited by compliance teams.

## 3. Goals and Non-Goals

**Goals**

- **G1.** Be the default way Kenyan regulated businesses turn documents into data, with in-country processing as the baseline.
- **G2.** Reach ≥ 98% field-level accuracy on the Kenyan document packs for clean inputs, measured on a public benchmark we maintain.
- **G3.** Let a developer get a first successful parse in under 10 minutes.
- **G4.** Make every extracted value verifiable: page, bounding box and confidence.
- **G5.** Reach sustainable unit economics: gross margin ≥ 60% at GA on the Standard tier.

**Non-goals**

- Identity verification against government registries (integrate with KYC vendors instead).
- A general workflow, RPA or chatbot/RAG product.
- Training models on customer data by default.
- Consumer-facing apps.
- Calling offshore model APIs for customer content.
- Perfect handwriting recognition or languages beyond English and Swahili in the first release.

## 4. Users and Personas

| Persona | Role | Needs | Success looks like |
| --- | --- | --- | --- |
| Integrator | Developer at a lender, insurer or fintech | Clean API, schemas, sandbox, docs, predictable cost | First parse in 10 minutes; no parsing code to maintain |
| Operations lead | Claims, credit or onboarding manager | Faster turnaround, fewer keying errors | Processing time and rework drop measurably |
| Compliance officer / DPO | Risk, compliance, legal | Residency proof, DPA, retention control, audit trail | Can answer an ODPC or auditor query from Deeds artefacts |
| Reviewer | Analyst checking low-confidence fields | Fast side-by-side correction, keyboard-first | Reviews only the fields that need it |
| Account admin | Founder or finance lead | Billing in KES, usage visibility, team access | Pays by M-Pesa, sees spend per project |

**Customer tiers**

- **Tier 1:** licensed digital lenders, SACCOs and microfinance institutions, insurers, brokers and TPAs.
- **Tier 2:** law firms and in-house legal teams.
- **Tier 3:** health payers and health software vendors (public-sector claims are increasingly generated inside government systems, so hospital paper-claims work may shrink).

## 5. Competitive Landscape and Positioning

| Competitor | Notes | Deeds’ angle |
| --- | --- | --- |
| Reducto | Category leader; parse, extract, split, classify, edit; USD pricing; EU/AU residency | Kenya residency, KES billing, local packs |
| Extend, Retab, Unsiloed | Global document-AI startups; Unsiloed also offers on-prem | Local compliance, local documents, local support |
| AWS Textract, Google Document AI, Azure Document Intelligence | Hyperscaler OCR and extraction | Not Kenya-resident; weak on local formats |
| Peslac | Kenyan startup focused on insurance and financial documents | Developer-first API, citations, broader packs; verify its current status |
| Lua (Nairobi) | AI agents for loan processing and claims | Potential partner: Deeds as the ingestion layer |
| KYC vendors (e.g. Prembly, Didit) | Verify IDs against registries | Complementary; integrate, do not compete |

**Positioning:** for Kenyan regulated businesses that need to automate document work without sending personal data offshore, Deeds is the document-intelligence API that reads Kenyan documents accurately, cites every value to its source page and runs entirely in Kenya. Unlike global tools, it is priced in shillings and paid by M-Pesa.

**Moat:** (1) legally defensible residency, (2) a proprietary Kenyan document benchmark and packs, (3) review-loop data from design partners under agreement, (4) local billing and support, (5) trust features such as citations and audit logs. Raw parsing alone will commoditise, so the product must not rely on it.

## 6. Product Principles

1. **Residency by default.** Nothing leaves Kenya unless a customer explicitly opts in per request.
2. **Show your work.** Every value carries page, bounding box and confidence.
3. **Abstain rather than guess.** Null with a reason beats a confident wrong answer.
4. **Developer-first.** Ten minutes to first parse, honest docs, predictable errors.
5. **Priced and paid locally.** KES, M-Pesa, KES invoices.
6. **Cost-aware routing.** Cheap paths for easy pages, heavy models only for hard ones.
7. **Never train on customer data** without a signed opt-in.

## 7. Scope and Release Plan

Dates are targets for a part-time founder and must be re-baselined after Release 0.

| Release | Target | Contents | Exit criteria |
| --- | --- | --- | --- |
| R0 Validation | Dec 2026 | 15 customer interviews; benchmark set of 300+ Kenyan documents; competitor bake-off; employer IP and permission check | Clear evidence of paying demand and measurable gap vs. competitors |
| R1 Private alpha | Jan–Feb 2027 | Parse and Extract API, 5 Kenyan packs, playground, basic review UI, manual billing; 3 design partners | ≥ 95% field accuracy on packs; 3 partners running real volume |
| R2 Paid beta | Mar–May 2027 | Self-serve signup, M-Pesa billing, Split and Classify, webhooks, SDKs, ODPC registration, SLA beta | First 10 paying customers; first-parse time under 10 minutes |
| R3 GA | Jun–Aug 2027 | Insurance claim bundles, legal matter packs, pooled plans, audit exports, Enterprise SSO, status page | 99.5% availability for 60 days; pen test passed |
| R4 Scale | Sep–Dec 2027 | Private deployment, customer-managed keys, EAC expansion, health pre-submission checks | 2 private deployments or 1 regional customer |

## 8. Functional Requirements

Priority: **P0** = required for the release in which the area first ships, **P1** = within two releases, **P2** = later.

### 8.1 Ingestion

- **ING-1 (P0)** Accept PDF, PNG, JPEG and TIFF (including multi-page); P1 adds DOCX, XLSX and HEIC.
- **ING-2 (P0)** Upload by multipart or pre-signed URL; P1 adds fetch-by-URL with SSRF protection.
- **ING-3 (P0)** Open password-protected PDFs when the password is supplied per request (common for M-Pesa statements).
- **ING-4 (P0)** Auto-correct rotation, skew and low contrast; P1 adds phone-photo dewarping.
- **ING-5 (P0)** Verify true file type, enforce size limits (50 MB per file) and run malware scanning.
- **ING-6 (P2)** Email-in: parse attachments sent to a project address.

### 8.2 Parse

- **PRS-1 (P0)** Layout-aware parsing: reading order, headings, paragraphs, lists, headers and footers, merged-cell tables, and stamp or signature flags.
- **PRS-2 (P0)** Outputs in Markdown and JSON blocks with page number, bounding box and per-block confidence.
- **PRS-3 (P0)** Classify every page (born-digital, scanned, handwritten, low-quality); the class drives model routing and billing and is returned per page.
- **PRS-4 (P0)** English OCR; P1 adds Swahili and mixed English/Swahili.
- **PRS-5 (P0)** Table extraction to JSON and CSV with cell-level boxes.
- **PRS-6 (P1)** Printed forms with handwritten fills.
- **PRS-7 (P2)** Charts, figures and formulas.

### 8.3 Extract

- **EXT-1 (P0)** Schema-driven extraction (JSON Schema subset) returning value, confidence, source page and bounding box per field.
- **EXT-2 (P0)** Built-in validation: types, regex, date normalisation, KES currency, cross-field checks (for example, opening balance plus net flows equals closing balance).
- **EXT-3 (P0)** Return null with a reason code when a field is absent or unreadable; never fabricate.
- **EXT-4 (P1)** Generate a draft schema from sample documents and natural-language instructions; version schemas.
- **EXT-5 (P1)** Extract repeating rows across very long documents (500+ page statements) with de-duplication across page boundaries.
- **EXT-6 (P2)** Self-optimising schema loop that tests and refines instructions against labelled examples.

### 8.4 Split and Classify

- **SPL-1 (P0)** Split merged bundles into logical documents with page ranges and types (for example, a claim file containing a claim form, police abstract and invoices).
- **CLS-1 (P0)** Classify into known types plus “unknown”, with confidence.
- **CLS-2 (P1)** Custom classes from a handful of examples.

### 8.5 Kenyan Document Packs

Packs are versioned schemas with regression tests and published accuracy.

| Pack | Key fields | Release |
| --- | --- | --- |
| National ID (front and back) | Names, ID number, date of birth, sex, place of issue, date of issue, serial number (confirm per card generation in sample review) | R1 |
| KRA PIN certificate | PIN, taxpayer name, registration date | R1 |
| M-Pesa statement | Customer name, phone, period, transactions (receipt number, time, details, status, paid in, withdrawn, balance), summary totals, reconciliation check | R1 |
| Bank statements | Account name, masked number, period, opening and closing balance, transactions; first 5 banks chosen with design partners | R1 |
| Payslip | Employer, employee, period, gross, statutory deductions (for example PAYE, NSSF, SHIF, housing levy), net pay | R1 |
| Insurance claim bundle | Claim form, police abstract, assessor report, invoices, discharge summary | R3 |
| Legal matter pack | Contracts, pleadings, title documents, party and clause extraction with citations | R3 |
| Tax invoices and receipts (for example eTIMS) | Supplier, PIN, line items, totals, VAT | R3 |

### 8.6 Review and Human-in-the-Loop

- **REV-1 (P0)** Side-by-side review UI with bounding-box highlighting, inline edit, approve or reject, keyboard shortcuts.
- **REV-2 (P0)** Configurable confidence thresholds route low-confidence fields or documents to a review queue; webhook events for `completed` and `needs_review`.
- **REV-3 (P1)** Assignment, reviewer roles, SLA timers and a full audit trail of edits.
- **REV-4 (P1)** Corrections feed the customer’s own accuracy dashboard; contribution to shared pack improvement only under a signed opt-in with redaction.

### 8.7 API and Developer Experience

- **API-1 (P0)** REST and JSON with an OpenAPI 3 spec; scoped, rotatable API keys; sandbox keys with test documents; per-plan rate and concurrency limits.
- **API-2 (P0)** Async jobs (`POST /v1/jobs`, `GET /v1/jobs/{id}`), HMAC-signed webhooks with retries, idempotency keys.
- **API-3 (P0)** Synchronous endpoint for documents of 5 pages or fewer.
- **API-4 (P0)** Consistent error model and request IDs.
- **API-5 (P1)** Python and Node SDKs, Postman collection, quickstart that reaches a first parse in 10 minutes.
- **API-6 (P1)** Batch endpoint with a 12-hour completion window and 20% discount.
- **API-7 (P2)** CLI and MCP server.

### 8.8 Dashboard

- **DSH-1 (P0)** Playground: upload, view parse overlay, run extract with a schema, copy a code snippet.
- **DSH-2 (P0)** Projects, API keys, usage by endpoint and page class, credit balance, invoices.
- **DSH-3 (P1)** Team members and roles; schema manager; job history with metadata search and retention indicators.
- **DSH-4 (P2)** SSO for Enterprise.

### 8.9 Billing

- **BIL-1 (P0)** Prepaid credits denominated in KES (1 credit = KSh 1).
- **BIL-2 (P0)** Top-up by M-Pesa STK push and card; KES receipts and invoices.
- **BIL-3 (P0)** Metering by endpoint and page class; near-real-time usage; low-balance alerts; configurable hard stop or auto-top-up.
- **BIL-4 (P1)** Monthly plans with pooled pages and one month of rollover; per-claim bundles with a page allowance and per-page overage.
- **BIL-5 (P1)** Free starter credit, startup-programme codes and migration credits.
- **BIL-6 (P2)** Invoiced billing with payment terms for Enterprise.

### 8.10 Security, Privacy and Residency

- **SEC-1 (P0)** All customer content is processed and stored on Kenya-based infrastructure; no calls to offshore model APIs; sub-processor list published; any exception requires explicit per-request customer opt-in.
- **SEC-2 (P0)** TLS 1.2+ in transit, AES-256 at rest, per-tenant logical isolation, managed secrets.
- **SEC-3 (P0)** Retention controls: default 30 days, configurable from 0 (zero-retention: ephemeral storage, deleted on completion) to 365; deletion API with verified purge.
- **SEC-4 (P0)** Audit logs for data access and admin actions, exportable.
- **SEC-5 (P0)** PII-safe logging: no document content in logs or metrics.
- **SEC-6 (P0)** DPA / processor agreement template, ODPC registration as processor, breach-response runbook (confirm notification timelines with counsel).
- **SEC-7 (P0)** No training on customer data by default.
- **SEC-8 (P1)** Data-subject request support (find and delete by customer-supplied identifier).
- **SEC-9 (P1)** Independent penetration test before GA; customer-managed keys.
- **SEC-10 (P2)** ISO 27001 or SOC 2 readiness.

### 8.11 Evaluation and Quality

- **EVL-1 (P0)** Benchmark of 300+ real, consented and redacted Kenyan documents with ground truth. Metrics: field exact match, field F1, table-cell accuracy, reading-order error, abstention precision.
- **EVL-2 (P0)** Automated regression run on every pipeline or model change; releases blocked if any pack drops by more than 1 point.
- **EVL-3 (P1)** Published accuracy report per pack, including head-to-head runs against Reducto, Textract and a frontier model.
- **EVL-4 (P1)** Customer-facing accuracy view built from review corrections.

### 8.12 Operations

- **OPS-1 (P0)** Priority queues with retries and dead-letter handling; autoscaling GPU workers; cost-per-page telemetry.
- **OPS-2 (P0)** Monitoring, alerting and a public status page; support by email and WhatsApp Business.
- **OPS-3 (P1)** Published SLA tiers.

## 9. Non-Functional Requirements

Initial targets; revisit after the R0 benchmark.

| Area | MVP (R1) | GA (R3) |
| --- | --- | --- |
| Field accuracy, Kenyan packs | ≥ 95% clean inputs | ≥ 98% clean, ≥ 93% poor scans |
| Sync latency (≤ 5 pages) | p50 ≤ 8 s, p95 ≤ 20 s | p50 ≤ 5 s, p95 ≤ 15 s |
| Async latency | 100 pages ≤ 15 min p95 | 100 pages ≤ 10 min p95 |
| Max document size | 500 pages | 2,000 pages async |
| Availability | 99.0% | 99.5% (99.9% Enterprise) |
| Concurrency | 100 pages per account | 500 Standard, up to 2,000 Growth |
| Gross margin | ≥ 40% | ≥ 60% |
| Languages | English | English and Swahili |
| Dashboard support | Latest Chrome, Edge, Safari, Firefox; responsive | Same |

## 10. Architecture Overview

**Pipeline:** ingest → file validation and malware scan → rasterise and normalise → page classification → routing → OCR and layout → vision-language model for hard pages → schema extraction → validation and reconciliation → citation mapping → output and webhooks.

**Proposed components**

- **API gateway** with keys, rate limits and metering.
- **Job orchestrator and queue** with priorities and retries.
- **Worker pools:** CPU workers for born-digital and clean pages; GPU workers for vision-language inference and difficult scans.
- **Storage:** S3-compatible object storage and PostgreSQL, both hosted in Kenya (self-hosted, not a foreign managed cloud).
- **Dashboard:** Next.js web app.
- **Review service** and **evaluation service** (benchmark runs, regression gates).
- **Billing service** with M-Pesa (Daraja) and card integrations.

**Model strategy:** benchmark open-weight OCR, layout and vision-language models on the Kenyan set; serve them on Kenya-hosted GPUs; route by page class so only hard pages use the expensive path. African GPU hours cost more than the global average, so cost per page by class must be measured in R0 before prices are fixed.

**Hosting:** select among Kenya-based providers (local sovereign AI cloud, Nairobi colocation, an in-country public cloud region) on cost, GPU availability, compliance evidence and SLA.

## 11. API Sketch

```
POST /v1/extract
{
  "file_id": "file_8f2c",
  "pack": "mpesa_statement@1",
  "options": { "pdf_password": "…", "review_threshold": 0.9 }
}
```

```
200 OK
{
  "job_id": "job_41ab",
  "status": "needs_review",
  "pages": [{ "n": 1, "class": "born_digital" }],
  "fields": {
    "customer_name": { "value": "…", "confidence": 0.99,
      "source": { "page": 1, "bbox": [72, 90, 310, 108] } },
    "closing_balance": { "value": null, "reason": "unreadable", "confidence": 0.0 }
  },
  "checks": [{ "name": "balance_reconciles", "passed": false }],
  "usage": { "pages": 12, "credits": 31 }
}
```

## 12. Data Model (High Level)

Organisation, user, role, project, API key, file, job, page, block, extraction, field, review task, schema, schema version, pack, webhook endpoint, usage event, credit ledger, invoice, audit log, retention policy.

## 13. Pricing and Packaging (Hypotheses)

Pages are the meter, because long documents make per-document pricing unfair. Known short documents (ID, KRA PIN) may be sold per document as a convenience. Rates at about KSh 130 to the dollar; all numbers must be validated against measured cost per page.

| Endpoint | Indicative KES per 1,000 pages |
| --- | --- |
| Parse Lite (born-digital, CPU path) | 150–200 |
| Parse (standard) | 900–1,300 |
| Extract (includes parse) | 1,800–2,600 |
| Classify / Split | 700–1,000 |
| Deep Extract | 3,500–5,200 |

**Packaging**

- **Free:** KSh 3,000–5,000 of starter credit, gated by email and company registration.
- **Pay-as-you-go:** prepaid credits via M-Pesa or card.
- **Growth:** from about KSh 30,000 a month; pooled pages, Kenya-hosted tenant, DPA, SLA; published price.
- **Enterprise:** private deployment, SSO, custom retention, annual licence; negotiated.
- **Wrappers by vertical:** insurance per-claim bundles with a page allowance; legal pooled pages plus seats and fixed-fee project packs; health pure usage via software vendors.
- **Levers:** volume breaks (about 25% off above 100,000 pages a month, 40% above 1 million), 20% batch discount, concurrency caps by tier, density surcharge on very dense extractions.
- **Acquisition:** startup programme through accelerators; migration credits for teams moving off offshore processors.

## 14. Go-to-Market Summary

- **Sequence:** insurance and lending first, legal second, health last.
- **Design partners:** 3 free for 4–6 weeks, then convert to paid pilots. Any use of employer documents requires written permission.
- **Channels:** direct outreach to Tier 1 ops and compliance leads; content on offshore AI and the Data Protection Act; partnerships with KYC vendors, loan-management and core-banking vendors, and agent platforms.
- **Proof assets:** public benchmark, residency one-pager, DPA, and a head-to-head comparison on Kenyan documents.
- **Support:** WhatsApp Business plus email, with Nairobi-hours response targets.

## 15. Success Metrics

| Metric | Alpha | Beta | GA + 6 months |
| --- | --- | --- | --- |
| Design partners / paying customers | 3 / 0 | 5 / 10 | — / 40 |
| Field accuracy on packs (clean) | ≥ 95% | ≥ 97% | ≥ 98% |
| Time to first successful parse | < 30 min | < 10 min | < 10 min |
| Pages processed per month | 50k | 500k | 5M |
| Auto-accept rate (no review needed) | 60% | 75% | 85% |
| Gross margin | ≥ 40% | ≥ 50% | ≥ 60% |
| Net revenue retention | n/a | n/a | ≥ 110% |
| Support first-response time | < 4 h | < 2 h | < 1 h |

**North star:** pages processed per month with accepted (reviewed or auto-accepted) fields.

## 16. Compliance and Legal Requirements

- Register with the ODPC as a data processor and keep the registration current.
- Execute a DPA with every customer; publish sub-processors; give notice of changes.
- Document the cross-border posture: default no transfer; per-request opt-in only, with the lawful basis recorded; sensitive data (for example health) needs explicit consent and, where required, ODPC approval.
- Maintain a DPIA for the platform and a retention schedule per customer.
- Maintain a breach-response runbook aligned to statutory notification timelines (confirm with counsel).
- Terms of service and acceptable-use policy covering prohibited documents.
- Have Kenyan data-protection counsel review the residency claims before they appear in marketing.
- Confirm the founder’s employment contract on side businesses and IP, and obtain written permission before using any employer data.

## 17. Risks and Mitigations

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Raw parsing commoditises as frontier models improve | Pricing pressure | Compete on residency, packs, trust features and workflow, not raw OCR |
| Local GPU cost erodes margin | Cannot hit 60% | Page-class routing, CPU path for easy pages, batch discounts, measure cost in R0 |
| Small page volumes among startups | Slow revenue | Target regulated Tier 1 buyers first |
| Local competitor (Peslac) or hyperscaler adds Kenya region | Loss of wedge | Move fast on benchmark and design partners; deepen packs and integrations |
| Residency claim challenged legally | Reputation | Counsel review; precise wording; evidence pack |
| Solo founder capacity | Schedule slips | Narrow MVP to five packs; re-baseline after R0; automate ops |
| Sensitive data breach | Existential | Zero-retention mode, encryption, audit logs, pen test, minimal logging |
| Employer conflict or IP dispute | Blocks launch | Review contract and obtain written permission early |
| Low accuracy on poor scans | Customer churn | Review queue, abstention, honest confidence, per-class accuracy reporting |

## 18. Open Questions and Dependencies

1. What is the measured cost per page by class on Kenya-hosted hardware?
2. Which Kenyan hosting provider offers the best mix of GPU supply, compliance evidence and price?
3. Which five banks’ statement formats do design partners need first?
4. Can Deeds obtain consented, redacted samples at the volume needed for the benchmark?
5. What is Peslac’s current product, pricing and customer base?
6. Which M-Pesa integration route (Daraja directly or an aggregator) best fits billing needs?
7. What are the employer’s IP and side-business terms, and will it act as a design partner?
8. Will large customers require ISO 27001 or SOC 2 before signing?

## Appendix A. Glossary

**CBK** Central Bank of Kenya. **IRA** Insurance Regulatory Authority. **ODPC** Office of the Data Protection Commissioner. **DPA** Data Protection Act, 2019, or Data Processing Agreement depending on context. **DPIA** data protection impact assessment. **SHA / SHIF** Social Health Authority / Social Health Insurance Fund. **TPA** third-party administrator. **bbox** bounding box. **VLM** vision-language model. **Page class** the category of a page (born-digital, scanned, handwritten, low-quality) that drives routing and billing.
