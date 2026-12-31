# Content gaps

Information that needs confirmation, approval or assets from the Colombo Quality Camp organizers. Nothing here was guessed on the site: where information is missing, the site leaves it out or says it is to be announced.

## Needed before launch

1. **Logo confirmation.** The site uses the CQC badge supplied by the site owner on 30 December 2026, cut out of its blue background, and a colour palette sampled from it. Please confirm it is the current official logo, and supply a vector (SVG) or transparent version and any brand guidelines if they exist.
2. **99x logo quality.** The supplied 99x logo is in use, but the file is small (201×148 pixels). A vector (SVG) or larger version would look sharper.
3. **Production domain.** The site assumes `https://colomboqualitycamp.com`, inferred from the contact email. Set `SITE_URL` on the host if it differs.
4. **Approval of the wording** for the 99x relationship, the community story on the About page and the four "values", which are an editorial summary and not a published CQC statement (`src/pages/about.astro`).
5. **Organizing team photos.** The About page has a photo wall that shows every picture placed in `src/assets/team/`, without names or titles. The folder is empty, so the section is hidden until photos are added. Make sure everyone pictured has agreed to appear.

## Quality Week 2027

6. Dates, daily times, format (virtual, in person or hybrid) and venue or platform.
7. Official theme. "Reimagine. Redefine. Reshape." is quoted as the announcement message, not presented as the theme.
8. **Call for speakers.** The LinkedIn page shows posts saying speaker registration is open and that the deadline was extended, with a shortened link. The post dates, the deadline and the link's destination could not be verified, so the site shows "Coming soon" and no application link. If the call is still open, supply the form address and deadline and set `stage: call-for-speakers`.
9. Registration links for Sri Lankan and international attendees, and prices in LKR and USD.
10. Confirmed speakers, with approved portraits, titles and biographies.
11. Agenda and confirmed subject areas (currently labelled "suggested").
12. Review of the six FAQ answers, especially the one on recordings.

## History to verify

13. **Edition count — resolved.** Quality Week 2022 now has a page, so the five editions are 2021, 2022, 2023, 2025 and 2026. Still open: the 2023 call for speakers describes 2023 as the fourth consecutive year, which does not fit a 2021 start.
14. **Quality Week 2021 and 2022.** Programmes are now published from the posters. Still missing: themes, if there were any; whether 2022 was online or in person; and recordings other than 2021 day 5. The 2022 poster mentions online tickets through a ticketing partner, while the timeline gives November 2023 as the first paid Quality Week. Which is right?

    **Name spellings.** The posters were read from small copies. Please check every new name against the originals, especially Masith Morayes, Niroshan Madampitige, Sugandhika Amaradasa, Lalanareka Attanayake, Srikantharuban Mailvaganam and Roshanth Sivapalasundaram, and the organization "FWI Poppulo".

15. **Quality Week 2023 speakers and sessions.** None were found in the sources.
16. **Complete speaker rosters** for 2025 and 2026. The site lists 14 names for 2025 and 15 for 2026 and says they are a selection. Please confirm whether the 15 names for 2026 are the full list. No subject is recorded for Lalanareka Attanayake.
17. **Which 2026 speakers were local and which international.** The press gives only the totals (11 and 4).
18. **Speaker locations.** Three speakers are marked local because they were at 99x, and one is marked international from press wording. Please confirm these and supply the rest, with countries.
19. **Days on which Deep Barot and Júlio de Lima spoke in 2026** (day 1 is undocumented). Their titles are now taken from the thank-you card.
20. **Organizations for Kanishka Abeykoon and Prasadie Senadheera (2025).** The article is ambiguous about whether both were at 99x.
21. **Exact session titles.** The site shows talk subjects as reported in the press and says so on each speaker page.
22. **Format of Quality Week 2026.** One article says "in Colombo"; neither says virtual or in person, so no format is shown.
23. **Was 2025 the first edition open to an international audience?** An article says so, but the 2023 call already invited global practitioners. The claim is not made on the site.
24. **Daily News article.** It could not be opened automatically (the site blocks automated requests). Please confirm the link works in a browser.

## Assets and people

25. **Event photography.** Two photographs are published (the 2017 code camp and the 2018 evening with HEX), both small. Larger originals, and photographs from other events, would help. The exact dates of those two events are not recorded, so only the month is shown.

    **Posters.** The Quality Week 2021, 2022 and 2026 posters and the 2024 workshop poster were used for their facts but are not shown, because the copies supplied are small. Put full-size originals in `src/assets/events/` to publish them.

26. **Speaker portraits, biographies and LinkedIn links**, each approved by the speaker. Initials are shown for everyone at present.
27. **Organizing team names.** By the site owner's decision, no team names or roles are published; the About page shows photos only.
28. **Facebook page address.** The homepage shows the Facebook follower count, but no link to the page, because its address has not been supplied.
29. **Remaining recordings**: Quality Week 2026 days 1 and 4, 2025 days 1–4, and earlier years, if published.
30. **Other resources**: slides, articles, tutorials and workshop materials. The library has recordings only.
31. **Other sessions.** The list of knowledge sharing sessions and other non-Quality-Week events (title, date, time, format, speakers, recording links). The "Knowledge sharing session" event type is ready for them.

    For **QA Beyond Today: A Leadership Dialogue** (28 January 2027): the speakers' names, with their agreement, are not yet supplied, so none are shown. "99x Cafe" is shown as the venue without an address. "AI-DLC" in the tagline is not explained on the page.

    The organizers count 23 sessions and 21 international speakers in total, and the timeline names four early sessions (CodeSpecJS, HEX, SANA Commerce, Gapstars). None of these has an event page yet. "HEX" and the nature of the "internal collaboration" are shown as supplied; please confirm the wording.

32. **Application forms** for speakers, volunteers and partners. Until they exist, the Get Involved page uses email links.

## Decisions for the organizers

33. **Privacy notice.** The site sets no cookies and runs no analytics. If analytics or forms are added later, a privacy notice will be needed.
34. **Scheduled rebuilds.** Events move from upcoming to past when the site is rebuilt. Decide between a daily automatic rebuild and rebuilding by hand after each event.
35. **Manual accessibility review.** Automated checks pass, but a screen reader and keyboard review by a person is advisable before claiming WCAG 2.2 AA.
36. **Figures that go out of date.** The homepage counts (sessions, international speakers, editions, followers) were supplied on 31 December 2026 and are typed into `src/content/site/config.yaml`. Decide who updates them and how often. The LinkedIn page still shows "Founded: 2020" while the site now says 2017.
