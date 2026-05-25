# JoyJars Deployment & Installation Guide

Hosting JoyJars for free is incredibly easy! Follow these steps to upload it to **GitHub Pages** (completely free hosting) and save it directly to your mom's iPhone home screen.

---

## Part 1: Host it for FREE on GitHub Pages (Under 2 Minutes)

GitHub Pages lets you host static websites for absolutely free with no servers to maintain.

1. **Sign In/Sign Up for GitHub**:
   - Go to [github.com](https://github.com/) and log in (or create a free account if you don't have one).

2. **Create a New Repository**:
   - Click the green **"New"** button in the top-left sidebar (or go to [github.com/new](https://github.com/new)).
   - Set the **Repository name** to `joyjars`.
   - Ensure the repository is set to **Public** (required for free hosting).
   - Leave other settings blank and click **"Create repository"**.

3. **Upload the App Files**:
   - On the quick setup page, click the link that says **"uploading an existing file"** (under the "Quick setup" section).
   - Drag and drop these 4 files from your computer's `Jar App` folder:
     - `index.html`
     - `style.css`
     - `app.js`
     - `manifest.json`
   - Scroll down to the bottom of the upload page and click the green **"Commit changes"** button.

4. **Activate GitHub Pages**:
   - Inside your repository page, click the **Settings** tab (the gear icon at the top).
   - In the left-hand sidebar, click on **Pages** (under the "Code and automation" section).
   - Under **Build and deployment** -> **Branch**, click the dropdown that says **"None"** and change it to **"main"** (or `master`).
   - Leave the folder set to `/ (root)` and click **"Save"**.

🎉 **Your app is now live!** Within 30 to 60 seconds, a banner will appear at the top of the Pages settings page showing your custom URL (it will look like `https://<YOUR-GITHUB-USERNAME>.github.io/joyjars/`).

---

## Part 2: Add it to Her iPhone Home Screen

To get the full-screen "native app" experience (hiding Safari's address bar and navigation elements), bookmark it to the home screen:

1. **Open in Safari**:
   - Open **Safari** on her iPhone and navigate to your GitHub Pages URL (e.g. `https://<your-username>.github.io/joyjars/`).
   - *Note: You must use Apple's built-in Safari browser. Google Chrome or other browsers do not support iOS home screen PWA installation.*

2. **Tap Share**:
   - Tap the **Share** button at the bottom of the screen (the square box with an arrow pointing up).

3. **Select Add to Home Screen**:
   - Scroll down through the sharing menu and select **"Add to Home Screen"** (marked with a square `+` icon).

4. **Install**:
   - Rename the app if she wants, then tap **"Add"** in the top-right corner.

✨ **All Done!** JoyJars will now appear as an icon directly on her iPhone home screen. When she taps it, it will open full-screen (just like a native App Store app) and remember all her settings, jars, and marbles locally on her device!
