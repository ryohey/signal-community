# signal-community

The community pages of [signal](https://github.com/ryohey/signal): share, browse and play songs, and manage profiles. They replace `packages/community` of the signal repository.

## Structure

- `web` - The pages. React, Tailwind CSS, TanStack Query, Vite.
- `api` - One Hono app, deployed as the Cloud Run function `communityApi`. The pages call it with Hono RPC, so its types are checked in the pages too.

## Development

- `pnpm install`
- `pnpm dev` - Pages at http://localhost:5173, with `/api` forwarded to the API
- `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build`

## Shared with the signal repository

No code is shared, but both use the same Firebase project.

- The editor writes the Firestore collections `songs`, `songData` and `users`, and the API reads them.
- `firestore.rules` and the other functions live in the signal repository. Do not add rules here.
- The Admin SDK is not limited by the rules, so the API itself has to check who may see or change something.
- The functions here use the codebase `community` in `firebase.json`, so that a deploy leaves the functions of the signal repository alone.

## Playback

`SongPlayer` plays MIDI files with the sequencer of `spessasynth_lib`. The first song creates the audio engine, because browsers only allow sound after a click.
