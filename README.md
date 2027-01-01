<h1 align="center">
  <img src="assets/readme/hero.webp" width="100%" alt="Blood HTML Engine: HTML and CSS to pixels. A display engine written in Blood, no browser inside.">
</h1>

<!-- film -->
<p align="center">
  <a href="https://leyscore.github.io/blood-html-engine/film.mp4"><img src="assets/readme/film.webp" width="100%" alt="Watch the film: 12 designs from a cold start, 50 seconds with sound"></a>
</p>
<!-- /film -->

<p align="center"><strong><a href="https://leyscore.github.io/blood-html-engine/">Try it in your browser</a></strong></p>

<p align="center">
  <strong>An HTML and CSS display engine written from scratch in <a href="https://github.com/anomalyco/blood">Blood</a>.</strong><br />
  Give it a page, it gives back pixels: no browser inside, no JavaScript, no C.<br />It is <strong>experimental</strong>, and shows how far the idea goes in a very young language.
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-B8123A?style=flat-square&labelColor=121214"></a>
  <a href="#use-it"><img alt="Written in Blood" src="https://img.shields.io/badge/written%20in-Blood-B8123A?style=flat-square&labelColor=121214"></a>
  <a href="#close-to-chrome"><img alt="Model: Chromium 159" src="https://img.shields.io/badge/model-Chromium%20159-B8123A?style=flat-square&labelColor=121214"></a>
  <a href="#what-it-draws"><img alt="No JavaScript" src="https://img.shields.io/badge/JavaScript-none-B8123A?style=flat-square&labelColor=121214"></a>
</p>

<p align="center">
  <img src="assets/readme/numbers.webp" width="100%" alt="57 of 57 pages drawn like Chrome (Blitz 20, Servo 4). 91.8 % of 2,449 tests never seen. 27 MB of memory for a design (Blitz 61, Chromium 188). 7 MB for the whole program.">
</p>

<a id="what-it-draws"></a>

<br />

<h2 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/heading-draws-dark.webp">
    <img src="assets/readme/heading-draws.webp" width="271" alt="What it draws">
  </picture>
</h2>

<p align="center">
  <img src="assets/readme/renders.webp" width="100%" alt="Four test designs drawn by the engine: a dark landing page, a poster, a second landing page and a music player">
</p>

<table>
  <tr>
    <td width="50%" valign="top"><strong>Layout.</strong><br />Blocks, inline text, floats, positioned boxes, flex, grid and subgrid, tables, columns, writing modes, right-to-left text.</td>
    <td width="50%" valign="top"><strong>Text.</strong><br />Fonts read directly: TrueType, CFF, variable, colour and web fonts, with shaping, ligatures and hyphenation.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><strong>Effects.</strong><br />Gradients, shadows, filters, <code>backdrop-filter</code>, masks, clip paths, blend modes, 2D and 3D transforms.</td>
    <td width="50%" valign="top"><strong>Pictures.</strong><br />SVG, inside a page or as an image. PNG, JPEG, WebP, GIF and AVIF, with their colour profiles.</td>
  </tr>
  <tr>
    <td width="50%" valign="top"><strong>Live editing.</strong><br />Changing a page in place: only what moved is laid out and painted again.</td>
    <td width="50%" valign="top"><strong>Not there.</strong><br />JavaScript, video, frames, printing. Still weak: breaking complex boxes across columns, and line breaking in Thai, Lao, Khmer and Burmese, which need dictionaries.</td>
  </tr>
</table>

<a id="close-to-chrome"></a>

<br />

<h2 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/heading-close-dark.webp">
    <img src="assets/readme/heading-close.webp" width="313" alt="Close to Chrome">
  </picture>
</h2>

<p align="center">
  <img src="assets/readme/compare.webp" width="100%" alt="Three pages drawn by Chrome 159, this engine, Blitz and Servo. This engine: 0 % of pixels differ on the three. Blitz: 5.8, 66 and 0.3 %. Servo: 12, 66 and 5.8 %.">
</p>

<p align="center">
  <img src="assets/readme/tests.webp" width="100%" alt="2,449 official tests never looked at while writing the engine: this engine 91.8 %, Servo 44.8 %, Blitz 43.7 %">
