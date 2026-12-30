---
name: frontend-craft-and-motion
description: 'Builds distinctive, production-grade web interfaces free of generic AI ("vibecoded") tropes. Applies intentional typography, restrained kinetic text animations, one signature interactive effect per page, and strict performance/accessibility guardrails. Do NOT trigger for backend-only, CLI, Python/C, or MCP tasks.'
---

# Frontend Craft & Motion

Use this skill whenever designing, building, or refactoring web UIs (HTML/CSS/JS, React, Next.js, Tailwind). Its goal is to replace default AI aesthetics with intentional visual hierarchy, purposeful motion, and solid engineering hygiene.

---

## 1. Anti-Vibecode Design Rules (Defaults to Avoid)

Treat these as defaults to **avoid unless the product explicitly calls for them**:

### Visual & Layout Defaults

* **Gradients & Color:** Avoid harsh neon gradients, purple-on-black defaults, rainbow badge coloring, and radial background orbs. Prefer deliberate, restrained palettes with tinted neutrals (off-white/warm gray/deep charcoal) over pure `#FFFFFF` or `#000000`.
* **Surfaces & Depth:** Avoid heavy drop shadows on every card and overly soft border radii everywhere. Use crisp `1px` borders, subtle tonal shifts, and deliberate contrast instead.
* **Overused Patterns:** Skip dot-grid backgrounds, sparkle/magic icons, decorative colored left-stripes on every callout, fake terminal windows, and generic 3-column feature cards or bento grids when simpler layouts communicate better.
* **Icons & Fonts:** Don't default blindly to **Inter / Geist / Space Grotesk** or unmodified **Lucide** icons everywhere. Pair a distinctive display face with a clean body font when appropriate, and match icon stroke weight to the typography.
* **Liquid Glass:** Never slap translucent `backdrop-filter: blur` cards across an entire page. Reserve refractive glass effects for *at most one* purposeful floating element (e.g., a sticky nav pill) with solid contrast fallback.

### Copy, Trust & Completeness

* **Banned AI Copy Clichés:** Cut excessive em dashes (`—`), the *"It's not X, it's Y"* formula, checkmark-bullet walls, and emoji spam in headings or buttons.
* **Real Product Proof:** Never invent fake testimonials, fake avatars, or "Coming soon" screenshot boxes. Use real demos, interactive previews, or omit the section.
* **Production Completeness:** Always include:
  * Skeleton loaders matching real layout dimensions for async states.
  * Real `Terms of Service` and `Privacy Policy` footer links (or flagged placeholders if drafts).
  * Meaningful `:hover`, `:focus-visible`, and `:active` states rather than scaling everything on hover.

---

## 2. Kinetic Typography Menu

Pick **1–2 restrained text animations** per page to reinforce hierarchy—never stack multiple competing headline effects. Always preserve semantic text for screen readers (`aria-label` on split-character containers) and use `tabular-nums` for animated numbers.

| Effect | Best Used For | Implementation Tier |
| --- | --- | --- |
| **Mask rise** | Hero headline entry | CSS / Motion (`overflow-hidden` + `translateY`) |
| **Word stagger** | Subheadings & narrative intros | Motion / GSAP `SplitText` |
| **Scroll reveal** | Reading-progress highlight paragraphs | Scroll-linked opacity/color |
| **Number count-up** | KPIs & live stats (`tabular-nums`) | `requestAnimationFrame` / Motion spring |
| **Rotating word** | Dynamic value-prop slot | Fixed-width clip container |
| **Split-flap / Scramble decode** | Tech/developer status headers | Monospace character cycling |
| **Typewriter** | CLI / terminal demos only | CSS `steps()` or controlled interval |
| **Marker highlight / Squiggle underline** | Editorial emphasis on 1–3 words | SVG `stroke-dashoffset` or `background-size` |
| **Outline to fill / Text mask** | Full-bleed campaign banners | `-webkit-text-stroke` / `background-clip: text` |
| **Variable weight** | Interactive editorial headers | `font-variation-settings: 'wght'` |
| **Text on a path** | Circular "Available for work" badges | SVG `<textPath>` + slow CSS spin |
| **RGB glitch / 3D extrude** | Rare, brutalist or retro accents only | Layered pseudo-elements / `text-shadow` |
| **Strike and replace** | Pricing or before/after messaging | Animated line-through + crossfade |

---

## 3. Signature Website Effects

Use **at most one centerpiece interactive effect per page**. Keep dashboards, forms, and documentation calm.

### Tier 1 — Lightweight (CSS / SVG / Minimal JS)

* **Before/after hero divider:** Draggable clip-path slider comparing two states (e.g., wireframe vs. finished product).
* **Image accordion:** Flex row of panels where `:hover` / `:focus-within` expands `flex-grow`.
* **Flashlight mode:** Dark overlay with CSS `mask-image: radial-gradient(...)` following pointer coordinates.
* **Sunset scroll / Pour scroll:** Scroll-linked CSS custom properties transitioning sky palette or SVG wave fill height.
* **Photo trail:** Lightweight cursor-position queue spawning fading `<img>` elements with object pooling.

### Tier 2 — Canvas / Scroll-Driven

* **Exploded view:** Scroll-scrubbed layered assets separating into labeled callouts and reassembling.
* **Book flip:** Scroll-linked 3D `perspective` + `rotateY` page turns.
* **ASCII animation:** Offscreen canvas sampling video/image luminance into monospace characters.
* **Spiral gallery:** Parametric polar positioning (`r`, `theta`) orbiting a central headline.
* **Venom button:** SVG gooey filter (`feGaussianBlur` + `feColorMatrix`) with cursor-tracking tendril offset.

### Tier 3 — WebGL / Shaders (Lazy-Load Only)

* **Liquid distortion / Pond ripple:** Fragment shader UV displacement on scroll or pointer click.
* **Particle portrait / Dither explosion:** Point-cloud or halftone canvas bursting via scroll progress.
* **3D parallax (depth map):** Single photo displaced by a grayscale depth map reacting to pointer position.
* **Follow text:** Per-character 3D transform (`rotateX` / `rotateY`) aimed at cursor position.
* **Silk page / Glass shatter:** Cloth physics mesh or Voronoi shard transition on click.

---

## 4. Motion & Engineering Guardrails

Run this checklist before shipping any animated UI:

1. **Compositor-Only Animation:** Animate only `transform`, `opacity`, and `clip-path`. Avoid animating `top`, `left`, `width`, `height`, or `margin`.
2. **Reduced Motion:** Respect `@media (prefers-reduced-motion: reduce)` by disabling continuous motion, parallax, and bursts while keeping final readable states visible.
3. **Touch & Mobile Fallback:** Effects that depend on mouse hover or cursor tracking (flashlight mode, follow text, photo trail, pond ripple) must degrade gracefully on `@media (pointer: coarse)`—either auto-animating subtly, switching to tap, or disabling cleanly.
4. **Screen Readers & Keyboard:** Split-text animations must expose a single clean `aria-label` on the parent and `aria-hidden="true"` on generated letter `<span>`s. Accordions and sliders must support keyboard navigation.
5. **GPU & Canvas Hygiene:** Cap `devicePixelRatio` at `2` (`Math.min(window.devicePixelRatio, 2)`), pause loops off-screen via `IntersectionObserver`, and dispose WebGL geometries/textures/event listeners on unmount.
6. **Contrast Check:** Ensure text maintains at least `4.5:1` contrast (especially over gradients, liquid glass, video, or dark flashlight overlays).