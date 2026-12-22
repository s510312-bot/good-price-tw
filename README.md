# 好價比｜智慧商品價格比較系統

## 功能
- 搜尋地區固定為台灣：`gl=tw`、`google_domain=google.com.tw`
- 搜尋語言固定為繁體中文：`hl=zh-TW`
- 以 Google Shopping 搜尋台灣市場商品資料（SerpApi）
- 顯示商品名稱、商店、價格、評分及商品連結
- 價格由低至高排序、最低價標示
- 最低價、最高價、平均價及價差統計
- 匯出 CSV（Excel 可開啟）
- API 金鑰只放在伺服器 `.env`，不暴露在前端

## 系統需求
- Node.js 18 或更新版本
- SerpApi 帳號與 API Key：https://serpapi.com/

## 安裝與啟動
1. 解壓縮專案資料夾。
2. 在專案資料夾開啟終端機，執行：

   ```bash
   npm install
   ```

3. 將 `.env.example` 複製並命名為 `.env`，把 `SERPAPI_KEY` 改成自己的金鑰。
4. 啟動：

   ```bash
   npm start
   ```

5. 瀏覽器開啟 http://localhost:3000

## 注意
- 搜尋使用 SerpApi Google Shopping API，可能需要付費方案或受每月搜尋額度限制。
- 搜尋參數已固定為台灣市場，但搜尋服務仍可能回傳少量非台灣商家或跨境商品；這不等於對賣家所在地做絕對限制。搜尋結果不代表涵蓋所有台灣商店；價格、運費、庫存、規格及優惠可能變動，購買前請以商店頁面為準。
- 不要將 `.env` 或 API Key 上傳到 GitHub、公開網站或分享給他人。
