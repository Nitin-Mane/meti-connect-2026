# METI Connect 2026

Participant-run yearbook for the November–December 2026 cohort. The program schedule lists November 4 as arrival and December 20 as departure for the second in-person term. [Official METI Japan Internship Program](https://internshipprogram.go.jp/english/)

## Website preview

From this directory run `python -m http.server 8000` and open [http://localhost:8000](http://localhost:8000).

- The Internship Map shows all 47 prefectures, including Okinawa at its geographic location. The interactive atlas supports region and prefecture focus, zoom, and drag. Only approved placements appear, and their cards show the intern, role, and host company. Use the public host-office coordinates when supplied. Otherwise, pins use prefecture reference points.
- The Yearbook shows white-background portraits, Japanese names, roles, host companies and country flags. Add the public HTTPS URL of a company logo image to display its mark. Company initials appear when an image is unavailable. The profile has a QR for each public social link and a separate animated business card with a vCard QR. Both kinds of QR are generated on the device.
- Adventures is a city-filtered photo journal with a rotating featured photo strip that visitors can pause. Edit `content.js` with approved stories and their locally stored images. Set `illustrated` to `false` when replacing the illustrated entries with real cohort stories.
- **Japan, Together** is a captioned 31-second illustrated film with an original instrumental score and Christmas and New Year greetings. Replace the MP4, captions, poster and film caption with the approved cohort film when it is available.

With the Apps Script endpoint empty, demo profiles and additions saved in the current browser are shown. Sample participants, placements and adventure scenes are illustrative. The site provides no visitor download button. The PDF is an organizer artifact and is kept outside the deployed website.

## Setup on Apps Script, Sheets and Drive

1. Open [Apps Script](https://script.google.com/) with the Google account that will own the yearbook. Create a standalone script, add [Code.gs](backend/Code.gs) and the HTML file [Bridge](backend/Bridge.html). Enable the manifest editor and use [appsscript.json](backend/appsscript.json), which adds the advanced Google Sheets service. Enable the Sheets API in Cloud Console if using a standard Cloud project. [Advanced services](https://developers.google.com/apps-script/guides/services/advanced)
2. Set `WEBSITE_ORIGINS` in `Code.gs` to the final METI site origin without a path. In Apps Script **Project Settings → Script Properties**, set `ADMIN_EMAIL` to the administrator's email. Run `setup_` from the editor. It creates the `METI_Connect_2026` spreadsheet and private Drive folder and logs the initial administrator email and generated password and the cohort invitation. Run it again after upgrading an existing installation to add the new columns while preserving prior rows.
3. Keep the spreadsheet and Drive folder restricted. Share the invitation code with the cohort and keep the administrator password private. `rotateInvitation_` replaces the invitation. `addAdmin_` issues or replaces the password for the configured `ADMIN_EMAIL`. Change `acceptingRegistrations` in **Settings** to `no` to pause first-time profile submissions.
4. Deploy the web app as the owner with **Anyone** access. Set the resulting HTTPS URL ending in `/exec` in [config.js](config.js). Update the deployment version after Apps Script changes. [Apps Script web apps](https://developers.google.com/apps-script/guides/web)
5. Test both roles in a private browser session. In **Admin**, create an account for a fictional participant. Sign in with its email and password, enter the cohort invitation code when creating the profile, then submit the profile and an adventure. Approve both from Admin, verify the public pages, and delete the test account.

## Admin and User accounts

- **Admin** in the footer opens the administrator workspace. An admin creates user accounts with an email and generated password, suspends or restores access, replaces lost passwords, reviews profiles and adventures, and deletes accounts. Suspension hides the account's published content until restored. Deletion revokes access, clears the account's content, and sends uploaded images to Drive Trash.
- **User account** in the header opens the participant workspace. Users sign in with their email and admin-issued password to edit their profile, map placement and adventure posts. To migrate an existing key-based account, the admin assigns an email and resets the participant's password.
- **Japan, Together** is managed from the Admin workspace. Admins set its caption, choose the bundled film or a direct HTTPS video file, and control publication. Film publication controls the public page. The separately hosted video retains its own access settings.

| Browser demo role | Email | Password |
| --- | --- | --- |
| Admin | `admin@meti.example` | `MetiDemoAdmin2026!` |
| User | `intern@meti.example` | `MetiDemoIntern2026!` |

The credentials above work in browser-only demo mode with an empty endpoint in `config.js`. Live accounts use generated passwords checked by Apps Script and stored as hashes. Account emails stay in the private administration data.

## Standalone GitHub Pages address

The project is stored in [Nitin-Mane/meti-connect-2026](https://github.com/Nitin-Mane/meti-connect-2026). Pages under the personal account inherited its existing custom domain, so Pages was disabled for the METI repository. An independent GitHub Pages URL can use a GitHub organization without a custom domain or a dedicated custom domain on the METI repository. No changes are needed to the personal website repository. [GitHub Pages domain inheritance](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages#using-a-custom-domain-across-multiple-repositories)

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
