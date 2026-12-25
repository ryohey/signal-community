# signal-community

The community pages of [signal](https://github.com/ryohey/signal): browse and play the songs people published. They will replace `packages/community` of the signal repository.

The backend, its emulators and `@signal-app/api` live in [signal-backend](https://github.com/ryohey/signal-backend). Nothing here is deployed to Firebase, and no code here uses Firebase directly.

## Structure

`web` is the only package. React, Tailwind CSS, shadcn/ui, TanStack Query, Vite.

- `src/pages` - `/home` lists the published songs, `/songs/:id` shows one, `/users/:id` shows a person and their songs, `/profile` edits your own
- `src/player` - Playback, and `NoteRoll`, which draws the notes of a song and lights them up as it plays
- `src/components/ui` - Components of shadcn/ui
- `src/lib/queries.ts` - Every call of the API
- `vendor` - A build of `@signal-app/api`, until it is published to npm

## Development

Needs Node 24 (`fnm use` or `nvm use`) and pnpm.

- Start the backend first, in a clone of signal-backend: `pnpm emulators`, then `pnpm seed` to add songs
- `pnpm install`
- `pnpm dev` - Pages at http://localhost:5173/home, which always use the emulators
- `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build`

A production build needs the variables in `web/.env.example`.

To update the client, run `pnpm build` and `pnpm --dir client pack` in signal-backend, move the file to `web/vendor`, and run `pnpm install`.

## Deployment

A Vercel project of its own, with `web` as the root directory. People see it on the domain of the editor: `vercel.json` of the signal repository forwards `/home`, `/songs`, `/users`, `/profile` and `/community-assets` here, as it does for the landing page.

## Playback

`SongPlayer` plays MIDI files with the sequencer of `spessasynth_lib`. The first song creates the audio engine and loads the SoundFont, because browsers only allow sound after a click.
