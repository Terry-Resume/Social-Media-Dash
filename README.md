# Social

**Live: [terry-resume.github.io/Social-Media-Dash](https://terry-resume.github.io/Social-Media-Dash/)**

Plans and tracks social posts across platforms: content pipeline, calendar, comments and reach.

Built with React and Vite. All people, games and numbers are fictional.

## The problem

A studio posting on six platforms loses track of what is filmed, what is waiting to post and what is actually working.

## Who it's for

The studio's marketing and community lead.

## Key product decisions

- **One pipeline from idea to posted**, with Video feeding clips into it.
- **Ideas follow the numbers.** The idea helper ranks formats by the engagement of the platforms they are written for, and says so in each idea.
- **Sample data is labeled.** Reach numbers are marked as samples wherever they appear, because no real accounts are connected.

## What I left out

- Publishing to real accounts, which needs a server and each platform's sign-in.
- Per-post analytics; reach is per platform.

## How I'd measure it

- Pieces stuck in "ready to post" for more than three days.
- Engagement on posts made from suggested formats against others.

## What it shares

- Clips arrive from Video ready to post
- Post numbers feed Analytics
- Posts belong to the studio’s three games

It does not connect to real accounts or publish anything. Post ideas come from a small rule-based helper in `src/strategist.js`.

## How the apps share data

This is one of twelve apps for Lantern Row Games, a fictional studio. They are all published under one address, so they share storage in the visitor’s browser. `studio/` answers `fetch('/api/…')` calls from that storage and tells every open tab when something changes. There is no server and no sign-in. Each visitor has their own copy of the data, and “Reset sample data” in the app menu restores the original.

Every repository carries the same `studio/` folder, so a change to it needs copying to the other eleven.

The twelve apps, with the repository each one lives in:

| App | Repository | What it does |
| --- | --- | --- |
| [Projects](https://terry-resume.github.io/PM-Tool/) | `PM-Tool` | Roadmap, Gantt, sprints, burndown and project health |
| [Calendar](https://terry-resume.github.io/Calendar-Scheduler/) | `Calendar-Scheduler` | Meetings, availability and time-zone-aware booking |
| [Documents](https://terry-resume.github.io/Document-Repo/) | `Document-Repo` | Design docs, policies and templates with a naming rule |
| [People](https://terry-resume.github.io/HR-Tool/) | `HR-Tool` | Roster, hiring, onboarding, agreements and compliance |
| [Assistant](https://terry-resume.github.io/Executive-Assistant/) | `Executive-Assistant` | Action items, and follow-ups pulled from meeting notes |
| [Job search](https://terry-resume.github.io/Job-Agent/) | `Job-Agent` | The candidate side of hiring: openings scored against a profile |
| [Video](https://terry-resume.github.io/Video-Editor/) | `Video-Editor` | Edit plans, clips and captions from a transcript |
| **Social** (this app) | `Social-Media-Dash` | Content pipeline, schedule and reach |
| [Finance](https://terry-resume.github.io/burnrate-finance/) | `burnrate-finance` | Burn, runway, budget against actual, and what-if runway |
| [Analytics](https://terry-resume.github.io/prism-analytics/) | `prism-analytics` | Self-serve charts and reports |
| [AI quality](https://terry-resume.github.io/PRD/) | `PRD` | Tests and a ship gate for AI features |
| [Legal](https://terry-resume.github.io/Legal-Agent/) | `Legal-Agent` | A wording checklist for studio agreements |

Open any app and choose **How these apps connect** in the top bar for a three-step tour.

## Run it

```bash
npm install
npm run dev
npm test
npm run build
```

Run on its own, an app works with its own copy of the sample data. Pushing to `main` publishes the site through GitHub Actions.
