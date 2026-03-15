# 🎯 QUICK ANSWER: What You See in GitHub

## Preview vs Production - At a Glance

### 🟢 PRODUCTION (Main Branch)

**When:** Code is merged to `main` branch

**What you see:**
```
✅ Commit on main branch
└─ Deployment: Production
   └─ Status: Active
      └─ URL: https://book-mark-manager.vercel.app
```

**Where to find it:**
1. Go to GitHub repository → main branch
2. Look at latest commit → Green checkmark ✅
3. Click commit → Right sidebar shows "Deployments"
4. See "Production — Active" with live URL

---

### 🔵 PREVIEW (Pull Request Branches)

**When:** You create or update a Pull Request

**What you see:**
```
📝 Pull Request #123
└─ ✅ Vercel — Deploy Preview
   └─ Preview URL: https://book-mark-manager-pr123.vercel.app
      └─ Comment from Vercel bot with links
```

**Where to find it:**
1. Open any Pull Request
2. Scroll to "Checks" section at bottom
3. See Vercel deployment check with ✅
4. Click "View deployment" button
5. OR read Vercel bot comment with preview links

---

## 📊 Side-by-Side Comparison

| Aspect | Production (main) | Preview (PR) |
|--------|------------------|--------------|
| **Branch** | `main` | Any feature branch |
| **Trigger** | Merge to main | Open/update PR |
| **URL** | Fixed production URL | Unique per PR |
| **Lifetime** | Permanent | Until PR closed |
| **Where to see** | Environments tab | PR checks section |
| **Status color** | 🟢 Green (Active) | 🟡 Yellow (Preview) |
| **Bot comment** | No | ✅ Yes |

---

## 🔍 3 Quick Ways to Find Your Deployments

### Method 1: Pull Request (for previews)
```
GitHub → Pull Requests → #123 → Scroll down → "Checks" section
```

### Method 2: Commit Page (for both)
```
GitHub → Commits → Click any commit → Right sidebar "Deployments"
```

### Method 3: Environments Tab (overview)
```
GitHub → Repository → "Environments" tab → See all deployments
```

---

## 💡 Key Points

1. **Every PR = Automatic Preview**
   - You don't do anything special
   - Just open a PR, Vercel deploys automatically
   - Get a unique URL to test before merging

2. **Main Branch = Production**
   - Merge PR → Production auto-updates
   - Always live at your production URL
   - Previous previews are deleted

3. **Vercel Bot Tells You Everything**
   - Comments on every PR
   - Gives you direct links
   - Shows build status and logs

4. **Look for Green Checkmarks ✅**
   - Green = Deployed successfully
   - Yellow/Orange = Building now
   - Red = Build failed

---

## 🎨 Visual Indicators

**In GitHub, you'll see:**

✅ Green checkmark = Success  
❌ Red X = Failed  
🔄 Yellow/Orange circle = In progress  
🟢 Green dot = Active deployment  
🔗 Blue link = Click to open site  

**In Pull Requests:**
- "Vercel — Deploy Preview" section
- "View deployment" button
- Bot comment with URLs

**On Main Branch:**
- "Deployments" in right sidebar
- "Production — Active" status
- Live production URL

---

## 🚀 Example Flow

```
1. You create PR → Opens Pull Request #123
                    ↓
2. Vercel detects → Starts building preview
                    ↓
3. Build completes → ✅ Deploy Preview ready
                    ↓
4. You see in GitHub:
   - Green checkmark on PR
   - Vercel bot comment with link
   - "View deployment" button
   - Preview URL to test
                    ↓
5. You merge PR → Preview deleted
                    ↓
6. Main branch → Production updated
                    ↓
7. You see in GitHub:
   - Green checkmark on main
   - "Production — Active"
   - Live production URL
```

---

## 📱 On Mobile

Same places, slightly different UI:
- Tap PR → Scroll to "Checks"
- Tap "Show all checks"
- Find Vercel
- Tap "View deployment"

---

## 🎯 Summary

**Preview = Test before merging**
- Unique URL for each PR
- See changes live before production
- Automatically created

**Production = Live site**
- Your main URL
- Updated when PR merges to main
- Always on main branch

**Both are visible in GitHub:**
- Check PR page for previews
- Check commit/environments for production
- Vercel bot tells you everything

---

For detailed guides, see:
- [DEPLOYMENT.md](DEPLOYMENT.md) - Technical details
- [GITHUB-DEPLOYMENTS-GUIDE.md](GITHUB-DEPLOYMENTS-GUIDE.md) - Visual walkthrough
- [README.md](README.md) - Project overview

---

*Last Updated: 2026-03-15*
