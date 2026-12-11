# Flight Angles

Explore Euler angles, angle of attack, and sideslip in 3D. Rotate the aircraft, switch reference frames, and see exactly how each of the eight angles is measured.

**[Download Flight Angles for PC](https://github.com/gonzalotunon/flight-angles/releases/latest)**

Download the `-PC.zip` file from **Assets**, extract it, and double-click `Flight-Angles/index.html`. The viewer runs offline in a WebGL-enabled browser with no installation.

![Flight Angles showing aircraft roll and its geometric references](docs/viewer.png)

## What you can do

- Set five independent angles and see how the other three change.
- Display several angle arcs together and compare their definitions, formulas, and equivalent constructions.
- Switch between five reference frames and show the axes and planes you want to inspect.
- Save scenes in the browser or export them as JSON to share.

<details>
<summary>Development</summary>

Requires Node.js 20 or later. There are no npm dependencies.

| Task | Command |
| --- | --- |
| Start the local preview | `node tools/dev.mjs` |
| Run the tests | `node --test` |
| Build into `dist/` | `node tools/build.mjs` |
| Build the portable HTML at `dist/portable/index.html` | `node tools/build.mjs --portable` |

Open `http://127.0.0.1:4174/` to use the development preview. On Windows, you can also use `Preview viewer.cmd` and `Stop preview.cmd`.

The model and controls are in [`src/geometry/`](src/geometry/). Angle definitions are in [`src/data/angles.json`](src/data/angles.json), and the interface and scene library are in [`src/shell/`](src/shell/). Preserve the geometry assembly order in [`tools/build.mjs`](tools/build.mjs) and compatibility with existing scene files.

</details>

Three.js r170 and OrbitControls are included under the [Three.js MIT license](vendor/LICENSE-Three.js.txt). [Source and version details](vendor/provenance.json).
