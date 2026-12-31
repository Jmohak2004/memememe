# CreatorCoin

Meme coins for influencers where **holders get paid, not just the creator**. Runs on Ethereum Sepolia and Base Sepolia.

## Why it is different from pump-and-dump
| Mechanism | Effect |
|---|---|
| Bonding-curve market, no LP | Nothing to rug; always liquid; price is deterministic |
| 1% trade fee: 40% creator / **40% all holders** / 20% protocol | Every holder earns from volume, pro-rata, claimable any time |
| Creator 10% vests linearly (min 7 days) | Creator cannot dump day one; stays aligned |
| Early-sell penalty (10% decaying to 0 over 24h) | Flippers fund the holders who stay |
| 10% community allocation via Merkle airdrop | Creator rewards real subscribers |
| Creator chooses supply (1M–1T) and launch price | Full creator control, no pre-mine |

The creator still earns: 40% of all fees forever, plus appreciation on vested tokens.

## Layout
- `contracts-pkg/` Hardhat: `CreatorToken`, `CreatorTokenFactory`, tests, deploy script
- `web/` Vite + React + wagmi + RainbowKit (MetaMask, Coinbase, WalletConnect, Rainbow, Rabby, Phantom, Trust, Ledger, …)

## Run
```bash
cd contracts-pkg && npm i --legacy-peer-deps && npx hardhat test
cp .env.example .env   # add a funded testnet key
npm run deploy:sepolia && npm run deploy:base-sepolia   # writes deployments.json
cd ../web && cp .env.example .env   # paste factory addresses + WalletConnect project id
npm i --legacy-peer-deps && npm run dev
```
Faucets: Sepolia (Google Cloud / Alchemy), Base Sepolia (Coinbase CDP / Alchemy); links shown in-app.

## Configuration
`contracts-pkg/.env`
| Variable | Used by | Meaning |
|---|---|---|
| `DEPLOYER_PRIVATE_KEY` | deploy, verify | Testnet key. Never commit it. |
| `TREASURY_ADDRESS` | deploy | Protocol fee recipient. Defaults to the deployer. |
| `SEPOLIA_RPC_URL` | deploy | Optional custom Sepolia RPC. |
| `BASE_SEPOLIA_RPC_URL` | deploy | Optional custom Base Sepolia RPC. |
| `ETHERSCAN_API_KEY` | verify | One Etherscan key for both explorers. |
| `REPORT_GAS` | tests | Set to `true` to print a gas report. |

`web/.env`
| Variable | Meaning |
|---|---|
| `VITE_FACTORY_SEPOLIA` | Factory address on Ethereum Sepolia. |
| `VITE_FACTORY_BASE_SEPOLIA` | Factory address on Base Sepolia. |
| `VITE_FACTORY_LOCAL` | Factory address on local Hardhat (chain 31337). |
| `VITE_ENABLE_LOCAL` | Set to `true` to add the local Hardhat chain. |
| `VITE_WALLETCONNECT_PROJECT_ID` | WalletConnect cloud project id. |
| `VITE_PINATA_JWT` | Pinata key for airdrop list pinning. Optional. Exposed to the browser. |

Malformed factory addresses are ignored and treated as not configured.

## Local end-to-end testing (no keys needed)
```bash
cd contracts-pkg && npx hardhat node                                   # terminal 1
cd contracts-pkg && npx hardhat run scripts/seed-local.ts --network localhost   # terminal 2, prints factory address
cd web && VITE_ENABLE_LOCAL=true VITE_FACTORY_LOCAL=<factory> npm run dev        # terminal 3
```
Add the Hardhat network (RPC http://127.0.0.1:8545, chain 31337) to MetaMask and import a Hardhat test account.

## Testing
```bash
cd contracts-pkg && npx hardhat test        # unit, edge-case and randomised invariant tests
cd contracts-pkg && npm run coverage        # solidity-coverage report
cd contracts-pkg && npm run test:gas        # gas report (REPORT_GAS=true)
cd web && npm run build                     # tsc --noEmit + production build
```
CI runs the contract tests and the web build on every push and pull request.

## Pages
Explore (search by name/ticker/address, sort by newest, most paid out, most launched, price) · Launch (build-your-coin) · Top (leaderboards) · My Stash (claim-all, plus a ⭐ watchlist stored in your browser) · Token (trade, chart, activity, top holders, crew card, creator console, ☆ watch).

## Known limits (testnet-grade, unaudited)
- Early-sell penalty keys off a per-wallet buy clock that follows transfers (balance-weighted blend), so moving tokens to a fresh wallet does not dodge it. Buying again resets the whole wallet's clock, and a user can still blend fresh tokens with old ones they hold elsewhere.
- Curve never "graduates" to a DEX; it is the permanent market.
- Airdrop tree JSON is shared off-chain (stored in creator's browser); a backend/IPFS pin is a next step.
- The mascot is Among-Us-*inspired*; replace it with your own art before any commercial launch.
- Not audited. Do not use real funds.
