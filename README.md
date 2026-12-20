# Load Companion

A standalone SillyTavern extension that adds a Load panel inside Extensions, with 24 selectable emotion sprites, appearance selection, diary, letters, actions and mood state.

## Install
In SillyTavern: Extensions → Install Extension → enter:
`https://github.com/vuntugh-web/load9`
Then reload the page.

## Emotion sprites\nThe mood picker includes 24 SVG sprite symbols (soft smile, happy, shy, blush, scheming, jealous/menacing, angry, crying, sleepy, cozy, confused, surprised, hiding, tea and others).\n\n## Integration
The companion shares browser localStorage with other Load extensions and communicates through CustomEvents:
- `load-admin-companion-mood` with `{mood}`
- `load-admin-companion-letter` with `{text}`
- `load-admin-companion-control` with `{action: "show"|"hide"}`
- emits `load-admin-companion-action` with `{action}`

The companion has its own local diary, letters and mood state. Disabling Load Administrator does not disable this extension.
