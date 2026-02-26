"""
SongLens Song Identifier
Handles song identification via AudD API (when key available) or manual entry.
"""

import os
import httpx
from models import SongIdentification


AUDD_API_KEY = os.getenv("AUDD_API_KEY", "")


async def identify_from_audio(file_bytes: bytes) -> SongIdentification | None:
    """
    Identify a song from audio bytes using AudD API.
    Returns None if no API key is configured or identification fails.
    """
    if not AUDD_API_KEY:
        return None

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(
                "https://api.audd.io/",
                data={"api_token": AUDD_API_KEY, "return": "spotify,apple_music"},
                files={"file": ("audio.mp3", file_bytes, "audio/mpeg")},
            )
            result = response.json()

            if result.get("status") == "success" and result.get("result"):
                r = result["result"]
                return SongIdentification(
                    title=r.get("title", "Unknown"),
                    artist=r.get("artist", "Unknown"),
                    album=r.get("album", None),
                    year=int(r["release_date"][:4]) if r.get("release_date") else None,
                    genre=None,
                    spotify_url=r.get("spotify", {}).get("external_urls", {}).get("spotify"),
                    apple_music_url=r.get("apple_music", {}).get("url"),
                )
    except Exception as e:
        print(f"[identifier] AudD API error: {e}")

    return None


def identify_from_manual_entry(title: str, artist: str) -> SongIdentification:
    """
    Create a SongIdentification from manual user input.
    """
    return SongIdentification(
        title=title.strip(),
        artist=artist.strip(),
    )
