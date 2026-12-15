# METI Connect 2026

Participant-run yearbook for the November–December 2026 cohort. The program schedule lists November 4 as arrival and December 20 as departure for the second in-person term. [Official METI Japan Internship Program](https://internshipprogram.go.jp/english/)

## Website preview

From this directory run `python -m http.server 8000` and open [http://localhost:8000](http://localhost:8000).

- The Internship Map shows all 47 prefectures, including Okinawa at its geographic location. The interactive atlas supports region and prefecture focus, zoom, and drag. Only approved placements appear, and their cards show the intern, role, and host company. Use the public host-office coordinates when supplied. Otherwise, pins use prefecture reference points.
- The Yearbook shows white-background portraits, Japanese names, roles, host companies and country flags. Add the public HTTPS URL of a company logo image to display its mark. Company initials appear when an image is unavailable. The profile has a QR for each public social link and a separate animated business card with a vCard QR. Both kinds of QR are generated on the device.
- Adventures is a city-filtered photo journal with a rotating featured photo strip that visitors can pause. Edit `content.js` with approved stories and their locally stored images. Set `illustrated` to `false` when replacing the illustrated entries with real cohort stories.
- **Japan, Together** is a captioned 31-second illustrated film with an original instrumental score and Christmas and New Year greetings. Replace the MP4, captions, poster and film caption with the approved cohort film when it is available.

With the Apps Script endpoint empty, the yearbook stays empty, and illustrated adventure scenes preview the layout. The live deployment reads approved Google Form submissions from Google Sheets. The site provides no visitor download button. The PDF is an organizer artifact and is kept outside the deployed website.

## Setup on Apps Script, Sheets and Drive

1. Open [Apps Script](https://script.google.com/) with the Google account that can edit the existing yearbook form. In the METI script project, add [Code.gs](backend/Code.gs), [FormIntake.gs](backend/FormIntake.gs), and the HTML file [Bridge](backend/Bridge.html). Add these as separate files to preserve any existing form scripts. Enable the manifest editor and use [appsscript.json](backend/appsscript.json). The script uses the built-in Apps Script spreadsheet service.
2. In Apps Script **Project Settings → Script Properties**, set `METI_WEBSITE_ORIGIN` to the standalone site's HTTPS origin without a path or trailing slash, and set `ADMIN_EMAIL` to the administrator's email. Run `setup_` from the editor. It creates the private `METI_Connect_2026` spreadsheet and logs the initial administrator email and generated password. If you already have a private response spreadsheet, set `SHEET_ID` to its spreadsheet ID before running setup. The script adds the METI tabs and preserves existing response tabs.
3. Keep the spreadsheet and submitted Drive photos restricted. `addAdmin_` issues or replaces the password for the configured `ADMIN_EMAIL`.
4. Deploy the web app as the owner with **Anyone** access. Set the resulting HTTPS URL ending in `/exec` in Vercel as `METI_APPS_SCRIPT_URL` and redeploy. Update the Apps Script deployment version after backend changes. [Apps Script web apps](https://developers.google.com/apps-script/guides/web)
5. Submit a fictional yearbook and placement using the same email, and submit an adventure with a Drive folder link. Approve them in **Admin → Form responses**, then verify the gallery, map pin and story. Set their status back to `reviewed` to take them off the site.

## Admin access

**Admin** in the footer opens **Form responses** and **Japan, Together**. Use Form responses to open the spreadsheet, inspect submissions and approve or remove content from publication. Use Japan, Together to manage the film's caption, video URL and visibility. Interns submit through the Google Forms.

The browser-only demo Admin login is `admin@meti.example` with password `MetiDemoAdmin2026!`. Live sign-in uses the generated Apps Script administrator password.

## Forms intake

For the production site at `https://meti-connect-2026.vercel.app`, first link the yearbook form to its private response spreadsheet from the form’s Responses tab. The script owner then runs `initializeMETIProduction` in the Apps Script editor. It adds the review tabs to that spreadsheet, imports the existing yearbook responses and installs a spreadsheet form-submit trigger. It uses the executing owner's email as the initial administrator when `ADMIN_EMAIL` has not been set. The map and adventures forms can be connected separately with `setupMETIForms_`.

After `setup_`, run `reviewExistingMETIYearbookForm_` to review the question titles on the existing [yearbook Google Form](https://docs.google.com/forms/d/1iMoAGXoR1bfGeoaDqk_8Wol0zLEx6XmsDcLvxHFKhY8/edit) without reading its responses. Run `addMissingMETIYearbookQuestions_` if the yearbook fields need to be added. It does not replace existing questions.

Run `setupMETIForms_` to create and publish the Internship Map and Adventures forms and connect all three forms to the private Google Sheets tab named `Form_Intake`. It logs editor and responder URLs and keeps the existing yearbook form's questions, response destination, and publish settings. The website links to the forms using their responder URLs. If the yearbook form is unpublished, publish it in Google Forms and run `setupMETIForms_` again to add its link. Run `syncMETIFormResponses_` once to include submissions that predate the triggers.

- **Internship Map** collects the intern's name and private contact email, company, role, company website, prefecture and city, and optional public office address, map pin, coordinates and logo. It asks for consent to publish the placement.
- **Yearbook** uses the provided Google Form. The optional fields installer adds the Japanese name, country, portrait link, 100-character quote, social links and separate website and PDF consent where corresponding fields are missing.
- **Adventures** collects names, private contact email, city, category, caption, one Drive folder link and permission to publish. Put one to five JPEG, PNG or WebP photos directly in the folder, share it with `mnitin59@gmail.com` as a Viewer and keep viewer downloads enabled. The folder is available in **Admin → Form responses** for review. The photo selection is recorded on submission. If folder access is granted after submission, use the website's Admin approval to retry reading it. [Google Drive folder sharing](https://support.google.com/drive/answer/7166529)

The website automatically reads approved rows from `Form_Intake` on load and checks once a minute while the page is open and visible. Approve a row in **Admin → Form responses** or choose `approved` in the spreadsheet's **status** column. Choose `reviewed` to unpublish it. Form edits captured by the trigger or a sync return the response to `pending`. Each public response requires its applicable publication consent and fields. Approved map responses appear independently and can use their own portrait or a matching approved yearbook portrait. Adventure stories show the visit date, prefecture, location and photo credit when provided. Yearbook contact details appear when a respondent chooses the contact option in the existing publication question or provides explicitly public alternate contact details. Original Drive links stay private, and the website uses Drive thumbnails when available.

For an established production project, run `updateMETIParticipantForms` as the owner to update the existing questions and sync Map and Adventures responses while preserving the Yearbook review rows. Each already-linked form keeps its original response spreadsheet. A form without a response destination gets its own response tab in the private METI spreadsheet. Both forms submit to the shared `Form_Intake` review queue through their installed form triggers.

## Standalone Vercel address

Import [Nitin-Mane/meti-connect-2026](https://github.com/Nitin-Mane/meti-connect-2026) from the **Add New → Project** flow in [your Vercel project space](https://vercel.com/nitin-manes-projects). Use the repository root and production branch `main`. The checked-in `vercel.json` builds the public files into `dist`. Vercel assigns a standalone `vercel.app` address that does not use the personal website's domain. [Vercel GitHub deployments](https://vercel.com/docs/git/vercel-for-github)

After Vercel assigns the address, use its HTTPS origin in the Apps Script property `METI_WEBSITE_ORIGIN`, update the Apps Script deployment, and add the `/exec` URL as `METI_APPS_SCRIPT_URL` in Vercel. Verify the forms and admin queue from the registered HTTPS site address. The build output contains the public website files and media. It excludes Apps Script source, tests and the organizer PDF.

## Organizer PDF and film

Run `python tools/build_yearbook.py` with Pillow and PyMuPDF installed to generate the illustrated preview. To create the cohort edition, assemble a private JSON array with profile details and local portrait paths, including the approval status and the separately recorded PDF consent. The script reads only records where `status` is `"approved"` and `pdf` is `true`. Use the same fields as `sampleProfiles` in `content.js`, plus those two fields. Paths can be absolute or relative to the JSON file.

```powershell
python tools/build_yearbook.py --profiles 'D:/Private/approved-meti.json' --output 'D:/Private/METI-Connect-2026-Yearbook.pdf'
```

Keep the real JSON, portraits and PDF outside the published files. To rebuild the illustrated closing film, run `python tools/build_farewell.py` with Pillow, NumPy and imageio-ffmpeg installed.

## Assets and credits

- The built-in image generator produced the [winter Fuji banner](assets/fuji-night.webp), four white-background [sample portraits](assets/portrait-1.webp) and the [illustrated adventure triptych](assets/adventure-tokyo.webp). The prompts requested a cinematic snowy Mount Fuji landscape at blue hour with a pagoda and room for headlines; four fictional, forward-facing studio headshots on pure white; and Tokyo at night, Kyoto torii and a bowl of ramen as three matching travel-film stills. The earlier woodblock Fuji image is used as the film chapter thumbnail.
- The prefecture geometries derive from [Natural Earth via winterwang/japan-map](https://github.com/winterwang/japan-map). The website uses a simplified geometric projection. Small offshore islands may be omitted at this scale.
- The [flag-icons country flags](https://github.com/lipis/flag-icons) are provided under the MIT license. The built-in image generator also created the city journal scenes from a six-frame brief showing friends in snowy Sapporo, a solo snow walk, dancing in Tokyo, winter lights, a Kyoto temple, and colleagues at an Osaka restaurant.
- The bundled [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) library is MIT-licensed. The closing film's instrumental music was composed and synthesized in the included film script.
