import { readFileSync, existsSync } from "fs";
import { ethers } from "hardhat";
import path from "path";
import prompt from "prompt";

async function main() {
  console.log("📊 Check Prediction Market Condition Status\n");
  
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
  console.log("🔍 QUERY CONDITION STATUS");
  console.log("=".repeat(60) + "\n");

  // Setup prompt
  prompt.start();
  prompt.message = "";
  prompt.delimiter = "";

  // Ask how user wants to query
  const queryType = await prompt.get([{
    name: 'type',
    description: '🔎 Query by: [1] Condition ID, [2] Question text',
    type: 'string',
    required: true,
    default: '2'
  }]);

  let conditionId: string;
  let questionText: string = "";
  let oracle: string = signer.address;
  let outcomeSlotCount: number = 2;

  if (queryType.type.toString() === '1') {
    // Query by Condition ID
    const idAnswer = await prompt.get([{
      name: 'conditionId',
      description: '🎯 Enter Condition ID (0x...)',
      type: 'string',
      required: true
    }]);
    conditionId = idAnswer.conditionId.toString();
    
    // Add 0x prefix if missing
    if (!conditionId.startsWith('0x')) {
      conditionId = '0x' + conditionId;
    }
    
    // Validate hex string
    if (!/^0x[a-fA-F0-9]{64}$/.test(conditionId)) {
      throw new Error('Invalid condition ID format. Must be 32 bytes (64 hex chars)');
    }
  } else {
    // Query by question text
    const questionAnswers = await prompt.get([
      {
        name: 'question',
        description: '❓ Enter the EXACT question text',
        type: 'string',
        required: true
      },
      {
        name: 'outcomeCount',
        description: '🔢 Number of outcomes',
        type: 'number',
        required: true,
        default: '2'
      },
      {
        name: 'useCustomOracle',
        description: '🔮 Was a custom oracle used? (no = your address)',
        type: 'string',
        required: true,
        default: 'no'
      }
    ]);

    questionText = questionAnswers.question.toString();
    outcomeSlotCount = parseInt(questionAnswers.outcomeCount.toString());

    if (questionAnswers.useCustomOracle.toString().toLowerCase() === 'yes' || 
        questionAnswers.useCustomOracle.toString().toLowerCase() === 'y') {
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

    // Calculate condition ID
    const questionId = ethers.keccak256(ethers.toUtf8Bytes(questionText));
    conditionId = ethers.keccak256(
      ethers.AbiCoder.defaultAbiCoder().encode(
        ["address", "bytes32", "uint256"],
        [oracle, questionId, outcomeSlotCount]
      )
    );
  }

  console.log("\n" + "=".repeat(60));
  console.log("📊 CONDITION STATUS");
  console.log("=".repeat(60));

  try {
    // Query outcome slot count with error handling
    let outcomeSlotsBigInt: bigint;
    
    try {
      const outcomeSlots = await conditionalTokens.getOutcomeSlotCount(conditionId);
      outcomeSlotsBigInt = BigInt(outcomeSlots.toString());
    } catch (e: any) {
      // If the call fails or returns empty data, condition doesn't exist
      if (e.code === 'BAD_DATA' || e.message?.includes('could not decode')) {
        console.log("\n❌ Condition NOT FOUND");
        console.log("   This condition has not been created yet.");
        console.log("\n🎯 Searched for Condition ID:", conditionId);
        if (questionText) {
          console.log("❓ Question:", questionText);
          console.log("🔮 Oracle:", oracle);
          console.log("🔢 Outcomes:", outcomeSlotCount);
        }
        console.log("\n💡 To create this condition, run: npm run interact:local");
        return;
      }
      throw e;
    }
    
    if (outcomeSlotsBigInt === 0n) {
      console.log("\n❌ Condition NOT FOUND");
      console.log("   This condition has not been created yet.");
      console.log("\n💡 To create this condition, run: npm run interact:local");
      return;
    }

    console.log("\n✅ Condition EXISTS");
    console.log("🎯 Condition ID:", conditionId);
    if (questionText) {
      console.log("❓ Question:", questionText);
      console.log("🔮 Oracle:", oracle);
    }
    console.log("🔢 Outcome Slots:", outcomeSlotsBigInt.toString());

    // Check if resolved by querying payout denominator
    const denominator = await conditionalTokens.payoutDenominator(conditionId);
    const denominatorBigInt = BigInt(denominator.toString());
    
    if (denominatorBigInt === 0n) {
      console.log("\n⏳ Status: PENDING RESOLUTION");
      console.log("   The oracle has not reported the outcome yet.");
      console.log("\n💡 Current Actions Available:");
      console.log("   • Users can place bets (split positions)");
      console.log("   • Outcome tokens can be traded");
      console.log("   • Waiting for oracle to report result");
    } else {
      console.log("\n✅ Status: RESOLVED");
      console.log("   The oracle has reported the outcome.");
      
      // Get payout numerators
      console.log("\n💰 Payout Distribution:");
      const payouts: number[] = [];
      let totalPayout = 0;
      
      for (let i = 0; i < Number(outcomeSlotsBigInt); i++) {
        try {
          const numerator = await conditionalTokens.payoutNumerators(conditionId, i);
          const numeratorValue = parseInt(numerator.toString());
          payouts.push(numeratorValue);
          totalPayout += numeratorValue;
        } catch (e) {
          payouts.push(0);
        }
      }

      console.log("   Denominator:", denominatorBigInt.toString());
      console.log("   Numerators:", payouts.join(', '));
      
      console.log("\n🏆 Winning Outcome(s):");
      let hasWinners = false;
      payouts.forEach((payout, index) => {
        if (payout > 0) {
          const percentage = ((payout / totalPayout) * 100).toFixed(2);
          console.log(`   Outcome ${index}: ${percentage}% payout`);
          hasWinners = true;
        }
      });

      if (!hasWinners) {
        console.log("   ⚠️  No winning outcomes (all payouts are zero)");
      }

      console.log("\n💡 Current Actions Available:");
      console.log("   • Users can redeem winning positions");
      console.log("   • Losing positions have no value");
      console.log("   • Condition is permanently resolved");
    }

    // Show position IDs for each outcome
    console.log("\n" + "=".repeat(60));
    console.log("🎴 ERC1155 TOKEN POSITIONS");
    console.log("=".repeat(60));
    console.log("\nFor a collateral token, the position IDs would be:");
    
    for (let i = 0; i < Number(outcomeSlotsBigInt); i++) {
      const indexSet = 1 << i; // Binary representation: 0b1, 0b10, 0b100, etc.
      
      console.log(`\nOutcome ${i} (indexSet: ${indexSet}, binary: 0b${indexSet.toString(2)}):`);
      console.log(`   Formula: keccak256(collateralToken, collectionId)`);
      console.log(`   CollectionId depends on parentCollectionId and conditionId`);
    }

    console.log("\n💡 To calculate actual position IDs, you need:");
    console.log("   • Collateral token address");
    console.log("   • Parent collection ID (0x0...0 for base level)");
    console.log("   • Use getPositionId() helper function");

  } catch (error: any) {
    console.error("\n❌ Error querying condition:", error?.message || error);
    console.log("\n💡 Common Issues:");
    console.log("   • Condition ID might be incorrect");
    console.log("   • Condition might not exist yet");
    console.log("   • Run 'npm run interact:local' to create a condition first");
    throw error;
  }

  console.log("\n" + "=".repeat(60));
  console.log("✅ STATUS CHECK COMPLETE!");
  console.log("=".repeat(60) + "\n");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Status check failed:", error);
    process.exit(1);
  });

