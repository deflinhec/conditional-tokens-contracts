import { readFileSync, existsSync } from "fs";
import { ethers } from "hardhat";
import path from "path";
import prompt from "prompt";

async function main() {
  console.log("🎮 ConditionalTokens Interactive Demo\n");
  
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
  console.log("🎯 PREPARE A NEW PREDICTION MARKET CONDITION");
  console.log("=".repeat(60) + "\n");

  // Setup prompt
  prompt.start();
  prompt.message = "";
  prompt.delimiter = "";

  // Ask for question details
  const answers = await prompt.get([
    {
      name: 'question',
      description: '❓ Enter your prediction market question',
      type: 'string',
      required: true,
      default: 'Will ETH price be above $3000 by end of 2025?'
    },
    {
      name: 'outcomeCount',
      description: '🔢 Number of possible outcomes (2 for Yes/No, 3+ for multiple choice)',
      type: 'number',
      required: true,
      default: '2'
    },
    {
      name: 'useCustomOracle',
      description: '🔮 Use custom oracle address? (no = use your address)',
      type: 'string',
      required: true,
      default: 'no'
    }
  ]);

  let oracle = signer.address;
  
  if (answers.useCustomOracle.toString().toLowerCase() === 'yes' || 
      answers.useCustomOracle.toString().toLowerCase() === 'y') {
    const oracleAnswer = await prompt.get([{
      name: 'oracleAddress',
      description: '🔮 Enter oracle address (0x...)',
      type: 'string',
      required: true
    }]);
    const oracleAddr = oracleAnswer.oracleAddress.toString();
    if (!ethers.isAddress(oracleAddr)) {
      throw new Error('Invalid Ethereum address');
    }
    oracle = oracleAddr;
  }

  const question = answers.question.toString();
  const outcomeSlotCount = parseInt(answers.outcomeCount.toString());

  // Generate questionId from the question text
  const questionId = ethers.keccak256(ethers.toUtf8Bytes(question));

  console.log("\n" + "=".repeat(60));
  console.log("📋 CONDITION DETAILS");
  console.log("=".repeat(60));
  console.log("❓ Question:", question);
  console.log("🔮 Oracle:", oracle);
  console.log("🔢 Outcomes:", outcomeSlotCount);
  console.log("🆔 Question ID:", questionId);

  // Calculate expected conditionId
  const conditionId = ethers.keccak256(
    ethers.AbiCoder.defaultAbiCoder().encode(
      ["address", "bytes32", "uint256"],
      [oracle, questionId, outcomeSlotCount]
    )
  );
  console.log("🎯 Condition ID:", conditionId);

  // Confirm before executing
  const confirm = await prompt.get([{
    name: 'execute',
    description: '\n✅ Create this condition on-chain? (yes/no)',
    type: 'string',
    required: true,
    default: 'yes'
  }]);

  if (confirm.execute.toString().toLowerCase() !== 'yes' && 
      confirm.execute.toString().toLowerCase() !== 'y') {
    console.log("\n⏭️  Skipped condition creation");
    return;
  }

  try {
    console.log("\n⏳ Creating condition on-chain...");
    
    const tx = await conditionalTokens.prepareCondition(
      oracle,
      questionId,
      outcomeSlotCount
    );
    
    const receipt = await tx.wait();
    console.log("\n✅ Condition created successfully!");
    console.log("📝 Transaction hash:", receipt?.hash);
    console.log("⛽ Gas used:", receipt?.gasUsed.toString());
    
  } catch (error: any) {
    console.error("\n❌ Error creating condition:", error?.message || error);
    throw error;
  }

  console.log("\n" + "=".repeat(60));
  console.log("💡 NEXT STEPS");
  console.log("=".repeat(60));
  console.log("\n📌 Your condition has been created! Here's what you can do next:\n");
  console.log("1. 🔮 Oracle Reports Outcome:");
  console.log("   await contract.reportPayouts(questionId, [payouts])");
  console.log("\n2. 💰 Split Collateral into Outcome Tokens:");
  console.log("   await contract.splitPosition(token, parentId, conditionId, partition, amount)");
  console.log("\n3. 🔄 Merge Outcome Tokens back to Collateral:");
  console.log("   await contract.mergePositions(token, parentId, conditionId, partition, amount)");
  console.log("\n4. 🎁 Redeem Winning Positions:");
  console.log("   await contract.redeemPositions(token, parentId, conditionId, indexSets)");
  
  console.log("\n" + "=".repeat(60));
  console.log("✅ INTERACTION COMPLETE!");
  console.log("=".repeat(60) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Interaction failed:", error);
    process.exit(1);
  });

