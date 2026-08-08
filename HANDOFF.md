# Nova / CG-Nova handoff

Last updated: 2026-08-06

This document is the continuation context for the frontend and its paired backend at /Users/saiteja/Repos/CG-Nova-Backend.

## Current Git state

- Frontend: https://github.com/thesaitejacg/cg-nova.git
- Backend: https://github.com/CodegnanITSolutionsPvtLtd/CG-Nova-Backend
- Branch in both repositories: feature/integration
- Frontend checkpoint: local Stage 3 integration changes are currently uncommitted
- Backend checkpoints: 5b484cd, 5e5ddfe, 3ec0fb6, 4b2c5bd, 5ec5d1d, 1e7b774
- Do not continue from main; integration work is isolated on feature/integration.

## Product target

email identification -> durable user profile -> DUIX model ready -> create learning session -> active Redis state -> realtime microphone conversation -> AI transcript/feedback/audio -> DUIX playback -> Postgres history + MinIO audio -> clean session end

Email is an identifying step only, not authentication. Proper auth comes later without changing ownership relationships.

## Frontend state

The app is Expo SDK 57 and uses Expo Router. Direct app-level React Navigation imports/dependencies were removed.

- Routes are under src/app; root layout owns the Stack and providers.
- Home has the Nova landing screen and DUIX model-download modal.
- Practice renders a full-screen native DUIX view plus the realtime microphone control.
- lucide-react-native and react-native-svg are installed.
- DUIX Android SDK is vendored under modules/duix-avatar/android/duix-sdk.
- Base model: https://github.com/duixcom/Duix-Mobile/releases/download/v1.0.0/gj_dh_res.zip
- Leo model: https://github.com/duixcom/Duix-Mobile/releases/download/v2.0.1/Leo.zip

Native lifecycle fix already implemented:

- DuixAvatarView.activeView tracks the attached native view.
- Initialization requested before attachment is queued and consumed by onAttachedToWindow.
- onDetachedFromWindow releases only that view.
- This fixes the back -> start again error: The DUIX avatar view is not mounted.

Native changes require a new device build:

    bunx expo run:android --device

Useful checks:

    bun run typecheck
    bun run lint
    bunx expo export --platform android

## Frontend integration status

- practiceSessionApi.ts now identifies the learner, creates a backend learning session, and uses the `/api` REST paths.
- No email-identification screen or persistent profile store exists.
- PracticeScreen now connects to `/realtime/ws/{session_id}` and consumes typed text events.
- The Expo recorder streams 16-bit mono PCM chunks to the realtime WebSocket and saves a local recording copy for the session.
- Binary 16 kHz PCM WAV frames from the backend are cached and played through DUIX; coach subtitles are released when the corresponding audio arrives.
- The microphone is disabled until DUIX reports coach playback complete; the client then sends `coach_audio_finished` before the backend accepts the next learner turn.
- The former bundled test-audio control has been removed; coach audio now comes from the realtime backend.
- Environment example points at backend port 9001 and includes a development learner email.
- History UI is not in scope for the first integration; history must be persisted in the backend.
- The vendored DUIX commit includes generated nested Gradle cache files; clean those deliberately before release, without deleting SDK source or required binaries.

## Backend architecture

FastAPI uses PostgreSQL/SQLAlchemy for durable sessions and turns, Redis for active session state/turn cache, ARQ for background work, Whisper streaming STT, Gemma LLM, VibeVoice TTS, and a realtime WebSocket at /realtime/ws/{session_id}.

Audio contract currently documented by the backend:

- Input: raw mono 16 kHz signed 16-bit PCM binary frames.
- Output: 16 kHz WAV, suitable for DUIX lip sync.

## Backend completed foundation

Models use application-generated UUIDv7 through uuid6.uuid7:

- User
- LearningSession
- ConversationTurn

All inherit created_at and updated_at. learning_sessions.user_id references users.id.

Alembic was added; automatic Base.metadata.create_all() was removed from lifespan. Initial migration: alembic/versions/0001_initial.py.

Compose includes PostgreSQL 18 Alpine, Redis 8 Alpine, MinIO with persistent minio_data, MinIO bucket bootstrap, API, and ARQ worker.

S3-compatible audio storage is in app/integrations/storage/audio_storage.py. Object keys are shaped as:

    users/{user_id}/sessions/{session_id}/turns/{turn_id}-{speaker}.wav

