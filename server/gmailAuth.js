// // server/gmailAuth.js
// const fs = require("fs");
// const path = require("path");
// const express = require("express");
// const { google } = require("googleapis");
// require("dotenv").config();

// const router = express.Router();

// const CREDENTIALS_PATH = path.join(__dirname, "credentials.json");
// const TOKEN_PATH = path.join(__dirname, "token.json");

// function loadCredentials() {
//   const { web, installed } = JSON.parse(fs.readFileSync(CREDENTIALS_PATH, "utf8"));
//   const src = web || installed;
//   return {
//     client_id: src.client_id,
//     client_secret: src.client_secret,
//     redirectUri: process.env.REDIRECT_URI || src.redirect_uris[0],
//   };
// }

// function getOAuth2Client() {
//   const { client_id, client_secret, redirectUri } = loadCredentials();
//   return new google.auth.OAuth2(client_id, client_secret, redirectUri);
// }

// function haveToken() {
//   return fs.existsSync(TOKEN_PATH) && fs.statSync(TOKEN_PATH).size > 0;
// }

// // function loadTokens(oAuth2) {
// //   const tokens = JSON.parse(fs.readFileSync(TOKEN_PATH, "utf8"));
// //   oAuth2.setCredentials(tokens);
// // }

// function loadTokens(oAuth2) {
//   const tokens = JSON.parse(fs.readFileSync(TOKEN_PATH, "utf8"));
//   oAuth2.setCredentials(tokens);

//   // Listen for auto-refresh events and save new tokens
//   oAuth2.on("tokens", (newTokens) => {
//     if (newTokens.refresh_token) {
//       tokens.refresh_token = newTokens.refresh_token;
//     }
//     if (newTokens.access_token) {
//       tokens.access_token = newTokens.access_token;
//     }
//     fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));
//   });
// }

// async function getAuthedClient() {
//   const oAuth2 = getOAuth2Client();
//   if (!haveToken()) {
//     throw new Error("Authorize first: open /auth and complete Google login.");
//   }
//   loadTokens(oAuth2);
//   return oAuth2;
// }

// // ---- Routes ----

// // 1) Kick off auth
// router.get("/auth", (req, res) => {
//   const oAuth2 = getOAuth2Client();
//   const scopes = (process.env.GMAIL_SCOPES || "").split(/\s+/).filter(Boolean);
//   const authUrl = oAuth2.generateAuthUrl({
//     access_type: "offline",
//     prompt: "consent",
//     scope: scopes.length ? scopes : ["https://www.googleapis.com/auth/gmail.send"],
//   });
//   res.redirect(authUrl);
// });

// // 2) OAuth callback → save token.json
// router.get("/oauth2callback", async (req, res) => {
//   const code = req.query.code;
//   const oAuth2 = getOAuth2Client();
//   const { tokens } = await oAuth2.getToken(code);

//   // ⚠️ Only the first time you’ll get refresh_token
//   // Save both access_token and refresh_token
//   fs.writeFileSync(TOKEN_PATH, JSON.stringify(tokens, null, 2));

//   res.send("✅ Authorized. token.json saved. You can close this tab.");
// });

// // small guard
// async function ensureAuthed(req, res, next) {
//   try {
//     await getAuthedClient();
//     next();
//   } catch (e) {
//     res.status(401).json({ ok: false, message: e.message, go_to: "/auth" });
//   }
// }

// module.exports = { router, getAuthedClient, ensureAuthed };
"use strict";
const fs = require("fs");
const path = require("path");
const { google } = require("googleapis");

const SCOPESS = [
  "https://www.googleapis.com/auth/gmail.readonly", // Read emails
  "https://www.googleapis.com/auth/gmail.modify",   // Modify (mark as read/delete)
  "https://www.googleapis.com/auth/gmail.send",     // Send emails
];

const credentials = require("./credentials.json");
const { client_secret, client_id, redirect_uris } = credentials.web;

const oAuth2Client = new google.auth.OAuth2(
  client_id,
  client_secret,
  redirect_uris[0]
);

const TOKEN_PATH = path.join(__dirname, "token.json");

// Load tokens from file if exist
function loadSavedTokens() {
  if (fs.existsSync(TOKEN_PATH)) {
    const savedTokens = JSON.parse(fs.readFileSync(TOKEN_PATH));
    oAuth2Client.setCredentials(savedTokens);
  }
}
loadSavedTokens();

// Utility → get authenticated client (auto-refresh before 5 mins expiry)
async function getAuthedClient() {
  let tokens = oAuth2Client.credentials;
  const expiryDate = tokens.expiry_date || 0;
  const now = Date.now();

  // Refresh if token will expire in less than 5 mins
  if (expiryDate - now < 5 * 60 * 1000) {
    console.log("🔄 Refreshing token before expiry...");
    const newTokens = await oAuth2Client.refreshAccessToken();
    oAuth2Client.setCredentials(newTokens.credentials);

    // Save refreshed tokens
    fs.writeFileSync(TOKEN_PATH, JSON.stringify(newTokens.credentials, null, 2));
    console.log("✅ Token refreshed and saved");
  }

  return oAuth2Client;
}

module.exports = {
  oAuth2Client,
  getAuthedClient,
  TOKEN_PATH,
  SCOPESS,
};
