use anchor_lang::prelude::*;
use anchor_lang::solana_program::{
    instruction::{AccountMeta, Instruction},
    program::invoke_signed,
};

declare_id!("AR5c5HudxwhY51nGmZSZqvkaBcfwcmo2rDMEnuSSung3");

const MAX_OWNERS: usize = 16;
const MAX_PROPOSAL_ACCOUNTS: usize = 32;
const MAX_INSTRUCTION_DATA_LEN: usize = 1_024;

#[program]
pub mod multisig {
    use super::*;

    pub fn create_multisig(
        ctx: Context<CreateMultisig>,
        seed: u64,
        owners: Vec<Pubkey>,
        threshold: u8,
    ) -> Result<()> {
        require!(!owners.is_empty(), MultisigError::NoOwners);
        require!(owners.len() <= MAX_OWNERS, MultisigError::TooManyOwners);
        require!(threshold > 0, MultisigError::InvalidThreshold);
        require!(
            usize::from(threshold) <= owners.len(),
            MultisigError::InvalidThreshold
        );

        let owner_count = owners.len();
        let mut sorted_owners = owners;
        sorted_owners.sort();
        sorted_owners.dedup();
        require!(
            sorted_owners.len() == owner_count,
            MultisigError::DuplicateOwner
        );

        let multisig = &mut ctx.accounts.multisig;
        multisig.creator = ctx.accounts.creator.key();
        multisig.seed = seed;
        multisig.owners = sorted_owners;
        multisig.threshold = threshold;
        multisig.nonce = 0;
        multisig.bump = ctx.bumps.multisig;

        Ok(())
    }

    pub fn create_proposal(
        ctx: Context<CreateProposal>,
        proposal_id: u64,
        program_id: Pubkey,
        accounts: Vec<ProposalAccount>,
        data: Vec<u8>,
    ) -> Result<()> {
        let multisig = &mut ctx.accounts.multisig;
        require_owner(multisig, &ctx.accounts.proposer.key())?;
        require!(
            proposal_id == multisig.nonce,
            MultisigError::InvalidProposalId
        );
        require!(
            accounts.len() <= MAX_PROPOSAL_ACCOUNTS,
            MultisigError::TooManyProposalAccounts
        );
        require!(
            data.len() <= MAX_INSTRUCTION_DATA_LEN,
            MultisigError::InstructionDataTooLarge
        );

        let proposal = &mut ctx.accounts.proposal;
        proposal.multisig = multisig.key();
        proposal.proposer = ctx.accounts.proposer.key();
        proposal.proposal_id = proposal_id;
        proposal.program_id = program_id;
        proposal.accounts = accounts;
        proposal.data = data;
        proposal.approvals = vec![ctx.accounts.proposer.key()];
        proposal.executed = false;
        proposal.bump = ctx.bumps.proposal;

        multisig.nonce = multisig
            .nonce
            .checked_add(1)
            .ok_or(MultisigError::MathOverflow)?;

        Ok(())
    }

    pub fn approve(ctx: Context<Approve>) -> Result<()> {
        let multisig = &ctx.accounts.multisig;
        let proposal = &mut ctx.accounts.proposal;
        let owner = ctx.accounts.owner.key();

        require_owner(multisig, &owner)?;
        require!(!proposal.executed, MultisigError::ProposalAlreadyExecuted);
        require!(
            !proposal.approvals.contains(&owner),
            MultisigError::AlreadyApproved
        );

        proposal.approvals.push(owner);

        Ok(())
    }

    pub fn execute<'info>(ctx: Context<'_, '_, '_, 'info, Execute<'info>>) -> Result<()> {
        let multisig = &ctx.accounts.multisig;
        let proposal = &mut ctx.accounts.proposal;

        require!(!proposal.executed, MultisigError::ProposalAlreadyExecuted);
        require!(
            proposal.approvals.len() >= usize::from(multisig.threshold),
            MultisigError::NotEnoughApprovals
        );
        require_keys_eq!(
            ctx.accounts.target_program.key(),
            proposal.program_id,
            MultisigError::InvalidTargetProgram
        );
        require!(
            ctx.remaining_accounts.len() == proposal.accounts.len(),
            MultisigError::InvalidRemainingAccounts
        );

        let mut metas = Vec::with_capacity(proposal.accounts.len());
        for (expected, provided) in proposal.accounts.iter().zip(ctx.remaining_accounts.iter()) {
            require_keys_eq!(
                provided.key(),
                expected.pubkey,
                MultisigError::InvalidRemainingAccounts
            );

            let is_signer = expected.is_signer && expected.pubkey == multisig.key();
            if expected.is_writable {
                metas.push(AccountMeta::new(expected.pubkey, is_signer));
            } else {
                metas.push(AccountMeta::new_readonly(expected.pubkey, is_signer));
            }
        }

        let ix = Instruction {
            program_id: proposal.program_id,
            accounts: metas,
            data: proposal.data.clone(),
        };

        let seed_bytes = multisig.seed.to_le_bytes();
        let signer_seeds: &[&[&[u8]]] = &[&[
            b"multisig",
            multisig.creator.as_ref(),
            seed_bytes.as_ref(),
            &[multisig.bump],
        ]];

        let mut account_infos = ctx.remaining_accounts.to_vec();
        account_infos.push(ctx.accounts.target_program.to_account_info());
        invoke_signed(&ix, &account_infos, signer_seeds)?;

        proposal.executed = true;

        Ok(())
    }
}

