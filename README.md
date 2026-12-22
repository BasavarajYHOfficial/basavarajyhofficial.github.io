# Basavaraj Y H — portfolio

Portfolio: https://basavarajyhofficial.github.io

This single-page React and TypeScript site builds to static files. The GitHub Actions workflow in [.github/workflows/pages.yml](.github/workflows/pages.yml) checks the production build on pushes and pull requests. Only a successful build on the repository’s default branch can deploy to GitHub Pages.

## Local preview

Use Node.js 24 with npm. Run these commands from the project directory.

```sh
npm ci
npm run dev
```

To test a production build, run the following. The browser tests use installed Google Chrome on macOS and Playwright Chromium elsewhere. On Linux or Windows, install Chromium once with `npx playwright install chromium`.

```sh
npm run build
npm test
npm run preview
```

The browser checks run against a server mounted under `/portfolio/` to verify repository-relative paths. The tests cover anchor navigation, motion preferences, the WebGL scene, project dialogs, mobile navigation, the résumé, and responsive layout.

## Search and sharing

`npm run build` renders [the same React app](src/App.tsx) into the production HTML. Search engines can read the content immediately. React adds the interactive controls in the browser.

The canonical URL, profile data, sharing metadata, sitemap and robots file assume the account site at `https://basavarajyhofficial.github.io/`. If the publishing path changes, update [index.html](index.html), [robots.txt](public/robots.txt), [sitemap.xml](public/sitemap.xml) and the corresponding [browser test](tests/site.spec.ts) together.

Run `npm run artwork` with the test browser installed to regenerate the [1200 × 630 sharing card](public/portfolio.jpg), smaller WebP variants and PNG icons. The [artwork script](scripts/artwork.mjs) uses local assets. The generated files are included in the project, so normal builds do not launch a browser. Confirm the preview on the public URL after deployment.

## Publishing

The local site makes the original résumé available for download, including its phone number and email address. Review [the public PDF](public/Basavaraj-Y-H.pdf) before publishing. Replace it with a public version under the same filename if needed.

For GitHub Pages, select **GitHub Actions** as the Pages build source in the repository settings. A push to the default branch or a manual workflow run on that branch builds, tests and publishes the files in `dist/`. Do not commit `dist/` or `node_modules/`.

## Content and artwork

- [src/App.tsx](src/App.tsx) contains the page sections and contact links. [src/content.ts](src/content.ts) contains the case studies and skills.
- [src/style.css](src/style.css) controls the two vehicle backgrounds and reduced motion. The #44 and #93 WebP assets are AI-generated illustrations.
- The header uses the [Scuderia Ferrari shield](https://worldvectorlogo.com/logo/ferrari-ges) as a personal motorsport reference.
- [src/Garage.tsx](src/Garage.tsx) loads WebGL near Experience. [src/models.ts](src/models.ts) models a MotoGP-style rear shock. [src/mechanics.ts](src/mechanics.ts) animates its compression and rebound behind Experience and the brake assembly behind Technical skills. Visitors who request reduced motion skip WebGL.
- The [Spa-Francorchamps outline](src/track.ts) uses projected coordinates from [Tomislav Bacinger’s circuit data](https://github.com/bacinger/f1-circuits/blob/master/circuits/be-1925.geojson). The market chart is illustrative. See [credits](public/credits.txt) for third-party notices.

## Contact form

The form uses the **Contact Us** template from [EmailJS → Email Templates](https://dashboard.emailjs.com/admin/templates). The template ID appears under the template name. Set **To Email** to your fixed portfolio inbox and keep **From Email** set to the connected service address. **From Name** uses `{{name}}` and **Reply To** uses `{{email}}` so you can reply directly to the visitor.

The subject uses `{{title}}` and the body uses `{{name}}`, `{{time}}` and `{{message}}`. The site formats the submission time in Indian Standard Time.

Copy [.env.example](.env.example) to `.env.local` and fill in the service ID, template ID and [public key](https://dashboard.emailjs.com/admin/account). Restart Vite. For Pages, set the same three named repository variables under **Settings → Secrets and variables → Actions → Variables** and rebuild. All three values are public in the compiled site. Never put private keys, passwords or tokens in Vite variables.

When all values are present, the form sends with [the EmailJS browser SDK](https://www.emailjs.com/docs/sdk/send/). Otherwise it opens an addressed draft in the visitor’s email app. Automated tests intercept the SDK requests and simulate both outcomes without sending email.
