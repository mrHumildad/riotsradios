# RiotsRadio jingle — 30-second prompt sheet

The app uses one local 30-second ident as the preroll for stations marked
`has_preroll`. It should sound like the app looks: a hand-built pirate
transmitter in a late-night room, brushed steel, amber CRT glow, warm valves,
tape hiss and a signal that belongs to the people listening.

**Not** a glossy commercial. No corporate tech-house, no festival drop, no
stock whoosh/riser, no polished pop vocal, no hard sell. The jingle is a station
ident — the sound of the frequency opening.

## Shared brief (put this first in any music prompt)

> 30-second radio station ident for RIOTSRADIOS, free community radio. Mood:
> late-night pirate transmitter, amber CRT and brushed-metal control room, warm
> analog tape, DIY autonomy, intimate not epic. Instrumental bed with one close,
> low, unhurried spoken tag near 24 seconds: “RIOTSRADIOS. The signal is yours.”
> Structure: 0–3 s tuning-in texture, 3–23 s the main groove, 23–27 s space for
> the tag, 27–30 s short musical tail and tape stop. Exactly 30.0 seconds.
> Broadcast-ready, mono-compatible, no silence, no fade-in longer than 0.4 s.

**Voice direction:** low, close-mic, slightly worn, speaking to one person in the
room — never an announcer voice, never shouted. If the generator cannot do
speech, leave a clean 4-second bed at 23–27 s and record the tag separately.

**Delivery:** 48 kHz, stereo, 30.000 s, about −14 LUFS integrated, true peak
below −1 dBTP. Leave 0.2 s of tail, no click at either end.

**Negative prompt:** EDM festival drop, corporate tech-house, stock whoosh,
cinematic braam, polished pop vocal, aggressive sales voice, jingle bells,
cartoon sfx, excessive sub-bass, long reverb tail, silence, more than 30 seconds.

---

## 1. Post-punk / coldwave — the signature

Angular, austere, human. This is the default if only one version is made.

> 30-second radio ident, post-punk / coldwave. 118 BPM. Dry, slightly out-of-phase
> guitar playing a two-note hook, motorik bass, tom-heavy live drums, a cold
> analog synth pad and short tape-echo throws. Warm valve saturation and cassette
> hiss sit under everything. The groove starts at 3 s, opens slightly at 16 s,
> drops to bass + hiss at 23 s for the spoken tag, then returns for a four-bar
> tail that cuts off with a tape stop at 30 s. Close, low spoken tag:
> “RIOTSRADIOS. The signal is yours.” Intimate, late-night, hand-built, no gloss.

## 2. Dub / roots soundsystem

Warm, spacious, communal. Good for the stations with a reggae or soundsystem
thread.

> 30-second radio ident, roots dub. 72 BPM. Deep round bass, one-drop drums,
> muted skank guitar, organ bubble, melodica fragment and spring-reverb snare.
> Tape delay throws across the bar, vinyl crackle and a shortwave tuning sweep at
> the top. The bass carries the whole 30 seconds. At 23 s the drums drop out for
> the close spoken tag — “RIOTSRADIOS. The signal is yours.” — then one delayed
> guitar chord and a tape-hiss tail. Warm, analog, communal, late-night.

## 3. Industrial EBM / machine funk

Metallic and physical, matching the app's steel plates and blinking hardware.

> 30-second radio ident, industrial EBM / machine funk. 124 BPM. Sequenced
> monosynth bass, tight gated drums, metallic percussion hits, a cold minor pad
> and short bursts of bit-crushed radio static. Mechanical but danceable, mixed
> dry and close. At 23 s everything but a low pulse and CRT hum drops away for the
> spoken tag: “RIOTSRADIOS. The signal is yours.” The beat slams back for a
> two-bar tail and stops dead at 30 s. No festival risers, no glossy production.

## 4. Cumbia rebajada / analog tropical

A slower, dubbed-out cumbia — warm cassette wobble rather than party music.

> 30-second radio ident, cumbia rebajada with analog tropical textures. 86 BPM.
> Guacharaca shuffle, tambora, a round electric-bass line, cheap Farfisa-style
> organ and a detuned guitar montuno. The whole mix runs through worn cassette
> wobble and dub delay. At 23 s the percussion thins to shaker and bass for the
> close spoken tag — “RIOTSRADIOS. The signal is yours.” — then the groove returns
> for a short, warm tail. Community-radio warmth, not a fiesta advert.

## 5. Desert blues / Tuareg rock

Hypnotic, dusty, road-at-night. Fits the long-distance listener.

> 30-second radio ident, desert blues / Tuareg rock. 100 BPM. Looping
> tishoumaren electric-guitar figure, rolling bass, hand percussion and a dry
> snare. A second guitar answers in the distance with long tape echo. Tube-amp
> warmth and a little wind noise at the edges. At 23 s the drums stop and the
> guitar rings while a close, low voice says: “RIOTSRADIOS. The signal is yours.”
> One last guitar phrase and a dusty tape tail to 30 s. No cinematic strings.

## 6. No-wave spoken-word / pirate broadcast

The most literal version: a signal found on the dial, then a groove.

> 30-second radio ident, no-wave / pirate-radio collage. 92 BPM. A shortwave
> tuning sweep and typewriter clicks, then fractured live drums, a detuned
> baritone sax stab, rubbery bass and a two-chord guitar scrape. The mix is dry,
> slightly overloaded and mono-ish, like a transmitter pushed a little too hard.
> At 23 s the band cuts to tape hiss and a close, low spoken tag: “RIOTSRADIOS.
> The signal is yours.” A final sax bleat and click, then silence at 30 s.

---

## Choosing and shipping

- Pick one style as the master and generate 2–3 takes; keep the take whose tag
  lands naturally on the bed rather than pasted on top.
- If the music generator produces a longer track, cut the best 30 seconds rather
  than time-stretching it.
- Put the final file at `public/audio/riotsradio-jingle.mp3` (MP3, 44.1/48 kHz,
  128 kbps or better). The player caps playback at 30 seconds regardless.
- Until that file exists, a preroll station still starts normally: the player
  treats a missing or unplayable jingle as an immediate pass-through.
- Re-record the tag in the same room tone if the generated voice sounds too
  clean; the worn, close voice matters more than perfect diction.
