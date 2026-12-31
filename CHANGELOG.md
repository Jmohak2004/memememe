# Changelog

## Unreleased

### Contracts

- Reject a zero treasury address in the factory constructor.
- Reject a zero airdrop root and zero-amount airdrop claims.
- Cap metadata URI length at 512 bytes on creation and on updates.
- Emit `CreatorFeesClaimed` and `ProtocolFeesClaimed` events.
- Add `CreatorTokenLens.factoryInfo` and `tokensInfo` batch readers.
- Add paginated `CreatorTokenFactory.getTokensByCreator` view.
- Add tests for `quoteBuy` at the curve cap and for the new guards.

### Web

- Ignore malformed factory addresses in env config.
- Show the network guard when a chain has no factory configured.
- Share one percent formatter and show `<0.01` for tiny balances.
- Validate token route params and airdrop lists before use.
- Use exact amounts for sell percentage buttons.
- Disable launch until the launch fee is loaded.
- Stabilise leaderboard sorting and centre flat price charts.
- Time out IPFS pinning and validate the returned hash.
- Add clipboard fallback, progress bar ARIA, keyboard-friendly colour swatches, scroll-to-top on route change and reduced-motion styles.
- Log caught UI errors to the console.
- Add page description and social meta tags.

### Repo and CI

- Add `.editorconfig`, `.nvmrc`, Dependabot config, CI concurrency and timeouts, and this changelog.
- Add extra contract scripts: local node, local seed, coverage and gas report.
