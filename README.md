# Takumi Studio

i wanted to see if i could make posters with Codex without paying for image gen. here’s what i got.

<p align="center">
  <a href="gallery/belfry/a-bell-for-no-one.png"><img src="gallery/belfry/a-bell-for-no-one.jpg" width="560" alt="A Bell for No One. A traveler in a red hood holds a lantern in a small boat beneath a cracked bell in a flooded city."></a>
</p>

<p align="center">
  <a href="gallery/light-studies/one-breath.png"><img src="gallery/light-studies/one-breath.jpg" width="49%" alt="One Breath. A freediver descends through a circle of silver fish in deep blue water."></a>
  <a href="gallery/light-studies/sun-eater.png"><img src="gallery/light-studies/sun-eater.jpg" width="49%" alt="Sun Eater. A blue and copper moth spreads its wings against an orange sun. Its eyespots look like tiny eclipses."></a>
  <br>
  <a href="gallery/night-sky/as-we-turn.png"><img src="gallery/night-sky/as-we-turn.jpg" width="49%" alt="As We Turn. Star trails circle above a hillside observatory at dusk."></a>
  <a href="gallery/night-sky/a-sea-of-stars.png"><img src="gallery/night-sky/a-sea-of-stars.jpg" width="49%" alt="A Sea of Stars. A gold crescent reflects in a dark teal sea."></a>
  <br>
  <a href="gallery/night-sky/totality.png"><img src="gallery/night-sky/totality.jpg" width="49%" alt="Totality. A point of light breaks through a red solar corona."></a>
  <a href="gallery/night-sky/the-long-return.png"><img src="gallery/night-sky/the-long-return.jpg" width="49%" alt="The Long Return. A blue comet crosses the sky above a mountain valley."></a>
</p>

click any poster for the original PNG. the first three are 2160 × 2700. the night sky posters are 1080 × 1350.

the star trails in *As We Turn* are 4,558 arcs drawn in JavaScript. every star turns through the same angle, so the ones farther from the center leave longer trails.

i used [Takumi](https://github.com/kane50613/takumi), Kane Wang’s open-source renderer, to put the art and type together.

**Takumi Studio** is the [skill](SKILL.md) i built around it. i give my agent the brief and the exact words i want on the poster. it tries two designs, checks both at phone size and sends me its pick with the files to edit it later.

## try it with your agent

you’ll need a coding agent that can run Node.js 22 or 24, use npm and view images.

```sh
git clone https://github.com/Baazexe/takumi-studio.git
cd takumi-studio
```

open that folder in your agent. you can also [download the ZIP](https://github.com/Baazexe/takumi-studio/archive/refs/heads/main.zip) and unzip it. if your agent loads skills, put the whole folder in its skills directory and name it `takumi-studio`.

here’s a prompt you can paste in.

> Read SKILL.md and make a 1080 × 1350 poster for a reading club on a night train. Use only “Night Letters”, “Friday · 9 PM” and “Carriage 4”. Try two designs, look at both on a phone-sized preview and send me your pick with the editable files.

the first setup downloads Takumi and the fonts through npm. after that, rendering works locally without an image API key. a chat that can only read the repo can’t run it.

## just want to see it run?

from the repo folder, run

```sh
node scripts/init.mjs demo --demo
```

this installs the pinned packages in a new `demo` folder and renders the five examples below. the seven posters above are separate gallery pieces.

| example | open | source |
| --- | --- | --- |
| [After hours](gallery/type-only.png) | `demo/type-only/graphic.png` | [just text](scripts/type-only.json) |
| [Drift](gallery/drift.png) | `demo/drift/graphic.png` | [jellyfish](scripts/editions.mjs) |
| [Continuum](gallery/continuum.png) | `demo/continuum/graphic.png` | [metal and reflections](scripts/editions.mjs) |
| [Attention is finite](gallery/attention.png) | `demo/attention/graphic.png` | [pointers](scripts/studies.mjs) |
| [Fix a flat](gallery/repair.png) | `demo/repair/graphic.png` | [halftone](scripts/studies.mjs) |

to change *After hours*, edit `demo/type-only.json`. try reducing the gap between the two words. if you change the wording, update `demo/type-only.lock.json` too.

```sh
cd demo
node studio.mjs type-only.json my-poster type-only.lock.json
```

open `my-poster/phone.png` to check the small version. `my-poster/graphic.png` is the full export. use a fresh output folder for each run.

## a few useful commands

run these inside the demo folder to see “After hours” in 19 type settings, save the letters as a transparent PNG or run the tests.

```sh
node studio.mjs type-only.lock.json --specimen 1 faces.png
node studio.mjs type-only.json --stencil type-only.lock.json 1 letters.png
npm test
```

the bundled fonts cover English and common Latin characters. check text inside photos separately. for an exact rerender, keep the brief, assets, seed, dependencies and platform the same.

[Brief format](references/brief.md) · [Type tools](references/art.md) · [Drawing in JavaScript](references/plates.md) · [Picking a design](references/direction.md) · [OCR and private voting](references/experiment.md)

built with [Takumi](https://github.com/kane50613/takumi), [pngjs](https://github.com/pngjs/pngjs) and fonts from [Fontsource](https://fontsource.org/).
