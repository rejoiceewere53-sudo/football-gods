FOOTBALL GODS - WEBSITE STARTER

WHAT'S INCLUDED
- Renamed Football Gods website
- Free, VIP and Premium plan display
- Safe placeholder subscription buttons (no payments are collected)
- Google sign-in for one allowlisted administrator Gmail account
- Football-data.org fixtures and standings API proxy

REQUIREMENTS
- Node.js 18 or newer
- A football-data.org API token (optional until you want fixtures/tables)
- A Google OAuth 2.0 Web application client ID (for admin sign-in)
- HTTPS hosting before production use

RUN LOCALLY
1. Extract this ZIP.
2. Open a terminal in the extracted football_gods folder.
3. Set environment variables before starting the server:
   FOOTBALL_DATA_TOKEN=your_football_data_token
   GOOGLE_CLIENT_ID=your_google_oauth_web_client_id
   ADMIN_EMAIL=your_admin_gmail_address
   SESSION_SECRET=a_long_random_secret_at_least_32_characters
   PORT=3000
4. Run: node server.mjs
5. Open http://localhost:3000

On macOS/Linux, for a one-session test:
  export FOOTBALL_DATA_TOKEN='...'
  export GOOGLE_CLIENT_ID='...'
  export ADMIN_EMAIL='youraddress@gmail.com'
  export SESSION_SECRET='use-a-long-random-secret-value-here'
  node server.mjs

On Windows PowerShell:
  $env:FOOTBALL_DATA_TOKEN='...'
  $env:GOOGLE_CLIENT_ID='...'
  $env:ADMIN_EMAIL='youraddress@gmail.com'
  $env:SESSION_SECRET='use-a-long-random-secret-value-here'
  node server.mjs

GOOGLE ADMIN SIGN-IN SETUP
1. In Google Cloud Console, create/select a project.
2. Configure the OAuth consent screen.
3. Create an OAuth Client ID of type Web application.
4. Add your deployed website origin to Authorized JavaScript origins.
5. Copy the client ID into GOOGLE_CLIENT_ID on your server.
6. Put the single administrator Gmail address in ADMIN_EMAIL on the server.
7. Generate a long random SESSION_SECRET and keep it private.
8. Deploy behind HTTPS. Do not put secrets in index.html or share them in public code.

IMPORTANT SECURITY NOTES
- The server checks the Google ID token with Google, verifies the client ID and verified email, and only accepts the exact ADMIN_EMAIL configured on the server.
- Never put your Gmail password in this website. Google sign-in does not need it.
- Keep all environment variables private. Never paste API keys or SESSION_SECRET into public chats or source files.
- This is a starter project, not a fully hosted production service. Use HTTPS, secure hosting, backups and security review before launch.

PAID MEMBERSHIPS
- VIP and Premium are shown as planned paid tiers; prices are intentionally marked “Set price”.
- Buttons are placeholders and do not collect money or create paid accounts.
- To accept real subscriptions, an adult/site owner should select a reputable payment provider, configure server-side checkout and webhooks, and add secure subscription status checks. Never trust a price or payment-success message supplied only by the browser.
- You can edit plan names, descriptions and displayed prices in index.html after deciding the actual features and pricing.

FOOTBALL DATA
- The free football-data.org plan may provide delayed data and has usage limits. Refreshing every minute does not make provider data live.
- The token is kept on the server, not in the browser.
