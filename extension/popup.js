document.addEventListener("DOMContentLoaded", () => {
  const searchForm = document.getElementById("search-form");
  const searchInput = document.getElementById("search-input");
  const goDashboard = document.getElementById("go-dashboard");
  const goHome = document.getElementById("go-home");

  // Helper to open tab in Chrome
  const openTab = (url) => {
    chrome.tabs.create({ url });
  };

  // Submit search form
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const query = searchInput.value.trim();
    if (query) {
      const webUrl = `http://localhost:3000/search?q=${encodeURIComponent(query)}`;
      openTab(webUrl);
    }
  });

  // Navigate to Dashboard
  goDashboard.addEventListener("click", (e) => {
    e.preventDefault();
    openTab("http://localhost:3000/tracker");
  });

  // Navigate to Home
  goHome.addEventListener("click", (e) => {
    e.preventDefault();
    openTab("http://localhost:3000/");
  });
});
