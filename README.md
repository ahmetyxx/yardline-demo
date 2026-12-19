# Yardline

[Try the fence planner](https://ahmetyxx.github.io/yardline-demo/)

Yardline is an independent front-end demo. A homeowner can prepare a short, editable request for a vinyl privacy fence and paste it into an installer’s existing form.

## Try it

1. Enter **98 ft**. Switch to metres and back. The plan keeps the original measurement.
2. Select **5 ft**, add a second gate and include fence removal.
3. Choose **Review my request**. Edit the draft and return to the plan.
4. Change the gate count and review again. **Swap with previous draft** lets you retrieve your edits. You can copy the message or save a plain-text file.

## Implementation

Open `index.html` with the adjacent stylesheet, script and image. There is no build step or external dependency. The demo runs offline and has no submission endpoint, analytics or persistent storage. Drafts last until the tab closes or the page reloads. Browser clipboard access can be denied. In that case, the draft is selected for manual copying.

The length control accepts 1–500 ft or 0.3–152.4 m in tenths. These are example ranges for the interface. The demo does not produce prices, installation specifications or code-compliance advice. A production integration would map the selected values into the installer’s existing request fields and keep its validation and submission workflow.

## Verification

Checked in Chromium and WebKit across ten viewport widths from 320 to 1920 pixels. Cases included invalid lengths, metric conversion, keyboard input, gate limits, draft editing and recovery, clipboard fallback, and the saved text file. The tests used an isolated mock clipboard. No customer details or project photographs were used.

Created with AI assistance. The garden image is an AI-generated design illustration. Yardline is a sample concept with no vendor affiliation.
