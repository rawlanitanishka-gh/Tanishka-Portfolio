# How to edit your portfolio

Your whole site is three files and one folder:

| File | What it holds |
|---|---|
| `index.html` | All the words, links and which image goes where |
| `styles.css` | Colours, fonts, spacing, animations |
| `script.js` | The moving parts (counters, tabs, click-to-enlarge, particles) |
| `.jpg` / `.png` files | Every photo and logo, all sitting next to `index.html` |

You'll only ever need to touch `index.html` and the image files.

## Changing text (no coding needed)

1. Open your repository on github.com and click `index.html`.
2. Click the pencil icon (top right of the file) to edit.
3. Press Ctrl+F (Cmd+F on Mac) and search for the sentence you want to change.
4. Change only the words between the tags. For example, in
   `<h3>Strategy Intern</h3>` you change `Strategy Intern` and leave `<h3>` and `</h3>` alone.
5. Click **Commit changes** (green button). Vercel puts the update live in about a minute.

Every section starts with a comment like `<!-- ============ CONTACT ============ -->`, so search for the section name to jump to it.

## Common edits

- **Contact details:** search `CONTACT`. Change the email in both `mailto:` and the visible text.
- **Add a tool:** search `EDIT: your toolbox` and copy a line like `<span>Power BI</span>`.
- **Add a role:** search `Dream House`. Copy one `<button class="tab"...>` line and one whole `<article class="exp-panel"...>...</article>` block, then give both the same new name in `data-tab="..."` and `id="..."`.
- **Numbers:** search `data-count`. Change both the `data-count` value and the text shown (for example `750` and `750+`).

## Images: names and sizes

All images sit in the main folder of the repo, next to `index.html` (no subfolders, so uploading is a simple drag and drop). Keep these exact names when you replace an image, and the site picks it up automatically.

| File name | Where it appears | Save it at |
|---|---|---|
| `profile.jpg` | Hero card | 600 x 600 px, square, JPG |
| `about-photo.jpg` | About section | 900 px wide, portrait, JPG |
| `jai-hind-logo.png` | Education section | about 300 px tall, PNG |
| `contact-visual.svg` | Contact section | illustration, edit in any text editor |
| `graduation.jpg` | Education section | 1000 x 750 px, JPG |
| `art-gallery.jpg` | Lotus Matrix | 1000 px wide, JPG |
| `lotus-matrix.png` | Lotus Matrix logo | 400 px wide, PNG with transparent background |
| `signature.png` | Intro animation and footer | 1400 px wide, PNG with transparent background |
| `og-image.jpg` | Link preview on LinkedIn and WhatsApp | exactly 1200 x 630 px, JPG |
| `proof-*.jpg` | Proof screenshots | 900 px wide, JPG |
| `cert-*.jpg` | Certificates | 800 px wide, JPG |
| `logo-*.png` | Client logo strip | about 360 x 200 px, PNG, white background |

**Keep every image under 200 KB.** Before uploading, run photos through squoosh.app (free, in your browser) at around 80% quality.

To replace an image on GitHub: open your repo, click **Add file > Upload files**, drag in the new file with the same name, and commit. It overwrites the old one.

## After you get a custom domain

Search `og:url` and `og:image` near the top of `index.html` and replace `tanishka-portfolio-gray.vercel.app` with your new domain, so link previews keep working.
