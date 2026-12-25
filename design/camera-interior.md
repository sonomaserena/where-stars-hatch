# The camera at home: the Diorama Stage

**Founder direction, December 25, 2026** (crosswalk task que5ib, [D-134](decisions.md#d-134--home-the-cottage-goes-in-the-garden)). Built the same day. Serena hasn't tried it on her phone yet, and nobody has timed it on one.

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

## Photo mode, in and out

**Photo** at the top opens it.

- **Tripod** holds the camera still while you walk, sit, climb and open doors.
- **Clear the screen** takes every button off the picture. A small pale dot in the corner brings them back.
- **Indoors,** one tap goes to Full Cutaway, Hearth, Loft or Low Miniature.

## Saved for a second pass

Tilt-shift and close-up blur, and film looks. Serena wants this first pass running well on iPhone and iPad before either begins.

## Where it lives

The camera is `game/src/core/stage.js`, where you can walk is `game/src/core/rooms.js`, and the drawing is `game/src/render/cottage.js`. Tests: `stage.test.js`, `rooms.test.js` and `cottage.test.js`.
