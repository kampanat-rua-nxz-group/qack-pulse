---
name: qack-pulse
description: A light and dark dashboard for scanning test automation health, built on Kaew.
colors:
  health-high: "#2dd4bf"
  health-low: "#f43f5e"
  health-none: "#918a8f"
  ground: "#0B1210"
  surface: "#141D1A"
  surface-2: "#1B2623"
  surface-3: "#283531"
  ink: "#EDF5F2"
  ink-muted: "#A9BBB5"
  line: "#2E3C38"
  line-strong: "#7C908A"
  accent: "#AEC0FF"
  on-accent: "#0B1C5C"
  passed: "#83DDA8"
  passed-soft: "#12392A"
  fail: "#FFB3AA"
  fail-soft: "#4D1814"
  flaky: "#F4C766"
  flaky-soft: "#412F08"
  skip: "#B9C6D0"
  skip-soft: "#2A343B"
typography:
  body:
    fontFamily: "Anuphan, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: "1.5rem"
  count:
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: "2.75rem"
  title:
    fontSize: "1.125rem"
    fontWeight: 600
  label:
    fontSize: "0.8125rem"
    fontWeight: 600
rounded:
  card: "28px"
  calendar-day: "12px"
  pressed: "8px"
spacing:
  small: "0.5rem"
  medium: "1rem"
  large: "2rem"
---

# Design System: qack-pulse

## Overview

**Creative North Star: "The Health Console"**

An operational dashboard makes test health easy to scan across a hierarchy. It uses the Kaew design system: the bar that floats is glass, and everything that holds results is a quiet, nearly solid surface.

**Key Characteristics:**
- Dense, structured tables with visible product, repository, and module levels.
- Semantic health colors accompanied by numbers or labels.
- Quiet surfaces with large corners over a fine dot grid and soft light, in a light and a dark theme. Only the top bar floats.

## Colors

Tokens live in `src/kaew.ts`. `src/style.ts` maps them to the names its rules use.

**The Health Scale Rule.** Pass-rate bars, sparklines, and calendar days share a teal-to-rose scale; missing rates use neutral gray, and failed runs receive a distinct failure treatment. Teal means a pass rate, apart from the logo and wordmark.

**The Accent Rule.** Periwinkle `accent` means a person can press it or has selected it: links, switches, the chosen month, focus rings.

Status counters use `passed`, `fail`, `flaky`, and `skip` on their matching `-soft` fills. A zero counter becomes quiet and drops its icon. Kaew's `pass` color is named `passed` here because `--pass` holds each row's pass rate.

**The Theme Rule.** Every color has a light and a dark value, set by `data-theme` on `<html>`. The page follows the system until the switch in the top bar is flipped; flipping back to the system's theme follows it again. A flip grows from the switch in two beats. The front matter lists the dark values.

## Typography

Anuphan is embedded in each page as base64, so the pages stay single files. Counter values are the largest text; section titles and row groups use weight to establish hierarchy. Supporting labels are muted and never smaller than 0.8125rem. Numeric counts, dates, rates, and deltas use tabular figures to aid comparison.

## Layout

Center content in a container capped at 80rem. The top bar sticks 1rem from the top on wide screens and scrolls away at 40rem and below, where it wraps to two lines. Counters form five equal columns, or two on narrow screens. Trend cards form an auto-filling grid with a 17rem preferred minimum and 0.75rem gaps. Tables scroll horizontally when needed; on narrow screens the name column stays sticky. The calendar uses seven equal columns and scrolls on very narrow screens.

## Elevation & Depth

The page has three layers, all in `src/liquid.ts`:

1. **Backdrop.** A fine, faint dot grid over soft green, blue, and ember light. Nothing else is drawn on it.
2. **Content.** Counters, cards, and the table are nearly solid fills with a bright rim, so the dots stay out of the text. They have no blur of their own, so a tooltip inside them can still blur the page.
3. **Glass.** The top bar, tooltips, and the job and month choices blur what is behind them.

Hierarchy in the table comes from lighter fills, indentation, and fine guides. The glass does not bend light. Keep text at 4.5:1 against the brightest part of the backdrop. Reduced transparency and increased contrast settings make every surface solid.

## Shapes

Cards, counters, and the table use 28px corners. Calendar days use 12px. Buttons and choices are pills that squeeze to 8px when pressed and spring back. Containers have no borders; fine lines separate rows.

## Components

### Hierarchical results table

Product, repository, and module rows use distinct surface tones and indentation, with fine vertical guides. Product and repository names toggle their children. Module rows highlight on hover; the switch gets the accent focus ring. Align numeric cells to the right and keep counts readable alongside health bars.

### Status counters and badges

Each counter is a status-tinted tile: icon and label on top, a large count, and its share. Warning and failed-run badges use the same compact pill language. Text accompanies color.

### Trend cards

Cards show a name, prominent current rate, delta, and sparkline. Product overview cards use the lighter product surface. Daily values remain available in an expandable details element. Health lines use the same scale as the table.

### History navigation and calendar

Job links and month selectors are rounded pills with generous 2.75rem minimum hit height. The selected month is filled with the accent. Calendar days show a date and rate; days with runs use a translucent health tint, while future days are subdued. An expandable list supplies run details.

### Links and focus

Links use the accent with a subtle underline that becomes stronger on hover. Keyboard focus uses an accent outline. Movement uses `--spring-*` and color changes use `--fade-*`; reduced-motion preferences turn the springs off.

## Do's and Don'ts

### Do:
- **Do** pair health colors with numeric rates or descriptive labels.
- **Do** retain distinct surfaces and indentation for the hierarchy.
- **Do** preserve visible keyboard focus and reduced-motion behavior.

### Don't:
- **Don't** represent missing rates as zero or as a successful result.
- **Don't** rely on color alone to communicate test status.
