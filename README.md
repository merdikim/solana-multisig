# multisig-solana

Solana multisig project with a Next.js frontend scaffold and an Anchor backend.

The active on-chain program is `multisig`, an Anchor program that lets a set of owners create proposals, collect approvals, and execute approved instructions through a multisig PDA.

## Getting Started

```shell
npm install
npm run anchor-build
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the local app.

## What's Included

- **Anchor multisig backend** with owner sets, thresholds, proposal accounts, approvals, and CPI execution
- **PDA signing** so approved proposals can execute instructions that require the multisig authority
- **Wallet-standard frontend scaffold** for wallet discovery and connection
- **Cluster switching** for devnet, testnet, mainnet, and localnet
- **Balance display and transaction helpers** built on `@solana/kit`
- **Tailwind CSS v4** with light/dark mode support

## Stack

| Layer         | Technology                       |
| ------------- | -------------------------------- |
| Frontend      | Next.js 16, React 19, TypeScript |
| Styling       | Tailwind CSS v4                  |
| Solana Client | `@solana/kit`, wallet-standard   |
| Program       | Anchor 0.32.1, Rust              |

## Project Structure

```text
├── app/                         # Next.js application scaffold
│   ├── components/              # UI components and providers
│   ├── generated/               # Generated program clients
│   └── lib/                     # Solana client, wallet, hooks, utilities
├── anchor/                      # Anchor workspace
│   ├── Anchor.toml              # Program registration and provider config
│   ├── Cargo.toml               # Rust workspace config
│   └── programs/multisig/       # Multisig program source
└── codama.json                  # Codama client generation config
```

## Multisig Program

Program id:

```text
AR5c5HudxwhY51nGmZSZqvkaBcfwcmo2rDMEnuSSung3
```

Main instructions:

- `create_multisig(seed, owners, threshold)` creates a multisig PDA with up to 16 unique owners.
- `create_proposal(proposal_id, program_id, accounts, data)` stores a target instruction for owner approval.
- `approve()` records an owner approval and prevents duplicate approvals.
- `execute()` checks the threshold, validates remaining accounts, and invokes the target program.

Current program limits:

- Maximum owners: `16`
- Maximum proposal accounts: `32`
- Maximum instruction data size: `1024` bytes

## Local Development

Build the Anchor workspace:

```shell
npm run anchor-build
```

Run the frontend:

```shell
npm run dev
```

To test against localnet:

```shell
solana-test-validator
```

In another terminal:

```shell
solana config set --url localhost
cd anchor
anchor build
anchor deploy
```

Then switch the app to localnet from the cluster selector.

## Deploy

Prerequisites:

- Rust
- Solana CLI
- Anchor CLI
- A funded Solana keypair for the target cluster

Deploy to the configured cluster:

```shell
cd anchor
anchor build
anchor keys sync
anchor build
anchor deploy
```

If the program id changes, commit the updated `declare_id!` in `anchor/programs/multisig/src/lib.rs` and the matching entry in `anchor/Anchor.toml`.

## Testing

Run the Anchor test command:

```shell
npm run anchor-test
```

There are currently no dedicated multisig tests checked in. Add tests under `anchor/programs/multisig/src/` or an Anchor TypeScript test suite before relying on this program in production.

## Regenerating Clients

After changing the program interface, rebuild the IDL and regenerate clients:

```shell
npm run setup
```

This runs the Anchor build and Codama client generation.

## Learn More

- [Solana Docs](https://solana.com/docs)
- [Anchor Docs](https://www.anchor-lang.com/docs/introduction)
- [Deploying Programs](https://solana.com/docs/programs/deploying)
- [@solana/kit](https://github.com/anza-xyz/kit)
- [Codama](https://github.com/codama-idl/codama)
