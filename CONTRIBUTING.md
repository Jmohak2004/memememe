# Contributing

Thanks for helping. This repo has two packages:

- `contracts-pkg/` — Hardhat contracts, tests and deploy scripts.
- `web/` — Vite + React front end.

## Setup

```bash
cd contracts-pkg && npm ci --legacy-peer-deps
cd ../web && npm ci --legacy-peer-deps
```

## Checks before a pull request

```bash
cd contracts-pkg && npx hardhat test   # contract tests
cd web && npm run build                # type check + production build
```

Both run in CI. Keep contract tests deterministic; the invariant tests use a fixed seed.

## Rules

- Change the Solidity ABI and `web/src/lib/abi.ts` in the same pull request. `AbiSync.test.ts` checks the two stay aligned.
- Add a test for every contract behavior change.
- Do not commit `.env`, private keys or real funds.
- Keep copy plain and short.
