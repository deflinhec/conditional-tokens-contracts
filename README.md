# Polymarket ConditionalTokens - Hardhat Project

This project demonstrates deploying and interacting with Polymarket's ConditionalTokens contract on a local Hardhat network.

## Overview

The ConditionalTokens contract is the core contract used by Polymarket for prediction markets. This is a local development/testing setup that allows you to:

- Deploy the ConditionalTokens contract locally
- Interact with key functions like `prepareCondition`, `reportPayouts`, `splitPosition`, etc.
- Test prediction market workflows in a local environment

## Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn

## Setup

### 1. Install Dependencies

```bash
npm install
```

This will install all required dependencies including:
- Hardhat and TypeScript tooling
- Solidity compiler and development tools

## Usage

### Start Local Hardhat Node

In one terminal, start the local Hardhat network:

```bash
npm run dev:node
```

This will start a local blockchain at `http://127.0.0.1:8545` with 20 pre-funded test accounts.

### Compile Contracts

In a new terminal:

```bash
npm run build
```

This compiles the flattened ConditionalTokens contract using Solidity 0.5.17.

### Deploy to Local Network

Deploy the contract to your local network:

```bash
npm run deploy:local
```

This will:
- Deploy the ConditionalTokens contract (no constructor arguments needed)
- Save the deployment address to `deployed/localhost.json`
- Display the contract address and gas used

### Interact with the Contract

Run the interaction script:

```bash
npm run interact:local
```

This demonstrates:
- Preparing a condition (creating a prediction market question)
- Computing condition IDs off-chain
- Example of how to structure calls to the contract

### Check Condition Status

Inspect whether a condition exists, is pending, or resolved:

```bash
npm run status:local
```

The script lets you look up by condition ID or by question text and shows
outcome counts, payout data, and next actionable steps.

### Place a Bet (Split Positions)

Split collateral into ERC1155 outcome tokens to simulate placing a bet:

```bash
npm run bet:local
```

Follow the prompts to provide the condition ID, collateral token, amount, and
outcome count.

### Report Market Outcomes

Resolve a condition as the oracle once the result is known:

```bash
npm run report:local
```

You enter the original question text and payout numerators; the script derives
the condition ID and submits `reportPayouts` on-chain.

## Key ConditionalTokens Functions

### Core Functions

- **`prepareCondition(address oracle, bytes32 questionId, uint outcomeSlotCount)`**
  - Creates a new condition (prediction market question)
  - `oracle`: Address authorized to report the outcome
  - `questionId`: Unique identifier for the question
  - `outcomeSlotCount`: Number of possible outcomes (e.g., 2 for Yes/No)

- **`reportPayouts(bytes32 questionId, uint[] calldata payoutNumerators)`**
  - Oracle reports the outcome/resolution
  - `payoutNumerators`: Array defining payout distribution across outcomes

- **`splitPosition(IERC20 collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] partition, uint amount)`**
  - Splits collateral into conditional tokens representing different outcomes

- **`mergePositions(IERC20 collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] partition, uint amount)`**
  - Merges conditional tokens back into collateral

- **`redeemPositions(IERC20 collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] indexSets)`**
  - Redeems conditional tokens for collateral after condition is resolved

### Helper Functions

- **`getConditionId(address oracle, bytes32 questionId, uint outcomeSlotCount)`**
  - Computes the condition ID: `keccak256(abi.encodePacked(oracle, questionId, outcomeSlotCount))`

- **`getCollectionId(bytes32 parentCollectionId, bytes32 conditionId, uint indexSet)`**
  - Computes collection ID for a specific outcome combination

- **`getPositionId(IERC20 collateralToken, bytes32 collectionId)`**
  - Computes position ID (ERC1155 token ID)

## Project Structure

