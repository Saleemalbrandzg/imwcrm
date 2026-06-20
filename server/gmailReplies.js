// server/gmailReplies.js
const { google } = require("googleapis");
const { getAuthedClient } = require("./gmailAuth");

function b64urlToBuffer(b64url) {
  const pad = "=".repeat((4 - (b64url.length % 4)) % 4);
  const b64 = (b64url + pad).replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(b64, "base64");
}

async function getGmail() {
  const auth = await getAuthedClient();
  return google.gmail({ version: "v1", auth });
}

async function listUnreadMessageIds(query = "in:inbox is:unread newer_than:30d", max = 100) {
  const gmail = await getGmail();
  let ids = [];
  let pageToken = undefined;
  do {
    const res = await gmail.users.messages.list({
      userId: "me",
      q: query,
      maxResults: Math.min(100, max - ids.length),
      pageToken,
    });
    const items = res.data.messages || [];
    ids.push(...items.map(i => i.id));
    pageToken = res.data.nextPageToken;
  } while (pageToken && ids.length < max);
  return ids;
}

async function getMessageFull(id) {
  const gmail = await getGmail();
  const res = await gmail.users.messages.get({ userId: "me", id, format: "full" });
  return res.data;
}

function getHeader(headers, name) {
  const h = headers.find(h => h.name.toLowerCase() === name.toLowerCase());
  return h ? h.value : "";
}

// function cleanReplyContent(body) {
//   if (!body) return "";

//   // Gmail style quoted reply हटाओ
//   const patterns = [
//     /^On .* wrote:$/m, // Gmail/Outlook style
//     /^-----Original Message-----$/m, // Outlook/Thunderbird style
//   ];

//   for (const p of patterns) {
//     const idx = body.search(p);
//     if (idx !== -1) {
//       return body.substring(0, idx).trim();
//     }
//   }

//   return body.trim();
// }
function cleanReplyContent(body) {
  if (!body) return "";

  // Pehle plain text ke liye simple check
  const plainPatterns = [
    /^On .*wrote:$/m,
    /^-----Original Message-----$/m,
  ];

  for (const p of plainPatterns) {
    const idx = body.search(p);
    if (idx !== -1) {
      return body.substring(0, idx).trim();
    }
  }

  // Agar HTML hai toh uske liye aur aggressive strip karo
  // Gmail reply ke andar aksar <blockquote> me purana message hota hai
  if (body.includes("<blockquote")) {
    return body.split(/<blockquote[^>]*>/i)[0].trim();
  }

  // Outlook/Thunderbird type HTML replies me horizontal rule hota hai
  if (body.includes("<hr")) {
    return body.split(/<hr[^>]*>/i)[0].trim();
  }

  return body.trim();
}

async function extractBodyAndAttachments(message) {
  const gmail = await getGmail();

  let bodyText = "";
  let bodyHtml = "";
  const attachments = [];

  async function walk(part, messageId) {
    if (!part) return;
    const mimeType = part.mimeType || "";
    const body = part.body || {};
    const data = body.data;

    if (mimeType === "text/plain" && data && !bodyText) {
      bodyText = b64urlToBuffer(data).toString("utf8");
      bodyText = cleanReplyContent(bodyText);   // 🟢 साफ़ reply content only
    }
    if (mimeType === "text/html" && data && !bodyHtml) {
      // bodyHtml = b64urlToBuffer(data).toString("utf8");
      // bodyHtml = cleanReplyContent(
      //   bodyHtml.replace(/<br>/gi, "\n").replace(/<\/?[^>]+(>|$)/g, "")
      // ); // 🟢 HTML को plain text में और clean
      // ✅ raw HTML preserve karo
      bodyHtml = b64urlToBuffer(data).toString("utf8");

      // optional: agar quoted reply remove karna hai toh HTML safe strip
      bodyHtml = cleanReplyContent(bodyHtml);
    }

    // attachment parts
    const filename = part.filename;
    if (filename && body.attachmentId) {
      const att = await gmail.users.messages.attachments.get({
        userId: "me",
        messageId,
        id: body.attachmentId,
      });
      const buf = b64urlToBuffer(att.data.data);
      attachments.push({
        filename,
        mimeType,
        data: buf,
      });
    }

    // nested parts
    if (part.parts && part.parts.length) {
      for (const p of part.parts) {
        await walk(p, messageId);
      }
    }
  }

  await walk(message.payload, message.id);

  return { bodyText, bodyHtml, attachments };
}

async function markRead(id) {
  const gmail = await getGmail();
  await gmail.users.messages.modify({
    userId: "me",
    id,
    requestBody: { removeLabelIds: ["UNREAD"] },
  });
}

module.exports = {
  listUnreadMessageIds,
  getMessageFull,
  getHeader,
  extractBodyAndAttachments,
  markRead,
};
