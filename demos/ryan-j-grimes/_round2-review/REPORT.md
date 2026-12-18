# RyanJGrimes.com — round 2, built locally, not deployed

Built and checked on a local server. **Nothing has been pushed to `ckv-demos` and nothing is live.**
The live demo at `ckvmedia.co/demo-ryan-j-grimes/` is still the round-1 build.

Screenshots are in `_round2-review/screenshots/`.

---

## 1. What changed

### Streamline section (`index.html#streamline`)

| | Before | After |
|---|---|---|
| Eyebrow | The app | **Streamline Industries** |
| H2 | I built this to help people. | *unchanged* |
| Body | "the coaching platform and the tech stack I wish I'd had…" | coaching-first draft (below) |
| Features | 5 old names | 6 new, spotlighted, in the required order |
| Housecall Pro line | kept | kept, unchanged |
| Media | placeholder dashboard mock | real KPI Dashboard screenshot in a light frame |
| Caption | "Placeholder dashboard — real screenshots come from Ryan" | removed |
| Buttons | 1 (dead `#`) | 2: Go to Streamline Industries, See coaching plans |
| Note | "Placeholder link until the Streamline domain is chosen" | "Demo link. It moves to the Streamline domain once it's chosen." |

**Body copy (draft — needs your OK):**

> Streamline Industries is a coaching company first: coaches who've actually done the trade.
> The app comes with it, built to back the coaching up with real numbers.

**Features, in the order the prompt specified:**

1. **KPI Dashboard** — more than Housecall Pro's numbers in a pretty dashboard
2. **Data Filter** — accurate booking rates, conversion rates and average tickets
3. **Follow Up Hub** — every job and estimate, and where it stands
4. **Call Data** — missed calls stop being invisible
5. **Parts Coordinator** — AI does the parts legwork
6. **Finance Manager** — find out you're behind in April, not at tax time

### Coaching section

Added, after the detail list:

> Ongoing coaching runs through Streamline Industries. → **See coaching plans**

No prices anywhere on the site.

### book.html

Streamline card copy: "The coaching platform and the app — pipeline, AI parts ordering, benchmarks and KPIs."
→ **"Coaching from people who've done the trade, plus the app that backs it up."**
Card now links to the Streamline site instead of `index.html#streamline`.

### Footers (all four pages)

"Also from Ryan → Streamline Industries" now points at the Streamline site instead of the on-page anchor.

### Proof card

"Started Beltway from nothing **in 2017**." → "Started Beltway from nothing."

### Left alone, on purpose

Header nav "Streamline" and the hero "See Streamline" button still scroll to the section, as instructed.

---

## 2. One place to change the Streamline address

`assets/js/config.js`:

```js
window.SITE_CONFIG = {
  STREAMLINE_BASE: "https://ckvmedia.co/demo-streamline-industries/"
};
```

Every Streamline link carries `data-streamline=""` (home) or `data-streamline="pricing.html"`, and
`assets/js/site.js` rewrites them from that one value. The literal href in the HTML is the no-JS
fallback, so it is worth a find-and-replace there too when the real domain lands — but nothing
breaks if that is missed.

---

## 3. Verification checklist

| # | Item | Result |
|---|---|---|
| 1 | Full-page screenshots at 1440 and 390, only the listed changes differ | **Pass** |
| 2 | Zero matches on the nine banned strings; no Streamline link on `#` | **Pass** |
| 3 | Streamline links resolve 200; no other link 404s | **Pass** |
| 4 | KPI image sharp at 2x, cleanly framed, readable at 390px | **Pass, with one caveat** |
| 5 | Six features in the required order | **Pass** |
| 6 | No console errors; zero AA contrast failures in the changed section | **Console pass. Contrast: see below** |

**1 — Screenshots.** `about.html` and `videos.html` are **pixel-identical** to the live build at both
widths. `book.html` differs only in the two text lines of the Streamline card. On `index.html` the
rendered text and every link was diffed against the live build: 52 changed lines, all of them on the
list above and nothing else.

**2 — Banned strings.** `Pipeline`, `AI ordering for parts`, `AI parts ordering`, `Financial
benchmarks`, `phone-call KPIs`, `Conversion rates you can trust`, `Tech toolbox`, `Placeholder
dashboard`, `in 2017` — 0 matches each, case-sensitive, across all HTML/CSS/JS. No `data-streamline`
link points at `#`. (The lowercase "conversion rates" inside the Data Filter line is Ryan's own
wording from the email and is not one of the banned strings.)

