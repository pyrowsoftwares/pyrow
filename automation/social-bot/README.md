# 🚀 PyRow Social Media AutoPost Bot (Buffer Edition)

Autonomous daily social media marketing system for **Pyrow (pyrow.in)**.  
Generates high-converting tech and business automation posts with custom photorealistic ad creatives and publishes them directly to the **Pyrow LinkedIn Company Page** and **Pyrow Instagram Business Account**.

---

## 📁 Clean Architecture

```
automation/social-bot/
├── assets/
│   ├── pyrow-logo-transparent.png    # Official authentic PyRow logo
│   └── scene_executive_desk.jpg      # Photorealistic 3D sunlit office scene
├── banner_generator.mjs               # Studio-grade 1080x1080 ad generator (Resvg)
├── main.mjs                           # OpenRouter AI + Buffer GraphQL publisher
├── package.json                       # Dependencies (@resvg/resvg-js)
├── .env.example                       # Environment configuration template
└── README.md
```

---

## 🔑 Required API Keys & Secrets

| Secret Name | Service | Purpose |
| :--- | :--- | :--- |
| `OPENROUTER_API_KEY` | [OpenRouter](https://openrouter.ai/) | Free AI content & slogan generation (`openrouter/free`) |
| `BUFFER_ACCESS_TOKEN` | [Buffer](https://buffer.com/) | Publishes directly to LinkedIn Company Page & Instagram |
| `BUFFER_LINKEDIN_CHANNEL_ID` | Buffer | Pyrow LinkedIn Company Page ID (`6b0d4df78541f09ecbf409cc`) |
| `BUFFER_INSTAGRAM_CHANNEL_ID` | Buffer | Pyrow Instagram Business ID (`6b0d4ebe8541f09ecbf410ed`) |

---

## 💻 Local Testing

Run anytime on your computer:
```bash
node automation/social-bot/main.mjs
```

---

## ☁️ Daily Automation (GitHub Actions)

The workflow at `.github/workflows/social_autopost.yml` runs every morning at **09:30 AM IST (04:00 UTC)** completely for free.
