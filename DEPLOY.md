# Deploying the AR Eyewear Try-On

Plain static files — `index.html`, `css/`, `js/`. No build step, no server,
no database. Any static host works; this covers the two free ones that fit
a university project with no hosting budget.

---

## Why HTTPS is not optional

`getUserMedia()` (the camera API MindAR needs) is blocked by every modern
browser on plain HTTP, **except** on `http://localhost`. That's why
`python -m http.server` has worked fine on your own laptop throughout
development — `localhost` gets a special exemption — but it will **not**
work if you try to open the same `http://` URL from a phone on the same
WiFi network. Phone testing is impossible without HTTPS. Both hosts below
give you HTTPS automatically, which is the actual reason to use them
rather than, say, emailing the folder around.

---

## Option A — GitHub Pages (recommended: free, HTTPS automatic)

From the project folder:

```bash
git init
git add .
git commit -m "AR virtual eyewear try-on prototype"
git branch -M main
git remote add origin https://github.com/USERNAME/REPO.git
git push -u origin main
```

Then on GitHub:

1. Repository → **Settings** → **Pages**
2. Source: **Deploy from a branch**
3. Branch: **main**, folder: **/ (root)**
4. Save. The URL appears a minute or two later, in the form:

```
https://USERNAME.github.io/REPO/
```

**Case sensitivity warning:** GitHub Pages serves from a Linux filesystem,
which is case-sensitive; Windows is not. A file saved locally as
`Frames-Data.js` but referenced in `index.html` as `frames-data.js` will
work fine on your own machine and then produce a blank page or console
404s the moment it's live. Before pushing, double check every `<script
src="...">` and `href="..."` in `index.html` matches the actual filename
on disk exactly, including case.

---

## Option B — Netlify Drop (no git required)

1. Go to `app.netlify.com/drop`
2. Drag the whole project folder onto the page
3. Live in well under a minute, with an HTTPS URL, no account required
   for a one-off deploy

Use this if `git` isn't set up yet and you just need a URL for a demo
today. GitHub Pages is the better long-term option since it's tied to
your repo and easy to redeploy by just pushing again.

---

## Response data lives in the browser, not in the cloud

There is no server and no database — every submitted response is written
to `localStorage` in **one specific browser, on one specific device**
(see `js/storage.js`). This has real consequences for how you run the
study:

- **Run every participant on the same device**, in the same browser.
  A response submitted on your laptop's Chrome is invisible to your
  laptop's Firefox, and invisible to any other device entirely — there
  is nothing syncing them.
- **Export the CSV before you clear site data, reset the browser, or
  switch devices.** Clearing localStorage (or browsing in a mode that
  discards it, or reinstalling/updating the browser in a way that resets
  storage) deletes every response with no way to recover it. The
  "Download all responses (CSV)" button on S7 is the only backup that
  exists.
- **Clear out your own test responses before collecting real data.**
  Every time you've clicked through the app while building or demoing
  it, S6 submissions have been accumulating in `localStorage`. Open the
  browser console on the deployed page and run:

  ```js
  localStorage.removeItem('vtoResponses');
  ```

  before the first real participant sits down, or your test runs will
  be mixed into the dataset with no way to tell them apart after the
  fact.
