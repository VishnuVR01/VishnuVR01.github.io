# Vishnu Chinthapatla: portfolio and blog

A fast static site. Everything you write lives in `content/`. Pushing to `main` rebuilds and publishes it.

## Put it online (once)

1. On GitHub, create a **public** repository named exactly `VishnuVR01.github.io`. Leave it empty.
2. In a terminal inside this folder:

   ```bash
   git init -b main
   git add .
   git commit -m "New portfolio"
   git remote add origin https://github.com/VishnuVR01/VishnuVR01.github.io.git
   git push -u origin main
   ```

3. In the repository open **Settings > Pages** and set **Source** to **GitHub Actions**.
4. Open the **Actions** tab. If the first run failed because step 3 came later, press **Re-run all jobs**.

The site appears at https://vishnuvr01.github.io.

## Write a post

**In a visual editor.** Go to https://app.pagescms.org, sign in with GitHub and choose this repository. Open **Blog posts**, add an entry, save. It is live after the publish run finishes. The form is set up in `.pages.yml`. Pages CMS is a separate open-source service and asks for access to the repository.

**On GitHub, with no other service.** Open `content/posts`, choose **Add file > Create new file**, name it like `2027-01-15-my-title.md`, copy in the contents of `_template.md` and commit.

Topics are Engineering, AI, Markets and Career. Posts under **Markets** get a "not financial advice" note automatically. Set `draft: true` to hide a post from the site (it is still visible in the public repository).

## Change other things

| To change | Edit |
|---|---|
| Headline, introduction, email, address | `content/site.json` |
| Experience, education, skills, certificates, Phoenix Alpha | `content/about.json` |
| Projects | `content/projects/` |
| Study library | `content/hub.json` |
| Colours | the top of `public/style.css` |
| CV | replace `public/Vishnu-Chinthapatla-CV.pdf` (this copy has no phone number, because the site and repository are public) |
| Photo | replace `public/img/vishnu.jpg` |

The featured sections on the home page are in `build.mjs`.

## Use your own domain

Add it under **Settings > Pages > Custom domain**, then change `url` in `content/site.json`.

## See it on your computer

Needs Node 22: `npm ci`, then `npm run preview`.
