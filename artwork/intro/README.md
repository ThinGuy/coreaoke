# Obi startup animation

The shipped silent 14.5-second, 1280 x 720 H.264 background loop is built from
the original Obi One (OB01) expression artwork supplied by Craig Bender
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
