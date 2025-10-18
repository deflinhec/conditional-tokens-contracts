import { writeFileSync, mkdirSync, existsSync, readFileSync, appendFileSync } from "fs";
import { ethers } from "hardhat";
import path from "path";

async function main() {
  console.log("🚀 Starting ConditionalTokens deployment...\n");

  const [deployer] = await ethers.getSigners();
  console.log("📝 Deploying with account:", deployer.address);

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", ethers.formatEther(balance), "ETH\n");
  
  // Deploy ConditionalTokens (no constructor arguments)
  console.log("⏳ Deploying ConditionalTokens...");
  const ConditionalTokensFactory = await ethers.getContractFactory("ConditionalTokens");

  const conditionalTokens = await ConditionalTokensFactory.deploy();
  await conditionalTokens.waitForDeployment();

  const address = await conditionalTokens.getAddress();
  
  console.log("✅ ConditionalTokens deployed to:", address);

  console.log("\n✨ Deployment complete!");
  console.log("\n📌 Save this contract address for frontend integration:");
  console.log("   ", address);

  // Save deployment address to JSON file
  const outDir = path.join(process.cwd(), "deployed");
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }

  const network = process.env.HARDHAT_NETWORK || "hardhat";

  console.log("🔍 Saving deployment data to:", network);
  
  const deploymentData = {
    ConditionalTokens: address,
    network: network,
    deployer: deployer.address,
    timestamp: new Date().toISOString()
  };
  
  const outputPath = path.join(outDir, `${network}.json`);
  writeFileSync(outputPath, JSON.stringify(deploymentData, null, 2));
  console.log("\n💾 Deployment data saved to:", outputPath);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Deployment failed:", error);
    process.exit(1);
  });

