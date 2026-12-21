import {
  IconBrandGithubFilled,
  IconBrandNotion,
  IconBrandSpotifyFilled,
  IconBrandStripeFilled,
  IconBrandVercelFilled,
} from "@tabler/icons-react"
import {
  ArrowUpRight,
  CircleCheck,
  CircleDashed,
  CircleDot,
  GitPullRequest,
  Play,
  Plus,
  Star,
} from "lucide-react"
import type { Design } from "@/lib/designs"
import Link from "./site-link"
import s from "@/styles/design.module.css"

export function Mark({ name }: { name: string }) {
  switch (name) {
    case "Linear":
      return <i className={s.linearMark} />
    case "Stripe":
      return <IconBrandStripeFilled color="#635bff" />
    case "GitHub":
      return <IconBrandGithubFilled />
    case "Notion":
      return <IconBrandNotion />
    case "Vercel":
      return <IconBrandVercelFilled />
    case "Spotify":
      return <IconBrandSpotifyFilled color="#1db954" />
    default:
      return null
  }
}

// Original interface illustrations. Keep this page self-contained and responsive.
export function Art({ design: d }: { design: Design }) {
  return (
    <div
      className={s.art}
      data-name={d.name}
      aria-hidden="true"
      style={
        d.category
          ? undefined
          : {
              background:
                "linear-gradient(125deg," +
                d.palette[0] +
                "," +
                (d.palette[1] || d.palette[0]) +
                ")",
            }
      }
    >
      {d.name === "Stripe" ? (
        <div className={s.revenue}>
          <b>Gross volume</b>
          <strong>
            $48,240.00 <small>↗ 18%</small>
          </strong>
          <svg viewBox="0 0 300 78" preserveAspectRatio="none">
            <path
              fill="#635bff12"
              d="M0 68L23 51 35 58 54 46 72 52 96 29 120 33 134 42 152 33 170 34 194 13 215 26 233 21 242 28 264 8 280 17 300 2V78H0Z"
            />
            <path
              stroke="#635bff"
              strokeWidth="3"
              strokeLinejoin="round"
              fill="none"
              d="M0 68L23 51 35 58 54 46 72 52 96 29 120 33 134 42 152 33 170 34 194 13 215 26 233 21 242 28 264 8 280 17 300 2"
            />
          </svg>
        </div>
      ) : d.name === "Linear" ? (
        <div className={s.issues}>
          <b>
            Active issues <Plus />
          </b>
          <span>
            <CircleDot color="#fbcc58" /> Refine onboarding flow
          </span>
          <span>
            <CircleDashed /> Update API reference
          </span>
          <span>
            <CircleCheck color="#9395ff" /> Publish release notes
          </span>
        </div>
      ) : d.name === "Vercel" ? (
        <div className={s.prism}>
          <IconBrandVercelFilled />
        </div>
      ) : d.name === "Notion" ? (
        <div className={s.note}>
          <Star fill="#ffce59" />
          <strong>Project brief</strong>
          <span>Overview</span>
          <i />
          <i />
          <i />
        </div>
      ) : d.name === "Spotify" ? (
        <div className={s.music}>
          <div />
          <span>
            <b>Late nights</b>Daily mix
          </span>
          <Play fill="currentColor" />
        </div>
      ) : d.name === "GitHub" ? (
        <div className={s.commit}>
          <b>
            <GitPullRequest /> 1,248 contributions
          </b>
          <div>
            {Array.from({ length: 126 }, (_, i) => (
              <i
                key={i}
                style={{
                  background: [
                    "#ebedf0",
                    "#9be9a8",
                    "#40c463",
                    "#30a14e",
                    "#216e39",
                  ][Math.floor(Math.abs(Math.cos(i * i + 1)) * 23) % 5],
                }}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className={s.sample}>Aa</div>
      )}
    </div>
  )
}

export function StudyCard({ design: d }: { design: Design }) {
  return (
    <Link href={"/design/" + d.domain} className={s.study}>
      <Art design={d} />
      <div className={s.caption}>
        <Mark name={d.name} />
        <h3>{d.name}</h3>
        <ArrowUpRight size={16} />
        <div className={s.dots}>
          {d.palette.slice(0, 5).map((c) => (
            <i style={{ background: c }} key={c} />
          ))}
        </div>
      </div>
    </Link>
  )
}
