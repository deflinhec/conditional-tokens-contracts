import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import { bsc, bscTestnet, hardhat, localhost, polygon, polygonAmoy } from 'wagmi/chains';
import * as dotenv from "dotenv";

dotenv.config();

const config: HardhatUserConfig = {
  solidity: {
    compilers: [
      {
        version: "0.6.12",
        settings: { 
          optimizer: { 
            enabled: true, 
            runs: 200 
          } 
        }
      }
    ],
  },
  networks: {
    hardhat: {
      chainId: hardhat.id,
    },
    localhost: {
      url: localhost.rpcUrls.default.http[0],
      chainId: hardhat.id,
    },
    'testnet-bsc': {
      url: bscTestnet.rpcUrls.default.http[0],
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 10000000000, // 10 gwei
      chainId: bscTestnet.id,
    },
    'mainnet-bsc': {
      url: bsc.rpcUrls.default.http[0],
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 3000000000, // 3 gwei
      chainId: bsc.id,
    },
    'testnet-polygon': {
      url: polygonAmoy.rpcUrls.default.http[0],
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 10000000000, // 10 gwei
      chainId: polygonAmoy.id,
    },
    'mainnet-polygon': {
      url: polygon.rpcUrls.default.http[0],
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 10000000000, // 10 gwei
      chainId: polygon.id,
    },
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },
};

export default config;

