# Probe findings — backend-fundamentals

Probe date: 2026-08-21. Method: 2–3 question ladder per area (explain → predict → apply).
Quotes below are from a real first probe; they show the calibration the probe records.

## request-travel — shaky
- Could not sequence what happens between keypress and server.
- Gap: no DNS, TCP, TLS, HTTP structure at first; partial recall after teaching A1.

## shared-data — unknown
- Senses a race exists but cannot name or describe it.
- Gap: lost update not articulated; no locks, transactions, isolation.

## slow-api — unknown
- Blamed traffic and network only. Missed the data layer entirely.
- Gap: N+1, connection pools, indexes, percentiles all absent.

## systems-talk — shaky
- Reinvented polling unprompted; no push techniques known.
- Gap: WebSockets/SSE, queues, event streams, gRPC, webhooks.

## failure — shaky
- Timeout named correctly and applied. Retry dangers sensed but unnamed.
- Gap: retry storms, exponential backoff, circuit breakers, idempotency.

## scaling — shaky
- Correct diagnosis of lost session state; fix idea workable but vague on tools.
- Gap: stateless design, sticky sessions, Redis, caching, replication, sharding.

## observability — unknown
- Conflated try/catch with monitoring.
- Gap: logs, metrics, traces, profiling, alerting as distinct signals.
