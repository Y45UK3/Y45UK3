// Writes portfolio-activity.json, which https://y45uk3.github.io loads for its GitHub activity panel.
// Keep the file path and the schema stable: the portfolio reads both.
import fs from "node:fs";
import path from "node:path";
import { activitySvg, languagesSvg, projectTiles } from "./svg-kit.mjs";

const owner = process.env.GITHUB_REPOSITORY_OWNER || "Y45UK3";
const token = process.env.PROFILE_TOKEN || process.env.GITHUB_TOKEN;
const outDir = path.join(process.cwd(), ".github", "assets");
fs.mkdirSync(outDir, { recursive: true });

const headers = {
  Accept: "application/vnd.github+json",
  "User-Agent": owner + "-profile-activity",
  ...(token ? { Authorization: "Bearer " + token } : {}),
};

async function gh(url) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error("GitHub API " + r.status + ": " + await r.text());
  return r.json();
}

async function ghGraphQL(query, variables) {
  const r = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      ...headers,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!r.ok) throw new Error("GitHub GraphQL " + r.status + ": " + await r.text());

  const payload = await r.json();
  if (payload.errors?.length) throw new Error("GitHub GraphQL: " + JSON.stringify(payload.errors));
  return payload.data;
}

async function listRepos() {
  const url = process.env.PROFILE_TOKEN
    ? "https://api.github.com/user/repos?visibility=all&affiliation=owner&sort=pushed&per_page=100"
    : "https://api.github.com/users/" + owner + "/repos?sort=pushed&per_page=100";

  const repos = await gh(url);
  return repos
    .filter(r => !r.archived && !r.fork && r.name !== owner)
    .sort((a,b) => new Date(b.pushed_at) - new Date(a.pushed_at));
}

function prettyRepo(name) {
  const aliases = {
    "IGE-INVOICE-GEN-v1.0.0": "IGE Invoice Platform",
    "FlowTrack-Web": "FlowTrack Web",
    "FlowTrack": "FlowTrack",
    "Discord-Bot": "Discord Bot",
  };
  return aliases[name] || name.replaceAll("-", " ");
}

function monthKeys(count = 12) {
  const keys = [];
  const now = new Date();

  for (let offset = count - 1; offset >= 0; offset -= 1) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
    keys.push(d.toISOString().slice(0, 7));
  }

  return keys;
}

async function contributionSnapshot() {
  const now = new Date();
  const from = new Date(now.getTime() - 365 * 86400000);

  try {
    const data = await ghGraphQL(
      `query PortfolioActivity($login: String!, $from: DateTime!, $to: DateTime!) {
        user(login: $login) {
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar {
              totalContributions
              weeks {
                contributionDays {
                  date
                  contributionCount
                }
              }
            }
          }
        }
      }`,
      {
        login: owner,
        from: from.toISOString(),
        to: now.toISOString(),
      },
    );

    const calendar = data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) return null;

    const days = calendar.weeks.flatMap(week => week.contributionDays);
    const keys = monthKeys(12);
    const monthlyMap = new Map(keys.map(key => [key, 0]));

    for (const day of days) {
      const key = day.date.slice(0, 7);
      if (monthlyMap.has(key)) {
        monthlyMap.set(key, monthlyMap.get(key) + day.contributionCount);
      }
    }

    const last30Start = new Date(now.getTime() - 30 * 86400000);
    const previous30Start = new Date(now.getTime() - 60 * 86400000);

    const last30Days = days
      .filter(day => new Date(day.date + "T23:59:59Z") >= last30Start)
      .reduce((sum, day) => sum + day.contributionCount, 0);

    const previous30Days = days
      .filter(day => {
        const date = new Date(day.date + "T23:59:59Z");
        return date >= previous30Start && date < last30Start;
      })
      .reduce((sum, day) => sum + day.contributionCount, 0);

    const activeDays = days.filter(day => day.contributionCount > 0).length;
    const currentMonthKey = now.toISOString().slice(0, 7);
    const currentMonth = monthlyMap.get(currentMonthKey) || 0;

    let trendPercent = null;
    if (previous30Days > 0) {
      trendPercent = Math.round(((last30Days - previous30Days) / previous30Days) * 100);
    } else if (last30Days > 0) {
      trendPercent = 100;
    }

    return {
      total: calendar.totalContributions,
      activeDays,
      currentMonth,
      last30Days,
      previous30Days,
      trendPercent,
      months: keys.map(key => ({
        key,
        label: new Date(key + "-01T00:00:00Z").toLocaleString("en", { month: "short", timeZone: "UTC" }),
        count: monthlyMap.get(key) || 0,
      })),
    };
  } catch (error) {
    console.warn("Contribution telemetry unavailable:", error.message);
    return null;
  }
}

