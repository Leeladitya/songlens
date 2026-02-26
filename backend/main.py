"""
SongLens — FastAPI Backend
Main entry point with all API routes.
"""

import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from models import (
    AnalyzeRequest,
    AnalyzeResponse,
    SongProfile,
)
from identifier import identify_from_audio, identify_from_manual_entry
from fetcher import fetch_song_data, build_musical_profile
from ai_translator import generate_all_guides
from exporter import export_dict


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("🎵 SongLens backend starting...")
    print(f"   AudD API:     {'✅ configured' if os.getenv('AUDD_API_KEY') else '⚠️  not set (manual entry only)'}")
    print(f"   Spotify API:  {'✅ configured' if os.getenv('SPOTIFY_CLIENT_ID') else '⚠️  not set (using mock data)'}")
    print(f"   Claude API:   {'✅ configured' if os.getenv('ANTHROPIC_API_KEY') else '⚠️  not set (using mock guides)'}")
    print("   Ready to analyze songs!")
    yield
    print("🎵 SongLens shutting down.")


app = FastAPI(
    title="SongLens API",
    description="Upload a song, get a complete musical breakdown with beginner-friendly play guides.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"service": "SongLens API", "version": "1.0.0", "status": "running"}


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/api/analyze", response_model=AnalyzeResponse)
async def analyze_song(request: AnalyzeRequest):
    """
    Analyze a song by title and artist (manual entry).
    Returns the full SongProfile with beginner guides and producer analysis.
    """
    try:
        # Step 1: Create identification from manual entry
        song = identify_from_manual_entry(request.title, request.artist)

        # Step 2: Fetch musical data
        data = await fetch_song_data(song)

        # Step 3: Build musical profile
        profile = build_musical_profile(data)
        chords = data.get("chords", ["C", "Am", "F", "G"])
        capo = data.get("capo", 0)

        # Step 4: Generate guides
        keyboard_guide, guitar_guide, producer_analysis = await generate_all_guides(
            song, profile, chords, capo
        )

        # Step 5: Assemble full profile
        song_profile = SongProfile(
            song=song,
            musical_profile=profile,
            chords=chords,
            keyboard_guide=keyboard_guide,
            guitar_guide=guitar_guide,
            producer_analysis=producer_analysis,
        )

        return AnalyzeResponse(success=True, data=song_profile)

    except Exception as e:
        print(f"[main] Analysis error: {e}")
        return AnalyzeResponse(success=False, error=str(e))


@app.post("/api/identify")
async def identify_audio(file: UploadFile = File(...)):
    """
    Identify a song from an uploaded audio file.
    Requires AUDD_API_KEY to be configured.
    """
    if not os.getenv("AUDD_API_KEY"):
        raise HTTPException(
            status_code=503,
            detail="Audio identification is not available. Please use manual entry (POST /api/analyze).",
        )

    contents = await file.read()
    if len(contents) > 50 * 1024 * 1024:  # 50MB limit
        raise HTTPException(status_code=413, detail="File too large. Maximum size is 50MB.")

    result = await identify_from_audio(contents)
    if not result:
        raise HTTPException(
            status_code=404,
            detail="Could not identify this song. Try manual entry instead.",
        )

    return {"success": True, "song": result.model_dump()}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
