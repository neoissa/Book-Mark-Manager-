# Deployment Guide: Preview and Production

## 🚀 What You See in GitHub

### Production Deployment

**Branch:** `main`  
**Status:** Automatically deployed to production via Vercel  
**URL:** Your primary production URL (visible in Vercel dashboard)

When you:
- Merge a Pull Request to `main`
- Push directly to `main`

→ **Vercel automatically deploys to production** within 1-2 minutes

**What you see in GitHub:**
1. Green checkmark ✅ next to commits on `main` (if Vercel checks are enabled)
2. "Deployment" status in commit/PR page showing "Active" deployment
3. Link to live production site in the deployment section

---

### Preview Deployments

**Branches:** Any feature branch or Pull Request  
**Status:** Automatically deployed as preview  
**URL:** Unique preview URL for each PR (e.g., `https://book-mark-manager-abc123.vercel.app`)

When you:
- Open a Pull Request
- Push new commits to an existing PR

→ **Vercel creates a unique preview URL** for that PR

**What you see in GitHub:**
1. Comment from Vercel bot on your PR with preview links
2. "View deployment" button in PR checks section
3. Each commit gets its own preview URL
4. Preview deployments are temporary and deleted after PR is merged/closed

---

## 📊 Deployment Flow Diagram

```
┌─────────────────┐
│  Feature Branch │
│  (e.g., copilot/│
│  feature-x)     │
└────────┬────────┘
         │
         │ Create PR
         ▼
┌─────────────────┐         ┌──────────────────┐
│  Pull Request   │────────▶│  Vercel Preview  │
│  #123           │         │  Deployment      │
└────────┬────────┘         └──────────────────┘
         │                   Unique URL per PR
         │ Merge PR          (Auto-deploys on push)
         ▼
┌─────────────────┐         ┌──────────────────┐
│  main branch    │────────▶│  Production      │
│                 │         │  Deployment      │
└─────────────────┘         └──────────────────┘
                             Your live site
                             (Auto-deploys on merge)
```

---

## 🔍 How to View Deployments in GitHub

### Method 1: In Pull Requests
1. Open any Pull Request on GitHub
2. Scroll to the "Checks" section at the bottom
3. Look for **"Vercel"** or **"Deploy Preview"** check
4. Click **"View deployment"** to open the preview URL

### Method 2: In Commits
1. Go to the **Commits** tab in your repository
2. Click on any commit
3. Look for the **"Deployments"** section on the right sidebar
4. Click the deployment to view status and URL

### Method 3: Environments Tab
1. Go to your repository on GitHub
2. Click the **"Environments"** tab (if configured)
3. See all active environments:
   - `production` (main branch)
   - `preview` (PR branches)
4. Click to view deployment history and URLs

### Method 4: Vercel Dashboard
1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Select your project
3. See all deployments with:
   - Branch name
   - Commit message
   - Deployment status
   - Live URL
   - Build logs

---

## 📦 Current Configuration

### Vercel Setup (`vercel.json`)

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

**What this means:**
- ✅ Single HTML file deployment
- ✅ All routes redirect to `dashboard.html` (SPA behavior)
- ✅ No build step required (static site)
- ✅ Fast deployments (~30 seconds)

---

## 🎯 Quick Reference

| Action | Result |
|--------|--------|
| Push to `main` | Production deployment |
| Open PR | Preview deployment created |
| Update PR with new commits | Preview updated automatically |
| Merge PR | Production updated, preview deleted |
| Close PR without merge | Preview deleted |

---

## ⚙️ GitHub Status Checks

Currently, this repository has:
- ✅ Vercel deployment checks (automatic)
- ❌ No GitHub Actions workflows
- ❌ No automated testing
- ❌ No linting checks

To see deployment status:
1. Look for checkmarks (✅) or X marks (❌) next to commits
2. Green = Successful deployment
3. Red = Failed deployment
4. Yellow/Orange = Deployment in progress

---

## 🔗 Useful Links

- **Vercel Dashboard:** [vercel.com/dashboard](https://vercel.com/dashboard)
- **GitHub Repository:** https://github.com/neoissa/Book-Mark-Manager-
- **Vercel Documentation:** [vercel.com/docs](https://vercel.com/docs)
- **Preview Deployments Guide:** [vercel.com/docs/concepts/deployments/preview-deployments](https://vercel.com/docs/concepts/deployments/preview-deployments)

---

## 💡 Tips

1. **Every PR gets a preview** - Test before merging!
2. **Preview URLs are public** - Anyone with the link can access
3. **Deployments are fast** - Usually complete in 30-60 seconds
4. **Check logs in Vercel** - If deployment fails, check build logs
5. **Use preview comments** - Vercel bot comments on PRs with direct links

---

## 🛠️ Troubleshooting

### Deployment Not Showing Up?
- Check if Vercel GitHub app is installed
- Verify repository is connected in Vercel dashboard
- Check `.gitignore` isn't excluding important files

### Preview Not Updating?
- Make sure commits are pushed to GitHub
- Check Vercel build logs for errors
- Try re-running the deployment in Vercel dashboard

### Can't See Deployments in GitHub?
- Enable GitHub integration in Vercel settings
- Make sure "GitHub Checks" are enabled in Vercel project settings
- Check your GitHub notification settings

---

*Last Updated: 2026-03-15*
