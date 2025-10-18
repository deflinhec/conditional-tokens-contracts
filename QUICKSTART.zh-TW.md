# 快速開始指南

## 安裝與執行（5 分鐘）

### 1. 安裝依賴
```bash
npm install
```

### 2. 啟動本地區塊鏈（終端機 1）
```bash
npm run dev:node
```
保持運行。你會看到 20 個帳戶，每個帳戶有 10,000 ETH。

### 3. 編譯與部署（終端機 2）
```bash
# 編譯合約
npm run build

# 部署到本地網路
npm run deploy:local
```

你應該會看到類似以下的輸出：
```
Deploying contracts with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
ConditionalTokens deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
```

### 4. 與合約互動
```bash
npm run interact:local
```

這將會：
- 準備一個範例條件（預測市場問題）
- 展示如何離線計算條件 ID
- 示範基本互動操作

### 5. 查詢條件狀態
```bash
npm run status:local
```
可依條件 ID 或問題文字檢視市場是否存在，以及目前是否待決或已結算。

### 6. 分割頭寸（下注）
```bash
npm run bet:local
```
依提示輸入條件 ID、抵押代幣與金額，將資產分割成 outcome 代幣。

### 7. 報告結果
```bash
npm run report:local
```
使用原始問題文字與派彩分配，由 oracle 結算市場結果。

## 包含內容

✅ **ConditionalTokens 合約** - 來自 PolygonScan 的展平原始碼（1,481 行）  
✅ **Solidity 0.5.17** - 已設定並可立即編譯  
✅ **部署腳本** - 自動部署並儲存地址  
✅ **互動腳本** - 建立條件、查詢狀態、分割頭寸、報告結果  
✅ **TypeScript 支援** - Hardhat 完整型別安全  

## 主要合約功能

### 準備條件
```typescript
await ctf.prepareCondition(oracleAddress, questionId, outcomeSlotCount);
```

### 分割頭寸
```typescript
await ctf.splitPosition(collateralToken, parentCollectionId, conditionId, partition, amount);
```

### 報告結果（Oracle）
```typescript
await ctf.reportPayouts(questionId, [1, 0]); // Outcome 0 勝出
```

### 兌換贏得的頭寸
```typescript
await ctf.redeemPositions(collateralToken, parentCollectionId, conditionId, indexSets);
```

## 專案結構
```
polymarket/
├── contracts/ConditionalTokens.sol    # 展平合約（1,481 行）
├── scripts/
│   ├── deploy.ts                      # 部署腳本
│   ├── interact.ts                    # 建立條件
│   ├── status.ts                      # 查詢條件資訊
│   ├── bet.ts                         # 透過提示分割抵押
│   └── report.ts                      # Oracle 報告輔助
├── deployed/localhost.json            # 已部署地址（部署時建立）
├── hardhat.config.ts                  # Hardhat 設定
├── package.json                       # 依賴與腳本
└── README.md                          # 完整文件
```

## 疑難排解

**"Cannot find module"** → 執行 `npm install`  
**"Contract not found"** → 確保已用 `npm run build` 編譯  
**"Connection refused"** → 使用 `npm run dev:node` 啟動本地節點  
**"Nonce too high"** → 重啟本地節點（會重置區塊鏈）

## 下一步

1. **閱讀 README.md** 以獲得完整文件
2. **探索 `scripts/interact.ts`** 查看更多範例
3. **搭配 `npm run status:local` 與 `npm run bet:local`** 走完完整市場流程
4. **修改腳本** 測試你自己的預測市場場景
5. **查看 `contracts/ConditionalTokens.sol`** 理解合約實作

## 相關資源

- [Gnosis Conditional Tokens 文件](https://docs.gnosis.io/conditionaltokens/)
- [Polymarket 文件](https://docs.polymarket.com/)
- [Hardhat 文件](https://hardhat.org/docs)

---

**準備好部署了嗎？** 只需執行以上三個指令！🚀

