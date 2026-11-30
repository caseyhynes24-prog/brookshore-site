# Brookshore Apartments website

Static site for Brookshore Apartments, Albany, OR. Hosted on GitHub Pages.

- `index.html`: the page. Vacancy listings come from AppFolio's official listing code (AppFolio > Online Posting Settings > Vacancy Posting HTML Code).
- `styles.css`: styles.
- `chat.js`: draft question-answering chat (facts only, fair-housing safe). To be replaced by the Chancellor assistant.
- `img/`, `docs/`: photos and the rental criteria PDF, copied from the old AppFolio website.

## Before going live on brookshoreapartments.com
1. Remove the `noindex` meta tag in `index.html` and the `Disallow` in `robots.txt`.
2. Remove the "Draft for review" banner.
3. Point the domain's DNS at GitHub Pages and set the custom domain in the repo's Pages settings.
4. Then cancel AppFolio Websites ($139/month).
