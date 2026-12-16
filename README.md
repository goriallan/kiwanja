# Kiwanja — African football, closer to home

Kiwanja helps fans follow African football, from domestic leagues to continental competition:

- **Home**: featured matches, live scores, upcoming fixtures, recent results and official highlights, with regional browsing
- **Schedule & scores**: 9-day live date view, filters by African region and match status, grouped by competition
- **Competition pages**: choose an available season to browse its full schedule and results, league table, and team statistics
- **Match pages**: score, kick-off countdown, "Add to calendar" (with a 15-minute reminder), official highlights player, where to watch
- **Highlights**: official African league and club videos from YouTube, browsable by region
- Live scores refresh every minute, and times show in each visitor's own time zone. It works on phones.

Data comes from [TheSportsDB](https://www.thesportsdb.com). Video highlights are official YouTube uploads. **Kiwanja does not stream matches.**

---

## 1. Run it on your computer (optional, for testing)

You need **Node.js 20 or later** (from https://nodejs.org, LTS version).

```
npm install
npm run dev
```

Open http://localhost:3000.

## 2. Put it online with Vercel (free)

You need a free **GitHub** account (https://github.com) and a free **Vercel** account (https://vercel.com). Sign up to Vercel using GitHub.

**Step 1: Upload the code to GitHub**
1. On GitHub, click **New repository**, name it `kiwanja`, keep it Public or Private, and click **Create repository**.
2. On the next page, click **uploading an existing file**.
3. Drag in everything inside the `kiwanja` folder *except* `node_modules` and `.next` (if they exist), then click **Commit changes**.

**Step 2: Deploy on Vercel**
1. In Vercel, click **Add New… → Project**, find `kiwanja` and click **Import**.
2. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `THESPORTSDB_KEY` | `123` (the free key, or your premium key) |
   | `NEXT_PUBLIC_DEFAULT_TZ` | `Africa/Nairobi` |
   | `NEXT_PUBLIC_SITE_URL` | leave blank for now |

3. Click **Deploy**. After a minute or two you get a web address like `https://kiwanja-xyz.vercel.app`.
4. Go to **Settings → Environment Variables**, set `NEXT_PUBLIC_SITE_URL` to that address, then click **Deployments → ⋯ → Redeploy**.

**Step 3 (optional): Use your own domain**
In Vercel, open **Settings → Domains**, add your domain (for example `kiwanja.co.ke`) and follow the DNS instructions it shows.

**Updating the site later:** change files on GitHub (edit in the browser, or upload new versions). Vercel redeploys automatically.

---

## 3. African competitions and customising

The current focus includes the Kenyan and Ugandan Premier Leagues, Ghanaian Premier League, Egyptian Premier League, Moroccan Championship, South African Premier Soccer League and CAF Champions League. Coverage depends on what TheSportsDB currently provides. These are a starting selection, not a complete directory of African football.

| What | Where |
|---|---|
| Which leagues and regions appear | `lib/leagues.js`. Add entries with TheSportsDB league IDs and a region (`east`, `west`, `north`, `south`, or `continental`) |
| Leagues whose videos only play on YouTube | `embed: false` on that league in `lib/leagues.js` |
| "Where to watch" links | `lib/broadcasters.js`. Only add official, licensed broadcasters for your audience |
| Colours and fonts | `app/globals.css` (top section) |
| Site name and description | `app/layout.js` |

## 4. About the data (free vs premium)

The free key (`123`) provides season schedules and selected league tables, but the amount of detail varies by competition and season. The app now requests the full available season instead of just the current and previous round. Its limits are:

- Older seasons and tables are only available where TheSportsDB has them.
- Player scoring charts and detailed advanced stats are not provided consistently, so Kiwanja shows available match and team-level statistics.
- Live scores update only every few minutes, without the match clock.
- API request limits apply. The app caches results and keeps the number of competitions focused.

A **premium key** (about US$9 a month on thesportsdb.com) adds the minute-by-minute live score feed, which the app uses automatically when `THESPORTSDB_KEY` is set to a premium key.

## 5. Things to know before going public

- **Highlights**: only official uploads are used. Some leagues block their videos on other websites, or in some countries. In those cases the player shows YouTube's message, and visitors can use the "Watch on YouTube" link underneath.
- **Credit**: keep the TheSportsDB credit in the footer. Their free tier asks for it.
- **Team badges** are shown as supplied by TheSportsDB for identification. Don't use club or league logos in Kiwanja's own branding or adverts.
- **Live streams**: showing live matches needs broadcast rights. Add licensed broadcasters' links in `lib/broadcasters.js` instead.
