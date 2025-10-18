# Polymarket ConditionalTokens - Hardhat 專案

本專案示範如何在本地 Hardhat 網路部署與互動 Polymarket 的 ConditionalTokens 合約。

## 概述

ConditionalTokens 合約是 Polymarket 預測市場的核心。本專案提供本地開發/測試環境，並可：

- 本地部署 ConditionalTokens 合約
- 互動關鍵功能如 `prepareCondition`, `reportPayouts`, `splitPosition` 等
- 在本地測試整個預測市場流程

## 必備條件

- Node.js（建議 v18 或以上）
- npm 或 yarn

## 安裝與設置

### 1. 安裝依賴

```bash
npm install
```

此指令會安裝所有必要依賴，包含：
- Hardhat 與 TypeScript 工具鏈
- Solidity 編譯器與開發工具

## 使用方式

### 啟動本地 Hardhat 節點

開啟一個終端機運行：

```bash
npm run dev:node
```

這會啟動本地區塊鏈於 `http://127.0.0.1:8545`，含 20 個預設有資金的測試帳戶。

### 編譯合約

開啟另一個終端機：

```bash
npm run build
```

這會用 Solidity 0.5.17 編譯展平的 ConditionalTokens 合約。

### 部署到本地網路

將合約部署到本地：

```bash
npm run deploy:local
```

過程將：
- 部署 ConditionalTokens 合約（不需建構函式參數）
- 儲存部署地址於 `deployed/localhost.json`
- 顯示合約地址與使用 gas 量

### 與合約互動

執行互動腳本：

```bash
npm run interact:local
```

腳本會示範：
- 準備條件（預測市場問題）
- 離鏈計算 condition ID
- 如何調用合約主要功能

### 查詢條件狀態

檢視條件是否存在、尚未解決或已結算：

```bash
npm run status:local
```

可依條件 ID 或問題文字搜尋，並顯示 outcome 數量、派彩資訊與可執行的下一步。

### 分割頭寸（模擬下注）

將抵押資產分割成 ERC1155 outcome 代幣：

```bash
npm run bet:local
```

依提示輸入條件 ID、抵押代幣、金額與 outcome 數量即可完成。

### 報告市場結果

當結果已知時，由 oracle 結算條件：

```bash
npm run report:local
```

輸入原始問題文字與派彩分配，腳本會推導 condition ID 並呼叫 `reportPayouts`。

## ConditionalTokens 主要功能說明

### 核心功能

- **`prepareCondition(address oracle, bytes32 questionId, uint outcomeSlotCount)`**
  - 建立新條件（預測問題）
  - `oracle`：有權報告結果的地址
  - `questionId`：問題唯一識別碼
  - `outcomeSlotCount`：可能結果數（例如 2 代表 是/否）

- **`reportPayouts(bytes32 questionId, uint[] calldata payoutNumerators)`**
  - Oracle 報告最終結果
  - `payoutNumerators`：各 outcome 的分配比例

- **`splitPosition(IERC20 collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] partition, uint amount)`**
  - 將抵押分割為不同 outcome 的條件憑證

- **`mergePositions(IERC20 collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] partition, uint amount)`**
  - 合併 outcome 憑證回抵押

- **`redeemPositions(IERC20 collateralToken, bytes32 parentCollectionId, bytes32 conditionId, uint[] indexSets)`**
  - 條件解析後憑證兌換為抵押資產

### 輔助功能

- **`getConditionId(address oracle, bytes32 questionId, uint outcomeSlotCount)`**
  - 計算 condition ID：`keccak256(abi.encodePacked(oracle, questionId, outcomeSlotCount))`

- **`getCollectionId(bytes32 parentCollectionId, bytes32 conditionId, uint indexSet)`**
  - 計算特定 outcome 組合的 collection ID

- **`getPositionId(IERC20 collateralToken, bytes32 collectionId)`**
  - 計算憑證 ID（ERC1155 token ID）

## 專案結構

