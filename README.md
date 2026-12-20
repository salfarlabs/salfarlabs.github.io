<h1 align="center">Salfar Labs website</h1>

<p align="center">
  The public site for Salfar Labs: app pages, privacy policies and support.<br>
  <a href="https://salfarlabs.github.io/"><b>salfarlabs.github.io</b></a>
</p>

<p align="center">
  <img src="docs/preview.jpg" width="720" alt="Salfar Labs home page">
</p>

---

## What's here

| App | Page | Privacy policy |
|---|---|---|
| Hue Stack: Color Sort Puzzle | [hue-stack.html](https://salfarlabs.github.io/hue-stack.html) | [hue-stack-privacy.html](https://salfarlabs.github.io/hue-stack-privacy.html) |
| Deep Dig: Idle Mining Tycoon | [deep-dig.html](https://salfarlabs.github.io/deep-dig.html) | [deep-dig-privacy.html](https://salfarlabs.github.io/deep-dig-privacy.html) |
| Galla: Money & Expense Tracker | [galla.html](https://salfarlabs.github.io/galla.html) | [galla-privacy.html](https://salfarlabs.github.io/galla-privacy.html) |
| Bluff Club: Card Game | [bluff-club.html](https://salfarlabs.github.io/bluff-club.html) | [bluff-club-privacy.html](https://salfarlabs.github.io/bluff-club-privacy.html) |
| Bramble Bay: Farm & Trade Town | [bramble-bay.html](https://salfarlabs.github.io/bramble-bay.html) | [bramble-bay-privacy.html](https://salfarlabs.github.io/bramble-bay-privacy.html) |
| Grid Burst: Block Puzzle | [grid-burst.html](https://salfarlabs.github.io/grid-burst.html) | [grid-burst-privacy.html](https://salfarlabs.github.io/grid-burst-privacy.html) |
| Twist Sort: Nut & Bolt Puzzle | [twist-sort.html](https://salfarlabs.github.io/twist-sort.html) | [twist-sort-privacy.html](https://salfarlabs.github.io/twist-sort-privacy.html) |

Plus a home page with a playable mini game, a support page with FAQs for each
app, and a 404 page.

The site is plain HTML and CSS with a little inline JavaScript. There is no
build step, no framework and no dependencies.

## Preview locally

```bash
git clone https://github.com/salfarlabs/salfarlabs.github.io.git
cd salfarlabs.github.io
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening the files directly also works, but a
local server matches GitHub Pages more closely.

## Deploy

GitHub Pages serves the `main` branch from the root folder. Push to `main` and
the live site updates in about a minute. Check the page on a phone-sized window
before pushing; most visitors come from the Play Store on Android.

## Files

| Path | What it is |
|---|---|
| `index.html` | Home page: studio, apps, how we work, contact. |
| `hue-stack.html`, `deep-dig.html`, `galla.html`, `bluff-club.html`, `bramble-bay.html`, `grid-burst.html`, `twist-sort.html` | One page per app. Hue Stack's has a small playable level. |
| `*-privacy.html` | Privacy policies. **Never rename or move these**: their URLs are given to Google Play. |
| `support.html` | FAQ and contact. |
| `404.html` | Shown for missing pages. |
| `assets/site.css` | All shared styles. |
| `assets/fonts/` | Fredoka (SIL Open Font License, see `OFL.txt`), served from this site. |
| `assets/img/` | Logo, app icons, feature graphics and screenshots. |
| `docs/` | Images used by this README only. |

## Rules

- **Privacy pages follow the apps.** Each is a copy of `store/privacy-policy.html`
  in that app's repo. Change the wording there first, then here, and update
  the "Last updated" date in both.
- **Nothing that tracks.** No analytics, cookies, third-party fonts or scripts.
  The policies say we collect nothing, and the site must not contradict them.
- **`app-ads.txt`** goes at the site root once AdMob gives us its line. Plain
  text, not a page.
- **This repo is public.** Never commit keystores, passwords, API keys or app
  source code.

## Adding a new app

1. Copy `deep-dig.html` to `<app-name>.html` and change the text and images.
2. Add `<app-name>-privacy.html`: copy the app repo's `store/privacy-policy.html`
   into the same wrapper the other policy pages use.
3. Add a card in the `#apps` section of `index.html`, a link in the Apps
   dropdown (`.nav-drop-menu`) and the footer of every page, and the app's FAQ and policy on `support.html`.
4. Put images in `assets/img/` as `<app-name>-icon.png` (256 px),
   `<app-name>-feature.jpg` and `<app-name>-<screen>.jpg` for screenshots.
5. Add the app to the table at the top of this README.

## Contact

Salfar Labs: Salman and Farrukh · salmanahmadgz@gmail.com

© 2026 Salfar Labs. Site content and app artwork are all rights reserved;
Fredoka is used under the SIL Open Font License.
