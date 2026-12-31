# Garden Walk — standalone HTML / CSS / JavaScript

An original interactive 3D garden experience inspired by the broad story structure of the public CodeSmash Garden Walk template. It is not the original site's source code or a pixel-perfect copy.

## Run it

Three.js uses ES modules, so do not open `index.html` with `file://`.

### Option A — VS Code Live Server
1. Open this `garden-walk` folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

### Option B — Python local server (Mac)
In Terminal, `cd` into this folder and run:

```bash
python3 -m http.server 5500
```

Then open <http://localhost:5500>.

## Controls

- Click **Walk a little further** once to move the view through the open gate; the couple stays still.
- Walk: drag the joystick (bottom left), or use WASD / arrow keys
- Story chapters advance only after you walk with the joystick or keyboard.
- Zoom a photo: stand near its frame, then tap the frame or the **View** button
- Zoom out: tap the empty area around the photo, or ×
- Look around: drag on the garden

## Included interactions

- 3D garden with a natural gradient night sky, textured moon and varied stars by default; a weather toggle switches to daytime
- Expressive blue-suited boy and red-dress girl, with a flower-lit 2026 finale that reveals as you approach
- Opening gate with a drifting petal shower spread across the garden through the finale
- Chapter-by-chapter story
- Photo drawer supporting up to 12 local images
- Hug, dance, fireworks and lakeside activity buttons available as soon as you enter the garden
- Nightfall finale and personalised letter
- Responsive overlay UI and the Rathinamo track, started or paused with the sound button
- Optional GLB character model loading hook

## Add realistic animated characters

The built-in couple is a procedural stand-in so the experience runs without downloading copyrighted model assets. For realistic humans:

1. Obtain a rigged couple model in `.glb` format with animation clips (idle, walk, hug, dance) from a source whose licence permits your use. Mixamo-compatible rigs are one possible workflow.
2. Put the model at `assets/models/couple.glb`.
3. In `app.js`, change `characterModel: null` to:

```js
characterModel: {
  url: 'assets/models/couple.glb',
  scale: 1,
  position: [0, 0, 0]
}
```

4. Check the clip names in the model. The code searches animation names containing `idle`, `walk`, `hug`, or `dance`. If your model uses different names, change the `playClip()` calls or add a name mapping.

A model with two separate characters or a single rigged couple is fine, but the supplied GLB must include the animation clips you want. The code cannot invent realistic skeletal motion if those clips are absent.

## Personalise it

At the top of `app.js`, edit `CONFIG`:

```js
const CONFIG = {
  recipient: 'Meera',
  from: 'Gowtham ♡',
  letter: 'Write your own message here...',
  year: 2026,
  characterModel: null
};
```

The year is set to 2026. The recipient/from/letter text is local to your project.

## Add background music

Place an audio file you have permission to use at `assets/audio/ambience.mp3`. Press the music button after the page loads; browsers require a user gesture before playing audio.

## Photos

The 12 supplied photos are bundled in `assets/photos/` and preloaded into labelled January–December 3D frames. To replace a month, overwrite its matching image file (for example, `01-january.jpg`). The photo drawer shows all month thumbnails. The optional upload control can add extra photos only if there is room.

## Notes

- Internet is required for the CDN libraries and Google Fonts.
- The WebGL experience is more performant on a modern desktop or phone. If bloom is too heavy on a device, remove `UnrealBloomPass` from `app.js`.
- The weather toggle crossfades between daytime and a moonlit night sky, and the finale returns to night. A more advanced version can add a physically-based sky, animated water shader, detailed character choreography and spatial audio.
