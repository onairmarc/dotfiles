---
name: ui-no-slop
description: >-
  Prevent generic AI-style UI defaults when building or reviewing interfaces. Use for new interfaces, substantive visual changes, and UI design
  reviews; choose product-specific design, truthful content, and purposeful elements rather than replacing one fashionable template with another.
---

# UI no slop

Load `ui-common` for scope and quality rules. This skill is a design-quality check, not a way to determine whether AI made an interface. A familiar technique
isn't a defect by itself: judge each choice by its purpose, product, audience, and context.

## Set direction

Identify the audience, primary task or offer, important information, and appropriate density. Inspect the existing product, brand, assets, tokens, components,
and conventions before designing. Preserve them unless the user requests a redesign or a convention causes a material usability problem.

For a new identity, define a coherent palette, type roles, spacing, shape, elevation, icons, and imagery proportional to the work. Reuse existing tokens and
controls where possible. Choose familiar interaction patterns when they suit the job; originality doesn't require unusual controls or decorative novelty. Ask
for missing essential product facts rather than inventing them.

## Test each choice

- **Purpose and hierarchy:** every visible element must communicate, navigate, enable an action, express a real state or brand, or aid comprehension. Give
  priority to the primary workflow. Use typography, alignment, spacing, and separators before adding containers.
- **Composition:** select layouts for the content and task. Use tables for comparable data, lists for collections, forms for settings, and cards for bounded or
  independently actionable items. Check nested cards, repeated grids, oversized introductions, wasted desktop space, and misaligned peers for a real purpose.
- **Visual language:** use accessible, consistent semantic colors, type, radii, borders, and elevation. Question automatic gradients, glow, glass, decorative
  textures, oversized pills, low-contrast text, and arbitrary one-off values. Flat surfaces often need no shadow. These treatments are valid when they serve the
  direction; common fonts and libraries aren't inherently a problem.
- **Marks and state:** retain badges, icons, numbers, and indicators only when they add meaning. Number actual sequences; label state without relying on color.
  Use the established icon set and accessible names, and explain unfamiliar icon-only actions. Don't pulse a static status or imply activity that isn't occurring.
- **Copy and evidence:** use concise, product-specific language and action labels that describe the result. Remove repeated headings, helper text, buzzwords, and
  implementation or prompt details that don't help users. Keep necessary instructions, warnings, and recovery text. Never invent capabilities, customer
  identities, testimonials, metrics, or claims; omit unsupported evidence or clearly label sample data in a demonstration.
- **Media and data:** choose relevant, cohesive imagery and genuine product screenshots when available. Don't present a conceptual graphic as a real capability.
  Don't present invented products, places, or people as real; check subject-specific details when accuracy matters. Charts need real or explicitly labeled sample
  data, a useful question, and appropriate labels, units, time ranges, and comparisons.
- **Motion and behavior:** animate meaningful state, orientation, feedback, or intentional expression, not every entrance or hover. Keep routine work immediate,
  respect reduced motion, and show actual progress and errors. Pointer styling must match working actions; avoid layout shifts.

## Resist templates, not styles

Choose public-site sections from the visitor's questions, the real offer, available evidence, and the desired action. Show the actual product, service, or
organization early when useful; don't assume a landing page, logo strip, testimonials, pricing tiers, or a fixed hero-and-feature-grid sequence.

For applications, prioritize the real work queue, editor, table, or operational overview. Add metrics, charts, welcome messages, activity feeds, and promotions
only when they help the user decide or act. An ordinary business tool needn't look like a technology marketing site.

Avoid swapping one default for another: cream palettes, editorial serifs, monospace labels, retro terminals, brutalism, asymmetry, and minimalism can all fit a
brief, but none proves originality. Derive choices from the subject and users rather than a list of forbidden fonts, colors, or components.

## Review and finish

For new interfaces and substantive changes, inspect rendered desktop and mobile views when tooling permits. Exercise the primary workflow, representative
controls, and reachable loading, empty, disabled, success, and error states. Check keyboard operation, focus, accessible names, contrast, responsive layout,
clipping, overflow, and reduced motion using the relevant owner skills. Compare four dimensions independently: product-specific design quality, contextual
originality, craft and consistency, and working functionality.

When adapting a template, check the changed surface for leftover template names, placeholder copy, sample assets, and links without a meaningful destination.
When the scope spans related screens, compare their rendered views with consistent content and viewports to catch drift in type, spacing, shapes, and imagery.
Check apparent inconsistencies against component roles and existing tokens before changing them.

Remove or correct in-scope choices that fail the checks, then re-render and retest affected views. In review-only mode, report evidence and recommendations
without editing. Finish only when the applicable checks pass or report the exact unverified views, interactions, and functional limitations. Never present
source inspection or a screenshot as proof of an end-to-end workflow.

For source examples and the collection's deliberate departures from external prescriptions, see `ui-common`'s [source inventory](../ui-common/sources.md).
