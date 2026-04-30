# Procedural Town Toy

A small Three.js prototype for studying procedural town-building ideas without touching or redistributing the original Townscaper build.

## Run

Serve this folder with any static server:

```sh
python3 -m http.server 8010
```

Then open:

```text
http://127.0.0.1:8010/
```

## What It Demonstrates

- Hex-like irregular grid
- Serializable simulation state separate from Three.js objects
- Rule-driven mesh generation from simple cell height/color data
- Exposed wall detection for windows and doors
- Top-piece generation with simple roofs
- Orbit camera and small DOM toolbar

The implementation is intentionally compact so it can be rewritten and evolved.
