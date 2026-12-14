import { computed, reactive, ref } from "vue"

export const options = (values: string[]) =>
  values.map((value) => ({ value, label: value }))
export const stages = ["Concept", "Production", "Review", "Delivery"]
export const roles = ["Lead", "Designer", "Producer", "Editor"]
export const types = [
  "Brand identity",
  "Website",
  "Campaign",
  "Packaging",
  "Short film",
  "Editorial",
]
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase()
export const dateLabel = (stamp: string) => {
  const [date, time] = stamp.split(" ")
  const [year, month, day] = date.split("-")
  return [+day, +month, year.slice(-2)].join("/") + " " + time
}
export function timestamp(daysAgo = 0, time?: string) {
  const now = new Date()
  now.setDate(now.getDate() - daysAgo)
  if (time) {
    const [hour, minute] = time.split(":").map(Number)
    now.setHours(hour, minute)
  }
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16)
    .replace("T", " ")
}
export function makeProject(title: string, id: number) {
  const stamp = timestamp()
  return {
    title,
    id: "BLM-" + id,
    status: "Draft",
    stage: "Concept",
    client: "",
    created: stamp,
    modified: stamp,
    age: "Just now",
    updated: "Just now",
    overdue: false,
    description: "",
    type: types[0],
    lead: "Maya Chen",
    hours: "",
    format: "Digital",
    priority: "Normal",
    deliverables: [] as string[],
    tasks: [] as string[],
    feedback: [] as string[],
    files: [] as File[],
    handoff: "",
  }
}
export type Project = ReturnType<typeof makeProject>

