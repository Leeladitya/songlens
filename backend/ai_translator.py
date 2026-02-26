"""
SongLens AI Translator
Generates beginner keyboard/guitar guides and producer analysis.
Uses Claude API when available, otherwise generates structured mock responses.
"""

import os
import json
import httpx
from models import (
    SongIdentification,
    MusicalProfile,
    KeyboardGuide,
    GuitarGuide,
    ProducerAnalysis,
)

ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")

# ---------------------------------------------------------------------------
# Chord → note mappings for keyboard guide generation
# ---------------------------------------------------------------------------
CHORD_NOTES: dict[str, list[str]] = {
    "C": ["C", "E", "G"], "Cm": ["C", "Eb", "G"],
    "D": ["D", "F#", "A"], "Dm": ["D", "F", "A"],
    "E": ["E", "G#", "B"], "Em": ["E", "G", "B"],
    "F": ["F", "A", "C"], "Fm": ["F", "Ab", "C"],
    "G": ["G", "B", "D"], "Gm": ["G", "Bb", "D"],
    "A": ["A", "C#", "E"], "Am": ["A", "C", "E"],
    "B": ["B", "D#", "F#"], "Bm": ["B", "D", "F#"],
    "Bb": ["Bb", "D", "F"], "Eb": ["Eb", "G", "Bb"],
    "Ab": ["Ab", "C", "Eb"], "Db": ["Db", "F", "Ab"],
    "F#": ["F#", "A#", "C#"], "F#m": ["F#", "A", "C#"],
    "C#m": ["C#", "E", "G#"], "G#": ["G#", "C", "D#"],
}

# Chord difficulty for guitar
EASY_GUITAR_CHORDS = {"C", "Am", "G", "Em", "D", "Dm", "A", "E"}
MEDIUM_GUITAR_CHORDS = {"F", "Fm", "Bm", "Cm", "Bb"}

# Scale note sets for melody generation
SCALE_NOTES: dict[str, list[str]] = {
    "C Major": ["C", "D", "E", "F", "G", "A", "B"],
    "C# Minor": ["C#", "D#", "E", "F#", "G#", "A", "B"],
    "A Major": ["A", "B", "C#", "D", "E", "F#", "G#"],
    "B Minor": ["B", "C#", "D", "E", "F#", "G", "A"],
    "F Minor": ["F", "G", "Ab", "Bb", "C", "Db", "Eb"],
    "Bb Major": ["Bb", "C", "D", "Eb", "F", "G", "A"],
    "D Major": ["D", "E", "F#", "G", "A", "B", "C#"],
    "G Major": ["G", "A", "B", "C", "D", "E", "F#"],
    "E Minor": ["E", "F#", "G", "A", "B", "C", "D"],
}


def _get_chord_difficulty(chord: str) -> str:
    if chord in EASY_GUITAR_CHORDS:
        return "Easy"
    if chord in MEDIUM_GUITAR_CHORDS:
        return "Medium"
    return "Hard"


def _get_capo_equivalent(chord: str, capo: int) -> str:
    """Get the open chord shape when using a capo."""
    chromatic = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
    flat_map = {"Db": "C#", "Eb": "D#", "Fb": "E", "Gb": "F#", "Ab": "G#", "Bb": "A#", "Cb": "B"}

    is_minor = chord.endswith("m") and not chord.endswith("dim")
    root = chord.replace("m", "") if is_minor else chord
    root = flat_map.get(root, root)

    if root not in chromatic:
        return chord

    idx = chromatic.index(root)
    new_idx = (idx - capo) % 12
    new_root = chromatic[new_idx]
    return f"{new_root}m" if is_minor else new_root


# ---------------------------------------------------------------------------
# Mock generation (no API key)
# ---------------------------------------------------------------------------

