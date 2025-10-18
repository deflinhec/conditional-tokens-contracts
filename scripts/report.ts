import { readFileSync, existsSync } from "fs";
import { ethers } from "hardhat";
import path from "path";
import prompt from "prompt";

async function main() {
  console.log("🔮 Oracle: Report Prediction Market Outcome\n");
  
  const [signer] = await ethers.getSigners();
  console.log("👤 Using account (Oracle):", signer.address);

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
  console.log("📊 REPORT PREDICTION MARKET OUTCOME");
  console.log("=".repeat(60) + "\n");

  console.log("⚠️  IMPORTANT: Only the oracle can report outcomes!");
  console.log("   The oracle address must match the one used when creating the condition.\n");

  // Setup prompt
  prompt.start();
  prompt.message = "";
  prompt.delimiter = "";

  // Get question and outcome details
  const answers = await prompt.get([
    {
      name: 'question',
      description: '❓ Enter the EXACT question text used when creating the condition',
      type: 'string',
      required: true
    },
    {
      name: 'outcomeCount',
      description: '🔢 Number of outcomes (must match condition)',
      type: 'number',
      required: true,
      default: '2'
    }
  ]);

  const question = answers.question.toString();
  const outcomeCount = parseInt(answers.outcomeCount.toString());
  
  // Generate questionId from question text (must match original)
  const questionId = ethers.keccak256(ethers.toUtf8Bytes(question));

  console.log("\n📋 Condition Info:");
  console.log("   Question ID:", questionId);
  console.log("   Oracle (you):", signer.address);

  // Calculate conditionId
  const conditionId = ethers.keccak256(
    ethers.AbiCoder.defaultAbiCoder().encode(
      ["address", "bytes32", "uint256"],
      [signer.address, questionId, outcomeCount]
    )
  );
  console.log("   Condition ID:", conditionId);

  // Get payout numerators for each outcome
  console.log("\n" + "=".repeat(60));
  console.log("💰 ENTER PAYOUT DISTRIBUTION");
  console.log("=".repeat(60));
  console.log("\nFor each outcome, enter the payout weight (numerator).");
  console.log("Examples:");
  console.log("  • Binary (Yes/No): [1, 0] means 'Yes' won");
  console.log("  • Binary (Yes/No): [0, 1] means 'No' won");
  console.log("  • 3-way: [1, 0, 0] means outcome 0 won");
  console.log("  • Tie: [1, 1, 0] means outcomes 0 and 1 tie\n");

  const payouts: number[] = [];
  
  for (let i = 0; i < outcomeCount; i++) {
    const payoutAnswer = await prompt.get([{
      name: 'payout',
      description: `💵 Payout weight for Outcome ${i}`,
      type: 'number',
      required: true,
      default: i === 0 ? '1' : '0' // Default: first outcome wins
    }]);
    payouts.push(parseInt(payoutAnswer.payout.toString()));
  }

  // Validate payouts
  const totalPayout = payouts.reduce((sum, p) => sum + p, 0);
  if (totalPayout === 0) {
    throw new Error('❌ Total payout cannot be zero! At least one outcome must win.');
  }

  console.log("\n" + "=".repeat(60));
  console.log("📋 RESOLUTION SUMMARY");
  console.log("=".repeat(60));
  console.log("❓ Question:", question);
  console.log("🔮 Oracle:", signer.address);
  console.log("💰 Payouts:", payouts.join(', '));
  console.log("📊 Total Weight:", totalPayout);
  
  // Show which outcomes won
  console.log("\n🏆 Winning Outcome(s):");
  payouts.forEach((payout, index) => {
    if (payout > 0) {
      const percentage = ((payout / totalPayout) * 100).toFixed(2);
      console.log(`   Outcome ${index}: ${percentage}% payout`);
    }
  });

  // Confirm before executing
  const confirm = await prompt.get([{
    name: 'execute',
    description: '\n⚠️  Report this outcome on-chain? (IRREVERSIBLE!) (yes/no)',
    type: 'string',
    required: true,
    default: 'no'
  }]);

  if (confirm.execute.toString().toLowerCase() !== 'yes' && 
      confirm.execute.toString().toLowerCase() !== 'y') {
    console.log("\n⏭️  Skipped outcome reporting");
    return;
  }

  try {
    console.log("\n⏳ Reporting outcome on-chain...");
    
    const tx = await conditionalTokens.reportPayouts(
      questionId,
      payouts
    );
    
    const receipt = await tx.wait();
    console.log("\n✅ Outcome reported successfully!");
    console.log("📝 Transaction hash:", receipt?.hash);
    console.log("⛽ Gas used:", receipt?.gasUsed.toString());
    
    console.log("\n" + "=".repeat(60));
    console.log("💡 WHAT HAPPENED");
    console.log("=".repeat(60));
    console.log("\n✅ The condition has been resolved!");
    console.log("💰 Users can now redeem their winning positions.");
    console.log("\n📊 Payout Distribution:");
    payouts.forEach((payout, index) => {
      const percentage = ((payout / totalPayout) * 100).toFixed(2);
      console.log(`   Outcome ${index}: ${percentage}% of collateral`);
    });
    
    console.log("\n💡 Next Steps:");
    console.log("   • Users with winning positions can call redeemPositions()");
    console.log("   • Users with losing positions get nothing");
    console.log("   • The condition is now permanently resolved");
    
  } catch (error: any) {
    console.error("\n❌ Error reporting outcome:", error?.message || error);
    console.log("\n💡 Common Issues:");
    console.log("   • You must be the oracle (address used when creating condition)");
    console.log("   • The condition must exist and not already be resolved");
    console.log("   • Question ID must exactly match the original question");
    console.log("   • Outcome count must match the condition");
    throw error;
  }

  console.log("\n" + "=".repeat(60));
  console.log("✅ OUTCOME REPORTING COMPLETE!");
  console.log("=".repeat(60) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Reporting failed:", error);
    process.exit(1);
  });

