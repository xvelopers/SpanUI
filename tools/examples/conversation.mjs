import {
  avatar,
  border,
  button,
  check,
  col,
  demo,
  feedback,
  field,
  hint,
  icon,
  input,
  menu,
  muted,
  photo,
  row,
  spin,
} from "./shared.mjs"

const bubble = (text, attrs = "", footer = "") =>
  "<Bubble " + attrs + "><p>" + text + "</p>" + footer + "</Bubble>"
const message = (name, content, attrs = "", time = "") =>
  "<Message " +
  attrs +
  ">" +
  avatar(name.slice(0, 2).toUpperCase()) +
  "<div><header>" +
  name +
  "</header><p>" +
  content +
  "</p>" +
  time +
  "</div></Message>"
const mark = (text, variant = "default") =>
  '<Marker variant="' + variant + '">' + text + "</Marker>"
const chat = [
  "Did you see the new dashboard?",
  "Yes, the charts are much clearer.",
  "What about mobile?",
  "The filters stack on small screens.",
  "Can you share a preview?",
  "Just sent a link.",
  "Looks good to me.",
  "Let’s ship it!",
]
const log = (actions = "", logic = "", options = {}) =>
  demo(
    col(
      '<MessageScroller aria-label="Team chat" style="border:' +
        border +
        ';border-radius:12px;height:176px" ' +
        (options.top ? 'data-start="top"' : "") +
        ">" +
        chat
          .map(
            (msg, i) =>
              "<p>" +
              (options.group
                ? "<strong>" + ["Alex", "Mia", "Sam"][i % 3] + "</strong><br/>"
                : "") +
              msg +
              "</p>"
          )
          .join("") +
        "</MessageScroller>",
      actions
    ),
    logic
      ? 'const list=root.querySelector<HTMLElement>("[role=log]")!;' + logic
      : "",
    300
  )
const action = (text, code, settings) =>
  log(
    button(text),
    'const trigger=root.querySelector("button")!;trigger.addEventListener("click",()=>{' +
      code +
      "},{signal})",
    settings
  )
const earlier =
  'const p=document.createElement("p");p.textContent="Earlier · We updated the prototype.";list.prepend(p);'
const append =
  'const p=document.createElement("p");p.textContent="New reply · "+new Date().toLocaleTimeString();list.append(p);'
const link =
  '<a href="/docs" style="color:inherit" target="_blank" rel="noreferrer">Read the docs</a>'