</p>

Measured on 26 December 2026 against Chromium 159 on Linux, with the same fonts:

| Test | Passed |
| --- | --- |
| Web Platform Tests, rendering | 16,972 of 17,431 (97.4 %) |
| Among them, tests never looked at while writing the engine | 2,247 of 2,449 (91.8 %) |
| Real pages with 0.2 % of different pixels or fewer | 54 of 56 |

What these numbers mean:

- The 17,431 tests are the rendering tests that need no JavaScript, video or frame, and that Chromium itself passes.
- A test passes when its page looks like its reference page, both drawn by the engine, **and** stays within 1 % of the pixels of
  Chromium's own picture. A blank page therefore never counts as a success.
- The second line is the fair one for pages the engine has never met.

<a id="next-to-other-engines"></a>

<br />

<h2 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/heading-next-dark.webp">
    <img src="assets/readme/heading-next.webp" width="392" alt="Next to other engines">
  </picture>
</h2>

<p align="center">
  <img src="assets/readme/race.webp" width="100%" alt="Our 12 test designs, from a cold start: this engine 0.7 s, Blitz 0.8 s, Servo 3.0 s, Chromium 3.3 s">
</p>

Measured on 26 December 2026 on Linux with this engine (commit 21709ce), its Rust version, Blitz 0.3.0-beta.8, Servo 0.9.0 and Chromium 159.
The 57 pages are the 40 official Bootstrap examples, two long web standards, 12 designs and 3 generated grids of our own.

| | In Rust | This engine | Blitz | Servo | Chromium |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pages with 0.2 % of different pixels or fewer from Chrome | 57 of 57 | 57 of 57 | 20 of 57 | 4 of 57 | the model |
| Bootstrap page, from a cold start to a PNG | 43 ms | 76 ms | 52 ms | 240 ms | 238 ms |
| Bootstrap page, engine already running | 16 ms | 18 ms | 22 ms | 103 ms | 19 ms |
| One of our designs, engine already running | 10 ms | 9 ms | 34 ms | 99 ms | 22 ms |
| Memory for a Bootstrap page | 62 MB | 45 MB | 50 MB | 262 MB | 184 MB |

It does not win everywhere. Very long pages are still its weak point, and the Rust version starts faster:

<p align="center">
  <img src="assets/readme/losses.webp" width="100%" alt="Where it loses. Drawing 51,000 elements: Rust 693 ms, Blood 742, Blitz 1,044, Chromium 591. Opening a Bootstrap page from cold: Blood 76 ms, Rust 43, Blitz 52, Chromium 238. Opening the ECMAScript 2016 standard: Rust 1,518 ms, Blood 2,438, Blitz 1,404, Chromium 1,409. Its memory: Rust 639 MB, Blood 1,009, Blitz 436, Chromium 443.">
</p>

<details>
<summary><strong>Every number on very large pages</strong></summary>

| | In Rust | This engine | Blitz | Chromium |
| --- | ---: | ---: | ---: | ---: |
| Change one colour among 51,000 elements | 19 ms | 2 ms | 30 ms | 5 ms |
| Change one text among 51,000 elements | 58 ms | 30 ms | 43 ms | 32 ms |
| A grid of 51,000 elements, engine already running | 693 ms | 742 ms | 1,044 ms | 591 ms |
| The ECMAScript 2016 standard, engine already running | 1,202 ms | 1,822 ms | 1,274 ms | 1,107 ms |
| The same standard, from a cold start to a PNG | 1,518 ms | 2,438 ms | 1,404 ms | 1,409 ms |
| The same standard, memory | 639 MB | 1,009 MB | 436 MB | 443 MB |

</details>

<details>
<summary><strong>On Windows</strong></summary>

On a Windows 11 PC (Intel Core Ultra 5 125H), the same day, with slightly older versions (Rust fdc0362, Blood 85087f3):