async function portfolioActivity(repos) {
  const contributions = await contributionSnapshot();
  const publicRepos = repos.filter(repo => !repo.private);
  const latestPublicRepos = publicRepos.slice(0, 3).map(repo => ({
    name: prettyRepo(repo.name),
    url: repo.html_url,
    pushedAt: repo.pushed_at,
  }));

  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    refreshIntervalHours: 2,
    visibility: process.env.PROFILE_TOKEN ? "authenticated-account" : "public-only",
    repositories: {
      total: repos.length,
      public: publicRepos.length,
      private: repos.filter(repo => repo.private).length,
    },
    contributions,
    latestPublicRepos,
  };
}

const repos = await listRepos();
if (!repos.length) throw new Error("No repositories available for activity detection.");

const activity = await portfolioActivity(repos);
fs.writeFileSync(path.join(outDir, "portfolio-activity.json"), JSON.stringify(activity, null, 2) + "\n");
if (activity.contributions) fs.writeFileSync(path.join(outDir, "activity.svg"), activitySvg(activity.contributions));

// Only a token that sees private repos gives a true language split; otherwise keep the committed chart.
if (process.env.PROFILE_TOKEN) {
  const bytes = {};
  for (const repo of repos) {
    for (const [lang, n] of Object.entries(await gh(repo.languages_url))) bytes[lang] = (bytes[lang] || 0) + n;
  }
  if (Object.keys(bytes).length) fs.writeFileSync(path.join(outDir, "stack.svg"), languagesSvg(bytes));

  // Project tiles: version, commands, tests, last commit and 30-day commits from the private bot repo.
  try {
    const bot = "https://api.github.com/repos/" + owner + "/PROJECT-ARMALK-BOT";
    const since = new Date(Date.now() - 30 * 864e5).toISOString();
    const [latest] = await gh(bot + "/commits?per_page=1");
    let commits30 = 0;
    for (let page = 1; page <= 10; page++) {
      const batch = await gh(bot + "/commits?per_page=100&page=" + page + "&since=" + since);
      commits30 += batch.length;
      if (batch.length < 100) break;
    }
    const meta = await gh(bot + "/contents/pyproject.toml");
    const version = Buffer.from(meta.content, "base64").toString().match(/^version\s*=\s*"([^"]+)"/m)?.[1];
    const raw = async f => Buffer.from((await gh(bot + "/contents/" + f)).content, "base64").toString();
    const commands = new Set((await raw("README.md")).match(/`\/[a-z-]+/g) || []).size;
    let tests = 0;
    for (const f of await gh(bot + "/contents/tests")) if (f.name.endsWith(".py")) tests += ((await raw(f.path)).match(/^\s*(async )?def test_/gm) || []).length;
    // A failed read must not put a wrong number on the profile: keep the committed tiles instead.
    if (!version || !commands || !tests) throw new Error(`incomplete data (version ${version}, commands ${commands}, tests ${tests})`);
    const tiles = projectTiles({ version, lastCommit: latest.commit.committer.date, commits30, commands, tests });
    for (const [f, svg] of Object.entries(tiles)) fs.writeFileSync(path.join(outDir, f), svg);
  } catch (error) {
    console.warn("Project tiles unchanged:", error.message);
  }
}

console.log("Portfolio activity refreshed.");