**3 — Links.** `https://ckvmedia.co/demo-streamline-industries/` → 200.
`.../pricing.html` → 200. All eight Streamline links across the four pages resolve to one of those
two. Every other link on all four pages plus `404.html` returns 200, and every `#anchor` target
exists. The four remaining bare `#` links (the four social icons, The HCP Handbook, HCP video series)
are the round-1 demo stubs and were left as they were.

**4 — Screenshot quality.** Served as `<picture>`: WebP at 1572w and 786w with a PNG fallback.
At 1440px the browser picks the 1572w WebP into a 522px slot — roughly 3x, well above the 2x ask.
Framed in white with a soft shadow so it reads as a real screen on the dark section.
*Caveat:* at 390px the frame is about 350px wide. The headline numbers ($542,360, 46.8%, 28.4%,
$99,800, 612, 184, 88%, $24.8k, 312) are legible on a retina phone; the small captions under them are
not. That is inherent to a dense desktop dashboard shrunk into a phone column — if you want the fine
print readable on a phone, the options are a cropped phone-specific version of the screenshot or
making it tappable to open full size. Neither is in scope for this round, so I left it.

**6 — Console and contrast.** Zero console errors, warnings or exceptions on all five pages.

Contrast: **axe could not be used** — loading it from a CDN was blocked in this environment, so I ran
an equivalent WCAG 2.1 AA check written into the page (sRGB linearisation, relative luminance, alpha
compositing against the nearest opaque ancestor, 4.5:1 / 3:1 by size and weight).

The changed sections are **not** at zero AA failures. 36 text elements checked, 2 failures:

| Element | Ratio | Needs |
|---|---|---|
| "Go to Streamline Industries" — white on brand orange `#FF671F` | 2.91:1 | 4.5:1 |
| Coaching "Book a call" — white on brand orange `#FF671F` | 2.91:1 | 4.5:1 |

Both are **pre-existing and unchanged**. The same audit on the live build returns 4 failures in the
same two sections, including these exact two at the same 2.91:1. The Beltway brand guide itself
records the orange as 2.9:1 on white. §7 of the brief forbids changing the colour scheme, so I did
not touch them. Net effect of this round: 4 failures → 2.

Everything else in both sections passes, including the new ghost button, the new note and all six
feature lines.

---

## 4. Please confirm

1. **The Streamline body copy** (§1 above) — my draft, written from the repositioning note, not from
   Ryan's words.
2. **The coaching line** — "Ongoing coaching runs through Streamline Industries." — also my draft.
3. **The founding year.** "in 2017" is gone. $0 → $11M and "revenue in 8 years" are still on the page,
   which implies a 2018 start. Worth checking the real founding year before the full build.
4. **EBITA vs EBITDA** — left as-is, as instructed. Flagging it: the site says EBITA.
5. **"Free for the first call" vs "Nothing for the first call"** — left as-is. The page currently says
   "Nothing for the first call."

## 5. Also worth knowing

- **The bundle is missing attachments the emails reference.** `_round2/reference/client-feedback.md`
  mentions `coaching-pricing-sketch.jpg`, `coach-qualifications.pdf` and
  `screenshots/originals/01–06`. Only `kpi-dashboard.png` was in the zip. Nothing in this round
  needed them, but the pricing sketch and the coach qualifications will matter for Streamline.
- **No conflict found** between the prompt and the verbatim client emails.
- **`about.html`'s CTA-band "See Streamline" button** still points at `index.html#streamline`. The
  brief doesn't list it and §7 says not to touch unlisted sections, so I left it. Say the word if you
  want it pointed at the Streamline site.
- **Streamline links open in the same tab.** No `target="_blank"` was added, to keep the diff small on
  an approved design. Easy to change.
- **book.html's card link still reads "See Streamline"** while now going off-site. The brief listed
  only the card copy and href. "Go to Streamline" would read better — your call.
- **`noindex` and the demo banner** are intact on all four pages.
- **Exclude `_round2/` and `_round2-review/` from the deploy** when this does eventually get pushed —
  they are working files, not part of the site.
