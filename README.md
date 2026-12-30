# BrightSteps Tutoring website

Website for BrightSteps Tutoring (Kindergarten to Grade 12 and adults, Mississauga and online). The free games, level check and grade pages stop at Grade 10.
Plain HTML, CSS and JavaScript. No build step: open `index.html` in a browser to see it.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Home page |
| `lessons.html` | How it works, at home or online, and what we teach by grade |
| `high-school.html` | High school courses, Grades 9 to 12, and lessons for adults |
| `prices.html` | The four choices side by side, the price calculator, what's included, paying and cancelling |
| `assets/prices.css` | How the choices on the Prices page look |
| `book.html` | The free assessment booking form |
| `faq.html` | Questions parents ask |
| `resources.html` | Free resources: a card for each grade and tips for reading at home |
| `kindergarten.html`, `grade-1.html` to `grade-10.html` | One page for each grade: curriculum, books, practice questions and free websites |
| `games.html` | Learning games for kids: pick a grade, then a game |
| `level-check.html` | The quick level check for parents, ending with the booking button |
| `group.html` | The small group class: dates, price, and its own sign-up form |
| `assets/group.js`, `assets/group.css` | How the group page's form works and looks |
| `assets/games-words.js` | Every word, story and sentence in the games |
| `assets/games.js`, `assets/games.css` | How the games work and look |
| `assets/level-check.js` | The level check questions, and how it works |
| `assets/style.css` | Colours, fonts and layout (colours are at the top) |
| `assets/site.js` | Prices, assessment times, the offer, and the booking form |
| `assets/settings.js` | Reads the live settings from the owner's hub |
| `assets/photos/` | The photos on the pages, and `CREDITS.md` with where each came from |
| `assets/favicon.svg` | The little stair icon in the browser tab |
| `CNAME` | The web address GitHub Pages should use |
| `404.html` | Page shown for a broken link |

## Guide pages

- `grade-9-eqao-math.html`: Grade 9 EQAO math
- `eqao-grade-3-and-6.html`: Grade 3 and 6 EQAO
- `in-home-tutoring-mississauga.html`: In-home tutoring in Mississauga
- `tutoring-cost-mississauga.html`: What a tutor costs in Mississauga

Their look and tools are in `assets/guides.css` and `assets/guides.js`. Test dates and rules were checked on December 30, 2026: check them again each September on eqao.com and ontario.ca. Other tutors' prices are typed in and dated, so read them again every few months and change the date. Write another tutor's price as `&#36;45`, never `$45 an hour`, so `tools/rate.mjs` leaves it alone.

## Common changes

**After changing any file in `assets/`, run `node tools/stamp.mjs`.** It updates the short code after each script and style address in the pages (`site.js?v=1a2b3c4d`), so a returning visitor never sees a new page with an old script.

**Use the hub for the hourly price, the offer, assessment times, days off and booked times.** The "Admin login" link at the bottom of every page opens it, and it's private to the owner's Claude account. The hub saves to a public Google Sheet, and `assets/settings.js` reads it when a page opens. Never put names or private details in that sheet. If the sheet can't be read, the page uses `CONFIG` in `assets/site.js`, so keep that close to the hub's. Add `?check=settings` to a page's address to see at the bottom whether it's connected. After a price change in the hub, also run `node tools/rate.mjs 35` (with the new price) and then the stamp script. It updates the price written in the files, which Google and link previews read. In a page's text, wrap a price that should follow the hub in `<span data-set="rate">$35</span>` (one hour) or `<span data-set="rate2">$70</span>` (two hours). For 4 weeks at one lesson a week, use `<span data-price="online4">$140</span>` or `<span data-price="home4">$280</span>`, and add `Offer` to the name (`online4Offer`) for the price with the winter offer. Lines marked `data-offer` show only while the offer is on.

These are the same settings at the top of `assets/site.js`, in `CONFIG`:

- **Price:** `rate`. Change it with `node tools/rate.mjs` and the new price, which also updates the text in the pages.
- **Grade 11 and 12 price:** `seniorRate: 45`. Also update the "&#36;45" and "&#36;90" text (search all the `.html` files).
- **Adult price (CAEC or college test):** `adultRate: 40`. Also update the "&#36;40" text. Grades 9 and 10 follow the hourly price in the hub.
- **High school courses:** names and codes follow the list at dcp.edu.gov.on.ca, checked December 30, 2026. A course button opens `book.html?grade=11&course=MCR3U`, and `book.html?grade=adult` opens the form for an adult.
- **Assessment times:** `slots`. Days are numbers, 0 is Sunday and 6 is Saturday. Times use the 24-hour clock, so 6:30 PM is `"18:30"`.
- **Days off:** add dates to `closed`, like `"2027-03-14"`.
- **Booked or held times:** add the date and time to `taken`, like `"2027-03-14 18:30"`. The form can't see your calendar, so add each booking here. Take it out if the time opens up again.
- **Winter offer:** `offer.endsOn`. It covers at most the first 8 lessons (`offer.maxLessons`). The banner and the discount in the price calculator turn off by themselves after that date. To run a new offer, change the percent and the date, change the date in the one-line script right after the banner in each page, and update the banner text near the top of every `.html` page (search for `Winter break offer`).
- **Dated notices:** a section with `data-until="2027-02-05"` hides itself after that day. The Grade 9 math test notice on the home page uses this. `data-from="2027-02-11"` does the opposite: the part appears on that day. The last card on the home page uses both.
- **What we teach:** the `TOPICS` list in `site.js`.
- **Next small group:** change the dates and price in `group.html`, `label` and `signupEnds` at the top of `assets/group.js`, and `data-until` on the group strip in `lessons.html`. The group is also in `prices.html` (its card, `data-from` on the line that replaces it, and two lines under "How to pay") and in the price list in `index.html`. After `signupEnds`, the form asks about the next group by itself.
- **The group's $80** is written `&#36;80` in `group.html` so that a change to the one-on-one rate never changes it.

