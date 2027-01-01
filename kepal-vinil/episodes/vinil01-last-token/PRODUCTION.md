# The Last Token — production notes (Kepal Vinil 3.0.0 RC1)

Episode ID: `vinil01-last-token` · Output name: `vinil01lasttoken`
Cast: hero = Milo, small vinyl courier (satchel + strap authored in set);
benteng = Bruno, much larger arcade guardian (keys + badge authored in set).
Sister outside the rainy window (yellow raincoat, hood, twin buns) and three
background players (backwards cap / afro + shades / ponytail + skirt) are all
authored in set.js with distinct silhouettes, hair, clothes and gestures.

## Story choice
Three conflicts considered: (1) token snatch at the claw machine — chosen,
because the goal object, the sister and the prize stay visible all episode;
(2) rooftop sign duel — rejected, prize/sister leave frame; (3) flooded
basement duel — rejected, claw payoff cannot be shown. Milo loses the direct
fight (guard broken beat 9, thrown into the gumball machine beat 11), then
changes strategy: spilled gumballs, wet puddle, neon cable, toppled
scoreboard, fake token reflection, claw lever. Permanent changes: cracked
gumball globe + spilled candy, flickering cabinet screen, swinging neon
cable, toppled scoreboard, flown counter bell, token in slot, plush dropped.

Geography / blocking test: entrance puddle + sister window (left) → cabinet
row + gumball machine (middle) → claw machine + token counter (right).
Retreat lane runs along the cabinets; support surfaces are the puddle,
gumball scatter, counter and fallen scoreboard. Moving this duel to another
place breaks the token, reflection, lever and plush beats, so blocking is
place-specific. Three depth layers: foreground counter/cabinet silhouettes
and hanging lamps; midground fighters, gumball machine, cabinets, players;
background rainy door/window, streetlamp, passing car, buildings, rain.

## Dialogue (full English, short, natural)
1. Milo: "One token. One try." (opening, sister at window)
2. Bruno: "That prize is mine, kid." (token snatch)
3. Milo: "Hey, that's hers!" (first knockdown)
4. Milo: "Okay. New plan." (gumball strategy turn, beat 14)
5. Milo: "Look — another token!" (reflection feint, beat 29)
6. Bruno: "Give it back." (arm catch at slot, beat 33)
7. Sister: "You did it!" (plush drops, finish)
8. Milo: "Told you. One try." (finish hold)

## Audio plan (coordinator decision: option 2)
`requiredAudio: ["muse", "sfx"]`, no bed (ambience inside sfx.wav, avoids
bed-license gate). muse.wav = Phonon dialogue (record exact hero/rival
presets here when generated; they become the channel voices). sfx.wav =
self-synthesized rain/neon/cabinet ambience + story foley + whoosh/impact
for EVERY hit synced to plan.json hits[].f (sample f*2000 @48kHz), because
an external sfx track disables the procedural impacts. Both WAVs exactly
n/24 seconds, 48kHz stereo, never longer than the timeline. No ElevenLabs.
Subs are added from exact plan frames before board/draft so the review hash
covers final audio + captions.

## Budget log (local production invocations for this ID)
Limit: 18 invocations, 7 full draft/preview, 3600s CLI cumulative.
- Authoring only so far: 0 invocations, 0 draft/preview, 0s CLI.
- Next, in order: draft plan → subs + audio synthesis → draft board →
  inspect board JPGs by eye → draft → review → master plan (preflight).

## Render handoff (do not dispatch from here)
Master 1080x1920 via GitHub Actions, 40 shards, repo
ikyonly12/studio-animasi-publik, workflow Episode (episode.yml in package),
brief path episodes/vinil01-last-token/story.json. Coordinator queues one
style at a time; Vinil is the lighter render and goes first.

## Production log (helper continuation, 2027-01-01)
- Draft plan run 1 BLOCKED: contact proxy failed on benteng throw (f377),
  benteng elbow (f459, f873), hero uppercut in sequence (f651, f1280),
  benteng throw-catch (f1232). Diagnosis from engine code: benteng
  throw/elbow fail even alone; hero uppercut fails only after fatigue
  accumulates. Root-cause fix, story preserved: beat10 benteng heavy
  frontkick into gumball machine (center -3.48 = machine at -3.45),
  beat12 Milo catches Bruno's knee at cabinets, beat18 hero heavy elbow
  into neon cable, beat23 Bruno quick jab parried (bell rings), beat32
  Bruno heavy cross catch at slot, beat33 hero quick jab frees arm for
  lever. Naskah/intent/consequence updated to match. Travel restored:
  final center 4.30 as authored.
- Draft plan run 2 passed: 1438 frames = 59.9167s, errors [].
- Channel voices LOCKED (Phonon gradium/phonon-31m-en, Apache 2.0):
  Milo = Easton seed 7 (~128 Hz measured; Micah measured 98-109 Hz, too
  close to Bruno, rejected), Bruno = Preston seed 3 (~90-96 Hz),
  sister = Lottie seed 9 (~250 Hz). Do not change in later episodes.
