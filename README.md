# 🎵 SongLens

**See Inside Any Song** — Upload any song and instantly get beginner-friendly keyboard and guitar guides, a producer deep dive, and full musical analysis. No music theory required.

---

## What SongLens Does

1. **Identifies** your song (manual entry or audio fingerprint)
2. **Fetches** chord progressions, key, BPM, mode, and metadata from multiple sources
3. **Generates** beginner-friendly play guides and a producer analysis using AI
4. **Exports** everything as clean, structured JSON for developers

## Quick Start

### Option A: Docker (Recommended)

```bash
git clone https://github.com/leeladitya/songlens.git
cd songlens
cp .env.example .env    # Add API keys (optional — app works without them)
docker-compose up
```

Open [http://localhost:5173](http://localhost:5173)

### Option B: Manual Setup

**Backend:**
```bash
cd backend
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## API Keys (All Optional)

SongLens works fully out of the box with built-in demo data. Add API keys to unlock real data:

| API | Purpose | Get a Key |
|-----|---------|-----------|
| AudD | Audio fingerprinting (file upload) | [audd.io](https://audd.io/) |
| Spotify | Real metadata, BPM, energy scores | [developer.spotify.com](https://developer.spotify.com/dashboard) |
| Anthropic Claude | AI-generated guides & analysis | [console.anthropic.com](https://console.anthropic.com/) |

Copy `.env.example` to `.env` and add your keys.

## Demo Songs

Without API keys, these songs have full curated data:

- Shape of You — Ed Sheeran
- Blinding Lights — The Weeknd
- Someone Like You — Adele
- Hotel California — Eagles
- Bohemian Rhapsody — Queen

Any other song will use generic fallback data (C Major, 120 BPM).

## Project Structure

```
songlens/
├── backend/
│   ├── main.py              # FastAPI entry point + routes
│   ├── identifier.py        # AudD / manual song identification
│   ├── fetcher.py           # Data fetching + mock database
│   ├── ai_translator.py     # Claude API + mock guide generation
│   ├── exporter.py          # JSON export
│   ├── models.py            # Pydantic schemas
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Uploader.jsx      # Manual entry + file upload
│   │   │   ├── SongHeader.jsx    # Song card with stats
│   │   │   ├── KeyboardView.jsx  # Piano guide + visual keyboard
│   │   │   ├── GuitarView.jsx    # Guitar guide + strumming
│   │   │   ├── ProducerView.jsx  # Producer deep dive
│   │   │   ├── JsonExport.jsx    # JSON preview + download
│   │   │   └── LoadingState.jsx  # Animated loading pipeline
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── docker-compose.yml
├── .env.example
├── LICENSE
└── README.md
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Service info |
| GET | `/health` | Health check |
| POST | `/api/analyze` | Analyze by title + artist |
| POST | `/api/identify` | Identify from audio upload |

### POST /api/analyze

```json
{
  "title": "Shape of You",
  "artist": "Ed Sheeran"
}
```

Returns full `SongProfile` with keyboard guide, guitar guide, producer analysis, and JSON export data.

## Tech Stack

- **Backend:** FastAPI (Python) — async, fast, typed
- **Frontend:** React + Vite + Tailwind CSS — dark mode, responsive
- **AI Layer:** Claude API (Anthropic) — with intelligent mock fallback
- **Audio ID:** AudD API — with manual entry fallback

## Contributing

1. Fork the repo
2. Create a feature branch (`git checkout -b feature/amazing`)
3. Commit your changes
4. Push and open a Pull Request

## License

MIT — use it, fork it, build on it.

---

*Built with curiosity, for everyone who ever wanted to play their favorite song.*
