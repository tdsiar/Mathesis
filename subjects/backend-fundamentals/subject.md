# Subject: backend fundamentals

An example subject shipped with the tutor. Replace it with your own.

Why this one: it is the exact dependency map a working backend engineer needs,
condensed from "If I had to relearn backend development from zero"
(Ritesh Roushan, @devXritesh). The tutor aggregates this plus any better
sources it finds. Source ≠ interface.

Scope decision: probe all 7 areas first. Teach only what the probe shows is
`unknown` or `shaky`.

## Areas (probe order)
| id | area | chain |
|----|------|-------|
| request-travel | How a request travels | DNS → TCP → TLS → HTTP → Load Balancer → Server |
| shared-data | Two requests hit the same data | Concurrency → Locks → Transactions → Race conditions |
| slow-api | Why an API becomes slow | Connection pools → N+1 queries → Indexes → Network latency → p95/p99 |
| systems-talk | How systems communicate | REST → gRPC → WebSockets → Webhooks → Queues → Event streams |
| failure | When things fail | Timeouts → Retries → Backoff → Circuit breakers → Idempotency |
| scaling | One server becomes 100 | Stateless services → Load balancing → Caching → Replication → Sharding |
| observability | Know what is happening | Logs → Metrics → Traces → Profiling → Alerting |
