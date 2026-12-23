# 26 Improve search results, link previews and the not found page

**After:** 10

## Why
The site has no sitemap, no preferred address for each page, and shows GitHub's own error page for a wrong link. Every shared link previews the same photo of an empty ground.

## Do
- A sitemap that leaves out hidden pages, and a preferred address (`canonical`) on every page.
- Link previews: page title, summary and a 1200 × 630 image in the campaign style. One default, plus one each for `/register` and club sponsorship. No photos of children unless the club has added that photo to `src/assets/photos`.
- A "Page not found" page in the site's style, with links to registrations, contact and home.
- Structured data for the club: name, address, email, logo, Facebook. No phone number.
- Review each page's title and description. The home page title is "Home | Metford Cobras FC"; make it "Metford Cobras FC | Community football in Metford, Maitland".

## Note
`/robots.txt` is supplied by Cloudflare, not this repo. Don't add one without checking with the user.

## Done when
- The sitemap lists every public page and no hidden or redirected one, proved by a test.
- A wrong address shows the new page.
