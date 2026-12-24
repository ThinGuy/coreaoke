# Obi startup animation

The shipped silent 14.5-second, 1280 x 720 H.264 background loop is built from
the original Obi One (OB01) expression artwork supplied for the project
and the unmodified [Ubuntu Core White Digital SVG](https://drive.google.com/file/d/1AnQeufr9FhCzzLl4-aqqQsEFQQM-RjUO/view)
from the Canonical public brand resources. Canonical and Ubuntu are
trademarks of Canonical Ltd. The orange lettering is separate artwork
for this community party application, not an official Canonical wordmark.

Render the source from the repository root with Node and an installed
FFmpeg that supports the librsvg decoder and H.264 encoding:

```sh
frames="$(mktemp -d)"
node artwork/intro/render.mjs "$frames"
ffmpeg -framerate 24 -i "$frames/%04d.svg" -c:v libx264 -crf 24 -preset fast -pix_fmt yuv420p -movflags +faststart -an coreaoke/static/video/bg-video.mp4
```

The receiver needs only the finished MP4; this does not change the snap's
runtime media dependencies.

The sequence starts with a rear-facing paint job and a visible Ethernet, USB,
HDMI and power panel. Obi notices the audience, covers his ports and makes a
hasty exit. He returns in a white stage suit beneath a bulb-lit OBI marquee.
The stage homage is an original illustration, not concert footage or audio.

## Dressing room

The built-in background picks an installed performer at random once per page
load. A fixed URL is used for the entire video request, so seeking/range
requests cannot accidentally change costumes. Custom event backgrounds remain
unchanged. All five videos are silent and work offline.

To preview a specific costume on the splash/player:

- `/splash?intro=elvobis` (white suit and bulb-lit marquee)
- `/splash?intro=gaga` (Lady ObOb, mirrored costume and angular glasses)
- `/splash?intro=mercury` (gold military jacket)
- `/splash?intro=stardust` (glam-rock stage and lightning graphic)
- `/splash?intro=powers` (blue velvet, ruffles and a mod stage, closing on the approved OBehave! artwork)

The same query parameter is supported on `/display` and the built-in player.
A missing or unknown costume falls back to an installed costume on page load.

Render a full variant (including the shared paint sequence) with the same
FFmpeg command above, passing the performer as the second renderer argument:

```sh
frames="$(mktemp -d)"
node artwork/intro/render.mjs "$frames" gaga
ffmpeg -framerate 24 -i "$frames/%04d.svg" -c:v libx264 -crf 24 -preset fast -pix_fmt yuv420p -movflags +faststart -an coreaoke/static/video/bg-video-gaga.mp4
```

Repeat with `mercury`, `stardust` or `powers` for the other three files. The optional
`--stage-only` argument renders only the final 4.5 seconds for quick artwork
review. The performer artwork is a lighthearted original mascot homage; no
artist recordings, clips, or music are included.

### Verification

- Open each of the five explicit preview URLs and let the intro loop.
- Reload `/splash` without a query and confirm different costumes are chosen.
- Confirm a custom background is unchanged, and a missing alternate file
  falls back without breaking playback.
- Start a song and confirm the intro pauses normally; test the same behavior
  on a muted mirror display.
