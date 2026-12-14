# Design — Nocturne Roastery (CoffeeShopApi)

A locked design system for this app. Every page redesign reads this file before
emitting code. Do not regenerate per page — extend or amend this file when the
system needs to grow.

## Genre
atmospheric

## Macrostructure family
- Marketing pages (`index.html`): Split Studio (H2 Split Diptych hero with architectural espresso extraction gauge + F6 Product Card Grid + F3 Tabular Brew Matrix + Ft5 Statement footer)
- App pages (`menu.html`, `orders.html`, `payment.html`, `receipt.html`, `admin.html`): Workbench (fixed floating-pill N5 nav + high-density single-column / split-pane functional layout, hairline elevation cards, tabular numerics, zero decorative enrichment)
- Auth pages (`login.html`, `register.html`): Split Studio diptych (atmospheric roastery column + clean form surface)

## Theme — Midnight Espresso Bar
- `--color-paper`      `oklch(13.5% 0.014 48)` (deep obsidian espresso roast)
- `--color-paper-2`    `oklch(17.5% 0.015 48)` (elevated roast surface)
- `--color-paper-3`    `oklch(22.0% 0.016 48)` (interactive hover / input surface)
- `--color-ink`        `oklch(94.0% 0.010 75)` (warm oat-ivory primary ink)
- `--color-ink-2`      `oklch(84.0% 0.010 70)` (body ivory ink)
- `--color-rule`       `oklch(29.0% 0.014 48)` (hairline divider)
- `--color-rule-2`     `oklch(36.0% 0.016 48)` (interactive border)
- `--color-muted`      `oklch(72.0% 0.012 52)` (secondary readable text)
- `--color-neutral`    `oklch(62.0% 0.012 50)` (de-emphasised metadata)
- `--color-accent`     `oklch(74.0% 0.145 55)` (burnished copper / crema gold)
- `--color-accent-2`   `oklch(66.0% 0.155 32)` (roasted terracotta highlight)
- `--color-accent-ink` `oklch(15.0% 0.015 48)` (deep espresso ink on copper fill)
- `--color-focus`      `oklch(78.0% 0.180 58)` (high-contrast copper focus ring)

## Typography
- Display: `"Fraunces", ui-serif, Georgia, serif`, weight `600`, style `normal` (no italics on headings)
- Body: `"Geist", ui-sans-serif, system-ui, sans-serif`, weight `400`
- Outlier / Mono: `"JetBrains Mono", ui-monospace, monospace`, weight `500` (prices, order IDs, brew specs, timestamps — tabular-nums)
- Display tracking: `-0.025em`
- Type scale anchor: `--text-display: clamp(2.5rem, 5vw + 0.75rem, 4.75rem)`

## Spacing
4-point named scale. The values are in `tokens.css`. Pages must use named tokens (`var(--space-md)`), never raw values.

