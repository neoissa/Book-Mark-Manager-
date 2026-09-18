# ⚡ MyHub — Modern Bookmark Manager & Productivity Suite

A fast, zero-build personal dashboard and bookmark management suite with offline persistence, seamless multi-device cloud synchronization, native mobile PWA support, and a unified Command Palette.

---

## ✨ Features at a Glance

### 🔖 Bookmarks & Media Management
- **Personal & Work Separation**: Distinct workspaces for personal and work bookmark collections.
- **Universal HTML Import & Export**: 1-click Netscape HTML export/import compatible with Chrome, Safari, Edge, Firefox, and Brave.
- **High-Res Favicons**: Crisp 64px favicons with dynamic SVG generated monogram fallbacks.
- **Link Health Scanner**: Detect broken links, malformed URLs, or unreachable domains with 1-click batch repair.
- **Drag-and-Drop**: Drop `.html` or `.json` bookmark files directly onto the screen.

### ⚡ Unified Command Palette (`Ctrl+K` / `⌘K`)
- Instant spotlight search matching across bookmarks, notes, tasks, 3D printing, games, and videos.
- Direct system commands: `> New Task`, `> New Daily Note`, `> Start Pomodoro`, `> Sync Now`, `> Switch Theme`, etc.
- Complete keyboard navigation with `↑`, `↓`, `Enter`, and `Esc`.

### 📱 Full Mobile & Native PWA Experience
- **Responsive Layout**: Optimized bottom navigation, swipeable sidebar drawer, and safe-area inset protection.
- **Web Share Target**: Share links directly from Safari/Chrome share sheet into MyHub.
- **Live App Icon Badges**: Displays pending and overdue task count badges on your phone's home screen.
- **Offline First**: Service worker caching (`sw.js`) and unlimited IndexedDB storage (`IDB_STORE`).

### ⏱️ Integrated Productivity
- **Pomodoro Focus Timer**: 25m Focus / 5m Break / 15m Long Break with synthesized Web Audio chimes.
- **Home Quick Capture / Scratchpad**: Fast note-taking on the Home Bento grid with 1-click append to today's Daily Notes.
- **Daily Notes**: Multi-note daily journal with rich formatting and category tagging.
- **Tasks & Subtasks**: Hierarchical task tracking with due dates, priority tags, and category filters.

### ☁️ Smooth Multi-Device Cloud Sync
- **1-Click Device Pairing**: Copy your pairing key on Computer 1, paste it on your phone or Computer 2, and connect instantly.
- **Conflict-Free 3-Way Merge**: Non-destructive merger ensures no bookmark, task, or note is lost during concurrent edits.
- **Optional End-to-End Encryption (E2EE)**: Client-side AES-GCM-256 encryption with PBKDF2 key derivation.

---

## 🚀 Quick Start

### 1. Run Locally
- **Windows**: Double-click `start-dashboard.bat`.
- **Local Server**:
  ```bash
  # Python
  python -m http.server 8000
  # Node.js
  npx http-server -p 8000
  ```
  Then open `http://localhost:8000` or `http://localhost:8000/dashboard.html`.

### 2. Deploy to GitHub Pages (Free HTTPS)
1. Go to your repository on GitHub.
2. Navigate to **Settings** → **Pages**.
3. Under **Build and deployment** → **Branch**, select `main` and `/ (root)` → Click **Save**.
4. Your dashboard will be live at:
   ```
   https://<your-username>.github.io/Book-Mark-Manager-/
   ```

### 3. Deploy to Vercel
1. Import this repository into [vercel.com](https://vercel.com).
2. The project uses `vercel.json` with preconfigured PWA headers and clean routing.

---

## 📱 Mobile Installation (Add to Home Screen)

### iPhone (iOS Safari)
1. Open your live HTTPS URL in **Safari**.
2. Tap the **Share** button (square with arrow pointing up).
3. Scroll down and tap **Add to Home Screen**.
4. Launch MyHub directly from your home screen in full-screen standalone mode.

### Android (Google Chrome)
1. Open your live HTTPS URL in **Chrome**.
2. Tap the **3-dots menu** in the top right corner.
3. Tap **Install App** or **Add to Home screen**.

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl + K` / `⌘ + K` | Open Unified Command Palette |
| `/` | Focus Search Input |
| `Esc` | Close Modals / Command Palette |
| `?` | View Keyboard Shortcuts Modal |

---

## 📂 Repository Structure

```
Book-Mark-Manager/
├── dashboard.html           # Monolithic core dashboard application
├── index.html               # Root redirect entrypoint for static hosting
├── manifest.webmanifest     # PWA manifest with Web Share Target
├── sw.js                    # Service worker offline caching
├── vercel.json              # Vercel deployment configuration
├── start-dashboard.bat      # Windows one-click local launcher
├── bookmarks_data.json      # Default bookmarks dataset
├── DEPLOYMENT.md            # Detailed deployment guide
└── README.md                # Project documentation
```

## 📊 Tech Stack

- **Frontend:** Pure HTML5, CSS3, JavaScript (ES6+)
- **Icons:** Font Awesome 6.5.1
- **Hosting:** Vercel
- **Version Control:** Git/GitHub

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes to `dashboard.html`
4. Commit your changes (`git commit -m 'Add amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request
7. Wait for preview deployment from Vercel
8. Review the preview before merging

## 📈 Deployment Status

### Current Branches

- `main` - Production branch (auto-deployed)
- `copilot/*` - Feature branches (preview deployments)
- `codex/*` - Automated feature branches

### Recent Deployments

Check the [Environments](../../deployments) tab to see:
- Production status
- Active preview deployments
- Deployment history

## 🐛 Issues & Bugs

Found a bug? [Open an issue](../../issues/new) and include:
- Browser version
- Steps to reproduce
- Expected vs actual behavior
- Screenshots (if applicable)

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 👤 Author

**Hassan** ([@neoissa](https://github.com/neoissa))

## 🌟 Show Your Support

Give a ⭐️ if this project helped you!

---

## 📚 Additional Resources

- [Vercel Documentation](https://vercel.com/docs)
- [GitHub Deployments](https://docs.github.com/en/actions/deployment)
- [Font Awesome Icons](https://fontawesome.com/icons)

---

## 🎯 Quick Links

- 🏠 [Production Site](#) - Add your URL
- 📖 [Deployment Guide](DEPLOYMENT.md)
- 📸 [GitHub Deployments Visual Guide](GITHUB-DEPLOYMENTS-GUIDE.md)
- 🐛 [Report Bug](../../issues/new)
- 💡 [Request Feature](../../issues/new)

---

*Built with ❤️ using plain HTML, CSS, and JavaScript*
