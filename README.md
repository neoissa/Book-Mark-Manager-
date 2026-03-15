# 📚 Book-Mark-Manager

A beautiful, modern bookmark management dashboard built with a single HTML file. Organize, search, and access all your bookmarks in one elegant interface.

## ✨ Features

- 🎨 Beautiful dark/light theme support
- 🔍 Fast search functionality
- 📱 Fully responsive design
- 🏷️ Organize bookmarks by categories
- ⚡ No build process required - pure HTML, CSS, and JavaScript
- 🚀 Deployed on Vercel for instant access

## 🚀 Quick Start

### View Live

**Production:** [Your production URL on Vercel]

### Run Locally

#### Option 1: Open Directly
Simply open `dashboard.html` in your web browser.

#### Option 2: Windows Batch File
Double-click `start-dashboard.bat` (Windows only)

#### Option 3: Local Server
```bash
# Using Python
python -m http.server 8000

# Using Node.js
npx http-server

# Then visit http://localhost:8000/dashboard.html
```

## 📂 Repository Structure

```
Book-Mark-Manager/
├── dashboard.html           # Main application (single file!)
├── bookmarks_data.json      # Sample bookmarks data
├── vercel.json             # Vercel deployment configuration
├── start-dashboard.bat     # Windows launcher script
├── DEPLOYMENT.md           # Deployment guide
├── GITHUB-DEPLOYMENTS-GUIDE.md  # Visual guide for GitHub deployments
└── README.md               # This file
```

## 🌐 Deployment

This project uses **Vercel** for automatic deployments.

### What You See in GitHub

#### Production (main branch)
- ✅ Automatic deployment when merged to `main`
- 🟢 Live at production URL
- Green checkmarks on commits

#### Preview (Pull Requests)
- ✅ Automatic preview for each PR
- 🔗 Unique URL for each PR/commit
- Vercel bot comments with preview links

### Detailed Deployment Info

For detailed information about deployments:
- 📖 [DEPLOYMENT.md](DEPLOYMENT.md) - Complete deployment guide
- 📸 [GITHUB-DEPLOYMENTS-GUIDE.md](GITHUB-DEPLOYMENTS-GUIDE.md) - Visual guide with examples

### Quick Deployment Reference

| Action | Result |
|--------|--------|
| Merge to `main` | 🚀 Production deployment |
| Open PR | 🔍 Preview deployment |
| Push to PR | 🔄 Preview updated |
| Merge PR | ✅ Production updated, preview deleted |

## 🛠️ Configuration

### Vercel Configuration (`vercel.json`)

```json
{
    "version": 2,
    "builds": [
        {
            "src": "dashboard.html",
            "use": "@vercel/static"
        }
    ],
    "routes": [
        {
            "src": "/(.*)",
            "dest": "/dashboard.html"
        }
    ]
}
```

### Customizing Bookmarks

Edit `bookmarks_data.json` or use the dashboard's built-in bookmark management features.

## 🎨 Theming

The dashboard supports both dark and light themes:
- Toggle theme using the theme switcher in the UI
- Theme preference is saved to localStorage
- Default theme: Dark mode

## 📱 Browser Support

- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🧪 Development

### No Build Process!

This is a **zero-build** project. Everything is contained in a single HTML file:
- Embedded CSS styles
- Inline JavaScript
- No dependencies to install
- No compilation required

### Making Changes

1. Edit `dashboard.html` directly
2. Refresh your browser to see changes
3. Commit and push to GitHub
4. Vercel automatically deploys

### Testing Locally

Open the file in any browser - that's it! No local server required (though recommended for best experience).

## 🔐 Security

- No backend required
- All data stored client-side
- No API keys or secrets needed
- Safe to deploy publicly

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
