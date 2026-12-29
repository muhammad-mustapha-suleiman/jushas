# J-UsHas design system

Bright photography inside rounded frames, white and pale grey surfaces, navy type, gold for the chosen or main action.

## Colour (tailwind.config.js)
| Token | Value | Use |
|---|---|---|
| navy | #0C1E4A | Headings, solid buttons, footer |
| navy-deep | #071232 | Photo overlays |
| gold | #E5AC24 | Selected tab, main call to action (navy text only) |
| gold-soft | #FBF0D3 | Hover on tiles |
| surface | #F2F3F6 | Section tint, inputs, tiles |

## Type
Instrument Sans throughout. Headings weight 500, tracking -0.025em. Sizes are the fontSize scale.

## Shape and depth
- Buttons, tabs, search controls: full pill.
- Form fields: lg (14px). Photos: 2xl (24px). Cards and frames: 3xl (32px).
- shadow-float only for panels that sit above content.

## Components
- Primary button: `btn` + `primary` (navy). Main call to action: `btn` + `accent` (gold).
- `Arrow`: round arrow that ends a "go there" link.
- Search panel: full-width category tabs on top of a white panel; a gold scroll bar shows when the tabs overflow.
- Property card: inset photo, category pill, price and "View details" on one row.

White text never goes on gold. Gold is not used for body text on white.
- Partner logos: two looping rows, 4 across on phones and 8 on wider screens; pauses on hover or touch.
