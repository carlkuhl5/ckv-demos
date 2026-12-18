# RyanJGrimes.com demo — round 2: small alignment changes

You are working in the RyanJGrimes.com demo site, currently live at https://ckvmedia.co/demo-ryan-j-grimes/ (pages: `index.html`, `about.html`, `book.html`, `videos.html`, shared `assets/css/style.css` and `assets/js/site.js`).

**The client approved this site.** Amanda: "RyanJGrimes.com is freaking awesome! It's a little dark, but I don't mind it on that site. I'm really happy with how it looks." So:
- **Don't redesign anything.**
- **Keep the dark look,** the layout, the fonts and the copy except where listed below.

This round only keeps the site in step with the Streamline Industries changes. Streamline is being repositioned as **"a coaching company that just so happens to have an app"**, its app features have new names, and its links need to work. Streamline has its own prompt; don't touch that project from here.

The bundle that came with this prompt has (put it at `./_round2/` in the project if it isn't there yet):

| File | What it is |
|---|---|
| `screenshots/kpi-dashboard.png` | The real KPI Dashboard screenshot from the Streamline app, light mode, cropped (app sidebar removed). Use it in the Streamline section. |
| `reference/client-feedback.md` | Both client emails, verbatim. If anything below conflicts with them, the emails win; flag it in your report. |

Do not deploy. Build and check locally, then report back to Carl with screenshots for approval.

---

## 1. Streamline section on the homepage (`index.html#streamline`)

This section still presents Streamline app-first and uses the old feature names.

- **Eyebrow:** change "The app" to "Streamline Industries".
- **H2:** keep "I built this to help people." These are Ryan's own words from his notes.
- **Body:** replace "Streamline Industries is the coaching platform and the tech stack I wish I'd had. Coaches who've actually done the trade, plus software that drops straight into your company." with a coaching-first version, for example:
  > "Streamline Industries is a coaching company first: coaches who've actually done the trade. The app comes with it, built to back the coaching up with real numbers."

  This is draft copy; flag it for Carl.
- **Feature list:** replace the five bullets ("Pipeline you can actually read", "AI ordering for parts", "Financial benchmarks and phone-call KPIs", "Conversion rates you can trust", "Tech toolbox: combustion analyzer, duct calculator") with the six spotlighted features, in this order. Short versions of the client's own copy:
  - KPI Dashboard — more than Housecall Pro's numbers in a pretty dashboard
  - Data Filter — accurate booking rates, conversion rates and average tickets
  - Follow Up Hub — every job and estimate, and where it stands
  - Call Data — missed calls stop being invisible
  - Parts Coordinator — AI does the parts legwork
  - Finance Manager — find out you're behind in April, not at tax time
- **Keep the Housecall Pro line:** "This does not replace Housecall Pro. It adds to it."
- **Visual:** replace the placeholder "streamline — dashboard" mock (Pipeline $312K, Close rate 41%, and so on) with `screenshots/kpi-dashboard.png`. The screenshot is light mode on a dark section, so give it a clean light frame or card with a subtle border and shadow so it reads as a product screen, not a washed-out block. Export it at 2x, in WebP with a PNG fallback. Alt text: "KPI Dashboard screen in the Streamline app".
- **Remove** the caption "Placeholder dashboard — real screenshots come from Ryan".
- **Buttons:**
  - "Go to Streamline Industries" currently points to `#`. Point it to `https://ckvmedia.co/demo-streamline-industries/`.
  - Add a second button, "See coaching plans", pointing to `https://ckvmedia.co/demo-streamline-industries/pricing.html`.
  - Change the note "Placeholder link until the Streamline domain is chosen" to "Demo link. It moves to the Streamline domain once it's chosen."
- **Put the Streamline base URL in one config value** so every Streamline link on the site changes in one place when the real domain is chosen.

## 2. Coaching section (`index.html#coaching`)

Keep it as it is. After the details list, add one line and a link that point people to ongoing coaching:
> "Ongoing coaching runs through Streamline Industries." → "See coaching plans"

The link goes to the Streamline pricing page. Don't put prices on this site; they live on Streamline.

## 3. Other links to Streamline

- **Book page** (`book.html`), "While you're here", Streamline Industries card:
  - Change the description "The coaching platform and the app — pipeline, AI parts ordering, benchmarks and KPIs." to "Coaching from people who've done the trade, plus the app that backs it up."
  - Point its link to the Streamline demo URL.
- **Footer,** "Also from Ryan" → "Streamline Industries": point it to the Streamline demo URL. It currently points to `#streamline`.
- **Header nav** "Streamline" (`index.html#streamline`) and the homepage hero button "See Streamline" (`#streamline`) stay as they are. They scroll to the section, which is fine.

## 4. One factual fix

- **The founding year.** The homepage proof card says "Started Beltway from nothing in 2017. No outside money, no partners." The year isn't in anything the client sent, and earlier research suggested 2015. Remove the year so it reads "Started Beltway from nothing. No outside money, no partners." Flag it so Carl can confirm the year with the client.

## 5. Leave as is, but list in your report

- **"EBITA"** (homepage proof card and About page) versus **"EBITDA"** (the Streamline coaching page). Carl asked the client which one is right. Don't change either yet; just make sure it's easy to find and change.
- **"Free for the first call"** (`book.html`) and **"Nothing for the first call"** (homepage coaching section). The client never stated this. Leave it, and list it for Carl to confirm.

---

## 6. Still waiting on the client (for reference; don't build these now)

These come in the full build once the client sends content.
- **Ryan's Google Calendar booking link**, embedded on `book.html`.
- **The download videos and their titles** for `videos.html`. The current three titles are placeholders.
- **The Housecall Pro API key,** so video sign-ups go into Housecall Pro.
- **The testimonial videos:** Landis, Mike, the office team and the techs.
- **The HCP Handbook and video series links** (homepage and footer, currently `#`).

---

## 7. Don'ts
- Don't change the color scheme, fonts, layout or any section not listed above.
- Don't add pricing to this site.
- Don't use the old Streamline feature names anywhere: Pipeline, AI ordering for parts, Financial benchmarks, phone-call KPIs, Conversion rates, Tech toolbox.
- Keep the demo `noindex` and the demo banner.

---

## 8. Verification: do this before reporting back

Fix anything that fails and re-check until it all passes.

1. **Screenshots:** take full-page screenshots of all four pages at 1440px and 390px wide. Compare them with the live demo: the only visible differences should be the changes above.
2. **Search the built files** and confirm there are zero matches:
   - Case-sensitive: `Pipeline`, `AI ordering for parts`, `AI parts ordering`, `Financial benchmarks`, `phone-call KPIs`, `Conversion rates you can trust`, `Tech toolbox`, `Placeholder dashboard`, `in 2017`.
   - Also no Streamline link may still point to `#`.
3. **Links:** every Streamline link opens `https://ckvmedia.co/demo-streamline-industries/` (or `/pricing.html` for "See coaching plans") and returns 200. Click through every other link on all four pages; none may 404.
4. **Screenshot quality:** the KPI Dashboard image is sharp at 2x, framed cleanly on the dark section, and readable on a phone at 390px.
5. **Feature list:** the six features appear in this order: KPI Dashboard, Data Filter, Follow Up Hub, Call Data, Parts Coordinator, Finance Manager.
6. **Console and contrast:** no console errors. Run an automated contrast check (axe or similar) on the homepage with zero AA failures in the changed section.

### Report back to Carl with
- Before and after screenshots of the Streamline section, plus desktop and mobile screenshots of every page.
- The checklist above, each item marked pass.
- The draft copy you used (the Streamline body text and the coaching line), the founding-year removal, and the EBITA/EBITDA and "free first call" items to confirm.
