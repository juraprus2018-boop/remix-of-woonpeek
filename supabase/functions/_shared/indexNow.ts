/** Reports new or changed public pages to Bing/Yandex via IndexNow; failures are logged, never thrown. */
const KEY = "b8f3e2a1d4c5f6e7a9b0c1d2e3f4a5b6";
const SITE = "https://www.woonaanbod-nl.nl";

export async function submitToIndexNow(urls: string[]): Promise<void> {
  const list = [...new Set(urls)].filter((u) => u.startsWith(SITE)).slice(0, 10000);
  if (list.length === 0) return;
  try {
    const resp = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: "www.woonaanbod-nl.nl", key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList: list }),
    });
    console.log(`IndexNow: submitted ${list.length} URLs, status ${resp.status}`);
  } catch (e) {
    console.error("IndexNow submission error:", e);
  }
}
