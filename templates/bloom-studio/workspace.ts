import { computed } from "vue"
import {
  projects,
  teams,
  selectedTeam,
  go,
  timestamp,
  type Project,
} from "./data"

export const pages = [
  "Dashboard",
  "My tasks",
  "Calendar",
  "Search",
  "Projects",
  "Clients",
  "Reviews",
  "Asset library",
  "Teams",
  "Directory",
  "Studio guide",
]
export const slug = (page: string) => page.toLowerCase().replaceAll(" ", "-")
export const kinds = [
  "Project",
  "Client",
  "Task",
  "Review",
  "Asset",
  "Team",
  "Person",
] as const
export type Kind = (typeof kinds)[number]
export type Entry = {
  id: string
  kind: Kind
  name: string
  context: string
  detail: string
  owner: string
  modified: string
  project?: Project
  team?: number
  task?: number
  file?: File
  block?: string
  keywords?: string
}

export const entries = computed(() => {
  const rows: Entry[] = []
  const clients = new Map<string, Project[]>()
  for (const project of projects) {
    const { id, title, client, lead, stage, modified } = project
    const base = { project, owner: lead, modified, detail: stage }
    rows.push({
      ...base,
      id,
      kind: "Project",
      name: title,
      context: [id, client].filter(Boolean).join(" · "),
      keywords: project.description + " " + project.type,
    })
    if (client) {
      const group = clients.get(client) ?? []
      group.push(project)
      clients.set(client, group)
    }
    project.tasks.forEach((name, task) =>
      rows.push({
        ...base,
        id: id + "-task-" + task,
        task,
        kind: "Task",
        name,
        context: title,
        detail: project.overdue ? "Overdue" : project.priority,
        block: "tasks",
      })
    )
    if (stage === "Review")
      rows.push({
        ...base,
        id: id + "-review",
        kind: "Review",
        name: title,
        context: project.feedback.at(-1) || "Awaiting client feedback",
        detail: project.feedback.length ? "Feedback" : "Pending",
        keywords: project.feedback.join(" "),
        block: "feedback",
      })
    project.deliverables.forEach((name, i) =>
      rows.push({
        ...base,
        id: id + "-asset-" + i,
        kind: "Asset",
        name,
        context: title,
        detail: project.format,
        block: "deliverables",
      })
    )
    project.files.forEach((file, i) =>
      rows.push({
        ...base,
        id: id + "-file-" + i,
        kind: "Asset",
        name: file.name,
        context: title,
        detail: "Attachment",
        file,
        block: "files",
      })
    )
  }
  for (const [client, group] of clients) {
    const latest = group
      .slice()
      .sort((a, b) => b.modified.localeCompare(a.modified))[0]
    rows.push({
      id: "client-" + client,
      kind: "Client",
      name: client,
      context: group.map((p) => p.title).join(" · "),
      owner: latest.lead,
      detail: group.length === 1 ? "1 project" : group.length + " projects",
      modified: latest.modified,
      project: latest,
    })
  }
  teams.forEach((t, team) => {
    const owner = t.members.find((m) => m.role === "Lead")?.name ?? ""
    rows.push({
      id: "team-" + team,
      kind: "Team",
      name: t.name,
      context: t.description,
      owner,
      detail:
        t.members.length === 1 ? "1 member" : t.members.length + " members",
      modified: "",
      team,
    })
    for (const member of t.members)
      rows.push({
        id: member.id,
        kind: "Person",
        name: member.name,
        context: t.name,
        owner,
        detail: member.role,
        team,
        modified: timestamp(member.added),
        keywords: member.description,
      })
  })
  return rows
})
export function openEntry(row: Entry) {
  if (row.team !== undefined) {
    selectedTeam.value = row.team
    go("teams")
  } else if (row.kind === "Client") {
    go("search?" + new URLSearchParams({ client: row.name, kind: "Project" }))
  } else if (row.project) {
    go("projects/" + row.project.id + (row.block ? "?block=" + row.block : ""))
  }
}
export function touch(project: Project) {
  project.modified = timestamp()
  project.updated = "Just now"
}
export function download(file: File) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
