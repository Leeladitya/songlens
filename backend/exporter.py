"""
SongLens JSON Exporter
Assembles the full SongProfile and exports as JSON.
"""

import json
from models import SongProfile


def export_json(profile: SongProfile) -> str:
    """Export a SongProfile as a formatted JSON string."""
    return profile.model_dump_json(indent=2)


def export_dict(profile: SongProfile) -> dict:
    """Export a SongProfile as a Python dict."""
    return profile.model_dump()