export default {
  bubble: {
    markdown: bubble(
      "<strong>Update</strong> · Try the new <code>preview</code> command.",
      'variant="muted"'
    ),
    variants: row(
      ...["default", "muted", "outline", "ghost"].map((v) =>
        bubble(v, 'variant="' + v + '"')
      )
    ),
    alignment: col(
      bubble("Morning!", 'variant="muted"'),
      bubble("Good morning.", 'align="end"')
    ),
    "group-demo": col(
      bubble("How is the launch going?", 'variant="muted"'),
      bubble("We’re live!", 'align="end"'),
      bubble("Thanks for helping.", 'align="end"', "<footer>Delivered</footer>")
    ),
    "link-button": demo(
      bubble(link, "", "<footer>" + button("Mark as read") + "</footer>"),
      'const b=root.querySelector("button")!;b.addEventListener("click",()=>{b.disabled=true;b.textContent="Read"},{signal})'
    ),
    reactions: demo(
      bubble(
        "We shipped the update!",
        "",
        "<footer>" +
          ["👍", "♥", "🎉"]
            .map((r) => button(r + " 1", 'aria-pressed="false"'))
            .join("") +
          "</footer>"
      ),
      'root.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{const pressed=b.getAttribute("aria-pressed")==="true";b.setAttribute("aria-pressed",String(!pressed));b.textContent=b.textContent!.split(" ")[0]+(pressed?" 1":" 2")},{signal}))'
    ),
    collapsible:
      '<Bubble variant="outline"><details><summary>Release notes</summary>Includes new colors and improved keyboard navigation.</details></Bubble>',
    tooltip: bubble("Hover for delivery time", 'title="Delivered at 10:34 AM"'),
    popover: bubble(
      "Ready for review?",
      'variant="muted"',
      "<footer>" +
        menu("Details", "Sent at 9:42 AM<br/>Seen by Alex") +
        "</footer>"
    ),
  },
  marker: {
    variants: col(
      mark("Monday"),
      mark("Tuesday", "bordered"),
      mark("Wednesday", "separator")
    ),
    status: col(
      mark(spin + " Synchronizing"),
      mark(check + " All changes saved")
    ),
    shimmer: demo(
      col(mark("Preparing response…")),
      'if(!matchMedia("(prefers-reduced-motion: reduce)").matches){const effect=root.querySelector(".ui-marker")!.animate([{opacity:1},{opacity:.35},{opacity:1}],{duration:1500,iterations:Infinity});signal.addEventListener("abort",()=>effect.cancel())}'
    ),
    separator: col(mark("New messages", "separator")),
    border: col(mark("Yesterday", "bordered"), "Draft ready for review."),
    icon: col(mark(icon("Sparkles") + " Response generated")),
    "link-button": demo(
      col(mark(link + button("Dismiss"))),
      'root.querySelector("button")!.addEventListener("click",()=>{root.querySelector(".ui-marker")!.textContent="Dismissed"},{signal})'
    ),
  },
  message: {
    markdown: col(
      message(
        "Ada",
        "Try <code>npm run dev</code> to start the <strong>preview</strong>."
      )
    ),
    pattern: col(
      message("Ada", "Would you like to continue?"),
      message("You", "Yes, please.", 'align="end"'),
      message("Ada", spin + " Working…")
    ),
    avatar: col(message("Ada", "I’ll take care of this.")),
    group: col(
      message("Alex", "How was the meeting?"),
      message("Sam", "Great, the design was approved.", 'align="end"'),
      message("Alex", "Nice work!")
    ),
    "header-footer": col(
      message(
        "Sam",
        "The preview is ready.",
        "",
        "<footer>Today, 10:15 AM · Edited</footer>"
      )
    ),
    actions: demo(
      col(
        message(
          "Alex",
          "Can we ship today?",
          "",
          "<footer>" + button("Reply") + button("Like") + "</footer>"
        ),
        "<output/>"
      ),
      'root.addEventListener("click",e=>{const b=(e.target as Element).closest("button");if(!b)return;const out=root.querySelector("output")!;if(b.textContent==="Like"){out.textContent="Liked";return}const field=document.createElement("input");field.placeholder="Your reply";out.replaceChildren(field);field.focus()},{signal})'
    ),
    attachment: col(
      message(
        "Mia",
        "Here’s the sample.",
        "",
        '<a style="color:inherit" href="' +
          photo +
          '" download="mountains.svg">Download mountains.svg</a>'
      )
    ),
  },
  "message-scroller": {
    state: log(
      "<output/>",
      'const read=()=>{root.querySelector("output")!.value="Scroll position · "+Math.round(list.scrollTop)+" px"};read();list.addEventListener("scroll",read,{signal})'
    ),
    anchoring: action("Append reply", append),
    "group-chat": log("", "", { group: true }),
    "previous-context": action(
      "Show previous context",
      earlier + "list.scrollTop=0;trigger.disabled=true",
      { top: true }
    ),
    streaming: action(
      "Stream reply",
      'trigger.disabled=true;const p=document.createElement("p");list.append(p);const words="Thank you for the feedback. I will share an update soon.".split(" ");const timer=setInterval(()=>{p.textContent+=words.shift()+" ";if(!words.length){clearInterval(timer);trigger.disabled=false}},160);signal.addEventListener("abort",()=>clearInterval(timer))'
    ),
    "opening-position": log(hint("Opens at the first message"), "", {
      top: true,
    }),
    "load-history": action(
      "Load older messages",
      earlier +
        'trigger.textContent="Loaded · Scroll up";trigger.disabled=true',
      { top: true }
    ),
    animation: action(
      "New message",
      append +
        'p.animate([{transform:"translateY(12px)",opacity:0},{transform:"translateY(0)",opacity:1}],{duration:350})'
    ),
    commands: log(
      row(button("First"), button("Latest")),
      'const [first,last]=root.querySelectorAll("button");first.addEventListener("click",()=>list.scrollTo({top:0,behavior:"smooth"}),{signal});last.addEventListener("click",()=>list.scrollTo({top:list.scrollHeight,behavior:"smooth"}),{signal})'
    ),
    visibility: log(
      "<output/>",
      'const update=()=>{root.querySelector("output")!.value=list.scrollTop+list.clientHeight>=list.scrollHeight-1?"At latest message":"More messages below"};update();list.addEventListener("scroll",update,{signal})'
    ),
    scrollable: log(hint("Scroll to review the conversation")),
  },
}
