let apiIntercepted = false;

function initReChua() {
  if (!window.location.pathname.includes('/product/') && !window.location.pathname.includes('-i.')) return;

  // Start a polling fallback to extract from DOM
  // in case the API intercept never fires (e.g., SSR initial load or API failure).
  let attempts = 0;
  const interval = setInterval(() => {
    if (apiIntercepted) {
        clearInterval(interval);
        return;
    }
    
    attempts++;
    let bestPrice = 0;
    
    // 1. Try JSON-LD first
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

    // 2. Try robust leaf element traversal
    if (!bestPrice) {
      const leafElements = Array.from(document.querySelectorAll('body *:not(script):not(style):not(noscript)')).filter(el => {
          if (el.children.length > 0) return false;
          const text = el.innerText || '';
          if (!/[0-9]/.test(text)) return false;
          
          let parent = el;
          let hasCurrency = false;
          for (let i = 0; i < 4; i++) {
              if (parent && parent.innerText && parent.innerText.includes('₫')) {
                  hasCurrency = true;
                  break;
              }
              parent = parent.parentElement;
          }
          return hasCurrency;
      });

      let maxFontSize = -1;
      for (const el of leafElements) {
          const style = window.getComputedStyle(el);
          const fontSize = parseFloat(style.fontSize) || 0;
          const match = el.innerText.match(/[0-9][0-9\.]*/);
          if (match) {
              const numText = match[0].replace(/\./g, '');
              const num = parseInt(numText, 10);
              if (num > 1000 && fontSize >= maxFontSize) {
                  maxFontSize = fontSize;
                  bestPrice = num;
              }
          }
      }
    }

    if (bestPrice > 0) {
        clearInterval(interval);
        const price = bestPrice * 100000; // Convert back to actual VND if needed
        
        let itemId = window.location.pathname.split('.').pop() || '';
        if (!itemId || isNaN(Number(itemId))) {
            const match = window.location.pathname.match(/-i\.\d+\.(\d+)/);
            if (match) itemId = match[1];
        }

        const shopeeData = {
          itemid: itemId,
          name: document.title,
          description: '',
          price_min: bestPrice > 1000 ? bestPrice : price,
          price_before_discount: bestPrice > 1000 ? bestPrice : price,
          image: '',
          item_rating: { rating_star: 5 }
        };
        
        if (window !== window.parent) {
          window.parent.postMessage({
            type: 'RECHUA_SHOPEE_POPUP_RESULT',
            success: true,
            data: shopeeData
          }, '*');
        } else {
          chrome.runtime.sendMessage({
            type: 'RESOLVED_SHOPEE_API_DATA',
            data: shopeeData
          }, () => {
              if (chrome.runtime.lastError) {}
          });
        }
    } else if (attempts >= 20) {
        // Send failure if couldn't extract after 20 seconds
        clearInterval(interval);
        if (window !== window.parent) {
          window.parent.postMessage({
            type: 'RECHUA_SHOPEE_POPUP_RESULT',
            success: false,
            error: 'Cannot extract from DOM after 20 seconds'
          }, '*');
        }
        // If it's a top level tab, we don't send failure to background to avoid closing normal user tabs
    }
  }, 1000); // Poll every 1 second

  // Only add FAB if NOT in an iframe
  if (window === window.parent) {
      const btnContainer = document.createElement('div');
      btnContainer.innerHTML = `
        <div id="rechua-fab" style="position: fixed; bottom: 30px; right: 30px; z-index: 999999; background: #8b5cf6; color: white; padding: 14px 24px; border-radius: 50px; font-family: sans-serif; font-weight: bold; cursor: pointer; box-shadow: 0 4px 15px rgba(139, 92, 246, 0.4); display: flex; align-items: center; gap: 8px; font-size: 15px; transition: all 0.2s;">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          So Sánh Giá RẻChưa
        </div>
      `;
      document.body.appendChild(btnContainer);

      const fab = btnContainer.querySelector('#rechua-fab');
      
      fab.addEventListener('mouseover', function() {
        this.style.transform = 'translateY(-3px)';
        this.style.boxShadow = '0 6px 20px rgba(139, 92, 246, 0.6)';
      });
      fab.addEventListener('mouseout', function() {
        this.style.transform = 'translateY(0)';
        this.style.boxShadow = '0 4px 15px rgba(139, 92, 246, 0.4)';
      });

      fab.addEventListener('click', () => {
        fab.innerText = 'Đang xử lý...';
        
        // Extract Product Data
        const metaTitle = document.querySelector('meta[property="og:title"]');
        const metaImage = document.querySelector('meta[property="og:image"]');
        
        let bestPrice = 0;
        
        // Attempt to extract from JSON-LD first (safest)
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

        // If no JSON-LD, extract from visible DOM
        if (!bestPrice) {
          const leafElements = Array.from(document.querySelectorAll('body *:not(script):not(style):not(noscript)')).filter(el => {
              if (el.children.length > 0) return false;
              const text = el.innerText || '';
              if (!/[0-9]/.test(text)) return false;
              
              let parent = el;
              let hasCurrency = false;
              for (let i = 0; i < 4; i++) {
                  if (parent && parent.innerText && (parent.innerText.includes('₫') || parent.innerText.includes('đ'))) {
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
                  const numText = match[0].replace(/\\./g, '');
                  const num = parseInt(numText, 10);
                  // Since page is visible to user, price is fully rendered
                  if (num > 1000 && fontSize >= 18 && fontSize > maxFontSize) {
                      maxFontSize = fontSize;
                      bestPrice = num;
                  }
              }
          }
        }

        if (bestPrice > 0 && metaTitle) {
          const price = bestPrice * 100000;
          let imageId = '';
          if (metaImage && metaImage.content) {
              const parts = metaImage.content.split('/');
              imageId = parts[parts.length - 1];
          }
          
          let itemId = window.location.pathname.split('.').pop() || '';
          // Support alternative Shopee URL format
          if (!itemId || isNaN(Number(itemId))) {
              const match = window.location.pathname.match(/-i\\.\\d+\\.(\\d+)/);
              if (match) itemId = match[1];
          }
          
          const shopeeData = {
              itemid: itemId,
              name: metaTitle.content,
              description: '',
              price_min: price,
              price_before_discount: price,
              image: imageId,
              item_rating: { rating_star: 5 }
          };

          // Send to background script
          chrome.runtime.sendMessage({ 
              type: 'CACHE_SHOPEE_DATA', 
              url: window.location.href, 
              data: shopeeData 
          }, (response) => {
              if (response && response.success) {
                  // Open localhost tab
                  window.open(`http://localhost:3000/search?q=${encodeURIComponent(window.location.href)}`, '_blank');
                  fab.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> So Sánh Giá RẻChưa';
              } else {
                  alert('Lỗi: Không thể kết nối tới Extension Background.');
                  fab.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> So Sánh Giá RẻChưa';
              }
          });
        } else {
          alert('RẻChưa không tìm thấy giá sản phẩm trên trang này! Vui lòng cuộn trang để tải đầy đủ giao diện.');
          fab.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg> So Sánh Giá RẻChưa';
        }
      });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initReChua);
} else {
  initReChua();
}// Listener for intercepted API Data (for Paste Link flow)
window.addEventListener('message', (event) => {
  if (event.source !== window) return;
  if (event.data && event.data.type === 'RECHUA_SHOPEE_API_INTERCEPT') {
    const payload = event.data.payload;
    
    // Support both /item/get and /pdp/get_pc formats
    // Extract the item object securely
    let item = null;
    if (payload.item) item = payload.item;
    else if (payload.data && payload.data.item) item = payload.data.item;
    else item = payload; // Fallback
    
    if (!item || (!item.price && !item.price_min)) return;
    
    // We only set apiIntercepted = true if we successfully found the item
    apiIntercepted = true;

    const price_min = item.price_min > 0 ? item.price_min : item.price;
    const price_before_discount = item.price_min_before_discount > 0 ? item.price_min_before_discount : item.price_before_discount;
    
    const shopeeData = {
      itemid: item.itemid,
      name: item.name || item.title,
      description: item.description || '',
      price_min: price_min,
      price_before_discount: price_before_discount,
      image: item.image || (item.images && item.images.length > 0 ? item.images[0] : ''),
      item_rating: item.item_rating || { rating_star: 5 }
    };
    
    // If we are in an iframe (mounted by RẻChưa web), send directly to parent
    if (window !== window.parent) {
      window.parent.postMessage({
        type: 'RECHUA_SHOPEE_POPUP_RESULT',
        success: true,
        data: shopeeData
      }, '*');
    } else {
      // Send to background to resolve the active popup extraction request
      chrome.runtime.sendMessage({
        type: 'RESOLVED_SHOPEE_API_DATA',
        data: shopeeData
      }, () => {
          // Dummy callback to gracefully swallow runtime.lastError if background script is sleeping
          if (chrome.runtime.lastError) {
              // Ignore
          }
      });
    }
  }
});
