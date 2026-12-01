# Nova Wallet — Digital Wallet System

A clean, responsive student project featuring a demo wallet dashboard, add-money flow, send-money flow, transaction history, and voice-assisted payment.

## Requirements
- Node.js 18 or newer
- VS Code
- Google Chrome recommended for voice recognition

## Run in VS Code
1. Extract `Nova-Digital-Wallet.zip`.
2. Open the extracted `digital-wallet-system` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:
   ```bash
   npm install
   npm start
   ```
5. Open **http://localhost:3000** in Chrome.

Keep the terminal running while using the website. Press `Ctrl + C` to stop the server.

## Demo features
- Dashboard with wallet balance and transaction history.
- Add money to the demo wallet.
- Send money to a recipient.
- Voice payment: click **Voice payment → Start listening**, then say something like **“Pay 250 to Priya”**. Check the filled recipient and amount, enter the PIN, and confirm.
- Voice recognition uses the browser Web Speech API. It generally works best in Chrome and requires microphone permission. If voice recognition is unavailable, use the normal send-money form.
- Demo PIN: `1234`.
- Data is stored locally in `data/wallet.json`. You can reset the demo by restoring that file from the original ZIP.

## Project structure
```text
digital-wallet-system/
├── data/
│   └── wallet.json
├── public/
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── package.json
├── server.js
└── README.md
```

## Important security note
This is an educational prototype only. It does **not** connect to a bank, UPI, payment gateway, or real wallet account. The balance and transactions are sample data. The PIN is a hard-coded demo PIN, and the local JSON file is not secure storage. Do not use real financial or personal information. A production wallet needs authentication, encrypted storage, server-side authorization, secure PIN handling, audit logs, fraud controls, HTTPS, and a regulated payment provider.
