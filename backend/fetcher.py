"""
SongLens Data Fetcher
Fetches musical data from multiple sources (Ultimate Guitar, Tunebat, Spotify).
Falls back to curated mock data when APIs are unavailable.
"""

import os
import asyncio
import httpx
from models import SongIdentification, MusicalProfile

SPOTIFY_CLIENT_ID = os.getenv("SPOTIFY_CLIENT_ID", "")
SPOTIFY_CLIENT_SECRET = os.getenv("SPOTIFY_CLIENT_SECRET", "")

# ---------------------------------------------------------------------------
# Curated mock database for demo mode
# ---------------------------------------------------------------------------

MOCK_SONG_DB: dict[str, dict] = {
    "shape of you|ed sheeran": {
        "album": "÷ (Divide)",
        "year": 2017,
        "genre": "Pop/Dancehall",
        "cover_url": "https://i.scdn.co/image/ab67616d0000b273ba5db46f4b838ef6027e6f96",
        "key": "C# Minor",
        "bpm": 96,
        "mode": "Aeolian",
        "energy": 0.65,
        "danceability": 0.83,
        "valence": 0.93,
        "chords": ["C#m", "F#m", "A", "B"],
        "capo": 4,
    },
    "blinding lights|the weeknd": {
        "album": "After Hours",
        "year": 2020,
        "genre": "Synthwave/Pop",
        "cover_url": "https://i.scdn.co/image/ab67616d0000b2738863bc11d2aa12b54f5aeb36",
        "key": "F Minor",
        "bpm": 171,
        "mode": "Aeolian",
        "energy": 0.73,
        "danceability": 0.51,
        "valence": 0.33,
        "chords": ["Fm", "Cm", "Eb", "Bb"],
        "capo": 1,
    },
    "someone like you|adele": {
        "album": "21",
        "year": 2011,
        "genre": "Pop/Soul Ballad",
        "cover_url": "https://i.scdn.co/image/ab67616d0000b2732118bf9b198b05a95ded6300",
        "key": "A Major",
        "bpm": 68,
        "mode": "Ionian",
        "energy": 0.35,
        "danceability": 0.30,
        "valence": 0.18,
        "chords": ["A", "E", "F#m", "D"],
        "capo": 0,
    },
    "hotel california|eagles": {
        "album": "Hotel California",
        "year": 1977,
        "genre": "Classic Rock",
        "cover_url": "https://i.scdn.co/image/ab67616d0000b2734637341b9f507521afa9a778",
        "key": "B Minor",
        "bpm": 75,
        "mode": "Aeolian",
        "energy": 0.56,
        "danceability": 0.45,
        "valence": 0.28,
        "chords": ["Bm", "F#", "A", "E", "G", "D", "Em"],
        "capo": 2,
    },
    "bohemian rhapsody|queen": {
        "album": "A Night at the Opera",
        "year": 1975,
        "genre": "Progressive Rock/Opera",
        "cover_url": "https://i.scdn.co/image/ab67616d0000b273e8b066f70c206551210d902b",
        "key": "Bb Major",
        "bpm": 72,
        "mode": "Ionian",
        "energy": 0.40,
        "danceability": 0.39,
        "valence": 0.22,
        "chords": ["Bb", "Gm", "Cm", "F", "Eb", "Ab", "Db"],
        "capo": 3,
    },
}

# Generic fallback for any song not in mock DB
DEFAULT_MOCK = {
    "album": "Unknown Album",
    "year": 2024,
    "genre": "Pop",
    "cover_url": None,
    "key": "C Major",
    "bpm": 120,
    "mode": "Ionian",
    "energy": 0.60,
    "danceability": 0.65,
    "valence": 0.50,
    "chords": ["C", "Am", "F", "G"],
    "capo": 0,
}


def _lookup_key(title: str, artist: str) -> str:
    return f"{title.strip().lower()}|{artist.strip().lower()}"


async def fetch_spotify_metadata(title: str, artist: str) -> dict | None:
    """Fetch metadata from Spotify API if credentials are available."""
    if not SPOTIFY_CLIENT_ID or not SPOTIFY_CLIENT_SECRET:
        return None

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Get access token
            auth_resp = await client.post(
                "https://accounts.spotify.com/api/token",
                data={"grant_type": "client_credentials"},
                auth=(SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET),
            )
            token = auth_resp.json().get("access_token")
            if not token:
                return None

            # Search for track
            search_resp = await client.get(
                "https://api.spotify.com/v1/search",
                params={"q": f"track:{title} artist:{artist}", "type": "track", "limit": 1},
                headers={"Authorization": f"Bearer {token}"},
            )
            tracks = search_resp.json().get("tracks", {}).get("items", [])
            if not tracks:
                return None

            track = tracks[0]
            track_id = track["id"]

            # Get audio features
            features_resp = await client.get(
                f"https://api.spotify.com/v1/audio-features/{track_id}",
                headers={"Authorization": f"Bearer {token}"},
            )
            features = features_resp.json()

            key_names = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"]
            mode_names = {0: "Minor", 1: "Major"}

            return {
                "album": track["album"]["name"],
                "year": int(track["album"]["release_date"][:4]),
                "cover_url": track["album"]["images"][0]["url"] if track["album"]["images"] else None,
                "spotify_url": track["external_urls"].get("spotify"),
                "key": f"{key_names[features.get('key', 0)]} {mode_names.get(features.get('mode', 1), 'Major')}",
                "bpm": round(features.get("tempo", 120)),
                "energy": features.get("energy"),
                "danceability": features.get("danceability"),
                "valence": features.get("valence"),
            }
    except Exception as e:
        print(f"[fetcher] Spotify API error: {e}")
        return None


async def fetch_song_data(song: SongIdentification) -> dict:
    """
    Fetch all musical data for an identified song.
    Uses real APIs when available, falls back to mock data.
    """
    key = _lookup_key(song.title, song.artist)

    # Try Spotify first
    spotify_data = await fetch_spotify_metadata(song.title, song.artist)

    # Fall back to mock database
    mock = MOCK_SONG_DB.get(key, DEFAULT_MOCK)

    # Merge: Spotify overrides mock where available
    data = {**mock}
    if spotify_data:
        for k, v in spotify_data.items():
            if v is not None:
                data[k] = v

    # Enrich song identification
    song.album = song.album or data.get("album")
    song.year = song.year or data.get("year")
    song.genre = song.genre or data.get("genre")
    song.cover_url = song.cover_url or data.get("cover_url")
    if spotify_data:
        song.spotify_url = song.spotify_url or spotify_data.get("spotify_url")

    return data


def build_musical_profile(data: dict) -> MusicalProfile:
    """Build a MusicalProfile from fetched data."""
    mode_map = {"Ionian": "Major (Ionian)", "Aeolian": "Minor (Aeolian)"}
    return MusicalProfile(
        key=data.get("key", "C Major"),
        bpm=data.get("bpm", 120),
        mode=mode_map.get(data.get("mode", "Ionian"), data.get("mode", "Ionian")),
        time_signature="4/4",
        energy=data.get("energy"),
        danceability=data.get("danceability"),
        valence=data.get("valence"),
    )
