import { describe, it } from "node:test"
import assert from "node:assert/strict"
import {
  escapeHtml,
  sanitizeHeaderValue,
  validateContactPayload,
  CONTACT_LIMITS,
} from "../lib/contact.ts"
import { formatDateWithOrdinal, getAllBlogSlugs, getBlogContent } from "../lib/blog-utils.ts"
import { posts } from "../data/blogs.ts"

describe("contact helpers", () => {
  it("escapes HTML special characters", () => {
    const input = `<script>alert("x" & 'y')</script>`
    assert.equal(
      escapeHtml(input),
      "&lt;script&gt;alert(&quot;x&quot; &amp; &#39;y&#39;)&lt;/script&gt;"
    )
  })

  it("sanitizes CRLF and quotes from email headers", () => {
    assert.equal(sanitizeHeaderValue('Alice\r\nBcc: "evil"@x.com'), "Alice Bcc: evil @x.com")
  })

  it("accepts a valid trimmed payload", () => {
    const res = validateContactPayload({
      firstName: "  Ada  ",
      email: "ada@example.com",
      phone: " +1 555 ",
      message: "Hello!",
    })
    assert.equal(res.ok, true)
    assert.deepEqual(res.data, {
      firstName: "Ada",
      email: "ada@example.com",
      phone: "+1 555",
      message: "Hello!",
    })
  })

  it("rejects non-string, whitespace-only, malformed email, and oversized payloads", () => {
    assert.equal(validateContactPayload(null).ok, false)
    assert.equal(
      validateContactPayload({ firstName: "   ", email: "a@b.co", message: "hi" }).ok,
      false
    )
    assert.equal(
      validateContactPayload({ firstName: "Ada", email: "a@b.co", message: 123 }).ok,
      false
    )
    assert.equal(
      validateContactPayload({ firstName: "Ada", email: "not-an-email", message: "hi" }).ok,
      false
    )
    assert.equal(
      validateContactPayload({
        firstName: "Ada",
        email: "a@b.co",
        message: "x".repeat(CONTACT_LIMITS.message + 1),
      }).ok,
      false
    )
  })
})

describe("blog helpers and metadata", () => {
  it("formats ISO dates with ordinals without UTC off-by-one shift", () => {
    assert.equal(formatDateWithOrdinal("2025-09-01"), "1st September 2025")
    assert.equal(formatDateWithOrdinal("2025-09-02"), "2nd September 2025")
    assert.equal(formatDateWithOrdinal("2025-09-03"), "3rd September 2025")
    assert.equal(formatDateWithOrdinal("2025-09-11"), "11th September 2025")
    assert.equal(formatDateWithOrdinal("2025-09-12"), "12th September 2025")
    assert.equal(formatDateWithOrdinal("2025-09-13"), "13th September 2025")
    assert.equal(formatDateWithOrdinal("2025-09-21"), "21st September 2025")
  })

  it("blocks path traversal slugs", async () => {
    assert.equal(await getBlogContent("../../package"), null)
    assert.equal(await getBlogContent("../data/blogs"), null)
  })

  it("keeps posts sorted newest first and matched to HTML files", () => {
    for (let i = 1; i < posts.length; i++) {
      assert.ok(posts[i - 1].date >= posts[i].date, `${posts[i - 1].slug} should be >= ${posts[i].slug}`)
    }
    const htmlSlugs = new Set(getAllBlogSlugs())
    for (const post of posts) {
      assert.ok(htmlSlugs.has(post.slug), `Missing HTML file for ${post.slug}`)
    }
    assert.equal(htmlSlugs.size, posts.length, "Unexpected orphan HTML files in content/blogs")
  })
})
