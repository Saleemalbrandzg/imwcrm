// server/gmailService.js
const { google } = require("googleapis");
const axios = require("axios");
const fs = require("fs");
const path = require("path");
const { getAuthedClient } = require("./gmailAuth");

function toBase64Url(buf) {
  return Buffer.from(buf)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function sendEmail({ from, to, cc = [], subject, html, text, attachments = [] }) {
  const auth = await getAuthedClient(); // ✅ ensures refresh before expiry
  const gmail = google.gmail({ version: "v1", auth });

  const boundary = "----=_IMW_" + Date.now();
  const lines = [];

  // headers + body (multipart/mixed)
  lines.push(`From: ${from}`);
  lines.push(`To: ${to}`);
  if (cc && cc.length) lines.push(`Cc: ${cc.join(", ")}`);
  lines.push(`Subject: ${subject}`);
  lines.push("MIME-Version: 1.0");
  lines.push(`Content-Type: multipart/mixed; boundary="${boundary}"`);
  lines.push("");
  lines.push(`--${boundary}`);
  lines.push(`Content-Type: text/html; charset="UTF-8"`);
  lines.push("Content-Transfer-Encoding: 7bit");
  lines.push("");
  lines.push(html || text || "");
  lines.push("");

  // attachments
  for (const f of attachments) {
    let data;
    if (f.path && /^https?:\/\//i.test(f.path)) {
      const resp = await axios.get(f.path, { responseType: "arraybuffer" });
      data = Buffer.from(resp.data);
    } else if (f.path && fs.existsSync(f.path)) {
      data = fs.readFileSync(f.path);
    } else if (f.buffer) {
      data = Buffer.from(f.buffer);
    } else {
      continue;
    }

    const mime = f.mimeType || "application/octet-stream";
    const filename = f.filename || path.basename(f.path || `file-${Date.now()}`);
    lines.push(`--${boundary}`);
    lines.push(`Content-Type: ${mime}; name="${filename}"`);
    lines.push("Content-Transfer-Encoding: base64");
    lines.push(`Content-Disposition: attachment; filename="${filename}"`);
    lines.push("");
    lines.push(Buffer.from(data).toString("base64").replace(/(.{76})/g, "$1\n"));
    lines.push("");
  }

  lines.push(`--${boundary}--`);
  const raw = toBase64Url(Buffer.from(lines.join("\r\n")));
  const res = await gmail.users.messages.send({
    userId: "me",
    requestBody: { raw },
  });

  // res.data.id is the Gmail message id; we also need Message-ID header for matching replies
  // Fetch full to read headers:
  const full = await gmail.users.messages.get({ userId: "me", id: res.data.id, format: "full" });
  const headers = full.data.payload.headers || [];
  const messageId = (headers.find(h => h.name.toLowerCase() === "message-id") || {}).value || "";
  return { gmailId: res.data.id, messageId }; // store messageId in DB as email_id
}

module.exports = { sendEmail };
