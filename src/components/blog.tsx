import type { ReactNode } from "react"
import { ArrowLeft, ArrowUpRight, Clock3 } from "lucide-react"
import { posts, type Post } from "@/lib/blog"
import { siteConfig } from "@/lib/config"
import { BlogArt } from "./blog-art"
import Link from "./site-link"
import styles from "@/styles/blog.module.css"

export function PostMeta({ post }: { post: Post }) {
  return (
    <div className={styles.meta}>
      <strong>{post.category}</strong>
      <span />
      <Clock3 size={14} aria-hidden />
      {post.minutes} min read
    </div>
  )
}

export function PostCard({ post }: { post: Post }) {
  return (
    <Link href={post.href} className={styles.card}>
      <div className={styles.cover}>
        <BlogArt art={post.art} />
      </div>
      <PostMeta post={post} />
      <h2>
        {post.title}
        <ArrowUpRight size={19} aria-hidden />
      </h2>
      <p>{post.description}</p>
    </Link>
  )
}

export function BlogArticle({
  post,
  title = post.title,
  comparison,
  children,
}: {
  post: Post
  title?: string
  comparison?: string
  children: ReactNode
}) {
  const url = new URL(post.href, siteConfig.url).href
  const related = posts
    .filter(
      (item) =>
        item.href !== post.href &&
        (!comparison || !item.href.startsWith("/blog/"))
    )
    .sort(
      (a, b) =>
        Number(b.category === post.category) -
        Number(a.category === post.category)
    )
    .slice(0, 3)
  return (
    <article data-comparison={comparison} className={styles.article}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: title,
            description: post.description,
            mainEntityOfPage: url,
            url,
            articleSection: post.category,
            author: {
              "@type": "Organization",
              name: "SpanUI",
              url: siteConfig.url,
            },
          }).replaceAll("<", "\\u003c"),
        }}
      />
      <Link href="/blog" className={styles.back}>
        <ArrowLeft size={16} /> All articles
      </Link>
      <PostMeta post={post} />
      <h1>{title}</h1>
      <div className="typeset">{children}</div>
      <nav className={styles.related} aria-label="Related articles">
        <h2>Read next</h2>
        {related.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.title}
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </nav>
    </article>
  )
}
