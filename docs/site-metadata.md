# Icons, link previews and the 404 page

The parts of the site a visitor sees outside the page itself: the icon in the browser tab and on a phone's home
screen, the card shown when a link to the site is shared, and the page shown for an address the site does not have.

## The mark

`src/app/icon.svg` is the site's mark: the owner's yellow node in the middle, joined by smoke lines to a red, an
orange and a cyan node, the colours of the security, performance and system design branches in the graph. It sits on
a black rounded square, so it reads on both light and dark browser tabs. Next.js finds the file by its name and adds
the `<link rel="icon">` tag itself.

`src/lib/brand-mark.ts` reads the same file as a data URI, so the two images below draw the identical picture. Change
the mark in `icon.svg` and all three follow on the next build.

## Home screen icon

`src/app/apple-icon.tsx` draws the mark into a 180 by 180 PNG on a full black square, because phones round the
corners themselves. Next.js adds the `<link rel="apple-touch-icon">` tag.

## Link previews

`src/app/layout.tsx` sets the Open Graph and Twitter tags: the page title, the description, the site name and a
`summary_large_image` card. The page of all projects sets its own title, description and address. Its tags replace
the layout's as a whole, picture included, so it reads the picture from the layout and passes it on. Both build
their tags with `pageMetadata` in `src/lib/page-metadata.ts`. `src/app/opengraph-image.tsx` draws the preview
picture, 1200 by 630 pixels: the mark beside the owner's name, headline and a line about the graph, on the black of
the page. Its alt text is the name and headline. The text comes from `src/lib/site.ts`. Next.js fills in `og:image`
and `twitter:image` from it.

Chat apps and social media need a full address for the picture, so the build reads the site's public address from
the `SITE_URL` setting:

```sh
SITE_URL=https://example.vercel.app npm run build
```

Without it, Next.js warns that `metadataBase` is not set and writes `http://localhost:3000` into the tags. That is
fine for development, but a deployed build must set it.

Both images are made once while the site is built (`dynamic = "force-static"`, which the static export needs). They
are written to `out/apple-icon` and `out/opengraph-image`, PNG files without an extension, so whatever uploads `out/`
has to serve those two as `image/png`. On Vercel, `vercel.json` sets that type, because Vercel would otherwise serve
them as `application/octet-stream`, which some link preview readers refuse.

## The 404 page

`src/app/not-found.tsx` replaces Next.js's plain default. It keeps the look of the site, with the background web
behind it, says the page was not found and links back to the home page. Its title is "Page not found" with the
owner's name. The static export writes it as `out/404.html`, which the host serves for any unknown address.

## Security headers

With `output: "export"`, `headers()` in `next.config` does nothing, so the headers are set by the host. On Vercel,
the first rule in `vercel.json` sends these on every path:

| Header | Value and reason |
| --- | --- |
| `Content-Security-Policy` | Everything from the site itself only. Scripts and styles also allow `'unsafe-inline'`, because the static export writes the Next.js page data as inline scripts and Motion animates through inline styles. Images allow `data:` addresses. No framing (`frame-ancestors 'none'`), no plugins, no other site as a form target, and plain `http` requests are upgraded. |
| `X-Frame-Options` | `DENY`, the same no-framing rule for older browsers. |
| `X-Content-Type-Options` | `nosniff`, so a file is never run as a different type than the one it is served as. |
| `Referrer-Policy` | `strict-origin-when-cross-origin`, so other sites see only the site's address, not the full path. |
| `Permissions-Policy` | Camera, microphone, location, payment and USB turned off, since the site uses none of them. |
| `Cross-Origin-Opener-Policy` | `same-origin`, so a page opened from another site cannot reach back into this one. |

Vercel adds `Strict-Transport-Security` itself. Any new outside source, such as a font host or an analytics script,
needs its address added to the policy, or the browser refuses it.

## Caching of the project screenshots

Vercel serves files from `public/` with `max-age=0`, so a browser asks again for each picture on every visit. The
last rule in `vercel.json` lets browsers keep the screenshots in `public/projects/` for a day
(`max-age=86400`), and for a week after that show the kept copy at once while a fresh one loads
(`stale-while-revalidate=604800`). The file names carry no content hash, so a longer cache would keep showing an
old screenshot after it is replaced. The rule matches only the image types a screenshot may have (png, jpg, webp and
svg), so the 404 page for any other path under `/projects/` is not kept. A 404 for a missing image is still kept for
a day, because a header rule matches the path and cannot tell whether the file exists.

## Tests

The images and the 404 page are checked by building the site and looking at them in a browser: the build lists
`/apple-icon`, `/icon.svg` and `/opengraph-image` as static routes, `out/index.html` carries the icon and preview
tags, `out/projects/index.html` carries its own preview tags with the same picture, and an unknown address shows the
404 page with a working link home in both motion modes.
