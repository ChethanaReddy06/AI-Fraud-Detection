# 🛡️ ScamShield — AI Fraud Detection for Rural India
### AADHYA 3.0 Hackathon | AI for Social Good

## 🚀 Quick Start (5 minutes)

### 1. Install dependencies
```bash
npm install
```

### 2. Set up API Keys
Copy `.env.local` to `.env` and fill in your keys:

```bash
cp .env.local .env
```

**Anthropic Claude API Key:**
- Go to https://console.anthropic.com
- Create API Key → copy it into `REACT_APP_ANTHROPIC_API_KEY`

**Firebase:**
- Go to https://console.firebase.google.com
- Create project → Add Web App → Copy config values into `.env`
- In Firebase Console: Enable Firestore Database (Start in test mode)

### 3. Run the app
```bash
npm start
```
App opens at http://localhost:3000

---

## 📁 Project Structure

```
src/
├── components/
│   ├── Navbar.js           # Top navigation
│   ├── HelplineBanner.js   # Sticky 1930 helpline
│   ├── InputSection.js     # Text/OCR/Voice input tabs
│   ├── ScamMeter.js        # Animated SVG gauge
│   └── MessageHighlight.js # Keyword highlighter
├── pages/
│   ├── HomePage.js         # Main input + examples
│   ├── AnalyzePage.js      # Full results display
│   ├── DashboardPage.js    # Live stats from Firebase
│   └── AwarenessPage.js    # Education content
├── lib/
│   ├── claude.js           # Anthropic API calls
│   ├── firebase.js         # Firestore read/write
│   └── scamExamples.js     # Demo examples
└── App.js                  # Router setup
```

## 🌟 Features Built
- [x] Text / Screenshot (OCR) / Voice input
- [x] Claude AI fraud analysis with JSON output
- [x] Animated Scam Score meter (0-100)
- [x] Keyword highlighting in original message
- [x] Action steps + prevention tips
- [x] English / Telugu / Hindi toggle
- [x] Firebase Firestore logging
- [x] Live dashboard with fraud stats
- [x] Awareness page with scam guides
- [x] 1930 helpline always visible
- [x] 5 preloaded demo examples

## 🎯 Demo Flow for Judges
1. Open app → paste Example 3 (KBC Lottery)
2. Click "Check Now" → watch 1.5s animated meter
3. Show keyword highlights + action steps
4. Toggle Telugu language
5. Go to Dashboard → show live charts
6. Show Awareness page
7. Point to always-visible 1930 helpline