// Each row defines one studio brief and the next step for the team.
const briefs: [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
][] = [
  [
    "Fjord Coffee rebrand",
    "Fjord Coffee Co.",
    "Brand identity",
    "Review",
    "Maya Chen",
    "Refine the wordmark, update the bag artwork and prepare a launch kit for the three new roasts.",
    "Send logo variations",
    "Identity guidelines",
  ],
  [
    "Solstice summer collection",
    "Solstice Eyewear",
    "Campaign",
    "Production",
    "Nico Bell",
    "Photograph six frames on location and prepare a set of vertical launch ads.",
    "Select campaign photos",
    "Summer lookbook",
  ],
  [
    "Canopy booking site",
    "Canopy Cabins",
    "Website",
    "Production",
    "Zoe Hart",
    "Design a cabin finder and a mobile booking flow for the new lakeside retreats.",
    "Test the booking flow",
    "Booking prototype",
  ],
  [
    "Field Notes journal",
    "Thicket Press",
    "Editorial",
    "Concept",
    "Eli Ward",
    "Explore two editorial layouts for the spring issue.",
    "Sketch cover concepts",
    "Spring cover",
  ],
  [
    "Tidepool launch film",
    "Tidepool Audio",
    "Short film",
    "Review",
    "Lena Park",
    "Cut a 30-second spot around the sound of the coast.",
    "Review the first cut",
    "Launch trailer",
  ],
  [
    "Orchard soda labels",
    "Pippin Drinks",
    "Packaging",
    "Delivery",
    "Maya Chen",
    "Prepare the pear and apple labels for the print run.",
    "Check print proofs",
    "Label artwork",
  ],
  [
    "Wayfinding system",
    "Ridge Arts Centre",
    "Brand identity",
    "Concept",
    "Nico Bell",
    "Map the visitor journey through the galleries and café.",
    "Survey gallery entrances",
    "Signage map",
  ],
  [
    "Studio Sessions",
    "Morrow Music",
    "Short film",
    "Production",
    "Lena Park",
    "Edit three acoustic performances for the studio channel.",
    "Sync the audio tracks",
    "Session films",
  ],
  [
    "Museum after dark",
    "Lumen Museum",
    "Campaign",
    "Review",
    "Eli Ward",
    "Create motion posters for the late-night exhibition series.",
    "Approve poster layouts",
    "Motion posters",
  ],
  [
    "Bicycle configurator",
    "Relay Cycles",
    "Website",
    "Production",
    "Zoe Hart",
    "Show frame colors and component options in a responsive product builder.",
    "Export frame colors",
    "Product builder",
  ],
  [
    "Wildflower gift set",
    "Meadow Botanics",
    "Packaging",
    "Review",
    "Maya Chen",
    "Develop a folding carton for a limited series of botanical oils.",
    "Confirm the dieline",
    "Gift box layout",
  ],
  [
    "Northbound city guide",
    "Roam Editions",
    "Editorial",
    "Delivery",
    "Eli Ward",
    "Lay out the illustrated walking routes and prepare the final print files.",
    "Proofread the map key",
    "City guide PDF",
  ],
]
export const projects = reactive(
  briefs.map(
    ([title, client, type, stage, lead, description, task, asset], i) => {
      const daysAgo = [0, 1, 2, 3, 5, 6, 8, 10, 12, 15, 17, 20][i]
      const duration = [12, 9, 24, 4, 17, 26, 6, 14, 21, 28, 16, 32][i]
      const lastEdit = [
        undefined,
        "16:42",
        "11:15",
        "09:32",
        "15:50",
        "13:25",
        "10:18",
        "17:36",
        "14:10",
        "09:51",
        "12:04",
        "16:27",
      ][i]
      const review = stage === "Review"
      return {
        ...makeProject(title, 124 - i),
        client,
        type,
        stage,
        lead,
        description,
        status: stage === "Concept" ? "Draft" : "Active",
        created: timestamp(
          daysAgo + duration,
          ["09:15", "11:40", "14:20", "16:00"][i % 4]
        ),
        modified: timestamp(daysAgo, lastEdit),
        age: daysAgo + duration + " days ago",
        updated:
          daysAgo === 0
            ? "Today"
            : daysAgo === 1
              ? "Yesterday"
              : daysAgo + " days ago",
        overdue: i === 8 || i === 10,
        hours: String([64, 80, 120, 36, 72, 48, 96, 60, 32, 144, 40, 52][i]),
        priority: review ? "High" : "Normal",
        format: ["Packaging", "Editorial"].includes(type)
          ? "Print"
          : type === "Brand identity"
            ? "Print and digital"
            : "Digital",
        deliverables:
          i === 0 ? [asset, "Coffee bag artwork", "Launch kit"] : [asset],
        tasks: i === 0 ? [task, "Prepare the brand guide"] : [task],
        feedback: review
          ? [
              i === 0
                ? "Try the lighter wordmark on the espresso bag."
                : "Check the final colors against the approved palette.",
            ]
          : [],
      }
    }
  )
)
export type Member = {
  id: string
  name: string
  role: string
  description: string
  added: number
}
export type Team = {
  name: string
  description: string
  age: string
  members: Member[]
}
const groups: [string, string, string, string[]][] = [
  [
    "Brand design",
    "Visual identities, packaging and brand systems",
    "8 months ago",
    ["Maya Chen", "Ben Ellis", "Iris Novak", "Amara Lane"],
  ],
  [
    "Art direction",
    "Concepts and campaign direction",
    "6 months ago",
    ["Nico Bell", "Ari Flores", "Leo Tan"],
  ],
  [
    "Digital",
    "Websites and product experiences",
    "a year ago",
    ["Zoe Hart", "Kai Walsh", "Nadia Vermeer"],
  ],
  [
    "Editorial",
    "Publications and illustration",
    "5 months ago",
    ["Eli Ward", "Daisy Brooks"],
  ],
  [
    "Motion",
    "Film, animation and sound",
    "7 months ago",
    ["Lena Park", "Owen Cruz", "Mina Reed"],
  ],
  [
    "Photography",
    "Location and studio shoots",
    "4 months ago",
    ["Jules Moss", "Dana Park"],
  ],
  [
    "Production",
    "Schedules, crews and delivery",
    "9 months ago",
    ["Noah Silva", "Hana Blake", "Robin Gray"],
  ],
  [
    "Copywriting",
    "Brand voice and campaign scripts",
    "3 months ago",
    ["Ada Patel", "Theo Finn"],
  ],
]
export const teams = reactive<Team[]>(
  groups.map(([name, description, age, names], i) => ({
    name,
    description,
    age,
    members: names.map((person, j) => ({
      id: "ST-" + (401 + i * 10 + j),
      name: person,
      role:
        j === 0
          ? "Lead"
          : i === 6
            ? "Producer"
            : [3, 4, 7].includes(i)
              ? "Editor"
              : "Designer",
      description:
        i === 0
          ? ["Creative direction", "Typography", "Illustration", "Packaging"][j]
          : name,
      added: 110 - i * 6 - j * 12,
    })),
  }))
)
export const selectedTeam = ref(0)
export const projectListOpen = ref(false)
export function go(path: string) {
  location.hash = "/" + path
}
export const panel = ref("")
export const reviews = computed(() =>
  projects.filter((p) => p.stage === "Review")
)
export const tasks = computed(() =>
  projects
    .flatMap((p) => p.tasks.map((title) => ({ title, project: p })))
    .sort((a, b) => Number(b.project.overdue) - Number(a.project.overdue))
)