def generate_keyboard_guide_mock(
    song: SongIdentification,
    profile: MusicalProfile,
    chords: list[str],
) -> KeyboardGuide:
    """Generate a beginner keyboard guide from musical data."""
    scale = SCALE_NOTES.get(profile.key, SCALE_NOTES["C Major"])
    melody_notes = scale[:5]  # First 5 notes of the scale as a starting melody

    chord_shapes = []
    for c in chords:
        notes = CHORD_NOTES.get(c, ["?"])
        chord_shapes.append({
            "chord": c,
            "keys_to_press": " + ".join(notes),
            "notes": notes,
            "tip": f"Press {', '.join(notes)} together with your left hand"
        })

    # Suggest transposition for hard keys
    hard_keys = {"C# Minor", "F# Minor", "G# Minor", "D# Minor", "Ab Major", "Db Major"}
    transposed_key = None
    transposition_note = None
    if profile.key in hard_keys:
        transposed_key = "C Major" if "Major" in profile.key else "A Minor"
        transposition_note = (
            f"The original key ({profile.key}) uses a lot of black keys. "
            f"Try playing in {transposed_key} first — it uses mostly white keys "
            f"and will sound very similar. Once you're comfortable, move to the original key."
        )

    return KeyboardGuide(
        melody_notes=melody_notes,
        chord_shapes=chord_shapes,
        left_hand_role=(
            "Your left hand plays the chords — press the keys shown above together, "
            "one chord at a time, following the song's rhythm. Hold each chord for "
            "about one bar (count 1-2-3-4) before moving to the next."
        ),
        right_hand_role=(
            "Your right hand plays the melody — these are the single notes that "
            "make up the tune you hum along to. Start by playing the melody notes "
            "one at a time in rhythm with the song."
        ),
        practice_order=[
            "Step 1: Learn the melody notes with your right hand only — play along with the song",
            "Step 2: Practice each chord shape with your left hand — get the finger positions comfortable",
            "Step 3: Play just the chords in order, one per bar, without melody",
            "Step 4: Combine both hands slowly — melody on top, chords underneath",
            "Step 5: Gradually speed up until you match the song's tempo",
        ],
        transposed_key=transposed_key,
        transposition_note=transposition_note,
    )


def generate_guitar_guide_mock(
    song: SongIdentification,
    profile: MusicalProfile,
    chords: list[str],
    capo: int,
) -> GuitarGuide:
    """Generate a beginner guitar guide from musical data."""

    open_chords = []
    for c in chords:
        if capo > 0:
            capo_shape = _get_capo_equivalent(c, capo)
        else:
            capo_shape = c

        difficulty = _get_chord_difficulty(capo_shape)

        # Suggest easier alternatives for hard chords
        alt = None
        if difficulty == "Hard":
            if capo_shape.endswith("m"):
                alt = "Am (similar minor sound)"
            else:
                alt = "G or C (simpler shape, close sound)"

        open_chords.append({
            "original": c,
            "play_as": capo_shape,
            "difficulty": difficulty,
            "easier_alternative": alt,
        })

    # Generate strumming pattern based on BPM
    if profile.bpm < 90:
        strum = "D — D — D U — D U"
        strum_desc = "Slow and steady — all downstrokes with a gentle up on beats 3 and 4"
    elif profile.bpm < 130:
        strum = "D — D U — U D U"
        strum_desc = "Classic pop strum — emphasis on the first downstroke"
    else:
        strum = "D D U U D U"
        strum_desc = "Upbeat rhythm — keep your wrist loose and relaxed"

    transitions = []
    for i in range(len(chords) - 1):
        a, b = chords[i], chords[i + 1]
        transitions.append(
            f"{a} → {b}: Move smoothly — try to keep any fingers that are "
            f"in the same position on both chords planted on the fretboard."
        )

    capo_note = None
    if capo > 0:
        capo_note = (
            f"Place your capo on fret {capo}. This lets you play easier open "
            f"chord shapes that sound like the original key ({profile.key}). "
            f"No capo? You can still play the original chords, but they may include barre shapes."
        )

    return GuitarGuide(
        capo_position=capo,
        capo_note=capo_note,
        open_chords=open_chords,
        strumming_pattern=f"{strum}  ({strum_desc})",
        chord_transitions=transitions,
        difficulty_rating="Beginner-Friendly" if capo > 0 or all(
            _get_chord_difficulty(c) == "Easy" for c in chords
        ) else "Intermediate",
    )


