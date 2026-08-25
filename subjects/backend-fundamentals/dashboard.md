# backend-fundamentals

Phase: `teach`  Updated: 2026-08-25

Progress: `..........` 0/3 nodes

## Path

```mermaid
%%{init: {"themeVariables": {"fontSize": "14px", "fontFamily": "-apple-system, sans-serif"}, "flowchart": {"curve": "basis"}}}%%
graph TD
    %% request-travel
    A1[DNS: name to IP] --> A2[TCP + TLS: the connection]
    A2 --> A3[HTTP: request and response]
    A3 --> A4[Load balancer to server]

    %% shared-data
    B1[Race conditions: lost update] --> B2[Transactions: ACID]
    B2 --> B3[Locks and isolation levels]

    %% slow-api
    C1[Connection pools] --> C2[N+1 queries]
    C2 --> C3[Indexes]
    C3 --> C4[Latency math: p50 p95 p99]

    %% systems-talk
    D1[REST deep] --> D2[gRPC]
    D1 --> D3[WebSockets and SSE]
    D3 --> D4[Queues and event streams]
    D2 --> D5[Webhooks]

    %% failure
    E1[Timeouts] --> E2[Retries with backoff]
    E2 --> E3[Idempotency keys]
    E2 --> E4[Circuit breakers]

    %% scaling
    F1[Stateless services] --> F2[Load balancing]
    F1 --> F3[Caching]
    F3 --> F4[Replication]
    F4 --> F5[Sharding]

    %% observability
    G1[Structured logs] --> G2[Metrics]
    G2 --> G3[Traces]
    G3 --> G4[Profiling and alerting]

    %% cross-area links
    A4 --> B1
    C2 --> G3
    E4 --> F2
```

## Nodes

- [ ] DNS: name to IP
- [ ] TCP + TLS: the connection
- [ ] Race conditions: lost update

## Mastery map

| Area | Status | Evidence |
|------|--------|----------|
| request-travel | [~] shaky | 1 entries |
| shared-data | [ ] unknown | 1 entries |
| slow-api | [ ] unknown | 1 entries |
| systems-talk | [~] shaky | 1 entries |
| failure | [~] shaky | 1 entries |
| scaling | [ ] unknown | 1 entries |
| observability | [ ] unknown | 1 entries |

Interactive path: [[subjects/backend-fundamentals/path.canvas|Open path canvas]]

[[subject]] | [[probe-findings]] | [[notes]] | [[HOME]]
