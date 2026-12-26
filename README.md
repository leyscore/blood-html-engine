# Kalka Engine, in Blood

An HTML and CSS display engine written from scratch in [Blood](https://github.com/anomalyco/blood).
Give it a page, it gives back pixels: no browser inside, no JavaScript, no C.

It is **experimental**. Kalka Engine also exists in Rust, in a repository of its own; this one shows how far
the same idea goes in a very young language.

## How close it is to Chromium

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

## What it does

- Blocks, inline text, floats, positioned boxes, flex, grid and subgrid, tables, columns, writing modes, right-to-left text.
- Fonts read directly: TrueType, CFF, variable, colour and web fonts, with shaping, ligatures and hyphenation.
- Gradients, shadows, filters, `backdrop-filter`, masks, clip paths, blend modes, 2D and 3D transforms.
- SVG, inside a page or as an image. PNG, JPEG, WebP, GIF and AVIF pictures, with their colour profiles.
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
| `engine/bench/` | Measures how long a page or a change takes |

It is developed on Linux. Its 25,597 test pictures were compared with those made on Linux, with the same fonts. They were the same,
pixel for pixel, on a Windows 11 PC (build `85087f3`) and on a Mac mini M4 (an earlier build of the same day). The current build has
only been tried on Linux and, for one picture in six, with Wine: it has not been checked again on a real Windows PC or a Mac.

## Licence

[MIT](LICENSE). What comes from others is listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
