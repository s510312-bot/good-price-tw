const form = document.querySelector('#searchForm');
const input = document.querySelector('#queryInput');
const searchButton = document.querySelector('#searchButton');
const message = document.querySelector('#message');
const loading = document.querySelector('#loading');
const resultsSection = document.querySelector('#resultsSection');
const emptyState = document.querySelector('#emptyState');
const productsBody = document.querySelector('#productsBody');
const downloadButton = document.querySelector('#downloadButton');
let currentProducts = [];
let currentQuery = '';

const money = value => new Intl.NumberFormat('zh-TW', {
  style: 'currency', currency: 'TWD', maximumFractionDigits: 0
}).format(value);

function showMessage(text) {
  message.textContent = text;
  message.classList.remove('hidden');
}
function hideMessage() {
  message.textContent = '';
  message.classList.add('hidden');
}
function setLoading(active) {
  loading.classList.toggle('hidden', !active);
  searchButton.disabled = active;
  searchButton.innerHTML = active ? '搜尋中...' : '搜尋商品 <span>→</span>';
}
function safeExternalUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : '';
  } catch { return ''; }
}
function renderProducts(products) {
  currentProducts = products;
  if (!products.length) {
    resultsSection.classList.add('hidden');
    emptyState.classList.remove('hidden');
    showMessage('目前沒有找到含有效價格的商品，請試試更精確的商品名稱。');
    return;
  }

  const prices = products.map(p => p.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const avg = prices.reduce((sum, p) => sum + p, 0) / prices.length;
  document.querySelector('#minPrice').textContent = money(min);
  document.querySelector('#maxPrice').textContent = money(max);
  document.querySelector('#avgPrice').textContent = money(avg);
  document.querySelector('#priceGap').textContent = money(max - min);
  document.querySelector('#bestStore').textContent = `最低價商店：${products.find(p => p.price === min)?.store || '—'}`;
  document.querySelector('#resultCaption').textContent = `「${currentQuery}」的搜尋報價整理`;
  document.querySelector('#resultCount').textContent = `${products.length} 筆商品`;

  productsBody.replaceChildren();
  products.forEach((product, index) => {
    const tr = document.createElement('tr');
    const productTd = document.createElement('td');
    const productWrap = document.createElement('div');
    productWrap.className = 'product-cell';
    if (product.image && safeExternalUrl(product.image)) {
      const img = document.createElement('img');
      img.className = 'product-image';
      img.src = safeExternalUrl(product.image);
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = () => img.remove();
      productWrap.append(img);
    }
    const title = document.createElement('span');
    title.className = 'product-title';
    title.textContent = product.title;
    productWrap.append(title);
    productTd.append(productWrap);

    const storeTd = document.createElement('td');
    storeTd.className = 'store-name';
    storeTd.textContent = product.store;

    const priceTd = document.createElement('td');
    priceTd.className = 'price-cell';
    priceTd.append(document.createTextNode(money(product.price)));
    if (index === 0) {
      const tag = document.createElement('span');
      tag.className = 'lowest-tag';
      tag.textContent = '最低價';
      priceTd.append(tag);
    }

    const ratingTd = document.createElement('td');
    ratingTd.className = 'rating';
    ratingTd.textContent = product.rating ? `★ ${product.rating}${product.reviews ? ` (${product.reviews})` : ''}` : '—';

    const linkTd = document.createElement('td');
    const href = safeExternalUrl(product.link);
    if (href) {
      const a = document.createElement('a');
      a.className = 'product-link';
      a.href = href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = '查看商品 ↗';
      linkTd.append(a);
    } else {
      linkTd.textContent = '未提供連結';
    }
    tr.append(productTd, storeTd, priceTd, ratingTd, linkTd);
    productsBody.append(tr);
  });

  emptyState.classList.add('hidden');
  resultsSection.classList.remove('hidden');
}

async function searchProducts(query) {
  currentQuery = query;
  hideMessage();
  resultsSection.classList.add('hidden');
  emptyState.classList.add('hidden');
  setLoading(true);
  try {
    const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || '搜尋失敗，請稍後再試。');
    renderProducts(data.products || []);
  } catch (error) {
    showMessage(error.message || '發生未知錯誤。');
    emptyState.classList.remove('hidden');
  } finally {
    setLoading(false);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const query = input.value.trim();
  if (!query) return showMessage('請先輸入商品名稱。');
  searchProducts(query);
});

document.querySelectorAll('[data-query]').forEach(button => {
  button.addEventListener('click', () => {
    input.value = button.dataset.query;
    searchProducts(button.dataset.query);
  });
});

downloadButton.addEventListener('click', () => {
  if (!currentProducts.length) return;
  const columns = ['商品名稱', '商店', '價格', '評分', '評論數', '商品網址'];
  const rows = currentProducts.map(p => [p.title, p.store, p.price, p.rating ?? '', p.reviews ?? '', p.link]);
  const escapeCsv = value => `"${String(value ?? '').replaceAll('"', '""')}"`;
  const csv = '\uFEFF' + [columns, ...rows].map(row => row.map(escapeCsv).join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `商品比價_${currentQuery.replace(/[^\p{L}\p{N}_-]/gu, '_')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});
