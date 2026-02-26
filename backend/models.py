"""
SongLens Data Models
Pydantic models for the SongProfile schema and all sub-components.
"""

from pydantic import BaseModel, Field
from typing import Optional


class SongIdentification(BaseModel):
    title: str
    artist: str
    album: Optional[str] = None
    year: Optional[int] = None
    genre: Optional[str] = None
    cover_url: Optional[str] = None
    spotify_url: Optional[str] = None
    apple_music_url: Optional[str] = None


class MusicalProfile(BaseModel):
    key: str
    bpm: int
    mode: str
    time_signature: str = "4/4"
    energy: Optional[float] = None
    danceability: Optional[float] = None
    valence: Optional[float] = None


class ChordInfo(BaseModel):
    name: str
    notes: list[str] = []
    difficulty: str = "Easy"  # Easy / Medium / Hard


class KeyboardGuide(BaseModel):
    melody_notes: list[str]
    chord_shapes: list[dict]
    left_hand_role: str
    right_hand_role: str
    practice_order: list[str]
    transposed_key: Optional[str] = None
    transposition_note: Optional[str] = None


class GuitarGuide(BaseModel):
    capo_position: int = 0
    capo_note: Optional[str] = None
    open_chords: list[dict]
    strumming_pattern: str
    chord_transitions: list[str]
    difficulty_rating: str = "Beginner-Friendly"


class ProducerAnalysis(BaseModel):
    scale_explanation: str
    chord_progression_feel: str
    arrangement_breakdown: str
    production_signature: str
    compositional_techniques: str
    influences_and_context: str


class SongProfile(BaseModel):
    song: SongIdentification
    musical_profile: MusicalProfile
    chords: list[str]
    keyboard_guide: KeyboardGuide
    guitar_guide: GuitarGuide
    producer_analysis: ProducerAnalysis


class AnalyzeRequest(BaseModel):
    title: str = Field(..., min_length=1)
    artist: str = Field(..., min_length=1)


class AnalyzeResponse(BaseModel):
    success: bool
    data: Optional[SongProfile] = None
    error: Optional[str] = None
