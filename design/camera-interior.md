# The camera at home: the Diorama Stage

**Founder direction, December 25, 2026** (crosswalk task que5ib, [D-134](decisions.md#d-134--home-the-cottage-goes-in-the-garden)). Built the same day, and approved on her iPhone. The portrait lens, focus, films and stills came with the second pass ([D-136](decisions.md#d-136--a-portrait-studio-and-a-proper-camera)). She tried those on her iPhone the same day and liked the look, but wanted it to be easy for people who aren't camera enthusiasts, which is how Photo mode opens now ([D-137](decisions.md#d-137--photo-mode-sets-itself-up)). Nobody has timed them on a phone.

Outdoors the camera walks behind you round a planet. Indoors that would be all walls and the back of your own head. So when you go in, the planet camera lets go, and you're looking into a doll's house with its front taken away.

## Indoors

- **Where it can go.** Round to either side by up to 50°, and less near a side wall. Down to a cozy eye level, up to a high look over everything. It's always in front of the open side, so a wall never comes between you and the room.
- **How it follows.** There's a comfortable middle you can potter about in without the picture moving. Leave it and the camera glides after you, heavily, and never swings past.
- **A trembling finger does nothing.** The first 3 pixels of any drag are slack.
- **The house opens for you.** From low or middling heights the front is away and the roof is on. Tilt up high, or pinch all the way out, and the roof melts off. It comes back a little later than it went, so it can't flicker at the edge. In the loft the camera rides up with you and comes in on the beds.
- **Pinching** settles on Miniature Close-Up, Cozy Mid or Dollhouse Wide.
- **Hands.** On a touch screen the left half walks, with the stick or by tapping the floor. The right half looks. **Reset view** puts it all back.
- **Six bookmarks:** Hearth, Kitchen, Reading Desk, Companion Nook, Washroom, Loft. Double-tap the thing, or use the button when you're standing by it. Walk off, tap the button or double-tap again to pull back. Sitting down by the fire has a picture of its own, taken over the other chair, so your head isn't in front of the stove.
- **Bedtime** has two pictures: level with you while you sit on the edge of the bed, then from the foot of it, looking back to the pillow and the moon in the window (`SETTLING` and `BEDTIME` in `game/src/core/stage.js`, [D-135](decisions.md#d-135--a-lighter-cottage-a-clear-way-to-the-stairs-and-a-real-bedtime)).

## Outdoors

The planet camera walks as it always has. It has the same slack for a trembling finger, it's a little heavier to turn and pinch, and it keeps out of the cottage's walls and roof. When you come out of the purple door, it's waiting in the garden, looking back at you.

## The look of ordinary play

On all the time, indoors and out, since [D-138](decisions.md#d-138--the-better-look-is-the-game-itself). Nothing here is a choice, and nothing here needs Photo mode.

- **The lens** is 41°, and stands further back than the old 50° did, so whoever it's looking at stays the same size and what's behind them comes up close. If the cottage is in the way it widens until it fits. Trees don't count, because they step aside. Bedtime keeps 50°, since there's a beam behind the camera. The sum is `everyday` in `game/src/core/lens.js`.
- **The two of you.** Stand still and the picture moves slowly sideways to make room for the little one. Walk off and it lets go (`beside` in `game/src/core/game.js`).
- **Light on the doll.** A soft one from the front after dark (`FACE_LIGHT`) and a thin one along the edge at every hour (`EDGE`), both in `game/src/render/cloth.js`. They're numbers the doll's own cloths read, not extra lights.
- **Snow** has its own sky and sun (`SNOWY` in `game/src/core/sky.js`), and leaves the night alone.
- **Shade underfoot** is `game/src/render/underfoot.js`, and the haze is `air` in `game/src/render/playcanvas.js`. There's no haze indoors or from far above.
- **The fire.** In the evening the hearth's glow comes from the hearth and only reaches the rug and chairs. Away from it the light turns cooler (`uHearth` in `game/src/look/storybookRig.js`).

## Photo mode, in and out

**Photo** at the top opens it, already set up. There are four things on the screen: **Adjust**, the shutter, **Hide buttons** and **Done**. You can press the shutter and be happy.

- **It opens on the game just as it was** ([D-138](decisions.md#d-138--the-better-look-is-the-game-itself)). Same lens, same light, no film and no blur until you choose one. Turn Focus on and it starts with whoever's alone in the picture. Someone over the planet's horizon doesn't count. The rule is `setting` in `game/src/core/lens.js`.
- **Faces are lit after dark.** Your doll's deep felt used to sink into the dusk. From dusk on, a soft light comes from where the camera is, on the doll's own cloths and nothing else, just bright enough that the skin is the colour it is by day. Everyone else already had a light of their own. It's on in ordinary play too now.
- **Look here.** Tap yourself and the button appears. It turns you to face the camera, and turns you back. The little one stays where it was. Walking off lets go of it, and so does Done. A tip says so the first time.
- **Go inside** and **Go outside** are put away while you're taking pictures.

**Adjust** has everything else:

- **On the private host (2.5 A)**, Hold moment stops the scene while you turn or zoom. Release before you ask someone to look or set the timer. Tap a companion or resident to select them, then choose Look here in Adjust. This asks for a small head turn. Circle into view if you're behind them. Your own Look here stays where it was.
- **3 s timer** sets the tripod down and closes Adjust. Walk with the stick. The shutter becomes Cancel until it fires. A tripod you set yourself stays put.
- **Frame** starts at Screen, with no thread or mark. Choose Story (9:16), Square (1:1) or Wide (16:9). The shaded edges stay out of the JPEG. Honey, Starlight and the little corner mark are optional.
- **Tripod** holds the camera still while you walk, sit, climb and open doors.
- **Indoors,** one tap goes to Full Cutaway, Hearth, Loft or Low Miniature.
- **Portrait** swaps the everyday lens for a 32° one, so a face close to keeps its own shape. The camera doesn't move. It only turns, and never past the edges of the wide picture, so no wall can get in the way.
- **Focus** keeps you sharp and lets everything behind and in front go gently soft. Tap your hatchling, a neighbour, Button or anything else and the focus goes there. It follows whoever you tapped as they walk. While Focus is on, tapping doesn't send you anywhere. The Hearth and Loft angles start with the hearth or the loft sharp. From far back, as in Full Cutaway, the blur is kept up on purpose, so the house still looks like a dollhouse.
- **Little film** in Adjust on the private host records about six seconds. Compose the picture first. Tap someone to choose the centre of the turn outdoors, or use Hold moment to keep the scene still. Inside, the camera turns within the cottage’s open side. Reduce Motion keeps the view steady. Sound is off unless you include the garden mix. Play the preview here, then use Save or share where available, or Download. Close or leave the page to discard the preview.
- **Film** has four looks and one **Strength** slider, which goes to 70% when you choose a film. None is on when Photo mode opens. Hearthlight is honey and amber, and plainly warmer than Storybook. Starlight turns the shadows lavender and leaves the lamps warm. Stop-Motion Film is a little faded, with a very fine grain. At 0 the film's off.

And three things that are always so:

- **Hide buttons** takes everything off the picture. A small pale dot in the corner brings it back.
- **The light holds still on the tripod.** The game has no automatic brightness to lock. What changes outdoors is the hour, so on the tripod the sky and sun stay as they were, and catch up over a second and a half afterwards.
- **The round button takes a picture.** It's drawn again larger than the screen, then held up with **Save or share**.

**How big a picture is.** On iPhone and iPad, 2048 pixels on the long side at most. If the phone refuses, it tries 1536, then the screen's own size, then a plain copy of the screen. Everything borrowed for it is given back straight away. A computer may go to 3072.

**Outside Photo mode none of this runs.** The garden is drawn straight to the screen, with the same number of drawing calls as before.

## Look Closer: a portrait studio

- **Everybody fits.** The page measures who's on the rug, ears, wings, tail, hat and all, and stands back far enough that they fit whichever way they're turned. If they wave or stretch, it makes room. This works for every age, because it measures rather than being told.
- **Closer.** Pinch from all of them, to the face, to a few stitches. Close up, dragging up or down looks over the rest of them. The lens is the same 32°. The whole face stays sharp however near you go, and only the far edge of the rug goes soft. Mrs. Birdsong has a little extra room at the top when Button's on her hat.
- **Light** comes from the front left, low enough to catch fibres and stitches. The colours of the coats are the approved ones.
- **Two small round buttons.** One swaps parchment for indigo. It opens on whichever suits the hour. The other takes a four-by-five portrait without the page around it, with the rug going slightly soft behind.

## Where it lives

The camera is `game/src/core/stage.js`, where you can walk is `game/src/core/rooms.js`, and the drawing is `game/src/render/cottage.js`. Photo mode is `game/src/app/photo.js`. Its lens, films, focus and picture sizes, and Look Closer's framing, are `game/src/core/lens.js`, and `game/src/render/lens.js` draws them. Tests: `stage.test.js`, `rooms.test.js`, `cottage.test.js` and `lens.test.js`.
