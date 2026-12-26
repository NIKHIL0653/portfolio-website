import type { NextRequest } from "next/server"

type ActivityMap = Record<string, number>
const DAYS = 365
const GITHUB_TIMEOUT_MS = 5000
const REVALIDATE_SECONDS = 3600

export async function GET(_req: NextRequest) {
  const token = process.env.GITHUB_TOKEN
  const username = process.env.GITHUB_USERNAME

  if (!token || !username) {
    return Response.json(
      { error: "Activity service is not configured" },
      { status: 503 }
    )
  }

  const gh = await getGitHubActivity(token, username)
  if (!gh) {
    return Response.json(
      { error: "Failed to fetch GitHub activity" },
      { status: 502 }
    )
  }

  const end = new Date().toISOString().slice(0, 10)
  const start = new Date(Date.now() - DAYS * 86400000).toISOString().slice(0, 10)

  return Response.json(
    { byDate: gh, sources: { github: gh }, range: { start, end } },
    {
      status: 200,
      headers: {
        "Cache-Control": `public, s-maxage=${REVALIDATE_SECONDS}, stale-while-revalidate=600`,
      },
    }
  )
}

// Fetch GitHub contribution data
async function getGitHubActivity(
  token: string,
  username: string
): Promise<ActivityMap | null> {
  const query = `
    query($login:String!) {
      user(login:$login) {
        contributionsCollection {
          contributionCalendar {
            weeks {
              contributionDays { date contributionCount }
            }
          }
        }
      }
    }
  `

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "portfolio-site",
      },
      body: JSON.stringify({ query, variables: { login: username } }),
      signal: AbortSignal.timeout(GITHUB_TIMEOUT_MS),
    })

    if (!res.ok) {
      console.error("GitHub API failed with status:", res.status)
      return null
    }

    const json = await res.json()

    if (json.errors) {
      console.error("GitHub GraphQL errors:", json.errors)
      return null
    }

    const weeks = json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks || []
    const map: ActivityMap = {}
    for (const w of weeks) {
      for (const d of w.contributionDays) {
        const dateKey = d.date.slice(0, 10)
        map[dateKey] = (map[dateKey] || 0) + (d.contributionCount || 0)
      }
    }

    return map
  } catch (error) {
    console.error("GitHub fetch failed:", error)
    return null
  }
}




