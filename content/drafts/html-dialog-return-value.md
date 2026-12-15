---
title: "HTML dialog returnValue: Handle Confirm, Cancel and Escape"
description: "Build a native HTML confirmation dialog. Test Escape, Cancel and close() on the same element and prevent a previous confirmation from firing twice."
slug: html-dialog-return-value
primary_query: "HTML dialog returnValue"
---

# How to handle Confirm, Cancel and Escape in an HTML dialog

An HTML dialog’s `returnValue` can outlive a single opening. Submit a form with `method="dialog"` and the browser records the value of the button you used. Open the dialog a second time and close it from JavaScript with `close()`. The previous result can still be there.

That matters when a project list reuses one confirmation dialog. Imagine archiving the first project, opening the second and then navigating away. If your cleanup code closes the panel, an old confirmation could count twice.

For a reusable confirmation dialog, clear `returnValue` **before each opening**. Then handle a single, explicit confirmation value in the `close` event.

## Build a confirmation dialog you can test twice

Save this as `archive.html` and open it in a browser. The example counts confirmations so you can test the result without changing any files.

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Archive confirmation</title>
<style>
  body { font: 1rem/1.5 system-ui; padding: 1rem; }
  dialog { max-width: min(22rem, 75vw); border: 1px solid #ccc;
    padding: 1.25rem; border-radius: 1rem; }
  dialog::backdrop { background: rgb(0 0 0 / 35%); }
  h2 { margin: 0; font-size: 1.2rem; }
  form { display: flex; justify-content: flex-end; gap: .5rem; }
  button { font: inherit; padding: .4rem .8rem; cursor: pointer; }
</style>
</head>
<body>
<button id="open" type="button">Archive project</button>
<p><output id="result">Confirmed 0 times</output></p>

<dialog id="archive" aria-labelledby="question">
  <h2 id="question">Archive this project?</h2>
  <p>You can restore the project from the archive.</p>
  <form method="dialog">
    <button value="cancel" autofocus>Cancel</button>
    <button value="archive">Archive</button>
  </form>
</dialog>

<script>
  const trigger = document.querySelector("#open")
  const panel = document.querySelector("#archive")
  const result = document.querySelector("#result")
  let count = 0

  trigger.addEventListener("click", () => {
    panel.returnValue = ""
    panel.showModal()
  })

  panel.addEventListener("close", () => {
    if (panel.returnValue !== "archive") return
    count += 1
    result.textContent = "Confirmed " + count + (count === 1 ? " time" : " times")
  })
</script>
</body>
</html>
```

The heading gives the dialog its accessible name. Cancel receives initial focus, so pressing Enter immediately after opening the dialog takes the safer action. Opening with `showModal()` also lets the browser keep the page behind the dialog inert. You can see how this differs from `show()` in [MDN’s guide to the dialog element](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/dialog).

## Why handle the close event?

The buttons and Escape reach the same handler. What differs is the result the browser leaves behind.

| Try these actions in order | Value on close | Count |
| --- | --- | --- |
| Open, then choose Archive | `"archive"` | 1 |
| Reopen and press Escape | `""` | 1 |
| Reopen and choose Cancel | `"cancel"` | 1 |
| Reopen and choose Archive | `"archive"` | 2 |

## Reproduce the stale result

Remove `panel.returnValue = ""`, reload the page, choose Archive once and open the dialog again. While it is open, run `document.querySelector("#archive").close()` in the console.

In our Chrome test, the counter reached two even though we only clicked Archive once. The browser kept `"archive"` in the [dialog’s returnValue property](https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/returnValue). Pressing Escape in the same test cleared the value. That difference is why it is worth testing both dismissal paths.

Restore the reset line and repeat the console test. This time the counter should stay at one. Where your code explicitly cancels an action, you can also call `close("cancel")` to make the result clear.

## What changes in a real project list?

If several rows share a single dialog, store the selected project ID when the user opens it. Capture that ID in a local variable inside the close handler before you start an asynchronous request. That way, opening another row while the request runs cannot change which project the first response updates.

Also check where focus lands after confirmation. If the archive action removes the original button from the page, move focus to the next project or the list heading. On cancellation, leave the original row in place.

## Use the same pattern with SpanUI

The [plain HTML Dialog example](https://spanui.com/docs/components/html/dialog) includes a trigger, a form and styles you can edit. For a decision that needs an explicit confirmation, start with [Alert Dialog](https://spanui.com/docs/components/html/alert-dialog). When adapting either example, check the confirm button’s actual `value` and use that same string in your handler.

The most useful regression test takes two openings. A dialog that works perfectly on its first appearance can still remember the wrong answer on its second.
