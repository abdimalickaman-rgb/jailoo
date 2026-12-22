# Make It Pop — 3D cartoon short (three.js)
    npm install && mkdir -p out && cp audio_src/*.mp3 out/
    python3 -m http.server 8765 &
    python3 audio.py split out/L.mp3 out/D.mp3   # vo.json: timings, lip-sync
    node sheet.mjs out/sheet .3 .5               # contact sheet + cues.json
    python3 audio.py mix                         # out/mix.wav
    node render.mjs 0 9999 out/video.mp4         # frames from..to
`lib.js` characters, `sets.js` locations, `film.js` shots/acting/captions, `script.json` lines.