- Dialogue placed at frames 2/42/80/474/1019/1168/1350/1398; subs match.
- muse.wav + sfx.wav: exactly 1438/24 = 59.916667s, 48kHz stereo PCM16.
  sfx self-synthesized: rain/neon/cabinet ambience, whoosh+impact for
  every plan hit (miss = whoosh only, block/catch = dry thock), token
  clinks, puddle splashes, gumball glass crash + candy scatter, cabinet
  flicker crackle, neon cable sparks, scoreboard topple, counter bell
  rattle then fly, claw lever/motor/beeps, win jingle, plush landing.
  sfx peak 0.843 after scale; dialogue peak 0.619. No bed, no ElevenLabs.
- Budget so far: 2/18 invocations, 0/7 draft, ~3.3s/3600s CLI.
- Board attempts failed on environment (no Chrome in PATH, then Hatch
  Chrome WebGL policy), exhausting the 2-attempt limit for that input;
  draft full with chrome-headless-shell produces the same board frames.
- Draft attempt 1 timed out at 900s with 650/1438 frames (CPU shared
  with parallel styles, ~43 frames/min). Attempt 2 resume was killed
  by a service restart at 1032/1438 frames.
- Frame inspection (own eyes): opening/contact/guard-break/candy spill/
  claw+plush read well; P1 camera fixes applied before resume:
  beat10 low->wide (gumball machine was out of frame at kick f377),
  beat12 contact->track (knee catch unreadable f451), beat21 low->wide
  (scoreboard topple out of frame f762). Only those beats re-render.
- Draft resumes timed out at 900s each (~44 frames/min local SwiftShader,
  CPU shared): 661/1438, then 1324/1438. Caption timing fix (Bruno line
  subs end 1204->1192, audio ends 1179; subtitle-only change reuses
  frames per panduan 19) then final resume rendered the last frames:
  1438/1438 JPGs present in output/vinil01lasttoken/draft/.
- BLOCKER: local CLI budget exhausted at that moment
  (3599.69/3600s, 10/18 invocations) before review.py/finish.py could
  run, so there is no episode.mp4, no inspection.json, no review.json,
  and master plan cannot be invoked locally (remaining <= 0 blocks in
  produce.py). Do not reset budget by renaming ID (panduan 19 forbids).
  Coordinator decision needed before any commit/dispatch: Actions
  preflight (master plan) requires story.json.review.json +
  story.json.inspection.json matching the draft key, which do not exist.
- Frame evidence inspected by eye: f10 opening, f38 token catch,
  f144 puddle kick, f286 guard break, f377/f395 gumball kick + candy
  spill, f451 knee catch + cracked cabinet screen, f480 feint faces,
  f549 sweep candy burst, f637 elbow + token, f723 dash, f762/f780
  wide scoreboard geography, f810 guard-break kick, f878 claw elbow,
  f984 knee at claw, f1023 reflection feint, f1064 bell + claw,
  f1131 token-return impact, f1293 kick, f1393 finish cross,
  f1430 plush dropped, Bruno staggering at right edge.
- Known visual weaknesses: foreground slab occludes left (arcade) and
  right (finish) edges; gumball machine itself hidden at f377 (spill
  reads f395); knee catch f451 partly obscured by Bruno's back; token
  sometimes reads as a glowing disc on Bruno's ear; scoreboard topple
  not clearly readable f762; sister at window not verified in frames
  inspected; dialogue/SFX mix not heard in a finished MP4 (no finish).

## Budget exception completion (2027-01-01, user-approved)
RizkyJati approved explicitly 2027-01-01 11:10 WIB ("Setujui
tiga-tiganya, lanjutkan sampai jadi"), including an exception to the
local CLI budget for the completion invocations (review + finish +
master plan) because the budget was exhausted at 3599.69/3600s
(10/18 invocations) before those steps could run. The budget record
is NOT reset and the episode ID is NOT changed; STATE.json/BUDGET.json
keep showing 3599.69s spent.
Mechanism that forces the exact path: every draft invocation was
killed by timeout before finishing, and mesin/serial.js only writes
trace-*.json after a whole job list completes, so no trace files
exist. alat/review.py requires complete telemetry (otherwise
"P0 incomplete telemetry"), and render.mjs re-renders every frame
that lacks trace in the same job before calling review.py+finish.py.
Therefore the completion invocation necessarily re-renders the same
deterministic 1438 draft frames (no re-authoring; story/audio/subs
unchanged) to emit trace, then review + finish. produce.py blocks
any further serial invocation with remaining<=0, so the completion
runs render.mjs directly with VINIL_SESSION set — the exact step
produce.py would have spawned — under the user-approved exception.
One small visual fix rides along because frames re-render anyway:
foreground framing slabs moved outward (left x -5.3 -> -6.6 and
lowered, right x 5.9 -> 7.1) so they stop occluding the frame edges
(beats 10/14/21). No other story/set/audio change. Self-score stays
a skeptical 71/100, below gate; known weaknesses above stand except
slab occlusion, to be re-verified on the new frames.
- Completion result: draft job finished in 3234s, review.py errors [],
  warnings only (launch-after-block checks f248/f685, gaze checks
  f1023/f1255, P2 face f248, P2 cuts f665/f908). Draft episode.mp4
  270x480, 1438 frames, 59.9167s, full decode OK. Slab fix verified
  on new frames. story.json.inspection.json + story.json.review.json
  written with honest per-beat observations; master plan preflight
  passed locally (key 88fd26a9...). Master render via GitHub Actions
  40 shards in ikyonly12/studio-animasi-publik, package committed
  under kepal-vinil/ with workflow render-vinil.yml (repo root
  episode.yml is the old studio 1.2.0 workflow, not this package).
