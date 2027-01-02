# Syed Co. website

A static site (plain HTML, no build step). Everything lives in `index.html`, with images in the `images` folder.

## What's in here

- `index.html` is the whole site
- `images/` holds the logos, headshot and photos
- `services/` holds the services overview and one page for each service. Every page has the contact form, and each submission is tagged with the service and the page it came from
- `assets/form.js` runs the contact form on every page
- `assets/nav.js` runs the header dropdowns and mobile menu, and reveals `.reveal` content as it scrolls into view
- `insights/` holds the articles. Each one lives in its own folder as `index.html`
- `assets/site.css` is the master copy of the shared styles. The Services and Insights pages carry a copy of it inside each page, so they still look right on their own
- `favicon.png` is the browser tab icon
- `ai-info/index.html` is the factual page for AI assistants at `https://syedco.com/ai-info/`
- `llms.txt`, `robots.txt` and `sitemap.xml` are for search engines and AI tools
- `14a017f8630ddd5c91dbeb9cb9be4c92.txt` is the IndexNow key file. After deploy, ping updated URLs with `scripts/indexnow-ping.sh`
- `vercel.json` sets caching and security headers
- Every HTML page loads Google Analytics 4 (`G-L0WGVXGYR5`) in `<head>`, plus Vercel Web Analytics and Speed Insights before `</body>`

## 1. Contact form (HubSpot)

The contact form on the homepage and every service page is the existing Syed Co. HTML form. `assets/form.js` submits it to HubSpot Forms API v3. There is no HubSpot iframe.

1. Portal ID: `343982561`
2. Form GUID: `39e4faef-0c36-4407-8a45-55ac469f03d8`
3. Endpoint: `https://api-na3.hsforms.com/submissions/v3/integration/submit/343982561/39e4faef-0c36-4407-8a45-55ac469f03d8`
4. `BOOKING_URL` stays empty. "Apply to work together" buttons jump to the qualification form. After submit, visitors land on `/thanks/` and Taimoor replies by email.
5. Article links can include `?source=<slug>`. The form stores that source and appends qualification answers to the HubSpot `message` field so they show up in the submission and the notification email.

Submit one test from the live site after deploy and confirm the contact appears in HubSpot and the notification email arrives at `taimoor@syedco.com`.

## 2. Put it on GitHub

1. Create a new repository on GitHub (private is fine).
2. Upload everything in this folder so `index.html` is at the top level of the repo, not inside another folder.
3. Commit.

## 3. Deploy on Vercel

1. In Vercel, click **Add New > Project** and import the GitHub repo.
2. Framework Preset: **Other**. Leave the build command and output directory empty.
3. Click **Deploy**.

## 4. Connect syedco.com

1. In the Vercel project, go to **Settings > Domains** and add `syedco.com` (and `www.syedco.com` if you want it).
2. Vercel shows the DNS records to add at wherever the domain is registered. Add them and wait for it to verify.

## 5. Get it indexed on Google

The site already has the basics in place: a canonical URL, a sitemap, robots.txt, social preview tags and structured data. It assumes your final address is `https://syedco.com/` (no www). If you use something different, search `index.html`, `sitemap.xml` and `robots.txt` for `syedco.com` and update it.

1. Go to Google Search Console and add `syedco.com` as a **Domain** property. It asks you to add one DNS TXT record where the domain is registered.
2. Once verified, open **Sitemaps** and submit `https://syedco.com/sitemap.xml`.
3. Use **URL Inspection**, paste `https://syedco.com/`, and click **Request indexing**.
4. Do the same in Bing Webmaster Tools. Several other search and AI tools lean on Bing's index.
5. In Vercel, make sure `www.syedco.com` redirects to `syedco.com`, so Google only sees one version of the site.

New sites usually take a few days to a few weeks to show up. Searching your own name is the first thing that will work. Ranking for broader searches takes more pages and links over time.

## Adding a new article

1. Copy one of the folders inside `insights/` and rename it. The folder name becomes the web address, so keep it short and lowercase with hyphens (for example `insights/my-new-article/`).
2. Open its `index.html` and change the title, description, canonical address (the `<link rel="canonical">` line), the dates in the structured data, and the article text. Keep the Google Analytics snippet in `<head>` and the Vercel Analytics snippets before `</body>`.
3. Add a card for it to `insights/index.html` and the "Insights" section of the main `index.html`.
4. Add the new address to `sitemap.xml` and `llms.txt`.
5. Commit to GitHub. After it deploys, paste the new address into Google Search Console's URL Inspection and click Request indexing.

## Running ads to the service pages

Every service page works as a landing page: the form sits at the top, there are repeated "Apply to work together" buttons, and a sticky button appears on phones.

- Send ad traffic to the specific page, such as `https://syedco.com/services/paid-advertising/`, so the ad and page match.
- Add UTM tags to your ad links (for example `?utm_source=google&utm_medium=cpc&utm_campaign=seo-test`). The site saves them, along with Google and Facebook click IDs, and attaches them to the form submission so you can see which ad produced each lead.
- After a successful submission, visitors land on `/thanks/`. Use that page as your conversion in Google Ads or Meta. The page is set to noindex so it stays out of search results.
- The form also sends a `generate_lead` event through Google Analytics (`window.gtag`) after a successful submission.

## Adding or editing a service page

Each service lives in its own folder inside `services/` as `index.html`. To add one, copy a folder, rename it, change the title, description, canonical address, structured data and text, then add a card for it on `services/index.html` and the homepage, and add the address to `sitemap.xml` and `llms.txt`.

## Making changes later

Edit the files, commit to GitHub, and Vercel redeploys automatically.

- Your LinkedIn URL appears in a few places in `index.html`. Search for `linkedin.com/in/` to find them.
- To swap a photo, replace the file in `images/` and keep the same filename.
