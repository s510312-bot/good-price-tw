require('dotenv').config();
const express = require('express');
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const SERPAPI_KEY = process.env.SERPAPI_KEY;

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/search', async (req, res) => {
  const query = String(req.query.q || '').trim();
  if (!query) return res.status(400).json({ error: '請輸入商品名稱。' });
  if (query.length > 100) return res.status(400).json({ error: '搜尋文字請勿超過 100 個字。' });
  if (!SERPAPI_KEY) return res.status(503).json({ error: '伺服器尚未設定 SERPAPI_KEY，請先設定 .env 檔案。' });

  try {
    const params = new URLSearchParams({
      engine: 'google_shopping',
      q: query,
      api_key: SERPAPI_KEY,
      // 固定以台灣作為搜尋國家與 Google 網域
      gl: 'tw',
      hl: 'zh-TW',
      google_domain: 'google.com.tw'
    });
    const response = await fetch(`https://serpapi.com/search.json?${params}`, {
      signal: AbortSignal.timeout(30000)
    });
    const data = await response.json();
    if (!response.ok || data.error) {
      return res.status(502).json({ error: data.error || '搜尋服務暫時無法使用，請稍後再試。' });
    }

    const products = (data.shopping_results || []).map((item, index) => {
      const price = Number(item.extracted_price);
      return {
        id: `${item.product_id || index}-${index}`,
        title: item.title || '未提供商品名稱',
        store: item.source || '未提供商店名稱',
        price: Number.isFinite(price) && price > 0 ? price : null,
        priceText: item.price || '',
        link: item.product_link || item.link || '',
        image: item.thumbnail || '',
        rating: item.rating ?? null,
        reviews: item.reviews ?? null,
        delivery: item.delivery || ''
      };
    }).filter(item => item.price !== null);

    products.sort((a, b) => a.price - b.price);
    res.json({ query, count: products.length, products, searchedAt: new Date().toISOString() });
  } catch (error) {
    const message = error.name === 'TimeoutError'
      ? '搜尋逾時，請稍後再試。'
      : '連線搜尋服務失敗，請檢查網路後重試。';
    res.status(500).json({ error: message });
  }
});

app.listen(PORT, () => {
  console.log(`商品比價網站已啟動：http://localhost:${PORT}`);
});