```
polymarket/
├── contracts/
│   └── ConditionalTokens.sol      # PolygonScan 展平原始碼
├── scripts/
│   ├── deploy.ts                  # 部署腳本
│   ├── interact.ts                # 互動範例（建立條件）
│   ├── status.ts                  # 查詢條件狀態與派彩
│   ├── bet.ts                     # 透過指令分割頭寸
│   └── report.ts                  # Oracle 報告輔助工具
├── deployed/
│   └── localhost.json             # 部署結果
├── hardhat.config.ts              # Hardhat 設定（Solidity 0.5.17）
├── tsconfig.json                  # TypeScript 設定
├── package.json                   # 套件與腳本
├── QUICKSTART.md                  # 快速開始指南
└── README.md                      # 本文件
```

## 設定

### 網路設定

`hardhat.config.ts` 已設定如下：
- **Solidity 版本：** 0.5.17
- **優化器：** 開啟且設 200 次運行
- **Hardhat 網路：** chainId 31337

### 依賴套件

- **@nomicfoundation/hardhat-toolbox：** 完整 Hardhat 開發環境
- **TypeScript：** 部署與互動腳本完整型別安全

## 開發注意事項

### Solidity 0.5.17

本專案使用 Solidity 0.5.17，注意與現代版差異：

- 錯誤處理模式不同（無自訂錯誤）
- address 型態有時無 `payable` 關鍵字
- 建構函式需宣告可見性（`public`、`internal`）

### Gas 注意事項

ConditionalTokens 某些操作較耗 gas，例如：
- 分割多 outcome 的頭寸
- 合併複雜的頭寸樹
- 條件結束後的兌換

部署到主網前請務必評估 gas 費用。

### 測試建議

1. **條件準備：** 每次使用唯一 `questionId`
2. **Oracle 身份：** Oracle 有權決定結果，務必安全
3. **抵押資產：** 僅支援 ERC20 代幣
4. **頭寸憑證：** 頭寸以 ERC1155 代幣表示，可交易

### 指令速查

- `npm run dev:node` – 啟動長駐本地 Hardhat 網路
- `npm run deploy:local` – 部署並記錄 ConditionalTokens 位址
- `npm run interact:local` – 透過互動式問答建立條件
- `npm run status:local` – 確認條件存在狀態與派彩資料
- `npm run bet:local` – 分割抵押、鑄造 outcome 代幣
- `npm run report:local` – 以 oracle 身分回報市場結果
- `npm test` – 執行完整 Hardhat 測試套件

## 實作範例流程

```typescript
// 1. 準備條件
const tx1 = await ctf.prepareCondition(oracleAddress, questionId, 2);

// 2. 分割抵押為 outcome 憑證
const tx2 = await ctf.splitPosition(
  collateralToken,
  parentCollectionId,
  conditionId,
  [1, 2], // partition
  amount
);

// 3. Oracle 報告最終 outcome
const tx3 = await ctf.reportPayouts(questionId, [1, 0]); // outcome 0 勝出

// 4. 兌換贏家頭寸
const tx4 = await ctf.redeemPositions(
  collateralToken,
  parentCollectionId,
  conditionId,
  [1] // outcome 0 的 indexSet
);
```

## 相關資源

- **PolygonScan 合約頁：** https://polygonscan.com/address/0x4D97DCd97eC945f40cF65F87097ACe5EA0476045
- **Gnosis Conditional Tokens：** https://github.com/gnosis/conditional-tokens-contracts
- **Polymarket 文件：** https://docs.polymarket.com/
- **Hardhat 文件：** https://hardhat.org/docs

## 疑難排解

### 「Contract not found」錯誤

請確認：
1. 已執行 `npm install` 安裝所有依賴
2. 已完成 `npm run build` 編譯合約
3. 確認 `contracts/` 中存在 ConditionalTokens.sol 檔案

### 編譯錯誤

展平合約內部使用多種 Solidity pragma 版本。
本專案設定為 Solidity 0.5.17 以滿足所有要求。

### 「Cannot read property 'getAddress'」錯誤

請升級 ethers 與 Hardhat 至支援 `getAddress()` 方法的版本。

## 授權

本專案僅用於教育與開發。ConditionalTokens 合約採 LGPL-3.0 授權。

## 免責聲明

⚠️ **此專案僅供本地開發／測試之用。未經完整審計勿於生產或真實資金環境使用！**
