# Distributed Idempotency Service

Production-grade idempotency middleware using Redis atomic locks and TTL.

## Features
- Exactly-once request execution
- Redis-based atomic locking
- Payload hash conflict detection
- Retry-safe APIs
- TypeScript + Jest tests

## Usage
POST /api/pay with header:
Idempotency-Key: <uuid>