The database stores keys, not local filesystem paths.

## Backend current API

Temporary identity:

    POST /api/users/identify
    {"email":"learner@example.com"}

It normalizes email and creates/reuses a profile, returning UUID and audit timestamps.

Session creation:

    POST /api/learning/sessions
    {"user_id":"<user-uuid>","lesson_id":null}

This creates the Postgres row and calls RedisSessionManager.create_session for the active Redis hash.

Session termination:

    POST /api/learning/sessions/<session-uuid>/end
    {"user_id":"<user-uuid>","status":"completed"}

Status may be completed or abandoned. The route updates Postgres, sets ended_at, and deletes Redis live state.

## Important backend caveats

These must be verified before treating Phase 2 as production-ready:

- REST session endpoints have only been syntax-checked, not exercised against running Postgres/Redis/MinIO.
- app/modules/learning/router.py needs cleanup: duplicate imports/models and generated OpenAPI must be checked.
- Security is a development/mock dependency. Missing credentials resolve to a fixed user; this is not authentication.
- The realtime router still creates a LearningSession during WebSocket connection. Phase 3 must remove duplicate creation and load the pre-created session.
- The realtime router still expects user_id in the query string and documents token behavior that is not enforced. Temporary identity should derive ownership from the session.
- Background turn persistence and realtime code must pass speaker to MinIO storage and save object keys.
- requirements.txt and container dependencies must include boto3, uuid6, and email validation support from pyproject.toml.
- LOCAL_AUDIO_STORAGE_PATH remains alongside S3 settings; remove it after checking callers.
- Dockerfile references Poetry/Alembic and must be rebuilt from a clean checkout.
- The old public ngrok URL is not source of truth. Local feature/integration is authoritative.

## Phase roadmap

### Phase 1 — complete

UUIDv7, audit timestamps, Alembic baseline, Compose Postgres/Redis/MinIO, persistent bucket, and object-storage adapter. Commits: 5b484cd, 5e5ddfe, 3ec0fb6, 5ec5d1d.

### Phase 2 — committed, needs runtime verification

Temporary email profile and explicit session create/end routes. Commit: 4b2c5bd. Verify against containers and clean router/OpenAPI before relying on it.

### Phase 3 — backend realtime contract — complete

Define typed protocol models and implement one session-owned WebSocket lifecycle:

1. Load active session by ID.
2. Reject missing, ended, or mismatched sessions.
3. Send greeting event and WAV.
4. Accept PCM binary frames and explicit audio_end.
5. Emit typed partial/final transcript, processing, result, audio metadata, completion, and error events.
6. Persist learner and assistant turns plus MinIO object keys.
7. End/abandon safely on explicit end, provider failure, and disconnect.

### Phase 4 — Expo audio/avatar integration — in progress

The frontend now uses Expo SDK 57 `useAudioStream` with 16 kHz mono int16 PCM,
sends binary audio frames to the backend, writes incoming WAV responses to the
cache, and forwards them to the DUIX native playback bridge. The new bridge is
compiled successfully by `./gradlew :app:compileDebugKotlin`.

Remaining Phase 4 verification is on-device: build/install the Android app,
confirm microphone permission, speak through a live provider-backed session,
and verify coach WAV playback and avatar lip sync.

Add email identify and persistent profile state; model readiness then session creation; WebSocket by session ID; Expo SDK 57 useAudioStream with 16 kHz mono int16 PCM; binary PCM and audio_end; WAV cache playback through a DUIX native file method; captions/status/errors and graceful end.

### Phase 5 — end-to-end verification

Run Compose, migrate, start providers, launch Android, enter email, start practice, speak, verify transcript/coach audio/avatar playback, end session, and inspect Postgres/Redis/MinIO records.

## Safe continuation commands

Backend:

    cd /Users/saiteja/Repos/CG-Nova-Backend
    git switch feature/integration
    docker compose up --build
    docker compose run --rm api alembic upgrade head

Frontend:

    cd /Users/saiteja/Repos/cg-nova
    git switch feature/integration
    bun run typecheck
    bun run lint
    bunx expo run:android --device

Before every checkpoint:

    git status --short
    git log --oneline -5

Never reset either repository or discard the vendored DUIX SDK. Keep frontend/backend commits separate and mention both hashes in handoff updates.
