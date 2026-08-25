# A1 — DNS: name to IP

![[a1-dns.svg]]

## Why it exists
Computers talk through IP addresses like `142.250.74.46`. Humans remember names
like `google.com`. DNS is the translator between the two.

## Mechanism
1. Browser checks its own cache.
2. Miss → ask the resolver (router or `8.8.8.8`). It has a cache too.
3. Resolver asks a **root server**: who handles `.com`?
4. Root answers with a **TLD server** for `.com`.
5. TLD server answers with the **authoritative nameserver** for `google.com`.
6. Authoritative server returns the **IP + TTL**.

Key idea: nobody knows everything. Each level only points one level down.
TTL controls cache lifetime — this is why DNS changes propagate slowly.
