# New Year interview: 3D cartoon over an original voice track (three.js)
    npm install && mkdir -p out && python3 -m http.server 8765 &
    python3 env.py voice.wav                 # env.json: lip-sync (voice track is not in the repo)
    node at.mjs out/sheet.jpg .4 6 1,3,4.3   # stills at given seconds
    node render.mjs 0 9999 out/video.mp4     # frames from..to, 30 fps, then mux the voice track
