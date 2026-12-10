/** Best-effort per-worker caps; no visitor records are persisted. */
export class SearchAiLimit {
  private clients = new Map<string, { count: number; until: number }>();
  private window = { count: 0, until: 0 };
  allow(client: string, now = Date.now()) {
    if (now >= this.window.until) this.window = { count: 0, until: now + 3600000 };
    for (const [key, value] of this.clients) if (now >= value.until) this.clients.delete(key);
    const current = this.clients.get(client) ?? { count: 0, until: now + 60000 };
    if (current.count >= 5 || this.window.count >= 100 || this.clients.size >= 1000) return false;
    current.count += 1;
    this.window.count += 1;
    this.clients.set(client, current);
    return true;
  }
}
