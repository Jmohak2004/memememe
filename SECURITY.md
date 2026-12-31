# Security notes

**Status: unaudited, testnet only.** Do not deposit real funds.

## Trust model
- No owner can mint, pause, upgrade or drain a `CreatorToken`. The factory owner can only change the treasury and launch fee for *future* launches.
- Creator tokens (10%) cannot be minted up-front; they unlock linearly (min 7 days) via `claimVested`.
- Protocol fees are pull-based to the treasury address fixed at token creation.

## Invariants (tested in `contracts-pkg/test/Invariants.test.ts`)
- Contract ETH balance >= curve reserve + creator fees + protocol fees + all unclaimed holder dividends (within dust).
- Every buy and sell is bounded by user-supplied slippage limits.

## Input guards
- The factory rejects a zero treasury address at deploy time.
- Name is 1–48 bytes, symbol is 1–12 bytes, metadata URI is at most 512 bytes.
- Supply is 1M–1T tokens, starting virtual ETH is 0.01–1,000, vesting is at least 7 days.
- Airdrop roots must be non-zero and can be set only once; zero-amount claims revert.
- Fee claims emit `CreatorFeesClaimed` and `ProtocolFeesClaimed` for off-chain accounting.

## Known risks
- **Penalty blending:** the early-sell clock follows transfers as a balance-weighted average, so a fresh wallet inherits the sender's clock. Someone can still dilute it by sending fresh tokens to a wallet that holds a large old balance (they pay the blended penalty, not the full one).
- **Creator can be a contract** that reverts on ETH receipt; this only blocks its own fee claims.
- **Airdrop root is one-shot**: a wrong root cannot be corrected. Verify the list before publishing.
- **Dividend rounding** leaves at most dust in the contract.
- **Hand-written web ABI** is checked against the compiled contracts by `AbiSync.test.ts`.
- **`VITE_PINATA_JWT` is exposed to browsers.** Use a scoped key or a server proxy in production.
- Metadata URI is creator-controlled text; the UI does not render it as HTML.

## Before mainnet
Independent audit, fuzzing with Foundry/Echidna, a real indexer instead of RPC log scans, and legal review (token launches can be regulated securities activity in some jurisdictions).

Report issues privately to the repository owner.
