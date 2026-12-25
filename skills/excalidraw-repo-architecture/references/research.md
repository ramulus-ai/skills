# Research and story

## Pick a trace that exercises the product

Find the smallest user action that crosses a meaningful boundary. A message to an agent, a job submission, a file save and a cache miss are useful starting points. Use repository search for the exact operation string, then follow callers and registrations in both directions. A test can explain an edge case. Confirm that the production entry point reaches the same code.

Keep a short ledger outside the project while working. One possible entry follows.

| Claim | Evidence to record |
| --- | --- |
| A client can submit a job | UI handler and client call, with the operation name |
| The host accepts it before execution | Request validation, write transaction and deferred dispatch |
| A retry has a distinct identity | Attempt record and late-result check |
| The view can reconnect | Snapshot handler, subscription cursor and reset branch |

Tag each claim as observed in code, observed at runtime, documented only or illustrative. These rows are questions to investigate. Remove any that do not apply. Include the smallest useful public source list in the final guide. For public GitHub links, prefer a full commit over a moving branch. For unpublished work, avoid inventing URLs or exporting local directory names.

## Choose views by reader question

| Reader question | Board | Useful details |
| --- | --- | --- |
| Where does the work run? | System overview | Client entry points, runtime owner, external systems, labeled forward and return paths |
| What belongs to what? | Domain model | Stable IDs, optional links, cardinality, shared versus isolated resources |
| Which code implements it? | Modules and processes | Direct manifest dependencies, process starts, public interfaces, background helpers |
| What changes across machines? | Deployment | Who initiates connections, who owns sessions, where code, credentials and computation live |
| How does a user get a result? | Feature walkthrough | A small realistic input, its transformations and the visible result |
| How is work delegated? | Coordination | Trigger, task versus attempt, gates, result matching and cancellation |
| Which event happens next? | Sequence | Actual operation names, request IDs, responses, streaming updates and decision points |
| What survives a failure? | Storage and recovery | Writers, persistence boundaries, cache scope, interruption, retry and missing-state behavior |

These are lenses, not product requirements. For a single-process library, replace remote deployment with its extension mechanism, execution phases or public API. For a one-page request, choose only the relevant lens.

## Avoid false equivalences

- A package import, a running process, a network hop and a data owner each answer a different question. Label the meaning of every arrow family.
- Check workspace metadata and manifests before drawing a dependency graph. Separate optional and development dependencies. A call may cross several modules in one process.
- A queued job, a started worker, a completed attempt and a successful business result can differ. Show which record authorizes each state transition.
- Follow the reconnect path in the client and server. Stored text can reappear after a process exits. Identify what keeps a process alive, and what happens on host reboot.
- A directory path can change while an identity stays stable. Follow identifiers across project, host, workspace, session and task boundaries.
- Treat an external service as a boundary. Show the observed request and response contract and avoid inferring its internal storage.

## Adapt to the audience

For onboarding, pair each subsystem with an entry file. For maintainers, emphasize ownership and revision-specific behavior. For sharing, start with a question the figure answers and keep the qualifiers that change the answer. Use synthetic data for examples and label it as such.