## Motion
- Easings: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`, `--ease-in: cubic-bezier(0.7, 0, 0.84, 0)`, `--ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)`
- Reveal pattern: single orchestrated fade-in (`--dur-long: 420ms`) on initial load only; no scroll-jacking, no bounce
- Reduced-motion fallback: opacity-only, `<= 150ms`

## Microinteractions stance
- Silent success on direct visual changes (cart qty changes, filter changes, status updates); toasts reserved for errors or background confirmations (order placed, item added while drawer closed)
- Hover delay `800ms` · Focus delay `0ms`
- Instant `:focus-visible` ring (`2px solid var(--color-focus)`) with zero transition on `outline`
- Optimistic UI updates with clear error feedback

## CTA voice
- Primary CTA: solid burnished-copper pill (`--color-accent` fill, `--color-accent-ink` text, `999px` radius), short verb-first copy (`Explore menu`, `Place order`, `Add to cup`)
- Secondary CTA: hairline-outlined pill (`--color-rule-2` border, `--color-ink` text), short copy (`My orders`, `Customize`)

## Per-page allowances
- Marketing page (`index.html`) MAY use Tier-A/B pure CSS/SVG enrichment (the Extraction Apparatus + Brew Matrix) alongside real product imagery.
- App pages (`menu.html`, `orders.html`, `payment.html`, `receipt.html`, `admin.html`) MUST NOT use decorative enrichment — clarity, speed, and tabular data carry the page.

## What pages MUST share
- The `Nocturne` wordmark and copper extraction mark.
- The copper/crema accent (`oklch(74% 0.145 55)`) kept `<= 5%` per viewport.
- `Fraunces` display + `Geist` body + `JetBrains Mono` outlier numerals.
- Consistent N5 floating-pill nav + Ft5 statement footer on customer pages.
- Consistent 44px minimum touch targets and instant focus rings across all 8 interactive states.

## What pages MAY differ on
- Macrostructure within the family (`Split Studio` on `index.html`, `Workbench` on `menu.html` / `orders.html` / `admin.html`, `Split Studio` on `login.html` / `register.html`).

## Exports

### tokens.css
```css
:root {
  --color-paper:      oklch(13.5% 0.014 48);
  --color-paper-2:    oklch(17.5% 0.015 48);
  --color-paper-3:    oklch(22.0% 0.016 48);
  --color-rule:       oklch(29.0% 0.014 48);
  --color-rule-2:     oklch(36.0% 0.016 48);
  --color-muted:      oklch(72.0% 0.012 52);
  --color-neutral:    oklch(62.0% 0.012 50);
  --color-ink-2:      oklch(84.0% 0.010 70);
  --color-ink:        oklch(94.0% 0.010 75);
  --color-accent:     oklch(74.0% 0.145 55);
  --color-accent-2:   oklch(66.0% 0.155 32);
  --color-accent-ink: oklch(15.0% 0.015 48);
  --color-focus:      oklch(78.0% 0.180 58);

  --font-display: "Fraunces", ui-serif, Georgia, serif;
  --font-body:    "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-outlier: "JetBrains Mono", ui-monospace, monospace;

  --space-3xs: 0.25rem;  --space-2xs: 0.5rem;  --space-xs: 0.75rem;
  --space-sm:  1rem;     --space-md:  1.5rem;  --space-lg: 2rem;
  --space-xl:  3rem;     --space-2xl: 4.5rem;  --space-3xl: 7rem;

  --text-xs: 0.75rem;  --text-sm: 0.875rem; --text-md: 1.125rem;
  --text-lg: 1.375rem; --text-xl: 1.75rem;  --text-2xl: 2.25rem;

  --ease-out:    cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in:     cubic-bezier(0.7, 0, 0.84, 0);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --dur-micro: 120ms;
  --dur-short: 220ms;
  --dur-long:  420ms;
  --radius-card: 14px; --radius-pill: 999px; --radius-input: 10px;
}
```

### Tailwind v4 `@theme`
```css
@theme {
  --color-paper:      oklch(13.5% 0.014 48);
  --color-paper-2:    oklch(17.5% 0.015 48);
  --color-ink:        oklch(94.0% 0.010 75);
  --color-accent:     oklch(74.0% 0.145 55);
  --color-accent-ink: oklch(15.0% 0.015 48);
  --font-display:     "Fraunces", ui-serif, Georgia, serif;
  --font-body:        "Geist", ui-sans-serif, system-ui, sans-serif;
  --font-outlier:     "JetBrains Mono", ui-monospace, monospace;
  --spacing-3xs: 0.25rem;
  --spacing-2xs: 0.5rem;
  --spacing-xs:  0.75rem;
  --spacing-sm:  1rem;
  --spacing-md:  1.5rem;
  --spacing-lg:  2rem;
  --spacing-xl:  3rem;
  --spacing-2xl: 4.5rem;
  --text-xs: 0.75rem; --text-sm: 0.875rem; --text-md: 1.125rem;
  --text-lg: 1.375rem; --text-xl: 1.75rem; --text-2xl: 2.25rem;
  --ease-out: cubic-bezier(0.16, 1, 0.3, 1);
}
```

### DTCG `tokens.json`
```json
{
  "$schema": "https://design-tokens.github.io/community-group/format/",
  "color": {
    "paper":      { "$value": "oklch(13.5% 0.014 48)", "$type": "color" },
    "paper-2":    { "$value": "oklch(17.5% 0.015 48)", "$type": "color" },
    "ink":        { "$value": "oklch(94.0% 0.010 75)", "$type": "color" },
    "accent":     { "$value": "oklch(74.0% 0.145 55)", "$type": "color" },
    "accent-ink": { "$value": "oklch(15.0% 0.015 48)", "$type": "color" }
  },
  "font": {
    "display": { "$value": "Fraunces, ui-serif, Georgia, serif", "$type": "fontFamily" },
    "body":    { "$value": "Geist, ui-sans-serif, system-ui, sans-serif", "$type": "fontFamily" },
    "outlier": { "$value": "JetBrains Mono, ui-monospace, monospace", "$type": "fontFamily" }
  },
  "space": {
    "sm": { "$value": "1rem", "$type": "dimension" },
    "md": { "$value": "1.5rem", "$type": "dimension" },
    "lg": { "$value": "2rem", "$type": "dimension" }
  }
}
```

### shadcn/ui CSS variables
```css
:root {
  --background:         13.5% 0.014 48;
  --foreground:         94.0% 0.010 75;
  --card:               17.5% 0.015 48;
  --card-foreground:    94.0% 0.010 75;
  --popover:            17.5% 0.015 48;
  --popover-foreground: 94.0% 0.010 75;
  --primary:            74.0% 0.145 55;
  --primary-foreground: 15.0% 0.015 48;
  --secondary:          22.0% 0.016 48;
  --secondary-foreground: 84.0% 0.010 70;
  --muted:              29.0% 0.014 48;
  --muted-foreground:   72.0% 0.012 52;
  --border:             29.0% 0.014 48;
  --input:              36.0% 0.016 48;
  --ring:               78.0% 0.180 58;
  --radius:             14px;
}
```
