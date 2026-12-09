# Salfar Labs site

Public pages for our apps, served by GitHub Pages from `main` (root folder):
https://salfarlabs.github.io/

Plain HTML and CSS, no build step. Edit a file, push to `main`, and the site updates in about a minute.

## Files

| File | What it is |
|---|---|
| `index.html` | Home page: studio, apps, how we work, contact. |
| `hue-stack.html`, `deep-dig.html`, `galla.html` | One page per app. Hue Stack's has a small playable level. |
| `hue-stack-privacy.html`, `deep-dig-privacy.html`, `galla-privacy.html` | Privacy policies. **Do not rename or move**: these addresses are in Play Console. |
| `support.html` | FAQ and contact. |
| `404.html` | Shown for missing pages. |
| `assets/site.css` | All shared styles. |
| `assets/fonts/` | Fredoka (SIL Open Font License, see `OFL.txt`), served from this site. |
| `assets/img/` | Logo, app icons, feature graphics and screenshots. |

## Rules

- The privacy pages are copies of `store/privacy-policy.html` in each app repo. Change the wording there first, then here, and update the "Last updated" date.
- No trackers, analytics, cookies, or third-party fonts and scripts. The policies say we collect nothing; the site must not contradict that.
- `app-ads.txt` goes at the site root once AdMob gives us its line. Plain text, not a page.
- This repo is public. Never commit keystores, passwords, API keys or game source.

## Adding a new app

1. Copy `deep-dig.html` to `<app-name>.html` and change the text and images.
2. Add `<app-name>-privacy.html` (copy from the app repo's `store/privacy-policy.html`, wrapped like the existing policy pages).
3. Add a card for it in the `#apps` section of `index.html`, a link in every page's header nav and in the footers, and its policy on `support.html`.
4. Put images in `assets/img/` as `<app-name>-icon.png` (256 px) and `<app-name>-feature.jpg`.