The menu, footer and offer banner are repeated at the top and bottom of each page. If you change one, change it in every `.html` page.

## Grade pages

All 11 grade pages have the same four parts: What they learn, Books, Practice and Free websites. To change one, open that grade's file and edit the text.

- **Books:** each book is one `<li class="pick">` block with a title, author, a line about it and a link. Link only to a publisher, a library or a site that is allowed to share the book.
- **Curriculum:** in our own words, checked against dcp.edu.gov.on.ca on December 26, 2026. Check it again each August. Ontario has replaced its Kindergarten and Grade 1 to 9 courses in recent years, and Grade 10 still uses the older English and math courses.
- **Practice questions:** written for this site. Work out the answer again if you change a question.
- **Booking button:** `book.html?grade=4` opens the booking form with Grade 4 already chosen.

## Games and level check

- **Change the words:** edit `assets/games-words.js`. The top of the file explains each list. In stories and questions, put the right answer first, and the page shuffles them.
- **Change the level check:** edit `CHECKS` at the top of `assets/level-check.js`. Each grade has five English questions, then five math questions.
- **Links with a grade:** `games.html?grade=5` and `level-check.html?grade=5` open with Grade 5 chosen. Add `#typing`, `#spelling`, `#reading`, `#sentences` or `#math` to open one game.
- **How the pages connect:** the menu, footer, home, Resources and grade pages lead to the games. Each game ends with a button to that grade's page, and the level check ends with the booking button.
- **Privacy:** the games ask for no names and send nothing. Stars are saved only in the browser on that device. Keep student names out of the words and stories.
- **The voice:** spelling uses the English voice built into the phone or computer. If there isn't one, the game shows the word for a moment instead.
- **Wording:** the level check is practice, so don't describe its result as a formal assessment or an official grade level.

## The Daily Climb, practice sheets and report card helper

- **The Daily Climb (`daily.html`)** changes by itself every day. Math and puzzles are made in `assets/practice-data.js`; the word lists are in `assets/climb-words.js`. Results stay in the visitor's browser.
- **Practice sheets (`practice.html`)** use the same question maker, plus `games-words.js` for reading and spelling. `practice.html?g=4&t=times10` opens Grade 4 times tables. `GRADES` in `practice-data.js` lists the topics for each grade.
- **Report card helper (`report-card.html`)** follows Ontario's four levels. Check them, and the dates on the page, each August.
- **How families found us:** each booking request ends with a "Website note" that names the site or shared link the family came from and the pages they opened. It's made in `assets/share.js` and is only sent with a request.
- **The printed code** on a sheet is `assets/sheet-qr.svg` and opens `practice.html?via=sheet`.

## Being found on Google

- Each page's `<title>` and description (top of the `.html` file) are what Google usually shows in results.
- `sitemap.xml` lists the pages for Google and `robots.txt` points to it. If you add or remove a page, change `sitemap.xml` too, and give a new page its own `<link rel="canonical">` address.
- The block near the top of `index.html` that starts with `application/ld+json` tells Google the business name, phone, area and price. Keep it the same as the page and the Google Business Profile. Don't add reviews or a street address there.
- `assets/icon-192.png` is the small icon Google can show beside the site.

## Getting booking requests by email

Every request can be emailed to contact@alimalikbusiness.ca the moment someone presses the button, through Web3Forms (free plan: 250 requests a month, no card needed).

1. Go to web3forms.com and find the box that creates an access key.
2. Enter contact@alimalikbusiness.ca and press the button.
3. Open the email Web3Forms sends and copy the access key.
4. Paste it between the quotes of `web3formsKey` near the top of `assets/site.js`, and do the same in the other site. One key works for both sites.
5. Send yourself a test request from the live page and check that the email arrives (look in spam the first time).

To send Nayalash a copy of every request too, he makes his own free key the same way with nayalash@alimalikbusiness.ca, and you paste it into `copyKey`. Your key decides what the visitor sees; his copy is extra. The "Send by email" fallback already copies him through `copyEmail`.

The key is safe to have in the page. Until it is filled in, or if Web3Forms is ever down, the form falls back to "Send by email" and "Send by text" buttons that open the visitor's own email or text app.

Backup option: a free Formspree form (50 requests a month). Paste its form address into `formEndpoint` and leave `web3formsKey` empty.

## Putting it online

The repository is public, so GitHub Pages hosts the site for free. Anyone can read these files, which hold only what the live site already shows.

1. Settings → Pages → Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
2. Settings → Pages → Custom domain: `tutoring.alimalikbusiness.ca`.
3. At Porkbun, DNS for alimalikbusiness.ca, add a record: type `CNAME`, host `tutoring`, answer `alimalik04-max.github.io`.
4. Wait for the DNS check in Pages to turn green, then tick "Enforce HTTPS".

Your Google Workspace email records are not touched by this.
It's a good idea to also verify alimalikbusiness.ca under your GitHub profile Settings → Pages, so nobody else can claim a subdomain of it.

## Before going live

- Read "A note from Ali" on the home page. It is written in your voice and needs your check.
- Check the cancellation rule in the FAQ (24 hours notice).
- No student names, photos or work are on the page. Keep it that way unless a parent agrees in writing. The photos are free stock photos, listed in `assets/photos/CREDITS.md`, and none of them show BrightSteps students or tutors. Don't caption them as if they do.
