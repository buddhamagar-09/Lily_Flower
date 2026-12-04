# Blue Spider Lily

An interactive, procedurally modelled 3D bouquet of blue spider lilies
(*Lycoris radiata*) suspended in a dark, cinematic atmosphere. Built with
React, Three.js, React Three Fiber, Drei and Tailwind CSS.

## Run

```bash
npm install
npm run dev
```

Open the printed local URL and move your cursor horizontally to rotate the
bouquet. On touch devices, drag left or right.

## Deploy

Every push to `main` builds and deploys the site to GitHub Pages through the
workflow in `.github/workflows/deploy.yml`.

The published site is served at:
`https://buddhamagar-09.github.io/Lily_Flower/`

In the repository settings, GitHub Pages should use **GitHub Actions** as its
source. If Pages is not enabled yet, the deployment workflow enables it
automatically on its first run.

## Scripts

- `npm run dev` - start the Vite dev server
- `npm run build` - create a production build
- `npm run preview` - preview the production build
- `npm run lint` - lint the project

## How it works

- The bouquet contains three blooms at different heights, angles and scales,
  plus two ribbed buds, five curved leaves and five stems gathered below the
  frame. Each bloom carries eight long, ribbon-like tepals, six stamens and a
  longer central pistil.
- Every petal is a custom `BufferGeometry` created by sweeping a tapered,
  elliptical cross-section along a curved spine. The sweep includes a gradual
  twist, width ripple, shallow cup, lateral sway and a strong backwards
  recurve, so each tepal has real thickness, depth and an individual
  silhouette.
- Stamens are real `TubeGeometry` filaments with elongated golden anthers. A
  longer central pistil adds the characteristic spider-lily reach.
- Stems and strap-like leaves are also swept solids, with vertex-colour
  gradients from near-black forest green to deep evergreen and mossy leaf
  highlights.
- Petals use layered vertex colours (near-black midnight base, deep ocean blue
  body, sapphire and azure edges) rendered with a physical, clear-coated,
  slightly translucent material for illuminated tissue.
- Pointer movement is sampled into normalized coordinates and eased with
  frame-rate independent damping, so horizontal motion rotates the entire
  bouquet around its vertical axis and vertical motion adds a subtle tilt.
  Leaving the canvas eases the arrangement back to rest.
- Floating motion, drifting embers, reduced-motion support, responsive camera
  framing and lazy loading of the 3D scene are included.

## Structure

```
src/
  App.jsx                        page layout, side name, atmosphere and overlay
  components/
    FlowerScene.jsx              Canvas, camera, lights, environment
    SpiderLilyArrangement.jsx    bouquet composition and pointer interaction
    SpiderLily.jsx               single bloom, bud geometry and flower heart
    Petal.jsx                    procedural recurved tepal geometry
    Stamen.jsx                   filament, anther and pistil geometry
    Stem.jsx                     curved stem tubes
    Leaf.jsx                     procedural strap-leaf geometry
    Particles.jsx                atmospheric floating embers
  hooks/
    useReducedMotion.js          prefers-reduced-motion listener
```
