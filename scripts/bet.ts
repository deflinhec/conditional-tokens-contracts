import { readFileSync, existsSync } from "fs";
import { ethers } from "hardhat";
import path from "path";
import prompt from "prompt";

async function main() {
  console.log("💰 Place a Bet on Prediction Market\n");
  
  const [signer] = await ethers.getSigners();
  console.log("👤 Using account:", signer.address);

  const network = process.env.HARDHAT_NETWORK || "hardhat";

  // Read deployed contract address
  const deployedPath = path.join(process.cwd(), "deployed", `${network}.json`);
  
  if (!existsSync(deployedPath)) {
    throw new Error(
      `❌ Deployment file not found at ${deployedPath}. ` +
      "Please run 'npm run deploy:local' first."
    );
  }

  const deployed = JSON.parse(readFileSync(deployedPath, "utf8"));
  const contractAddress = deployed.ConditionalTokens as string;

  console.log("📝 Contract address:", contractAddress);
  
  const conditionalTokens = await ethers.getContractAt(
    "ConditionalTokens",
    contractAddress
  );

  console.log("\n" + "=".repeat(60));
  console.log("🎲 SPLIT POSITION (PLACE BET)");
  console.log("=".repeat(60) + "\n");

  // Setup prompt
  prompt.start();
  prompt.message = "";
  prompt.delimiter = "";

  // Get condition details
  const answers = await prompt.get([
    {
      name: 'conditionId',
      description: '🎯 Enter Condition ID (from interact.ts output)',
      type: 'string',
      required: true
    },
    {
      name: 'collateralToken',
      description: '💎 Collateral token address (ERC20)',
      type: 'string',
      required: true,
      default: '0x0000000000000000000000000000000000000000'
    },
    {
      name: 'amount',
      description: '💵 Amount to bet (in wei, e.g., 1000000000000000000 = 1 ETH)',
      type: 'string',
      required: true,
      default: '1000000000000000000'
    },
    {
      name: 'outcomeCount',
      description: '🔢 Number of outcomes for this condition',
      type: 'number',
      required: true,
      default: '2'
    }
  ]);

  const conditionId = answers.conditionId.toString();
  const collateralToken = answers.collateralToken.toString();
  const amount = answers.amount.toString();
  const outcomeCount = parseInt(answers.outcomeCount.toString());

  // Validate addresses
  if (!ethers.isAddress(collateralToken)) {
    throw new Error('Invalid collateral token address');
  }

  // Build partition (all outcomes)
  const partition: number[] = [];
  for (let i = 0; i < outcomeCount; i++) {
    partition.push(1 << i); // Each outcome as individual bit
  }

  console.log("\n" + "=".repeat(60));
  console.log("📋 BET DETAILS");
  console.log("=".repeat(60));
  console.log("🎯 Condition ID:", conditionId);
  console.log("💎 Collateral Token:", collateralToken);
  console.log("💵 Amount:", ethers.formatEther(amount), "ETH");
  console.log("🔢 Outcomes:", outcomeCount);
  console.log("📊 Partition:", partition.map(p => `0b${p.toString(2)}`).join(', '));
  console.log("📝 Parent Collection:", "0x" + "0".repeat(64));

  // Confirm before executing
  const confirm = await prompt.get([{
    name: 'execute',
    description: '\n✅ Split this position? (yes/no)',
    type: 'string',
    required: true,
    default: 'yes'
  }]);

  if (confirm.execute.toString().toLowerCase() !== 'yes' && 
      confirm.execute.toString().toLowerCase() !== 'y') {
    console.log("\n⏭️  Skipped position split");
    return;
  }

  try {
    console.log("\n⏳ Splitting position on-chain...");

    const parentCollectionId = ethers.ZeroHash; // bytes32(0) for base collateral
    
    const tx = await conditionalTokens.splitPosition(
      collateralToken,
      parentCollectionId,
      conditionId,
      partition,
      amount
    );
    
    const receipt = await tx.wait();
    console.log("\n✅ Position split successfully!");
    console.log("📝 Transaction hash:", receipt?.hash);
    console.log("⛽ Gas used:", receipt?.gasUsed.toString());
    
    console.log("\n" + "=".repeat(60));
    console.log("💡 WHAT HAPPENED");
    console.log("=".repeat(60));
    console.log(`\n✅ You now hold ${outcomeCount} different ERC1155 outcome tokens!`);
    console.log("📦 Each token represents a position on one outcome.");
    console.log("\n💡 Next Steps:");
    console.log("   • Trade your outcome tokens");
    console.log("   • Wait for oracle to report result");
    console.log("   • Redeem winning positions after resolution");
    
  } catch (error: any) {
    console.error("\n❌ Error splitting position:", error?.message || error);
    console.log("\n💡 Common Issues:");
    console.log("   • Make sure the condition exists (run interact.ts first)");
    console.log("   • Ensure you have approved the collateral token");
    console.log("   • Check you have enough collateral balance");
    throw error;
  }

  console.log("\n" + "=".repeat(60));
  console.log("✅ BET PLACEMENT COMPLETE!");
  console.log("=".repeat(60) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Bet failed:", error);
    process.exit(1);
  });

