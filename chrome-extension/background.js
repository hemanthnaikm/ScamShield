// Replace with your deployed Vercel URL once live (e.g., "https://vercel.app")
const SCAMSHIELD_BASE_URL = "https://sccamshield.vercel.app/";

const safeCache = new Set();

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "loading" || !tab.url) return;

  const url = tab.url;

  // Ignore internal browser pages and ScamShield itself
  if (
    url.startsWith("chrome://") ||
    url.startsWith("edge://") ||
    url.startsWith("about:") ||
    url.startsWith(SCAMSHIELD_BASE_URL) ||
    url.includes("vercel.app")
  ) {
    return;
  }

  // Skip already-verified safe domains in this session
  try {
    const hostname = new URL(url).hostname;
    if (safeCache.has(hostname)) return;

    const response = await fetch(`${SCAMSHIELD_BASE_URL}/api/scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target: url }),
    });

    if (!response.ok) return;
    const data = await response.json();

    if (data.riskLevel === "DANGEROUS" || data.riskLevel === "SUSPICIOUS") {
      // Immediately redirect the tab to ScamShield's Regional Warning Overlay!
      const warningUrl = `${SCAMSHIELD_BASE_URL}/?url=${encodeURIComponent(url)}`;
      chrome.tabs.update(tabId, { url: warningUrl });
    } else {
      safeCache.add(hostname);
    }
  } catch (err) {
    // Fail silently if offline
  }
});
