# Milestone plan

Source: the repository’s GitHub milestone issues. Complete each milestone’s acceptance checks with unit tests and browser interaction before advancing.

Milestones 0–15 are implemented. Physical tablet verification is deferred at the user’s request. Automated browser validation runs through headless `npm run test:e2e` and GitHub Actions. See `docs/local-playwright.md`.

## Milestone 6 — Hole snapping with green rings

[Source issue](https://github.com/rvnd/BASISCad/issues/7)

Goal: holes line up without fiddly dragging.

Steps:

- [x] When a dragged piece brings one of its holes near a hole on another piece, snap the pieces so the holes align exactly.
- [x] Show a green ring on every aligned hole — including holes on pieces that are not selected — and update the rings live as pieces move.
- [x] Add a Snap holes on/off toggle, and let holding Alt move a piece freely with snapping paused.
- [x] Use the final tolerance from the spec: holes within 2 mm of aligning count as aligned.

Done when: sliding a girder near another snaps the holes together, green rings appear on all aligned holes at once, and Alt-drag moves the piece past them without snapping.

Verification: 146 unit tests, 15 local Chrome browser tests, typecheck, lint, formatting, and production build passed. Direct website check confirmed six green rings on upright girders after a snapping drag. Library metadata is checked against all 17 actual STL bores.

## Milestone 7 — Pieces cannot occupy the same space

[Source issue](https://github.com/rvnd/BASISCad/issues/8)

Goal: pieces behave like physical pieces — they touch, slide, and stack, but never overlap or sink.

Steps:

- [x] Block a drag that would push a piece inside another piece. Faces may touch; volumes may not overlap.
- [x] Let a dragged piece slide along the contour of the piece it meets.
- [x] Make a piece dragged against another climb the near wall, travel across the top, and come down the far wall to the workplane if the drag continues.
- [x] Block any rotation that would make a piece overlap another piece.
- [x] Clamp every move and rotation so no part of a piece goes below the workplane.

Done when: you cannot push one girder through another, you can drag a piece up and over a placed piece in one motion, and no rotation can bury a piece under the workplane.

Verification: 157 unit tests, static checks, and production build passed. All 17 application browser cases were verified: 16 passed in the full run, then the updated Center Project regression passed separately. The long drag uses a 60-second CI budget and fewer input events; the swept checks still cover the intervening travel. A further browser regression checks pointer coordinates during frame capture. Relay tabs retain Chrome’s native pixel ratio to prevent doubled input coordinates. Direct website checks confirmed climbing, crossing, descending to height zero, and resting on the actual 3.175 mm girder thickness; the side view was inspected. Numerical collision tolerance: 0.00001 mm. No new runtime dependency is required.

## Milestone 8 — Connect: pick two holes to join two pieces

[Source issue](https://github.com/rvnd/BASISCad/issues/9)

Goal: the easiest possible way to join pieces — pick a hole, pick another hole, done. This feature needed the most fixes in the prototype, so build it in this order and test each step.

Steps:

- [x] Add a Connect control at the top of the screen. First click picks a hole on the piece to move; second click picks the hole it should join.
- [x] Show a marker for every hole while Connect is active — including holes that already hold a screw and holes on locked pieces — and spread overlapping markers apart so each one can be picked. Hovering a marker names its piece and hole number.
- [x] Keep the markers small, with thin outlines, so neighbouring holes stay separately clickable.
- [x] Show one marker per group of already-aligned holes, not one per piece, so a stack does not become a pile of markers.
- [x] On the second click, move only the piece that is not already attached to anything. An existing assembly stays where it is. A piece that is grouped but not screwed down still counts as unattached and can move on its own.
- [x] Place the first-picked piece in front of the second, from the current camera view.
- [x] Try more than one angle and orientation when the first attempt does not line the holes up, and try the next clear layer when a neighbouring piece blocks the first position.
- [x] Add Connection options for hard cases: Try either side, Try more angles, Allow moving the connected assembly, Retry the same holes, and Try best fit, which turns on all of them.
- [x] Keep collisions and the workplane floor in force throughout — an impossible overlap is still refused, with no instruction text box left on screen.
- [x] Make the whole connection a single undo step.

Done when: you can connect any two holes you pick — including a hole next to an existing screw, and a second connection on a piece that is already screwed to a third piece by swinging it around that screw — without moving the assembly it is joining.

Verification: 182 unit tests, all 22 local Chrome browser tests, formatting, lint, typecheck, and production build passed. Browser flows cover a paired screw with one-step undo/redo, adjacent screws and saved connections, failed picks and retries, and a 90° hinge connection onto a locked assembly without moving its existing pieces or fasteners. Geometry tests cover upright and mixed orientations, blocked layers, floor rejection, and rigid movement of an assembly only when explicitly enabled. Direct website use confirmed camera-side placement, visible head/nut clearance, and rejection of an unpaired hole. Milestone 9 adds automatic alignment prompts and the dedicated fastener picker.

## Milestone 9 — Screws and nuts, automatic

[Source issue](https://github.com/rvnd/BASISCad/issues/11)

Goal: when holes line up, fastening them takes one "Yes" and nothing else.

Steps:

- [x] When holes align, ask only "Add screw and nut?" with Yes and Not now. Never ask the user to choose a screw length.
- [x] Choose the length automatically from the number of layers in the stack: 3/8 inch for 2 layers, 1/2 inch for 3 or 4 layers.
- [x] Always add the nut with the screw. Screw and nut are one unit when moved, saved, printed, or deleted, and the nut is clearly visible.
- [x] Add the second way in: a Screw + Nut icon above the trash can. Tapping it, then tapping a hole, adds the fastener there. Show a large clickable "+" marker over each empty aligned hole so the target is not a tiny 3D hole.
- [x] Let a screw be added in a hole directly beside a hole that already has one, and keep doing so for several neighbouring holes.
- [x] Adjust the stacked pieces automatically for screw and nut clearance while keeping the holes aligned, and if clearance still fails, let the user's Yes override the clearance check and place the screw anyway.
- [x] Prevent a second screw in a hole that already has one.
- [x] Let the user remove a fastener like any other piece: click the screw head or nut to highlight it, then click the trash can. The pieces stay in place.
- [x] Store each screw's connection — which holes, on which pieces — as part of the design, so later milestones can rely on it.

Spec: #6-32 zinc-plated steel screw and nut, always as a pair.

Done when: two stacked girders take a 3/8 inch screw with one Yes, three stacked pieces take a 1/2 inch screw with no extra question, screws can sit in adjacent holes, and deleting a screw leaves both pieces exactly where they were.

Verification: 188 unit tests, formatting, lint, typecheck, and production build passed. All 12 relevant local browser cases were verified: ten passed in the initial run, then the repaired history replay and head/nut deletion cases passed in a focused run. Checks cover automatic 2/3/4-layer lengths, adjacent units, saved joints, large targets at a distant view, deletion without stock movement, snapping prompts, and Alt/toggle bypass. A raycast regression excludes decorative outlines and hidden selection boxes from piece picking. Clearance overrides are stored with hardware; stock/stock collisions and the floor remain mandatory, including locked stacks. Direct website use added a neighbouring pair, selected its nut in Front view, and deleted it with both girders exactly unchanged. All 25 browser checks passed in CI run 42790059188.

## Milestone 10 — Group, lock, and hinge at a screw

[Source issue](https://github.com/rvnd/BASISCad/issues/12)

Goal: assemblies move as one, stay put when locked, and swing where they are meant to swing.

Steps:

- [x] Add small Group, Ungroup, and Lock/Unlock icons at the top of the screen, the same size as each other, enabled only when the selection makes them usable.
- [x] Grouped pieces move together. A selected group can be rotated with the rings, the +/- controls, or a typed angle, turning all its pieces and screws together around the group's centre.
- [x] Locked pieces cannot be moved or rotated until unlocked.
- [x] After a piece is joined by a single screw, add Swing / Hinge at that screw: select the piece, drag it or type an exact angle, and it rotates around the screw while the screw and the other piece stay fixed.
- [x] Two screws between the same two pieces stop the swinging — the joint is fixed.
- [x] Remove any older Selected Piece and In This Design panels once these top icons exist; they duplicate the same job.

Done when: a two-girder cross can be grouped and rotated as one, locked so it will not move, then unlocked, and a singly-screwed piece swings around its screw to a typed angle while a doubly-screwed one does not move.

Verification: 196 unit tests and all 29 Chromium browser checks passed in CI run 42791978993. Local checks verified group transforms, lock/unlock, ungrouping, typed and dragged hinges, and fixed two-screw joints. The local relay intermittently stalled during screenshots; the save/reopen case passed in native CI and direct website use confirmed an exact round trip. Direct website use also rotated a screwed cross with its curved Y handle, checked the matching angle badge, and confirmed that swinging one piece leaves its partner and hardware unchanged.

## Milestone 11 — Blueprint labels

[Source issue](https://github.com/rvnd/BASISCad/issues/13)

Goal: a design can be read like a blueprint, with names or measurements on the pieces.

Steps:

- [x] Add a Labels section, starting collapsed so it leaves room for the shapes panel. Collapsing it hides the controls, not the labels already on the design.
- [x] Offer three modes: Off, Piece Names, and Measurements.
- [x] Piece Names shows each piece's library name as plain text joined to the piece by a thin leader line.
- [x] Measurements shows each piece's X, Y, and Z size in millimetres as dimension lines with extension lines and arrowheads.
- [x] Add Enable Move labels: labels can be dragged to a clearer spot without moving the piece, each label can be shown or hidden individually, positions are saved with the design, and there is a way to reset them. Put a small "i" icon beside it that explains exactly that.
- [x] Labels follow their pieces when pieces move, and labels appear in printouts (Milestone 12).

Done when: switching to Piece Names labels every piece with a leader line, switching to Measurements shows dimension lines in millimetres, and a dragged label stays where it was left after saving and reopening.

Verification: 202 unit tests and all 32 Chromium browser checks passed in CI run 42794019057. Local browser tests cover dragged name labels without stock movement, individual visibility, all-axis dimensions, reset, follow-on piece edits, collapsed controls, and exact save/reopen. A geometry regression and real browser rectangle check prevent overlapping dimension text on a screwed cross. Direct website use confirmed readable names and dimension leaders, three labels for a hidden piece disappearing together, saved offsets and mode, and labels remaining visible while controls are collapsed.

## Milestone 12 — Print: design page and budget page

[Source issue](https://github.com/rvnd/BASISCad/issues/14)

Goal: printing produces the two classroom pages from the prototype, and nothing else.

Steps:

- [x] Print Design first asks which view to print: Top, Front, Side, or 3D.
- [x] Page 1 is the design only, with the design name, date, view, and overall size. The chevrons and BASIScad name sit at the top left.
- [x] Page 2 is the budget, with the same chevrons and name at the top left, in three parts: Materials Needed, Materials Cost, and a blank Evaluation section for the student or teacher to write in.
- [x] Fill Materials Needed and Materials Cost automatically from the design: quantity of each piece used, its hole count, and its cost at $1 per hole, with totals for pieces and cost.
- [x] Pieces print with their black outlines, and labels print in the mode chosen in Milestone 11.
- [x] Check the real print preview for both pages before calling this done — the prototype's two-page output was never visually verified.

Done when: a design using two 1x4 girders and one 1x6 girder prints a design page with name, date, view, and size, and a budget page totalling 3 pieces and $14.

Verification: 205 unit tests and all 33 Chromium browser checks passed in CI run 42796204352. The browser flow checks view selection, printed labels, both branded pages, blank evaluation space, exact stock preservation, and the required three-piece $14 budget. Native CI also requires exactly two pages in its generated PDF and retains that proof as an artifact. Direct website use checked all four views; local Chrome generated a tagged two-page A4 PDF, and both pages were rendered with Poppler and visually inspected. Name, date, view, size, black outlines, labels, materials, and totals are present with no clipped content. Unknown imported hole counts and hardware prices are kept explicit rather than guessed.

## Milestone 13 — First-use guide and header tidy-up

[Source issue](https://github.com/rvnd/BASISCad/issues/15)

Goal: a new student can learn the basics in the app, and the screen carries no leftover clutter.

Steps:

- [x] Add a short first-use guide that walks through adding, moving, rotating, connecting, screwing, and saving a piece, shown on first use and available again from Help.
- [x] Make Help actually open that guide, and make Settings open a real panel or remove the button. Both were dead buttons in the prototype — whichever you keep must work.
- [x] Remove the "Recovered: Untitled Design" text and any "Drag a piece to move…" hint box from the header.
- [x] Add a comment tool only if the class needs it, and if you add it, make sure Cancel and Escape fully leave comment mode. In the prototype the mode stuck in the header after cancelling.
- [x] Walk the whole header at the end: every button either works or is gone.

Done when: a first-time user can follow the guide to build and save a two-piece design unaided, and clicking every header button in turn does something visible.

Verification: 207 unit tests and all 34 Chromium browser checks passed in CI run 42798352168. The local Chrome guide flow and direct website use built, moved, rotated, connected, fastened, saved, and reopened two girders. Dismissal persists, Help starts the guide again, Back works, and Escape closes it. The guide was visually inspected beside the workplane. Header rename, Undo/Redo, Lock/Unlock, connection options, Save, Open, New, Manage, Print, and Help were exercised; grouping and ungrouping remain covered by the assembly tests. Settings and comment tools are absent, and the obsolete milestone status badge is removed.

## Milestone 14 — Tablet two-hand controls

Physical tablet verification is deferred at the user’s request. Implement and verify touch emulation; retain the hardware check as deferred.

[Source issue](https://github.com/rvnd/BASISCad/issues/16)

Goal: on a tablet, one hand chooses the axis and the other hand drags.

Steps:

- [x] Detect a tablet and show the tablet controls only there. Computer controls stay exactly as they are.
- [x] Add Move X, Move Y, Move Z and Rotate X, Rotate Y, Rotate Z buttons at the bottom left of the screen.
- [x] Holding one of those buttons with the left hand while dragging on the workplane with the right hand moves or rotates the selected piece on that axis only, including a full 180° rotation.
- [x] Keep Undo and Redo reachable in tablet mode.
- [ ] Test on a real tablet, not only a simulated touch screen — **deferred at the user’s request**.

Done when: on a tablet, holding Rotate Z and dragging turns a piece 180°, and the same screen on a computer shows none of the tablet buttons.

Verification: 210 unit tests and all 36 Chromium browser checks passed in CI run 42799909272. Local Chrome and native CI use two actual touch points to hold an axis and drag the workplane. Checks cover a full 180° Z rotation, all six controls, independent X/Y/Z movement, stopping when the held finger lifts, one-step Undo/Redo, locked controls, and absence on desktop. Camera projection and end-on movement are unit tested. Direct website use reproduced the turn and exact Undo, and the guide and controls were visually inspected without overlap. Touch emulation was removed afterward and desktop controls restored. The physical tablet check remains deferred at the user’s request.

## Milestone 15 — Test menu and gravity

[Source issue](https://github.com/rvnd/BASISCad/issues/17)

Goal: a structure can be tested under gravity and falls the way a real one would — apart, not straight down as one block.

Steps:

- [x] Add a Test icon at the top of the screen, exactly the same size as the Group, Ungroup, and Lock icons beside it, opening a dropdown of tests.
- [x] Build the physics on a rigid-body engine (Rapier, running in the browser as WebAssembly, is the planned choice), with one body per independent piece, compound bodies for fixed screwed assemblies, and collisions that stop pieces passing through each other.
- [x] Add Gravity as the first test, with a slider for gravity strength and named presets so the amount means something: Moon, Mars, and Earth.
- [x] Unsupported pieces must tip, tumble, slide, and separate. A structure with nothing under it does not sink straight down intact, and the test must not shake like an earthquake.
- [x] Treat firmly tightened screwed joints, using the connections stored in Milestone 9, as one rigid assembly that moves together. A screw must never be left behind or drift out of its holes during a test.
- [x] A single-screw joint may still hinge under load; grouping alone, without a screw, holds nothing together.
- [x] Use the frozen material assumption — Bambu PLA Basic at 15% infill with firmly tightened #6-32 screws — for piece weights.
- [x] During and after a test, let the user orbit and zoom to inspect the result, and add Pause to inspect, Resume, and Reset design, where Reset restores the design exactly as it was before the test.
- [x] Say plainly in the test panel what the test does not do: it shows falling and support, and does not predict bending or breaking. Breaking loads are not calibrated — the published filament strength figures are for 100% infill test pieces, not 15% infill parts.

Done when: an unsupported tower falls apart into separate pieces, a screwed cross stays together and keeps its screws in their holes, and Reset returns both to their pre-test positions.

Verification: Rapier 0.12.0 is pinned from the local cache. The 239 unit tests and 53 local Chromium cases passed, including analytical free fall, stable support, bores, hinge anchors, exact data/scene restoration and worker cleanup. See `docs/gravity.md` for collider and mass assumptions, benchmark commands, and the slower playback of large raised designs. Physics poses remain transient. Physical tablet verification remains deferred.

## Milestone 16 — Test: high winds

[Source issue](https://github.com/rvnd/BASISCad/issues/18)

Goal: wind from a chosen direction at a chosen speed pushes on a design.

Steps:

- [ ] Add High Winds to the Test dropdown, reusing the pause, inspect, orbit, and reset behaviour from Milestone 15.
- [ ] Let the user set wind speed from 0 to 150 mph and choose a wind direction, and adjust both while the test is running.
- [ ] Show an arrow on screen for the wind direction, and apply the wind when the user clicks Apply wind.
- [ ] Keep the camera on the design if it is blown across the workplane. In the prototype an 80 mph test blew the design off screen and only Reset brought it back — follow it or frame it, do not lose it.
- [ ] Once a piece is knocked over, it settles. Wind must not keep building turning force that leaves fallen pieces twirling.
- [ ] Label the wind loads as approximate in the panel.

Done when: a tower stands in a light wind, topples in a strong one from the chosen direction, stays in view the whole time, and its pieces come to rest instead of spinning.

## Milestone 17 — Test: weights

[Source issue](https://github.com/rvnd/BASISCad/issues/19)

Goal: a load can be placed where the student chooses, in set amounts.

Steps:

- [ ] Add Weights to the Test dropdown, reusing pause, inspect, and reset.
- [ ] Let the user click a surface location on the design to choose where the weight sits.
- [ ] Let the user change the amount in 100 g increments, then click Apply weights.
- [ ] Allow more than one load location in the same test, and show a downward arrow at each one.
- [ ] Keep the same honesty note as gravity: this applies a load and shows support and tipping; it does not simulate bending or breaking.

Done when: 500 g placed on a bridge's centre and 300 g on one end both appear as arrows, the design reacts to them, and Reset removes them.

## Milestone 18 — Test: ping pong ball

[Source issue](https://github.com/rvnd/BASISCad/issues/20)

Goal: drop a ping pong ball on a design and watch where it actually goes.

Steps:

- [ ] Add Ping Pong Ball to the Test dropdown, reusing pause, inspect, and reset.
- [ ] Let the user pick a location and a release height, then click Release ball.
- [ ] The ball falls, bounces, and rolls against the pieces using the same collision rules as the other tests, and leaves a red trail showing its path.
- [ ] Keep the trail believable for the chosen height — a ball released from 50 mm should not arc far above 50 mm.
- [ ] After placing the ball, let the user adjust it before releasing again: X, Y, and Z fields, +/- 1 mm buttons, and a Move ball option to pick a new location.

Done when: a ball released above a ramp rolls down it leaving a red trail, and nudging its start 10 mm sideways and releasing again produces a visibly different path.

## Milestone 19 — Hardening: fix the prototype's known weak spots

[Source issue](https://github.com/rvnd/BASISCad/issues/21)

Goal: the standalone version is steadier than the prototype it replaces, and ready to hand to a class.

Steps:

- [x] Verify that Help, the camera-views dropdown, Manage Projects deletion, and recovery of design names work. Settings and comment mode were removed during the rebuild.
- [ ] Verify that the wind test keeps the design in view once Milestone 16 is implemented.
- [x] Confirm there is still no resize or scale control, by design — pieces keep their real printed size, as in the prototype. If a class asks for resizing, that is a new milestone, not a quiet addition.
- [x] Build a reference design with all 17 stock types, four screw/nut pairs, a group, and a hinge. Run the published backup through the gravity engine and verify that the joint geometry and design data are preserved.
- [ ] Run wind, weights, and ping pong ball on the reference design as those tests become available.
- [x] Print the reference design and check both printed pages against Milestone 12. See `docs/classroom-readiness.md` and `docs/verification.md`.
- [x] Test editing and refresh on a computer and with emulated tablet touch.
- [ ] Verify the full flow on a physical tablet. The hardware check is deferred.
- [x] Measure editing and memory use with up to 100 items on the 1,000 × 1,000 mm workplane. See `docs/performance.md` for the browser measurements and `docs/gravity.md` for active simulation limits.
- [ ] Write a one-page note in the repo listing what the tests can and cannot tell a student, using the wording from Milestones 15 to 18.

Done when: the reference design builds, saves, reopens, prints, and passes all four tests on both a computer and a tablet, with no dead button anywhere in the app.