def generate_producer_analysis_mock(
    song: SongIdentification,
    profile: MusicalProfile,
    chords: list[str],
) -> ProducerAnalysis:
    """Generate a producer/composer analysis from musical data."""

    # Determine emotional quality from key/mode
    if "Minor" in profile.key or "Aeolian" in profile.mode:
        emotional_quality = "melancholic, introspective, and emotionally rich"
        scale_desc = (
            f"This song is built on {profile.key}, which is a minor key. Minor keys "
            f"naturally produce a sound that feels {emotional_quality}. The Aeolian mode "
            f"(natural minor scale) is one of the most common choices in popular music for "
            f"creating emotional depth — think of it as the 'serious' sibling of the major scale."
        )
    else:
        emotional_quality = "bright, uplifting, and optimistic"
        scale_desc = (
            f"This song uses {profile.key}, a major key that sounds {emotional_quality}. "
            f"The Ionian mode (major scale) is the most universally recognized sound in Western music — "
            f"it's the 'do-re-mi' scale you probably already know. This gives the song an inherently "
            f"positive and accessible feeling."
        )

    # Chord progression feel
    chord_str = " → ".join(chords)
    if len(chords) == 4:
        prog_feel = (
            f"The progression {chord_str} is a four-chord loop — one of the most powerful "
            f"structures in popular music. It creates a hypnotic cycle that listeners lock into "
            f"almost subconsciously. Each time the progression repeats, it reinforces the emotional "
            f"message of the song while giving the vocalist or melody complete freedom to move."
        )
    else:
        prog_feel = (
            f"The progression uses {len(chords)} chords ({chord_str}), creating a rich harmonic "
            f"landscape with more movement than a typical pop song. This extended progression allows "
            f"for greater emotional storytelling — the extra chords create moments of surprise and "
            f"resolution that keep the listener engaged."
        )

    # BPM-based arrangement insight
    if profile.bpm < 90:
        tempo_feel = "slow, deliberate tempo creates space for every note to breathe"
        arrangement = (
            f"At {profile.bpm} BPM, this is a slow-burn track. The arrangement likely starts sparse — "
            f"maybe just a piano or guitar and vocal — then gradually layers in strings, bass, and "
            f"percussion as the emotional intensity builds. The {tempo_feel}, making the production "
            f"feel intimate and personal. Listen for how the producer uses dynamics (loud vs quiet) "
            f"rather than tempo to create the song's arc."
        )
    elif profile.bpm < 130:
        tempo_feel = "mid-tempo groove that balances energy with emotion"
        arrangement = (
            f"At {profile.bpm} BPM, this song hits a sweet spot — it's got enough energy to move "
            f"to but enough restraint to carry emotional weight. The arrangement probably builds "
            f"from a signature riff or beat, adding layers through the verse and exploding into "
            f"the chorus with fuller production. The {tempo_feel}."
        )
    else:
        tempo_feel = "driving tempo that creates urgency and momentum"
        arrangement = (
            f"At {profile.bpm} BPM, this is an energetic track with a {tempo_feel}. "
            f"The production is likely built around a strong rhythmic backbone — prominent drums, "
            f"a pulsing bassline, and synths or guitars that reinforce the beat. The arrangement "
            f"uses the high tempo to create excitement, with the chorus hitting even harder through "
            f"layered vocals and expanded instrumentation."
        )

    return ProducerAnalysis(
        scale_explanation=scale_desc,
        chord_progression_feel=prog_feel,
        arrangement_breakdown=arrangement,
        production_signature=(
            f"The production of '{song.title}' by {song.artist} reflects "
            f"{'a polished, radio-ready approach' if (profile.energy or 0.5) > 0.5 else 'an intimate, stripped-back aesthetic'} "
            f"— every element is precisely placed in the mix. "
            f"Listen for how space is used: the moments of silence between phrases "
            f"are just as intentional as the notes themselves. The vocal sits front and center, "
            f"with the instrumental bed supporting rather than competing."
        ),
        compositional_techniques=(
            f"Key techniques include repetition (the {len(chords)}-chord loop anchors the entire song), "
            f"dynamic contrast (quiet verses vs. powerful choruses), and melodic hooks that are "
            f"simple enough to sing back after one listen. The melody tends to move in stepwise "
            f"motion (notes close together) during verses for intimacy, then uses wider leaps "
            f"in the chorus for emotional impact."
        ),
        influences_and_context=(
            f"'{song.title}' sits within the {song.genre or 'contemporary pop'} tradition. "
            f"The use of {profile.key} and the {' → '.join(chords[:3])} progression connects it "
            f"to a long lineage of songs that use minor-key emotion "
            f"{'with danceable production' if (profile.danceability or 0.5) > 0.6 else 'with introspective arrangements'}. "
            f"This blend of accessible melody with sophisticated harmony is what gives the song "
            f"its staying power."
        ),
    )


