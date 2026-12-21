---
name: frontend-design
description: Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps with aesthetic direction, typography, and making choices that don't read as templated defaults.
---

# Frontend Design

Build a visual direction specific to the product, audience, and brief. Load `ui-no-slop` for shared design-quality checks and `ui-common` for scope and the
quality floor. A distinctive choice or aesthetic risk is useful only when it serves the task; an established interface may need restraint instead.

## Ground it in the subject

Identify the real subject, audience, and primary job from the brief and project. Ask for missing essential facts instead of inventing a product or its
capabilities. The subject's materials, artifacts, and vernacular can inform distinctive choices. Build with real content where available.

## Design principles

When the page needs an introduction, lead with the product, offer, or information the audience needs. Choose a headline, image, demo, or other treatment for
that purpose; operational screens may need the workspace immediately instead of a hero.

Typography supports both identity and reading. Reuse established faces or select appropriate ones for the brief, with a clear type scale and intentional
weights, widths, and spacing. A system font or one family can be the right choice; display typography needs a reason.

Structure is information. Structural devices, numbering, eyebrows, dividers, labels, should encode something true about the content, not decorate it. Many
generic designs use numbered markers (01 / 02 / 03), but that's only appropriate if the content actually is a sequence - like a real process or a typed timeline
where order carries information the reader needs. Question if choices like numbered markers actually make sense before incorporating them.

Leverage motion deliberately. Think about where and if animation can serve the subject: a page-load sequence, a scroll-triggered reveal, hover
micro-interactions, ambient atmosphere. An orchestrated moment usually lands harder than scattered effects; choose what the direction calls for. However,
sometimes less is more, and extra animation contributes to the feeling that the design is AI-generated.

Match complexity to the vision. Maximalist directions need elaborate execution; minimal directions need precision in spacing, type, and detail. Elegance is
executing the chosen vision well.

Consider written content carefully. Often a design brief may not contain real content, and it's up to you to come up with copy. Copy can make a design feel as
templated as the design itself. See the below section on writing for more guidance.

## Process: brainstorm, explore, plan, critique, build, critique again

First, sketch a compact direction appropriate to the scope: palette and semantic roles, type, layout, spacing, shapes, elevation, icons, and imagery. Reuse
existing tokens; define missing roles only when needed. Use a signature element or wireframe if it helps the brief, not as a mandatory deliverable.

Review the direction against the brief before building. Revise choices that merely repeat a generic template without serving the product or audience. Follow the
user's requested direction and refine the plan when implementation or rendered evidence calls for it.

When writing the code, be careful of structuring your CSS selector specificities. It's easy to generate CSS classes that cancel each other out (especially with
a type-based selector like .section and a element-based selector like .cta). This can happen often with paddings/margins between sections.

Try to do a lot of this planning and iteration in your thinking, and only show ideas to the user when you have higher confidence it'll delight them.

## Restraint and self-critique

Keep decoration that serves the brief and remove the rest. Build for mobile, visible keyboard focus, and reduced motion. Critique the rendered work when tooling
permits, and report what couldn't be inspected.

## More on writing in design

Words appear in a design for one reason: to make it easier to understand, and therefore easier to use. They are design material, not decoration. Bring the same
intentionality to copy that you would bring to spacing and color. Before writing anything, ask what the design needs to say, and how it can best be said to help
the person navigate the experience.

Write from the end user's side of the screen. Name things by what people control and recognize, never by how the system is built. A person manages
notifications, not webhook config. Describe what something does in plain terms rather than selling it. Being specific is always better than being clever.

Use active voice as default. A control should say exactly what happens when it's used: "Save changes," not "Submit." An action keeps the same name through the
whole flow, so the button that says "Publish" produces a toast that says "Published." The vocabulary of an interface is the signposting for someone navigating
the product. Cohesion and consistency are how people learn their way around.

Treat failure and emptiness as moments for direction, not mood. Explain what went wrong and how to fix it, in the interface's voice rather than a person's.
Errors don't apologize, and they are never vague about what happened. An empty screen is an invitation to act.

Keep the register conversational and tuned: plain verbs, sentence case, no filler, with tone matched to the brand and the audience. Let each element do exactly
one job. A label labels, an example demonstrates, and nothing quietly does double duty.
