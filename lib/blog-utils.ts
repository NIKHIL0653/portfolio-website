import fs from 'fs'
import path from 'path'

const contentDirectory = path.resolve(process.cwd(), 'content/blogs')

function resolveBlogPath(slug: string): string | null {
  const filePath = path.resolve(contentDirectory, `${slug}.html`)
  if (!filePath.startsWith(`${contentDirectory}${path.sep}`)) {
    return null
  }
  return filePath
}

export async function getBlogContent(slug: string) {
  try {
    const filePath = resolveBlogPath(slug)
    if (!filePath || !fs.existsSync(filePath)) {
      return null
    }

    const fileContents = fs.readFileSync(filePath, 'utf8')
    return fileContents
  } catch (error) {
    console.error(`Error reading blog content for slug: ${slug}`, error)
    return null
  }
}

export function getAllBlogSlugs() {
  try {
    if (!fs.existsSync(contentDirectory)) {
      return []
    }

    const files = fs.readdirSync(contentDirectory)
    return files
      .filter(file => file.endsWith('.html'))
      .map(file => file.replace(/\.html$/, ''))
  } catch (error) {
    console.error('Error reading blog directory:', error)
    return []
  }
}

// Helper function to format date with ordinal suffix (1st, 2nd, 3rd, 4th, etc.)
export function formatDateWithOrdinal(dateString: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString)
  const date = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(dateString)
  const day = date.getDate()
  const month = date.toLocaleDateString('en-GB', { month: 'long' })
  const year = date.getFullYear()

  const getOrdinalSuffix = (d: number): string => {
    if (d >= 11 && d <= 13) {
      return 'th'
    }
    switch (d % 10) {
      case 1: return 'st'
      case 2: return 'nd'
      case 3: return 'rd'
      default: return 'th'
    }
  }

  return `${day}${getOrdinalSuffix(day)} ${month} ${year}`
}


