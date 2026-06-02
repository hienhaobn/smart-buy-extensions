// Listen for extension installation to register the context menu
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "rechua-check",
    title: "So sÃ¡nh giÃ¡ vá»›i Ráº»ChÆ°a? '%s'",
    contexts: ["selection"]
  });
  console.log("Ráº»ChÆ°a? Extension - Context Menu Registered successfully.");
});

// Listen for context menu click events
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "rechua-check" && tab && tab.id) {
    const selectedText = info.selectionText;
    
    // Dispatch selected text to content.js to render floating sidebar panel
    chrome.tabs.sendMessage(tab.id, {
      action: "check_price",
      text: selectedText
    }).catch(err => {
      console.warn("Could not dispatch message to content script: ", err);
      // Fallback: execute injection if script isn't active
      chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ["content.js"]
      }).then(() => {
        chrome.tabs.sendMessage(tab.id, {
          action: "check_price",
          text: selectedText
        });
      });
    });
  }
});

const shopeeCache = new Map();
let activePopupExtraction = null;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'CACHE_SHOPEE_DATA') {
    // Clean up url (remove query params)
    const cleanUrl = request.url.split('?')[0];
    shopeeCache.set(cleanUrl, request.data);
    
    // Optional: expire cache after 15 minutes to save memory
    setTimeout(() => {
        shopeeCache.delete(cleanUrl);
    }, 15 * 60 * 1000);

    sendResponse({ success: true });
    return true;
  }

  if (request.type === 'GET_SHOPEE_CACHE') {
    const cleanUrl = request.url.split('?')[0];
    
    let foundData = shopeeCache.get(cleanUrl);
    
    if (!foundData) {
        // Fallback: search by itemId
        const match = request.url.match(/-i\.\d+\.(\d+)/) || request.url.match(/product\/\d+\/(\d+)/);
        if (match) {
            const reqItemId = match[1];
            for (const [key, val] of shopeeCache.entries()) {
                if (val.itemid == reqItemId) {
                    foundData = val;
                    break;
                }
            }
        }
    }

    if (foundData) {
      sendResponse({ success: true, data: foundData });
    } else {
      // Fallback: Try fetching directly from Shopee API!
      const urlMatch = request.url.match(/-i\.(\d+)\.(\d+)/) || request.url.match(/product\/(\d+)\/(\d+)/);
      if (urlMatch) {
          const shopId = urlMatch[1];
          const itemId = urlMatch[2];
          
          fetch(`https://shopee.vn/api/v4/item/get?itemid=${itemId}&shopid=${shopId}`, {
              headers: {
                  'x-shopee-language': 'vi',
                  'x-api-source': 'pc',
                  'accept': 'application/json'
              }
          })
          .then(res => res.json())
          .then(data => {
              if (data && data.data && data.data.item) {
                  const item = data.data.item;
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
                  
                  // Cache it
                  shopeeCache.set(cleanUrl, shopeeData);
                  setTimeout(() => shopeeCache.delete(cleanUrl), 15 * 60 * 1000);
                  
                  sendResponse({ success: true, data: shopeeData });
              } else {
                  sendResponse({ success: false, error: 'API Error: ' + JSON.stringify(data) });
              }
          })
          .catch(err => {
              sendResponse({ success: false, error: 'Fetch Error: ' + err.toString() });
          });
      } else {
          sendResponse({ success: false, error: 'Invalid URL format' });
      }
    }
    return true;
  }



  if (request.type === 'RESOLVED_SHOPEE_API_DATA') {
      if (activePopupExtraction) {
          activePopupExtraction.resolve(request.data);
      }
      return true;
  }
});

// Create Context Menu for easy access
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "rechua-compare",
    title: "So sánh giá với RẻChưa?",
    contexts: ["selection", "link", "page"]
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "rechua-compare") {
    let urlToSearch = info.linkUrl || info.pageUrl;
    
    // If it's a shopee link, we should inform the user to use the on-page button instead
    // But since context menu can run on other pages, we'll just redirect to the app.
    // If it's Shopee, the web app will now instruct the user to use the extension button.
    chrome.tabs.create({ url: `http://localhost:3000/search?q=${encodeURIComponent(urlToSearch)}` });
  }
});
