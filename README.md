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

## Next to other engines

Measured on 26 December 2026 on Linux with this engine (commit 21709ce), its Rust version, Blitz 0.3.0-beta.8, Servo 0.9.0 and Chromium 159.
The 57 pages are the 40 official Bootstrap examples, two long web standards, 12 designs and 3 generated grids of our own.

| | Kalka, Rust | Kalka, Blood | Blitz | Servo | Chromium |
| --- | ---: | ---: | ---: | ---: | ---: |
| Pages with 0.2 % of different pixels or fewer from Chrome | 57 of 57 | 57 of 57 | 20 of 57 | 4 of 57 | the model |
| Bootstrap page, from a cold start to a PNG | 43 ms | 76 ms | 52 ms | 240 ms | 238 ms |
| Bootstrap page, engine already running | 16 ms | 18 ms | 22 ms | 103 ms | 19 ms |
| One of our designs, engine already running | 10 ms | 9 ms | 34 ms | 99 ms | 22 ms |
| Memory for a Bootstrap page | 62 MB | 45 MB | 50 MB | 262 MB | 184 MB |

Very large pages, where Kalka loses most often:

| | Kalka, Rust | Kalka, Blood | Blitz | Chromium |
| --- | ---: | ---: | ---: | ---: |
| Change one colour among 51,000 elements | 19 ms | 2 ms | 30 ms | 5 ms |
| Change one text among 51,000 elements | 58 ms | 30 ms | 43 ms | 32 ms |
| A grid of 51,000 elements, engine already running | 693 ms | 742 ms | 1,044 ms | 591 ms |
| The ECMAScript 2016 standard, engine already running | 1,202 ms | 1,822 ms | 1,274 ms | 1,107 ms |
| The same standard, from a cold start to a PNG | 1,518 ms | 2,438 ms | 1,404 ms | 1,409 ms |
| The same standard, memory | 639 MB | 1,009 MB | 436 MB | 443 MB |

On a Windows 11 PC (Intel Core Ultra 5 125H), the same day, with slightly older versions (Rust fdc0362, Blood 85087f3):

| | Kalka, Rust | Kalka, Blood | Chromium |
| --- | ---: | ---: | ---: |
| Bootstrap page, from a cold start to a PNG | 60 ms | 87 ms | 370 ms |
| Bootstrap page, engine already running | 15 ms | 20 ms | 16 ms |
| One of our designs, engine already running | 12 ms | 9 ms | 17 ms |
| A grid of 51,000 elements, engine already running | 650 ms | 625 ms | 403 ms |
| Change one colour among 51,000 elements | 18 ms | 45 ms | 3 ms |

How to read these numbers:

- Values are medians of three rounds. A gap under 20 % is noise.
- This compares drawing a page, not browsers: Chromium and Servo also carry JavaScript, network and video.
- Kalka was built to match Chromium. Blitz and Servo were not, which favours Kalka on the first line.
- Kalka keeps decoded fonts and pictures between pages and Blitz does not, which favours Kalka on our designs.
- Chromium's memory is read at rest, over all its processes; the others at their peak.
- The Linux machine has 4 cores and no graphics card. Servo is made for one.
- Windows Defender's real-time protection was off on the Windows PC. Cold starts may take longer with it.
- Speed on macOS is not measured.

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
