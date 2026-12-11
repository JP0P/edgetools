# Dashboard direction — replaceable UI, December 2026

This is a design choice, not the service contract. DevChie's original request and Shimmy's follow-up prioritize proposals, content help, feedback, status and conversations. Monthly reporting stays in email with Finance visibility. A workflow status is not permission to spend.

Three independent design reviews (program fit, responsive hierarchy, and request navigation/accessibility) compared all eight existing studies. All preferred Fieldnotes for repeat visits, Waypoints for detail and Dispatch Desk for staff. Support Studio contributes intentional intake.

| Study | Decision |
| --- | --- |
| Fieldnotes | Adopt the personal inbox and put the user's actual requests first. No inferred unread or needs-reply flags. |
| Margins | Borrow scannable rows; move secondary metadata out of the narrow view. |
| Commonroom | Avoid a shared-community card grid: personal requests are private. |
| Waymark | Retain plain navigation, not a linear progress tracker for arbitrary section names. |
| Dispatch Desk | Give authorized reviewers a distinct queue, not a role simulator. |
| Waypoints | Keep current status beside the conversation. Only show actual replies and the latest status; no fabricated change history. |
| Field Journal | Use chronology inside the thread, not as primary navigation. |
| Support Studio | Offer an explicit New request entry point without forcing returning users through intake. |

The gallery is inspiration only. No prototype implies functional uploads, approvals, payments, notifications or analytics. Shimmy can change the interface without changing the underlying security or synchronization contracts. Validate with DevChie on a phone: locate a real request, explain its status, reply and return to the list. Also test content help without suggesting routine posts require review.

### Independent post-implementation review
Claude Fable 5 inspected the implemented client and its desktop conversation and mobile request-list captures. It prioritized differentiated status labels, a visibly separate staff mode, feedback near the reply form, less mobile header space and timestamps that do not imply a status change on every sync. These are UI recommendations, not additions to the contract. The list API does not provide unread counts, last-reply times or change history: do not infer them from the last sync timestamp.
