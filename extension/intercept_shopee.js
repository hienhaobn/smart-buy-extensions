(function() {
  const originalFetch = window.fetch;
  
  window.fetch = async function(...args) {
    const response = await originalFetch.apply(this, args);
    
    try {
      const url = args[0] instanceof Request ? args[0].url : args[0];
      
      if (typeof url === 'string' && (url.includes('api/v4/item/get') || url.includes('api/v4/pdp/get_pc'))) {
        const clone = response.clone();
        clone.json().then(data => {
          if (data) {
            window.postMessage({ type: 'RECHUA_SHOPEE_API_INTERCEPT', payload: data }, '*');
          }
        }).catch(err => console.error("RẻChưa Intercept Error:", err));
      }
    } catch (e) {
      // Ignore errors to not break the page
    }
    
    return response;
  };

  // Also patch XMLHttpRequest just in case Shopee falls back to it
  const originalOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function(method, url, ...rest) {
    this.addEventListener('load', function() {
      if (typeof url === 'string' && (url.includes('api/v4/item/get') || url.includes('api/v4/pdp/get_pc'))) {
        try {
          const data = JSON.parse(this.responseText);
          if (data) {
            window.postMessage({ type: 'RECHUA_SHOPEE_API_INTERCEPT', payload: data }, '*');
          }
        } catch(e) {}
      }
    });
    return originalOpen.call(this, method, url, ...rest);
  };
})();
