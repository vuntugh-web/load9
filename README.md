# Load Companion

A standalone SillyTavern extension that provides a draggable always-on-screen Load companion and a private menu.

## Install
In SillyTavern: Extensions → Install Extension → enter:
`https://github.com/vuntugh-web/load9`
Then reload the page.

## Integration
The companion shares browser localStorage with other Load extensions and communicates through CustomEvents:
- `load-admin-companion-mood` with `{mood}`
- `load-admin-companion-letter` with `{text}`
- `load-admin-companion-control` with `{action: "show"|"hide"}`
- emits `load-admin-companion-action` with `{action}`

The companion has its own local diary, letters and mood state. Disabling Load Administrator does not disable this extension.
