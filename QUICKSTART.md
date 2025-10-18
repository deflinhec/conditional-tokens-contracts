# Quick Start Guide

## Setup & Run (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Local Blockchain (Terminal 1)
```bash
npm run dev:node
```
Leave this running. You'll see 20 accounts with 10,000 ETH each.

### 3. Compile & Deploy (Terminal 2)
```bash
# Compile the contract
npm run build

# Deploy to local network
npm run deploy:local
```

You should see output like:
```
Deploying contracts with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
ConditionalTokens deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 4. Interact with the Contract
```bash
npm run interact:local
```

This will:
- Prepare a sample condition (prediction market question)
- Show how to compute condition IDs off-chain
- Demonstrate basic interactions

### 5. Check Condition Status
```bash
npm run status:local
```
Look up by condition ID or question text to confirm the market exists and see
whether it is pending or resolved.

### 6. Place a Bet (Split Positions)
```bash
npm run bet:local
```
Split collateral into outcome tokens by following the on-screen prompts.

### 7. Report Outcomes
```bash
npm run report:local
```
Act as the oracle to resolve the market using the original question text and a
payout distribution.

## What's Included

✅ **ConditionalTokens Contract** - Flattened source from PolygonScan (1,481 lines)  
✅ **Solidity 0.5.17** - Configured and ready to compile  
✅ **Deploy Script** - Automatic deployment with address saving  
✅ **Interactive Scripts** - Create conditions, check status, place bets, report
results  
✅ **TypeScript Support** - Full type safety with Hardhat  

## Key Contract Functions

### Prepare a Condition
```typescript
await ctf.prepareCondition(oracleAddress, questionId, outcomeSlotCount);
```

### Split Position
```typescript
await ctf.splitPosition(collateralToken, parentCollectionId, conditionId, partition, amount);
```

### Report Outcome (Oracle)
```typescript
await ctf.reportPayouts(questionId, [1, 0]); // Outcome 0 wins
```

### Redeem Winnings
```typescript
await ctf.redeemPositions(collateralToken, parentCollectionId, conditionId, indexSets);
```

## Project Structure
```
polymarket/
├── contracts/ConditionalTokens.sol    # Flattened contract (1,481 lines)
├── scripts/
│   ├── deploy.ts                      # Deployment script
│   ├── interact.ts                    # Create conditions
│   ├── status.ts                      # Check condition details
│   ├── bet.ts                         # Split collateral via prompts
│   └── report.ts                      # Oracle reporting helper
├── deployed/localhost.json            # Deployed addresses (created on deploy)
├── hardhat.config.ts                  # Hardhat configuration
├── package.json                       # Dependencies and scripts
└── README.md                          # Full documentation
```

## Troubleshooting

**"Cannot find module"** → Run `npm install`  
**"Contract not found"** → Make sure you've compiled with `npm run build`  
**"Connection refused"** → Start the local node with `npm run dev:node`  
**"Nonce too high"** → Restart the local node (it resets the blockchain)

## Next Steps

1. **Read the README.md** for comprehensive documentation
2. **Explore `scripts/interact.ts`** to see more examples
3. **Use `npm run status:local` and `npm run bet:local`** to simulate the full
prediction market lifecycle
4. **Modify the scripts** to test your own scenarios
5. **Check `contracts/ConditionalTokens.sol`** to understand the contract implementation

## Resources

- [Gnosis Conditional Tokens Docs](https://docs.gnosis.io/conditionaltokens/)
- [Polymarket Docs](https://docs.polymarket.com/)
- [Hardhat Docs](https://hardhat.org/docs)

---

**Ready to deploy?** Just run the three commands above! 🚀
