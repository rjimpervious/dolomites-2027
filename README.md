# Dolomites 2027 vote

One static page (`index.html`, served by GitHub Pages) where friends vote on trip options A–D and date windows. Answers go to a private Google Sheet through a Google Apps Script web app (`apps-script/Code.gs`). The page shows only totals.

## Setup

1. Create a Google Sheet (any name).
2. In the sheet: **Extensions → Apps Script**. Replace the default code with `apps-script/Code.gs`. Save.
3. **Deploy → New deployment → Select type: Web app.**
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy, allow the permissions, copy the web app URL (ends in `/exec`).
4. Put that URL into `SCRIPT_URL` at the top of the script block in `index.html`.
5. GitHub repo → **Settings → Pages** → Source: *Deploy from a branch*, branch `main`, folder `/ (root)`.

The page is then live at `https://rjimpervious.github.io/dolomites-2027/`.

## Notes

- Sending again with the same name (case-insensitive) overwrites that person's row.
- Names, notes and all answers stay in the Sheet. `doGet` returns only counts.
- After changing `Code.gs`, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.
