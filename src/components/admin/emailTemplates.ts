const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character] ?? character);

export const EMAIL_TEMPLATES: Record<string, { name: string; subject: string; getHtml: (recipientName?: string) => string }> = {
  "algemeen-contact": {
    name: "Algemeen contact",
    subject: "Contact met Woonaanbod NL",
    getHtml: (name?: string) => `<div><p>${name ? `Beste ${escapeHtml(name)},` : "Beste lezer,"}</p><p>Neem voor vragen over Woonaanbod NL contact op via <a href="mailto:info@woonaanbod-nl.nl">info@woonaanbod-nl.nl</a>.</p><p>Met vriendelijke groet,<br />Team Woonaanbod NL</p></div>`,
  },
};