# ---------------------------------------------------------------------------
# Claude API generation (when key is available)
# ---------------------------------------------------------------------------

SYSTEM_PROMPT = """You are SongLens, a music analysis assistant that creates beginner-friendly
guides for learning songs. You NEVER use music notation, staff lines, or complex theory terminology.
You explain everything as if talking to a friend who just wants to play their favorite song.
Respond ONLY with valid JSON matching the requested schema."""


async def generate_with_claude(
    song: SongIdentification,
    profile: MusicalProfile,
    chords: list[str],
    capo: int,
) -> dict | None:
    """Generate all guides using Claude API. Returns None on failure."""
    if not ANTHROPIC_API_KEY:
        return None

    prompt = f"""Analyze this song and generate beginner-friendly guides.

Song: {song.title} by {song.artist}
Album: {song.album or 'Unknown'} ({song.year or 'Unknown year'})
Genre: {song.genre or 'Unknown'}
Key: {profile.key} | BPM: {profile.bpm} | Mode: {profile.mode}
Chords: {', '.join(chords)}
Suggested capo position: {capo}

Generate a JSON response with these exact fields:
{{
  "keyboard_guide": {{
    "melody_notes": ["list of 5-8 key melody note names"],
    "chord_shapes": [
      {{"chord": "name", "keys_to_press": "X + Y + Z", "notes": ["X","Y","Z"], "tip": "beginner tip"}}
    ],
    "left_hand_role": "plain language explanation",
    "right_hand_role": "plain language explanation",
    "practice_order": ["step 1...", "step 2...", "step 3...", "step 4...", "step 5..."],
    "transposed_key": "easier key or null",
    "transposition_note": "explanation or null"
  }},
  "guitar_guide": {{
    "capo_position": {capo},
    "capo_note": "explanation of why capo helps or null",
    "open_chords": [
      {{"original": "chord", "play_as": "easier shape", "difficulty": "Easy/Medium/Hard", "easier_alternative": "alt or null"}}
    ],
    "strumming_pattern": "D D U U D U (with description)",
    "chord_transitions": ["chord A → chord B: tip"],
    "difficulty_rating": "Beginner-Friendly or Intermediate"
  }},
  "producer_analysis": {{
    "scale_explanation": "what scale/mode and why it creates this feeling",
    "chord_progression_feel": "why this chord sequence creates its emotional effect",
    "arrangement_breakdown": "how the song builds from intro to outro",
    "production_signature": "production techniques in plain language",
    "compositional_techniques": "hooks, repetition, dynamics explained simply",
    "influences_and_context": "genre context and what makes this song distinctive"
  }}
}}

CRITICAL: Be warm, encouraging, and never use jargon. A total beginner should understand every word."""

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": ANTHROPIC_API_KEY,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": "claude-sonnet-4-20250514",
                    "max_tokens": 4096,
                    "system": SYSTEM_PROMPT,
                    "messages": [{"role": "user", "content": prompt}],
                },
            )
            result = response.json()
            text = result["content"][0]["text"]

            # Extract JSON from response
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0]
            elif "```" in text:
                text = text.split("```")[1].split("```")[0]

            return json.loads(text.strip())

    except Exception as e:
        print(f"[ai_translator] Claude API error: {e}")
        return None


# ---------------------------------------------------------------------------
# Public interface
# ---------------------------------------------------------------------------

async def generate_all_guides(
    song: SongIdentification,
    profile: MusicalProfile,
    chords: list[str],
    capo: int = 0,
) -> tuple[KeyboardGuide, GuitarGuide, ProducerAnalysis]:
    """
    Generate all three guide sections.
    Tries Claude API first, falls back to mock generation.
    """

    # Try Claude API
    claude_result = await generate_with_claude(song, profile, chords, capo)

    if claude_result:
        try:
            kb = KeyboardGuide(**claude_result["keyboard_guide"])
            gt = GuitarGuide(**claude_result["guitar_guide"])
            pa = ProducerAnalysis(**claude_result["producer_analysis"])
            return kb, gt, pa
        except Exception as e:
            print(f"[ai_translator] Failed to parse Claude response, falling back to mock: {e}")

    # Fall back to mock generation
    kb = generate_keyboard_guide_mock(song, profile, chords)
    gt = generate_guitar_guide_mock(song, profile, chords, capo)
    pa = generate_producer_analysis_mock(song, profile, chords)

    return kb, gt, pa