```
polymarket/
├── contracts/
│   └── ConditionalTokens.sol      # Flattened source from PolygonScan
├── scripts/
│   ├── deploy.ts                  # Deployment script
│   ├── interact.ts                # Create conditions interactively
│   ├── status.ts                  # Inspect condition status and payouts
│   ├── bet.ts                     # Split positions through prompts
│   └── report.ts                  # Oracle reporting helper
├── deployed/
│   └── localhost.json             # Deployed contract addresses
├── hardhat.config.ts              # Hardhat configuration (Solidity 0.5.17)
├── tsconfig.json                  # TypeScript configuration
├── package.json                   # Dependencies and scripts
├── QUICKSTART.md                  # Quick start guide
└── README.md                      # This file
```

## Configuration

### Network Configuration

The `hardhat.config.ts` file is configured for:
- **Solidity Version:** 0.5.17
- **Optimizer:** Enabled with 200 runs
- **Hardhat Network:** chainId 31337

### Dependencies

- **@nomicfoundation/hardhat-toolbox:** Complete Hardhat development environment
- **TypeScript:** Full type safety for deployment and interaction scripts

## Development Notes

### Solidity 0.5.17

This contract uses Solidity 0.5.17 which has some differences from modern versions:

- Different error handling patterns (no custom errors)
- Uses `address` type instead of `address payable` in some cases
- Constructor visibility (`public`, `internal`) required

### Gas Considerations

The ConditionalTokens contract can be gas-intensive for complex operations like:
- Splitting positions with many outcomes
- Merging complex position trees
- Redeeming after resolution

Always test gas costs before mainnet deployment.

### Testing Best Practices

1. **Condition Preparation:** Always use unique `questionId` values
2. **Oracle Role:** The oracle address has critical authority to report outcomes
3. **Collateral Tokens:** Use ERC20 tokens as collateral (not native ETH)
4. **Position Tokens:** Positions are ERC1155 tokens that can be traded

### Scripts Reference

- `npm run dev:node` – start a persistent localhost Hardhat network
- `npm run deploy:local` – deploy and record the ConditionalTokens address
- `npm run interact:local` – prepare new conditions via guided prompts
- `npm run status:local` – confirm condition existence, status, and payouts
- `npm run bet:local` – mint outcome tokens by splitting collateral
- `npm run report:local` – resolve markets by reporting payouts
- `npm test` – execute the comprehensive Hardhat test suite

## Example Workflow

```typescript
// 1. Prepare a condition
const tx1 = await ctf.prepareCondition(oracleAddress, questionId, 2);

// 2. Split collateral into outcome tokens
const tx2 = await ctf.splitPosition(
  collateralToken,
  parentCollectionId,
  conditionId,
  [1, 2], // partition
  amount
);

// 3. Oracle reports outcome
const tx3 = await ctf.reportPayouts(questionId, [1, 0]); // Outcome 0 wins

// 4. Redeem winning positions
const tx4 = await ctf.redeemPositions(
  collateralToken,
  parentCollectionId,
  conditionId,
  [1] // indexSet for outcome 0
);
```

## Resources

- **PolygonScan Contract:** https://polygonscan.com/address/0x4D97DCd97eC945f40cF65F87097ACe5EA0476045
- **Gnosis Conditional Tokens:** https://github.com/gnosis/conditional-tokens-contracts
- **Polymarket Documentation:** https://docs.polymarket.com/
- **Hardhat Documentation:** https://hardhat.org/docs

## Troubleshooting

### "Contract not found" Error

Make sure you've:
1. Run `npm install` to install all dependencies
2. Run `npm run build` to compile the contract
3. Verify the ConditionalTokens.sol file is present in `contracts/`

### Compilation Errors

The flattened contract uses various Solidity pragma versions internally.
The project is configured with Solidity 0.5.17 which satisfies all requirements.

### "Cannot read property 'getAddress'" Error

Update to a recent version of ethers and Hardhat that supports the `getAddress()` method.

## License

This project is for educational and development purposes. The ConditionalTokens contract is licensed under LGPL-3.0.

## Disclaimer

⚠️ **This is a local deployment for development/testing only.** Do not use this setup for production or real funds without proper security audits and testing.
