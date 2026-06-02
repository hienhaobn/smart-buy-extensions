
const renderPopup = (text, posX, posY) => {
  // Check if iframe already exists
  if (document.getElementById('rechua-iframe-container')) {
    document.getElementById('rechua-iframe-container').remove();
  }

  const container = document.createElement('div');
  container.id = 'rechua-iframe-container';
  container.style.position = 'absolute';
  container.style.top = posY + 20 + 'px';
  container.style.left = posX + 'px';
  container.style.width = '350px';
  container.style.height = '450px';
  container.style.zIndex = '999999';
  container.style.borderRadius = '16px';
  container.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
  container.style.overflow = 'hidden';
  container.style.background = '#ffffff';

  const iframe = document.createElement('iframe');
  // Pass the selected text as query parameter to the web app
  iframe.src = 'http://localhost:3000/search?q=' + encodeURIComponent(text) + '&embedded=true';
  iframe.style.width = '100%';
  iframe.style.height = '100%';
  iframe.style.border = 'none';

  // Close button
  const closeBtn = document.createElement('div');
  closeBtn.innerHTML = '×';
  closeBtn.style.position = 'absolute';
  closeBtn.style.top = '10px';
  closeBtn.style.right = '10px';
  closeBtn.style.width = '24px';
  closeBtn.style.height = '24px';
  closeBtn.style.background = 'rgba(0,0,0,0.5)';
  closeBtn.style.color = '#fff';
  closeBtn.style.borderRadius = '50%';
  closeBtn.style.display = 'flex';
  closeBtn.style.justifyContent = 'center';
  closeBtn.style.alignItems = 'center';
  closeBtn.style.cursor = 'pointer';
  closeBtn.style.fontWeight = 'bold';
  closeBtn.style.fontSize = '16px';
  
  closeBtn.onclick = () => container.remove();

  container.appendChild(iframe);
  container.appendChild(closeBtn);
  document.body.appendChild(container);
};

// Listen for messages from background script (Context Menu)
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'check_price') {
    // Get current selection coordinates
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      renderPopup(request.text, rect.left + window.scrollX, rect.top + window.scrollY);
    } else {
      renderPopup(request.text, window.innerWidth / 2 - 175, window.scrollY + 100);
    }
  }
});

// --- NEW EXTENSION BRIDGE LOGIC ---
window.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'RECHUA_FETCH_SHOPEE') {
    const url = event.data.url;
    chrome.runtime.sendMessage({ action: 'fetch_shopee', url }, (response) => {
      window.postMessage({ type: 'RECHUA_SHOPEE_RESULT', data: response }, '*');
    });
  }
});

// Signal to the web app that the extension is active
window.postMessage({ type: 'RECHUA_EXTENSION_READY' }, '*');


