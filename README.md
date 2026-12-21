# Luminara Socket.IO Stage & iPad Controller

## Quick Start
1. Extract `luminara_stage.zip`.
2. Open a terminal in `luminara_stage` and run:
   ```bash
   npm install
   npm start
   ```
3. On the big screen computer, open `http://localhost:3000/stage.html` and tap **Tap Once to Arm Big Screen Audio/Video**.
4. On the iPad (same Wi-Fi/LAN), open `http://<COMPUTER-LOCAL-IP>:3000/controller.html`.
5. Tap **Launch Sequence on Big Screen** to play **Cover → Marvel Intro → Halt at Thank You** with mirrored state updates.

## Swapping In Your Exported Videos
Place your rendered MP4 files in `public/media/` (`cover.mp4`, `intro.mp4`) and swap the `<img>` tags in `public/stage.html` for `<video muted playsinline>` elements if desired.
