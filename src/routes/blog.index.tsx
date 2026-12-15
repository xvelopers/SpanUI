import { createFileRoute } from "@tanstack/react-router"
import { useState } from "react"
import { ArrowRight, Search } from "lucide-react"
import { posts } from "@/lib/blog"
import { pageHead } from "@/lib/head"
import Link from "@/components/site-link"
import { PostMeta, PostCard } from "@/components/blog"
import { BlogArt } from "@/components/blog-art"
import styles from "@/styles/blog.module.css"

export const Route = createFileRoute("/blog/")({
  head: () =>
    pageHead(
      "/blog",
      "Blog",
      "Explore modern CSS, practical frontend tutorials, framework comparisons and accessible UI patterns with interactive examples from SpanUI."
    ),
  component: Blog,
})
const topics = ["All", ...new Set(posts.map((post) => post.category))]
const featured = posts[0]

function Blog() {
  const [topic, setTopic] = useState("All")
  const [query, setQuery] = useState("")
  const term = query.trim().toLowerCase()
  const showFeature = topic === "All" && !term
  const matches = posts.filter(
    (post) =>
      (!showFeature || post !== featured) &&
      (topic === "All" || post.category === topic) &&
      [post.title, post.category, post.description]
        .join(" ")
        .toLowerCase()
        .includes(term)
  )
  return (
    <div className={styles.page}>
      <h1>Blog</h1>
      <p className={styles.intro}>
        CSS experiments, UI tutorials and framework comparisons from SpanUI.
      </p>
      {showFeature && (
        <Link className={styles.featured} href={featured.href}>
          <div className={styles.cover}>
            <BlogArt art={featured.art} />
          </div>
          <div className={styles.lead}>
            <PostMeta post={featured} />
            <h2>{featured.title}</h2>
            <p>{featured.description}</p>
            <span>
              Read article <ArrowRight size={17} />
            </span>
          </div>
        </Link>
      )}
      <div className={styles.filters}>
        <div role="group" aria-label="Article categories">
          {topics.map((name) => (
            <button
              type="button"
              key={name}
              onClick={() => setTopic(name)}
              aria-pressed={name === topic}
            >
              {name}
            </button>
          ))}
        </div>
        <label>
          <Search size={16} aria-hidden />
          <input
            type="search"
            aria-label="Search articles"
            placeholder="Search articles"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>
      <span className="visually-hidden" role="status">
        {matches.length + Number(showFeature)} articles
      </span>
      <div className={styles.grid}>
        {matches.map((post) => (
          <PostCard key={post.href} post={post} />
        ))}
      </div>
      {!matches.length && (
        <div className={styles.empty}>
          No articles match these filters.{" "}
          <button
            onClick={() => {
              setTopic("All")
              setQuery("")
            }}
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  )
}
