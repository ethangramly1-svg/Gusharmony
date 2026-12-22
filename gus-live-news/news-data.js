/* ==========================================================================
   GUS LIVE NEWS  -  every headline, time and photo lives in this one file.
   Edit the text in quotes and refresh the page. Nothing else needs to change.

   PHOTOS
   - Put images in gus-live-news/images/ and write the file name below,
     e.g. photo: "images/lead.jpg".
   - Leave photo: "" and the page shows a labeled placeholder box instead,
     so you can see exactly where each picture goes.

   Everything on this site is made up for entertainment. It is a prototype,
   an experiment, and not real news.
   ========================================================================== */

window.NEWS = {

  /* ---------- Top bar ---------- */
  brand: { short: "GL", name: "GUS LIVE NEWS" },
  nav: ["U.S.", "World", "Gus Gus", "Love Auctions", "Weather", "Local"],

  /* ---------- LATEST: the scrolling headline strip under the menu ---------- */
  latest: [
    { time: "[TIME]", text: "[Short headline one]" },
    { time: "[TIME]", text: "[Short headline two]" },
    { time: "[TIME]", text: "[Short headline three]" },
    { time: "[TIME]", text: "[Short headline four]" }
  ],

  /* ---------- BREAKING: the big top story ---------- */
  breaking: {
    show: true,                                   // false hides the red BREAKING tag
    headline: ["[Lead headline:", "the biggest Gus Gus story", "right now]"],
    summary: "[Two-sentence summary. What is confirmed, and what is still unknown.]",
    byline: "By [REPORTER NAME] · Updated [TIME] · Source: [SOURCE]",
    photo: "",                                    // e.g. "images/lead.jpg"
    photoLabel: "Lead story photo",
    photoCaption: "[Photo caption: who and what is in the picture]"
  },

  /* ---------- The big scrolling words ---------- */
  marquee: ["BREAKING", "LIVE", "GUS GUS", "LOCAL", "WORLD"],

  /* ---------- LIVE UPDATES: newest first ---------- */
  updates: [
    { time: "[TIME]", isNew: true, text: "[Newest confirmed development]", detail: "[One or two lines of detail]" },
    { time: "[TIME]", text: "[Official statement, with who said it]", detail: "[Quote or summary]" },
    { time: "[TIME]", text: "[Reporter on scene: what they can see]", detail: "[What the reporter describes]" },
    { time: "[TIME]", text: "[Earlier development]", detail: "[Detail]" },
    { time: "[TIME]", text: "[First report, with its source]", detail: "[Where it first came from]" }
  ],

  /* ---------- TOP STORIES: six story cards ---------- */
  stories: [
    { tag: "U.S.",          headline: "[Headline for this story, up to two lines]", meta: "[TIME] · [N] min read", photo: "" },
    { tag: "WORLD",         headline: "[Headline for this story, up to two lines]", meta: "[TIME] · [N] min read", photo: "" },
    { tag: "GUS GUS",       headline: "[Headline for this story, up to two lines]", meta: "[TIME] · [N] min read", photo: "" },
    { tag: "LOVE AUCTIONS", headline: "[Headline for this story, up to two lines]", meta: "[TIME] · [N] min read", photo: "" },
    { tag: "WEATHER",       headline: "[Headline for this story, up to two lines]", meta: "[TIME] · [N] min read", photo: "" },
    { tag: "LOCAL",         headline: "[Headline for this story, up to two lines]", meta: "[TIME] · [N] min read", photo: "" }
  ],

  /* ---------- ON AIR: the live stream box and the schedule ---------- */
  onAir: {
    video: "",          // a YouTube link, e.g. "https://www.youtube.com/watch?v=uUBzaIqh5Wk" (leave "" for the placeholder)
    title: "[Stream title]",
    schedule: [
      { when: "NOW",   time: "[TIME]", show: "[Current show]" },
      { when: "NEXT",  time: "[TIME]", show: "[Next show]" },
      { when: "LATER", time: "[TIME]", show: "[Later show]" }
    ]
  },

  /* ---------- Alerts sign-up box ---------- */
  alerts: {
    title: "BE THE FIRST TO KNOW",
    text: "Breaking Gus Gus news alerts in your inbox. (Prototype only: nothing is actually sent.)"
  },

  /* ---------- Footer ---------- */
  footerLinks: ["About", "Corrections", "Editorial standards", "Contact", "Privacy"],
  legalName: "[LEGAL NAME]"
};
