window.addEventListener('message', (event) => {
  // Only accept messages from the same window
  if (event.source !== window) return;

  if (event.data && event.data.type === 'RECHUA_FETCH_SHOPEE_CACHE') {
    try {
      chrome.runtime.sendMessage({
        type: 'GET_SHOPEE_CACHE',
        url: event.data.url
      }, (response) => {
        window.postMessage({
          type: 'RECHUA_SHOPEE_CACHE_RESULT',
          success: response ? response.success : false,
          data: response ? response.data : null
        }, '*');
      });
    } catch (e) {
      if (e.message.includes('Extension context invalidated')) {
        alert("RẻChưa Extension vừa được cập nhật. Vui lòng F5 (Tải lại) trang web này để tiếp tục sử dụng!");
      }
    }
  }
  
  if (event.data && event.data.type === 'RECHUA_FETCH_SHOPEE_NEW_TAB') {
    try {
      chrome.runtime.sendMessage({
        type: 'OPEN_SHOPEE_BACKGROUND_TAB',
        url: event.data.url
      }, (response) => {
        window.postMessage({
          type: 'RECHUA_SHOPEE_POPUP_RESULT',
          success: response ? response.success : false,
          data: response && response.success ? response.data : null,
          error: response && response.error ? response.error : undefined
        }, '*');
      });
    } catch(e) {}
  }
});