#[derive(Accounts)]
#[instruction(seed: u64)]
pub struct CreateMultisig<'info> {
    #[account(mut)]
    pub creator: Signer<'info>,
    #[account(
        init,
        payer = creator,
        space = Multisig::space(MAX_OWNERS),
        seeds = [b"multisig", creator.key().as_ref(), &seed.to_le_bytes()],
        bump
    )]
    pub multisig: Account<'info, Multisig>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
#[instruction(proposal_id: u64, program_id: Pubkey, accounts: Vec<ProposalAccount>, data: Vec<u8>)]
pub struct CreateProposal<'info> {
    #[account(mut)]
    pub proposer: Signer<'info>,
    #[account(mut)]
    pub multisig: Account<'info, Multisig>,
    #[account(
        init,
        payer = proposer,
        space = Proposal::space(MAX_PROPOSAL_ACCOUNTS, MAX_INSTRUCTION_DATA_LEN),
        seeds = [b"proposal", multisig.key().as_ref(), &proposal_id.to_le_bytes()],
        bump
    )]
    pub proposal: Account<'info, Proposal>,
    pub system_program: Program<'info, System>,
}

#[derive(Accounts)]
pub struct Approve<'info> {
    pub owner: Signer<'info>,
    pub multisig: Account<'info, Multisig>,
    #[account(
        mut,
        has_one = multisig,
        seeds = [b"proposal", multisig.key().as_ref(), &proposal.proposal_id.to_le_bytes()],
        bump = proposal.bump
    )]
    pub proposal: Account<'info, Proposal>,
}

#[derive(Accounts)]
pub struct Execute<'info> {
    pub multisig: Account<'info, Multisig>,
    #[account(
        mut,
        has_one = multisig,
        seeds = [b"proposal", multisig.key().as_ref(), &proposal.proposal_id.to_le_bytes()],
        bump = proposal.bump
    )]
    pub proposal: Account<'info, Proposal>,
    /// CHECK: Checked against the proposal's stored target program id.
    pub target_program: UncheckedAccount<'info>,
}

#[account]
pub struct Multisig {
    pub creator: Pubkey,
    pub seed: u64,
    pub owners: Vec<Pubkey>,
    pub threshold: u8,
    pub nonce: u64,
    pub bump: u8,
}

impl Multisig {
    pub fn space(max_owners: usize) -> usize {
        8 + 32 + 8 + 4 + (32 * max_owners) + 1 + 8 + 1
    }
}

#[account]
pub struct Proposal {
    pub multisig: Pubkey,
    pub proposer: Pubkey,
    pub proposal_id: u64,
    pub program_id: Pubkey,
    pub accounts: Vec<ProposalAccount>,
    pub data: Vec<u8>,
    pub approvals: Vec<Pubkey>,
    pub executed: bool,
    pub bump: u8,
}

impl Proposal {
    pub fn space(max_accounts: usize, max_data_len: usize) -> usize {
        8 + 32
            + 32
            + 8
            + 32
            + 4
            + (ProposalAccount::SPACE * max_accounts)
            + 4
            + max_data_len
            + 4
            + (32 * MAX_OWNERS)
            + 1
            + 1
    }
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone, Debug, PartialEq, Eq)]
pub struct ProposalAccount {
    pub pubkey: Pubkey,
    pub is_signer: bool,
    pub is_writable: bool,
}

impl ProposalAccount {
    pub const SPACE: usize = 32 + 1 + 1;
}

fn require_owner(multisig: &Multisig, owner: &Pubkey) -> Result<()> {
    require!(
        multisig.owners.binary_search(owner).is_ok(),
        MultisigError::UnauthorizedOwner
    );
    Ok(())
}

#[error_code]
pub enum MultisigError {
    #[msg("At least one owner is required")]
    NoOwners,
    #[msg("Too many owners")]
    TooManyOwners,
    #[msg("Threshold must be greater than zero and no greater than the owner count")]
    InvalidThreshold,
    #[msg("Owners must be unique")]
    DuplicateOwner,
    #[msg("Signer is not a multisig owner")]
    UnauthorizedOwner,
    #[msg("Invalid proposal id")]
    InvalidProposalId,
    #[msg("Too many proposal accounts")]
    TooManyProposalAccounts,
    #[msg("Instruction data is too large")]
    InstructionDataTooLarge,
    #[msg("Proposal has already been executed")]
    ProposalAlreadyExecuted,
    #[msg("Owner has already approved this proposal")]
    AlreadyApproved,
    #[msg("Not enough approvals")]
    NotEnoughApprovals,
    #[msg("Invalid target program")]
    InvalidTargetProgram,
    #[msg("Remaining accounts do not match the proposal")]
    InvalidRemainingAccounts,
    #[msg("Math overflow")]
    MathOverflow,
}
