# Message Composer Starter

A lightweight browser-based message composer for WhatsApp and iMessage.

This repo is meant to be shared as a template, not as a finished outreach script. The built-in examples are intentionally generic, so anyone cloning it can drop in their own tone, workflow, and message strategy.

## What it does

- Compose messages from reusable starter templates
- Personalize messages with placeholders like `[Name]` or `[Your Name]`
- Open prefilled WhatsApp chats
- Open iMessage from the browser
- Auto-paste into iMessage on macOS with the optional local helper
- Track recent numbers and simple send counts in local storage

## Good fit for

- outreach workflows
- follow-up messages
- reminders and check-ins
- sales or lead generation templates
- internal team message starters

## Project structure

- `whatsapp-tool.html` - main UI and client-side logic
- `server.js` - optional local helper for iMessage auto-paste on macOS
- `imessage-compose.applescript` - AppleScript used by the helper
- `start-helper.command` - quick launcher for macOS

## Quick start

### Browser only

Use this mode if you only need WhatsApp, or if you are okay manually pasting into iMessage.

1. Open `whatsapp-tool.html` in your browser.
2. Edit the starter template text.
3. Enter a phone number in international format, for example `+15551234567`.
4. Choose `WhatsApp` or `iMessage`.
5. Click the send button.

### macOS iMessage auto-paste

Use this mode if you want the tool to open Messages and paste the message for you.

1. Start the helper:

```bash
./start-helper.command
```

Or:

```bash
node server.js
```

2. Open `whatsapp-tool.html` in your browser.
3. Select `iMessage`.
4. Enter the phone number and message.
5. Click send.

If macOS prompts for permissions, allow Terminal under:
- `System Settings > Privacy & Security > Accessibility`
- `System Settings > Privacy & Security > Automation`

## Customizing it

The easiest place to customize the tool is the `templates` object inside `whatsapp-tool.html`.

Common things to change:
- template names
- default message copy
- placeholder fields
- header text and branding
- colors and visual style
- phone number guidance

Example placeholder style:

```text
Hi [Name],

I'm [Your Name] from [Company].

I wanted to reach out about [topic].
```

## Publishing on GitHub

This project is already set up to be shared publicly as a starter repo.

Before publishing, you may want to:
- rename `whatsapp-tool.html` to `index.html` for cleaner GitHub Pages hosting
- add screenshots or a demo GIF
- add a license
- update the project name and branding

## Notes

- WhatsApp works through a standard `wa.me` link
- iMessage browser links can open Messages, but macOS auto-paste needs the local helper
- send history and counts are stored locally in the browser, not in a database