| | In Rust | This engine | Chromium |
| --- | ---: | ---: | ---: |
| Bootstrap page, from a cold start to a PNG | 60 ms | 87 ms | 370 ms |
| Bootstrap page, engine already running | 15 ms | 20 ms | 16 ms |
| One of our designs, engine already running | 12 ms | 9 ms | 17 ms |
| A grid of 51,000 elements, engine already running | 650 ms | 625 ms | 403 ms |
| Change one colour among 51,000 elements | 18 ms | 45 ms | 3 ms |

</details>

**How to read these numbers**

- Values are medians of three rounds. A gap under 20 % is noise.
- This compares drawing a page, not browsers: Chromium and Servo also carry JavaScript, network and video.
- This engine was built to match Chromium. Blitz and Servo were not, which favours it on the first line.
- This engine keeps decoded fonts and pictures between pages and Blitz does not, which favours it on our designs.
- Chromium's memory is read at rest, over all its processes; the others at their peak.
- The Linux machine has 4 cores and no graphics card. Servo is made for one.
- Windows Defender's real-time protection was off on the Windows PC. Cold starts may take longer with it.
- Speed on macOS is not measured.

<a id="use-it"></a>

<br />

<h2 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/readme/heading-use-dark.webp">
    <img src="assets/readme/heading-use.webp" width="137" alt="Use it">
  </picture>
</h2>

You need Blood 0.0.23.

```sh
blood build engine.shot.main -o blood-html-engine
./blood-html-engine shot page.html -o page.png --width 1280 --height 800
```

`--full` takes the whole height of the page. The tests run with `blood test engine`.

### In a program

The engine never touches the disk or the network: it says what it needs, and the caller brings the bytes.

```
let doc = engine.Doc.open(html, "", "file://page.html", 1280.0, 800.0)
doc.p.f.list = engine.files.system_fonts()
// `advance` returns the addresses still missing (style sheets, pictures, fonts), and nothing once the page is ready.
while true { let wanted = doc.advance()
    if wanted.len() == 0 { break }
    for url in wanted { let bytes = load(url)
        doc.provide(url, move bytes) } }
let surface = doc.paint(1.0, false, true)
```

`load` is yours. `engine/page.blood` and `engine/api.blood` hold the public side, and `engine/shot/main.blood` is a complete
example.

### In a browser

**[Try it](https://leyscore.github.io/blood-html-engine/)**: the engine draws the page, and you edit it live.

`engine/web` is the same engine as a WebAssembly module (4.9 MB, 2 MB compressed) that imports nothing. It needs wasm-ld, and
wasm-opt to be made smaller.

```sh
engine/web/build.sh engine.wasm
```

```js
import { load } from './page.js'
const engine = await load('engine.wasm')
const page = engine.open(html, { base: location.href, width: 1280, height: 800 })
page.font('sans', bytesOfAFont)   // a browser does not lend its own fonts
await page.ready()                // fetches the style sheets, pictures and fonts the page asks for
context.putImageData(page.paint(), 0, 0)
```

On 1 January 2027, in Chromium, 56 test pages gave the same pixels as the Linux build, one for one. Drawing took about three
times as long. It has not been tried in Firefox or Safari. `build.sh`
asks for 16 MB of stack: with the 1 MB that Blood gives, some pages with many boxes inside one another stop the module.

| Folder | What is in it |
| --- | --- |
| `engine/` | The engine |
| `engine/files/` | Finds the fonts installed on the computer (macOS, Linux, Windows) |
| `engine/shot/` | The command line |
| `engine/web/` | The WebAssembly module, and the JavaScript that calls it |
| `engine/bench/` | Measures how long a page or a change takes |

It is developed on Linux. Its 25,597 test pictures were compared with those made on Linux, with the same fonts. They were the same,
pixel for pixel, on a Windows 11 PC (build `85087f3`) and on a Mac mini M4 (an earlier build of the same day). The current build has
only been tried on Linux and, for one picture in six, with Wine: it has not been checked again on a real Windows PC or a Mac.

<br />

<p align="center">
  <a href="https://github.com/leyscore/kalka-engine"><img src="assets/readme/other.webp" width="100%" alt="The same engine, in Rust: starts faster, passes more tests."></a>
</p>

## Licence

[MIT](LICENSE). What comes from others is listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

First written for [Kalka](https://kalka.design). Nothing in it depends on Kalka: use it in any project.
