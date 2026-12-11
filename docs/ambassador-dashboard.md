# Ambassador dashboard: operating contract

The protected site accepts text requests and threaded replies. It is not a payment, reimbursement approval, public profile, or reporting system. This describes the service contract, not proof of deployment or a complete Worker checkout.

## Identity and visibility
Require Access across the entire host, including assets and API. At the Worker, use provider-authenticated application context or verify an application token against the pinned issuer, audience, signature and validity window. Require a human email. Do not trust client-supplied role or identity. An ordinary user sees their own submissions; reviewers have an explicit server-side allowlist, not a staff-wide grant. Return 404 for inaccessible individual requests; do not disclose their existence. Never cache authenticated API responses in a shared cache. Identity is email-based: reconcile account changes privately.

## API
| Method and route | Behavior |
| --- | --- |
| GET /api/me | Verified email and reviewer boolean |
| GET /api/requests | Most recent 200 owned requests; scope=review requires reviewer and lists across owners |
| POST /api/requests | JSON title (1–200), body (1–10,000) and key; returns 201 and id |
| GET /api/requests/:id | Accessible request and chronologically ordered replies |
| POST /api/requests/:id/replies | JSON body and key; returns 201 and id |

Writes require same-origin JSON and a body of at most 32 KiB. Supply one 16–128 character alphanumeric, underscore or hyphen key per logical mutation. Retry the same payload with the same key; reuse with different content or path returns 409. D1 commits the actor-scoped receipt, mutation and (for a new request) queue entry together. Requests, reply authors, contents, timestamps and operation receipts persist. Do not promise automatic deletion or export production records into fixtures.

## Background sync
The site reads D1, not Asana, when rendering. A five-minute Worker trigger processes new requests only. The staff task receives the request title, body, owner email, submission time, site/request reference and reconciliation marker; replies stay on the site. Initial public state is Received. Project section changes supply the owner-visible status (with configured masking); completion maps to Closed. Treat section names as owner-visible. Only reviewers receive task links or sync warnings. After a confirmed missing task, retain the last public status.

Limit each tick to three creates and one page of 25 project tasks; persist the cursor and require a successful complete scan before inferring deletion. Never repeat an ambiguous create: reconcile by marker and flag unresolved cases for a reviewer. Do not remove the marker or blindly replay a pending task. Provide the credential as a Worker secret and keep project mapping and privileged identities in private configuration.

## Verification and release
From the Worker source directory run node --test tests/*.test.mjs, node tests/e2e.cjs and tests/scan.sh with disposable local storage and synthetic identities. Verify own-versus-other visibility, reviewer-only fields, same-key retries, concurrent writes, delayed sync, ambiguous creation and missing-task behavior. Check keyboard, desktop and phone flows. A signed-out redirect does not prove authorized access: separately test allowed, denied and reviewer identities in production after an authorized release.

Before rollout record the current Worker version, trigger, Access envelope and database migration state privately. Review the exact diff and dry-run the Worker; apply only necessary additive migrations, verify bindings and keep alternate endpoints disabled. Verify rollout, sign-in, scoped reads and one approved synthetic request end to end. On regression revert only the Worker to the recorded good version, reconcile its trigger separately, and retain D1 and existing tasks. Never roll back by deleting user data.

Do not publish tokens, cookies, OAuth material, identities, private project/section identifiers, provider configuration, database exports, screenshots of real users, logs or raw release evidence.

## Advisory evaluation (independent of website deployment)
A separate ten-minute project check covers new site-created and manually added tasks. Detection is read-only and skips template examples. An existing evaluation marker on an actual posted review suppresses repeats; detection alone does not mark anything reviewed. Treat ambassador text as untrusted input. Post only an internal, advisory Asana comment. Never move or complete the task, approve funding, alter a record or reply on the site. An empty check requires no model work. Do not create a second scheduler job when deploying the frontend.

## Frontend authoring
The replaceable client is in `workers/ambassadors/ui.mjs` in the EdgeTools fork. It exports HTML, CSS and browser JS served by the protected Worker; do not add it to a public static build. The deployed Worker bundle, gallery, provider bindings and private release configuration remain in the initiative's controlled checkout. This PR is not a migration to Git-triggered deployment. Read the private operations handoff before attempting a rollout. No live records are required to exercise the UI.
