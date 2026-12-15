import { useId } from "react"
import type { Story } from "@/lib/blog"
import styles from "@/styles/blog.module.css"

// Decorative, resolution-independent covers use the same coordinate system.
const colors: Record<Story, string> = {
  updates: "#b9afff",
  future: "#3922b4",
  lanes: "#c5eadd",
  functions: "#18181f",
  anchor: "#ffd1aa",
  modern: "#eedaff",
  dashboard: "#b7dafa",
  frameworks: "#21243d",
  native: "#ffe580",
  compare: "#dedfe5",
  modest: "#254f47",
  react: "#0a344e",
  vue: "#c3f6d5",
}

export function BlogArt({ art }: { art: Story }) {
  const id = useId().replaceAll(":", "")
  const gradient = "url(#" + id + "-light)"
  const tiles = art === "lanes" || art === "dashboard"
  const frameworks = art === "frameworks" || art === "react" || art === "vue"
  const dark = [
    "functions",
    "future",
    "react",
    "frameworks",
    "modest",
  ].includes(art)
  return (
    <svg
      viewBox="0 0 600 340"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={styles.art}
      style={{ background: colors[art] }}
    >
      <defs>
        <pattern
          id={id + "-grid"}
          patternUnits="userSpaceOnUse"
          width="22"
          height="22"
        >
          <circle
            cx="11"
            cy="11"
            r="1.25"
            fill={dark ? "#fff" : "#151525"}
            opacity=".19"
          />
        </pattern>
        <linearGradient id={id + "-light"} x1="0" x2="1" y1="0" y2="1">
          <stop stopColor="#d2c7ff" />
          <stop offset=".42" stopColor="#997fff" />
          <stop offset="1" stopColor="#4625ed" />
        </linearGradient>
      </defs>
      <rect width="600" height="340" fill={"url(#" + id + "-grid)"} />
      {art === "future" ? (
        <>
          <g transform="translate(300 177) rotate(-23)">
            {Array.from({ length: 26 }, (_, i) => (
              <rect
                key={i}
                x="-194"
                y="-135"
                width="388"
                height="270"
                rx="82"
                transform={
                  "rotate(" + i * 3.6 + ") scale(" + (1 + i * 0.014) + ")"
                }
                fill="none"
                stroke="#d1bbff"
                strokeOpacity={0.63 - i * 0.018}
                strokeWidth="1.35"
              />
            ))}
          </g>
          <g transform="translate(300,170) rotate(-12)">
            {[3, 2, 1, 0].map((i) => (
              <rect
                key={i}
                x={-96 - i * 9}
                y={-102 + i * 11}
                width="200"
                height="190"
                rx="42"
                fill={i ? ["", "#714cff", "#552de0", "#31138f"][i] : gradient}
                stroke="#e0d9ff"
                strokeOpacity=".64"
                strokeWidth="1.5"
              />
            ))}
            <text
              x="5"
              y="22"
              fontWeight="850"
              fontSize="77"
              textAnchor="middle"
              fill="white"
              letterSpacing="-6"
            >
              CSS
            </text>
          </g>
        </>
      ) : tiles ? (
        <g
          transform={
            art === "lanes"
              ? "translate(87 -43) rotate(-10 213 213)"
              : "translate(87 44)"
          }
        >
          {[0, 1, 2].map((col) => {
            const heights =
              art === "dashboard"
                ? [75, 157]
                : [
                    [120, 175, 95],
                    [180, 100, 150],
                    [75, 154, 168],
                  ][col]
            return (
              <g key={col} transform={"translate(" + col * 146 + " 0)"}>
                {heights.map((h, row) => (
                  <g
                    key={row}
                    transform={
                      "translate(0 " +
                      heights.slice(0, row).reduce((a, b) => a + b + 12, 0) +
                      ")"
                    }
                  >
                    <rect
                      width="134"
                      height={h}
                      rx="15"
                      fill={
                        art === "dashboard"
                          ? "white"
                          : ["#1b6453", "#f6fffa", "#65bc9c", "#edff91"][
                              (row * 2 + col) % 4
                            ]
                      }
                    />
                    <rect
                      x="17"
                      y="19"
                      width="44"
                      height="8"
                      rx="4"
                      fill="currentColor"
                      style={{ color: "#153932" }}
                      opacity=".23"
                    />
                    {art === "dashboard" &&
                      row === 1 &&
                      [39, 78, 52, 93, 70].map((n, i) => (
                        <rect
                          key={i}
                          x={17 + i * 21}
                          width="14"
                          height={n}
                          y={137 - n}
                          rx="4"
                          fill={["#567bde", "#164b78", "#76b3ff"][col]}
                        />
                      ))}
                  </g>
                ))}
              </g>
            )
          })}
        </g>
      ) : art === "functions" ? (
        <>
          {Array.from({ length: 19 }, (_, i) => (
            <path
              key={i}
              d={
                "M-5 " +
                (114 + i * 10) +
                " C150 " +
                (342 + i * 6) +
                " 433 " +
                (-180 + i * 11) +
                " 612 " +
                (61 + i * 10)
              }
              fill="none"
              stroke="#b09bff"
              opacity=".55"
            />
          ))}
          <rect
            x="123"
            y="121"
            width="354"
            height="98"
            rx="18"
            fill="#22222b"
            stroke="#646477"
            strokeWidth="2"
          />
          <text
            x="300"
            y="185"
            textAnchor="middle"
            fontFamily="monospace"
            fontSize="50"
            fontWeight="600"
            fill="#d7ff94"
          >
            @function
          </text>
        </>
      ) : art === "anchor" ? (
        <g transform="rotate(-8,300,170)">
          <path
            d="M0 224H600M300 0V340"
            stroke="#a2511f"
            opacity=".5"
            strokeDasharray="9 6"
            strokeWidth="2"
          />
          <rect x="187" y="66" width="226" height="78" rx="18" fill="#272325" />
          <path d="M284 143h32l-16 17z" fill="#272325" />
          <text
            x="300"
            y="116"
            fill="white"
            textAnchor="middle"
            fontSize="34"
            fontWeight="500"
          >
            Tooltip
          </text>
          <circle
            cx="300"
            cy="224"
            r="42"
            fill="white"
            stroke="#df9563"
            strokeWidth="2"
          />
          <text
            x="300"
            y="242"
            fill="#ad4a17"
            textAnchor="middle"
            fontSize="54"
            fontWeight="650"
          >
            ?
          </text>
          <path
            d="m329 231 75 40-31 6 16 28-19 10-16-29-21 25Z"
            fill="#242023"
            stroke="white"
            strokeWidth="5"
          />
        </g>
      ) : frameworks ? (
        <foreignObject x="0" y="0" width="600" height="340">
          <div className={styles.frameworks}>
            {(art === "frameworks"
              ? ["react", "vue", "svelte", "angular"]
              : [art]
            ).map((f) => (
              <div key={f}>
                <span data-framework={f} />
              </div>
            ))}
          </div>
        </foreignObject>
      ) : art === "modern" || art === "native" || art === "updates" ? (
        <g transform="rotate(-10 300 170)">
          <rect
            x="111"
            y="79"
            width="378"
            height="182"
            rx="28"
            fill="#fff"
            stroke="#211631"
            strokeWidth="3"
          />
          <path d="M111 125H489" stroke="#211631" strokeWidth="3" />
          {[142, 162, 182].map((x) => (
            <circle key={x} cx={x} cy="103" r="5" fill="#211631" />
          ))}
          <text
            x="300"
            y="219"
            fontSize="66"
            fontWeight="700"
            letterSpacing="-4"
            textAnchor="middle"
            fill="#211631"
          >
            {art === "modern"
              ? "10 × CSS"
              : art === "updates"
                ? "SpanUI"
                : "<html>"}
          </text>
        </g>
      ) : (
        <g>
          {[-1, 1].map((side) => (
            <g
              key={side}
              transform={
                "translate(" +
                (300 + side * 87) +
                " 170) rotate(" +
                side * 12 +
                ")"
              }
            >
              <rect
                x="-96"
                y="-111"
                width="192"
                height="222"
                rx="20"
                fill={side < 0 ? "#23232a" : "#fff"}
                stroke="#a1a1aa"
                strokeWidth="2"
              />
              {[95, 132, 76, 108, 60].map((width, i) => (
                <rect
                  key={i}
                  x="-65"
                  y={i * 26 - 62}
                  width={width}
                  height="10"
                  rx="5"
                  fill={side < 0 ? "white" : "#18181b"}
                  opacity={1 - i * 0.15}
                />
              ))}
            </g>
          ))}
          <circle
            cx="300"
            cy="170"
            r="42"
            fill={art === "modest" ? "#ffd870" : "#b9a2ff"}
          />
          <text
            x="300"
            y="181"
            fontWeight="700"
            fontSize="32"
            fill="#171717"
            textAnchor="middle"
          >
            vs
          </text>
        </g>
      )}
    </svg>
  )
}
