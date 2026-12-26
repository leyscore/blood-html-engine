# Kalka Engine, in Blood

An HTML and CSS display engine written from scratch in [Blood](https://github.com/anomalyco/blood).
Give it a page, it gives back pixels: no browser inside, no JavaScript, no C.

It is **experimental**. Kalka Engine also exists in Rust, in a repository of its own; this one shows how far
the same idea goes in a very young language.

## How close it is to Chromium

Measured on 26 December 2026 against Chromium 159 on Linux, with the same fonts:

| Test | Passed |
| --- | --- |
| Web Platform Tests, rendering | 16,872 of 17,431 (96.8 %) |
| Among them, tests never looked at while writing the engine | 2,228 of 2,449 (91.0 %) |
| Real pages with 0.2 % of different pixels or fewer | 54 of 56 |

What these numbers mean:

- The 17,431 tests are the rendering tests that need no JavaScript, video or frame, and that Chromium itself passes.
- A test passes when its page looks like its reference page, both drawn by the engine, **and** stays within 1 % of the pixels of
  Chromium's own picture. A blank page therefore never counts as a success.
- The second line is the fair one for pages the engine has never met.

## Next to other engines

Measured on 26 December 2026 with this engine (commit c91552c), its Rust version, Blitz 0.3.0-beta.8, Servo 0.9.0 and Chromium 159.
The 57 pages are the 40 official Bootstrap examples, two long web standards, 12 designs and 3 generated grids of our own.

| | Kalka, Rust | Kalka, Blood | Blitz | Servo | Chromium |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pages with 0.2 % of different pixels or fewer from Chrome | 57 of 57 | 57 of 57 | 20 of 57 | 4 of 57 | the model |
| Bootstrap page, from a cold start to a PNG | 45 ms | 80 ms | 54 ms | 231 ms | 228 ms |
| Bootstrap page, engine already running | 21 ms | 31 ms | 24 ms | 108 ms | 21 ms |
| One of our designs, engine already running | 12 ms | 10 ms | 35 ms | 101 ms | 22 ms |
| Memory for a Bootstrap page | 64 MB | 48 MB | 50 MB | 261 MB | 184 MB |

Where Kalka loses:

| | Kalka, Rust | Kalka, Blood | Blitz | Chromium |
| --- | ---: | ---: | ---: | ---: |
| Change one colour among 51,000 elements | 43 ms | 177 ms | 30 ms | 5 ms |
| Change one text among 51,000 elements | 63 ms | 176 ms | 52 ms | 34 ms |
| The ECMAScript 2016 standard, engine already running | 1,489 ms | 1,948 ms | 1,321 ms | 1,105 ms |
| The same standard, memory | 637 MB | 1,320 MB | 436 MB | 443 MB |
| Bootstrap's "pricing" page, engine already running | 61 ms | 46 ms | 32 ms | 24 ms |

How to read these numbers:

- Values are medians of three rounds. A gap under 20 % is noise.
- This compares drawing a page, not browsers: Chromium and Servo also carry JavaScript, network and video.
- Kalka was built to match Chromium. Blitz and Servo were not, which favours Kalka on the first line.
- Kalka keeps decoded fonts and pictures between pages and Blitz does not, which favours Kalka on our designs.
- Chromium's memory is read at rest, over all its processes; the others at their peak.
- One Linux machine with 4 cores and no graphics card. Servo is made for one. macOS and Windows are not measured.

## What it does

- Blocks, inline text, floats, positioned boxes, flex, grid and subgrid, tables, columns, writing modes, right-to-left text.
- Fonts read directly: TrueType, CFF, variable, colour and web fonts, with shaping, ligatures and hyphenation.
- Gradients, shadows, filters, `backdrop-filter`, masks, clip paths, blend modes, 2D and 3D transforms.
- SVG, inside a page or as an image. PNG, JPEG, WebP and GIF pictures.
- Changing a page in place: only what moved is laid out and painted again.

Not there: JavaScript, video, frames, printing. Still weak: breaking complex boxes across columns, and line breaking in Thai,
Lao, Khmer and Burmese, which need dictionaries.

## Try it

You need Blood 0.0.23.

```sh
blood build engine.shot.main -o kalka-engine
./kalka-engine shot page.html -o page.png --width 1280 --height 800
```

`--full` takes the whole height of the page. The tests run with `blood test engine`.

## Use it in a program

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

| Folder | What is in it |
| --- | --- |
| `engine/` | The engine |
| `engine/files/` | Finds the fonts installed on the computer (macOS, Linux, Windows) |
| `engine/shot/` | The command line |

It is developed and measured on Linux. macOS and Windows builds have not been measured yet.

## Licence

[MIT](LICENSE). What comes from others is listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
