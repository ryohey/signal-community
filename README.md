# signal-community

The community pages of [signal](https://github.com/ryohey/signal): share, browse and play songs, and manage profiles. They replace `packages/community` of the signal repository.

## Structure

- `web` - The pages. React, Tailwind CSS, TanStack Query, Vite.
- `api` - One Hono app, deployed as the Cloud Run function `communityApi`. The pages call it with Hono RPC, so its types are checked in the pages too.

## Development

- `pnpm install`
- `pnpm dev` - Pages at http://localhost:5173, with `/api` forwarded to the API. The API uses the Firebase emulators, so start them first with `pnpm run firebase` in the signal repository.
- `pnpm test` - Tests of the API against its own Firestore emulator. Needs Java 21 or later.
- `pnpm check`, `pnpm typecheck`, `pnpm build`

## Shared with the signal repository

No code is shared, but both use the same Firebase project.

- The editor writes the Firestore collections `songs`, `songData` and `users`, and the API reads them.
- `firestore.rules` and the other functions live in the signal repository. Do not add rules here.
- The Admin SDK is not limited by the rules, so the API itself has to check who may see or change something.
- The functions here use the codebase `community` in `firebase.json`, so that a deploy leaves the functions of the signal repository alone.

## API

- `GET /api/songs?limit=&cursor=` - Published songs, newest first. `nextCursor` is null on the last page.
- `GET /api/songs/:id` - One song. Private songs answer 404 to everyone but their owner.
- `GET /api/songs/:id/midi` - The MIDI file of the song, with the same rule.

Send the Firebase ID token of the person as `Authorization: Bearer <token>`. Without it, only published songs are visible.

## Playback

`SongPlayer` plays MIDI files with the sequencer of `spessasynth_lib`. The first song creates the audio engine, because browsers only allow sound after a click.
