# METI Connect 2026

A participant-run yearbook for the November–December 2026 cohort of the METI Japan Internship Program. The official schedule lists November 4 as the arrival date and December 20 as the departure date for the second in-person term. [METI program schedule](https://internshipprogram.go.jp/english/intern/)

## Preview

Run this from the project root, then open [http://localhost:8000](http://localhost:8000).

```powershell
python -m http.server 8000
```

With the endpoint empty in [config.js](config.js), the site opens in demo mode. The four initial profiles and portraits are fictional. Registration, private editing keys, moderation and the poster use records saved in the current browser. Use fictional details when testing. The footer’s **Admin** link opens the demo dashboard.

## Deploy Apps Script, Sheets and Drive

1. Open [Apps Script](https://script.google.com/) with the Google account that will own the yearbook. Create a standalone project named **METI Connect 2026**.
2. Paste [Code.gs](backend/Code.gs) into the script file. Create an HTML file named **Bridge** and paste [Bridge.html](backend/Bridge.html) into it. Enable **Show appsscript.json manifest file in editor** under Project Settings and replace the manifest with [appsscript.json](backend/appsscript.json). The manifest enables the advanced Google Sheets service. For projects using a standard Google Cloud project, enable the Google Sheets API in Cloud Console as well. [Advanced services documentation](https://developers.google.com/apps-script/guides/services/advanced)
3. Set `WEBSITE_ORIGINS` to the origin of the published METI site, without the project path. The value in the source is a placeholder based on the original URL example. For local testing against a live deployment, temporarily include `http://localhost:8000` and update the deployment version.
4. Run `setup_` from the editor and authorize the requested Sheets and Drive access. The execution log gives you the spreadsheet and folder links, the administrator key and the cohort invitation code. Save the administrator key privately and share the invitation code only with cohort members. Keep the spreadsheet and photo folder restricted.
5. Choose **Deploy → New deployment → Web app**. Use **Execute as me** and allow access to **Anyone** so visitors can view approved profiles without a Google account. Some Workspace administrators restrict this setting. Copy the deployment URL ending in `/exec` into `endpoint` in [config.js](config.js). After backend edits, create a new deployment version through **Deploy → Manage deployments**. [Apps Script web app documentation](https://developers.google.com/apps-script/guides/web)
6. The standalone [METI repository](https://github.com/Nitin-Mane/meti-connect-2026) contains the project on `main`. GitHub Pages under this account inherits the personal site's custom domain. For an independent address, publish from a GitHub organization that has no personal-site custom domain, or configure a separate custom domain on the METI repository. In the publishing repository's **Settings → Pages**, select **Deploy from a branch**, then **main** and **/ (root)**. [GitHub Pages custom domain behavior](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages#using-a-custom-domain-across-multiple-repositories)
7. Open the public URL in a private browser window. Test a fictional registration with an uploaded portrait, verify its row and Drive file, open the Admin dashboard to approve it, check the public profile and poster export, then remove the test profile.

The static site loads a hidden Apps Script HTML bridge. It sends requests over `postMessage` and uses `google.script.run` inside the bridge. Both sides validate message origins, and Apps Script validates authorization and consent before processing requests. The portrait folder remains private. The web app serves approved portraits inline for the gallery and Canvas PNG export.

## Moderating the yearbook

- **Interns** holds profile fields, moderation status and hashed editing keys.
- **Countries** contains region codes, English and Japanese names, and flag symbols.
- **Photos** maps profiles to private Drive files. **Messages** holds farewell messages.
- **Admins** contains hashed administrator keys. Disable a key by clearing its enabled checkbox or setting it to `FALSE`. Run `addAdmin_` in the editor to issue a new one.
- **Settings** controls the title printed on the poster and accepts `yes` or `no` under `acceptingRegistrations`. Run `rotateInvitation_` to issue a replacement cohort invitation code.
- **Consent** tracks permission for public publication and separate permission for downloadable posters. **Activity_Log** tracks registrations, edits, approvals and removals by profile ID.

The invitation code gates sign-ups. Each participant keeps their own private editing key. Submissions and participant edits wait for admin approval. Approved profiles and their submitted social links are public. The poster includes only approved profiles with separate poster consent. Admins can modify or remove profiles and export the visible profile data and moderation status to CSV. Removal clears the profile, trashes its portrait and retains an internal ID for audit history. Copies visitors have already downloaded remain with those visitors.

## Artwork

The built-in image generator created the [Mount Fuji banner](assets/fuji.webp) and the [four demonstration portraits](assets). The banner prompt requested a panoramic Japanese woodblock editorial landscape with Mount Fuji, a vermilion sun and sakura, a burgundy and blush palette, open space for ivory text, and no lettering or watermark. The portrait prompt requested a single four-panel editorial contact sheet of fictional Indian, Vietnamese, Indonesian and Thai young professionals, with relaxed expressions, warm colored backgrounds, soft daylight and no lettering. The assets were cropped or converted to WebP for the site.