// --- RESILIENT GENERAL FAB INJECTOR FOR TIKI, LAZADA, TIKTOK SHOP ---
function injectGeneralFAB() {
  const host = window.location.hostname;
  let isSupported = false;
  let platform = "";

  if (host.includes("tiki.vn")) {
    if (window.location.pathname.includes('-p') || window.location.pathname.includes('.html')) {
      isSupported = true;
      platform = "Tiki";
    }
  } else if (host.includes("lazada.vn")) {
    if (window.location.pathname.includes('/products/') && window.location.pathname.includes('.html')) {
      isSupported = true;
      platform = "Lazada";
    }
  } else if (host.includes("tiktok.com")) {
    if (window.location.pathname.includes('/view/product/')) {
      isSupported = true;
      platform = "TikTok Shop";
    }
  }

  if (!isSupported) return;

  // Add the floating action button
  const btnContainer = document.createElement('div');
  btnContainer.innerHTML = `
    <div id="rechua-fab-general" style="position: fixed; bottom: 30px; right: 30px; z-index: 999999; background: #8b5cf6; color: white; padding: 14px 24px; border-radius: 50px; font-family: sans-serif; font-weight: bold; cursor: pointer; box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4); display: flex; align-items: center; gap: 8px; font-size: 15px; transition: all 0.2s;">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
      So Sánh Giá RẻChưa
    </div>
  `;
  document.body.appendChild(btnContainer);

  const fab = btnContainer.querySelector('#rechua-fab-general');
  
  fab.addEventListener('mouseover', function() {
    this.style.transform = 'translateY(-3px)';
    this.style.boxShadow = '0 6px 20px rgba(139, 92, 246, 0.6)';
  });
  fab.addEventListener('mouseout', function() {
    this.style.transform = 'translateY(0)';
    this.style.boxShadow = '0 4px 15px rgba(139, 92, 246, 0.4)';
  });

  fab.addEventListener('click', () => {
    fab.innerText = 'Đang trích xuất...';

    const metaTitle = document.querySelector('meta[property="og:title"]');
    const metaImage = document.querySelector('meta[property="og:image"]');
    
    let name = metaTitle ? metaTitle.content : document.title;
    let image = metaImage ? metaImage.content : "";
    let bestPrice = 0;

    // 1. Try JSON-LD first (safest)
    const ldJsonNodes = document.querySelectorAll('script[type="application/ld+json"]');
    for (let node of ldJsonNodes) {
      try {
        const data = JSON.parse(node.innerText);
        const products = Array.isArray(data) ? data : [data];
        const product = products.find(p => p['@type'] === 'Product');
        if (product && product.offers) {
          const offerPrice = product.offers.price || product.offers.lowPrice;
          if (offerPrice) {
            bestPrice = Number(offerPrice);
            break;
          }
        }
      } catch(e) {}
    }

    // 2. Fallback to leaf DOM scraping
    if (!bestPrice) {
      const leafElements = Array.from(document.querySelectorAll('body *:not(script):not(style):not(noscript)')).filter(el => {
        if (el.children.length > 0) return false;
        const text = el.innerText || '';
        if (!/[0-9]/.test(text)) return false;
        
        let parent = el;
        let hasCurrency = false;
        for (let i = 0; i < 4; i++) {
          if (parent && parent.innerText && (parent.innerText.includes('₫') || parent.innerText.includes('đ') || parent.innerText.toLowerCase().includes('vnd'))) {
            hasCurrency = true;
            break;
          }
          parent = parent.parentElement;
        }
        return hasCurrency;
      });

      let maxFontSize = 0;
      for (const el of leafElements) {
        const style = window.getComputedStyle(el);
        const fontSize = parseFloat(style.fontSize) || 0;
        const match = el.innerText.match(/[0-9][0-9\\.]*/);
        if (match) {
          const numText = match[0].replace(/\\./g, '').replace(/,/g, '');
          const num = parseInt(numText, 10);
          if (num > 1000 && fontSize >= 16 && fontSize > maxFontSize) {
            maxFontSize = fontSize;
            bestPrice = num;
          }
        }
      }
    }

    if (bestPrice > 0) {
      let cleanImageId = "";
      if (image && image.startsWith("http")) {
        const parts = image.split('/');
        cleanImageId = parts[parts.length - 1].split('?')[0];
      }

      // We normalize itemId from the URL
      let itemId = "item-" + Date.now();
      const urlMatch = window.location.pathname.match(/-p(\d+)/) || window.location.pathname.match(/product\/(\d+)/) || window.location.pathname.match(/-i(\d+)/);
      if (urlMatch) itemId = urlMatch[1];

      const productPayload = {
        itemid: itemId,
        name: name,
        description: '',
        price_min: bestPrice, // We pass original price in standard VND unit
        price_before_discount: bestPrice,
        image: image.startsWith("http") ? image : cleanImageId,
        item_rating: { rating_star: 5 },
        originalPlatform: platform,
        isNormalized: true // Let Next.js know this is already standard VND
      };

      // Send to background cache
      chrome.runtime.sendMessage({ 
        type: 'CACHE_SHOPEE_DATA', 
        url: window.location.href, 
        data: productPayload 
      }, (response) => {
        if (response && response.success) {
          window.open(`http://localhost:3000/search?q=${encodeURIComponent(window.location.href)}`, '_blank');
          fab.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> So Sánh Giá RẻChưa';
        } else {
          alert('Lỗi: Không thể kết nối tới Extension.');
          fab.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> So Sánh Giá RẻChưa';
        }
      });
    } else {
      alert('RẻChưa không tìm thấy giá sản phẩm trên trang này! Vui lòng cuộn trang để giao diện tải đầy đủ.');
      fab.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> So Sánh Giá RẻChưa';
    }
  });
}

// Inject general FAB on DOM load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', injectGeneralFAB);
} else {
  injectGeneralFAB();
}


