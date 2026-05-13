# Multisig Anchor Workspace

This workspace contains the Solana multisig backend.

## Program

| Program  | Path                 | Program id                                     |
| -------- | -------------------- | ---------------------------------------------- |
| multisig | `programs/multisig/` | `AR5c5HudxwhY51nGmZSZqvkaBcfwcmo2rDMEnuSSung3` |

## Instructions

- `create_multisig` initializes a multisig PDA from a creator, seed, owner list, and threshold.
- `create_proposal` stores the target program id, account metas, and instruction data.
- `approve` records one owner approval.
- `execute` checks threshold approval and invokes the stored instruction with the multisig PDA as signer when required.

## Build

From the repository root:

```shell
npm run anchor-build
```

Or from this directory:

```shell
anchor build
```

## Deploy

```shell
anchor build
anchor keys sync
anchor build
anchor deploy
```

`anchor keys sync` keeps `Anchor.toml` and the program `declare_id!` aligned with the generated deploy keypair.

## Tests

From the repository root:

```shell
npm run anchor-test
```

The multisig program currently builds successfully, but dedicated test coverage has not been added yet.

## Account Limits

- Maximum owners: `16`
- Maximum proposal accounts: `32`
- Maximum instruction data size: `1024` bytes
