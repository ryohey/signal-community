# signal-community

The community pages of [signal](https://github.com/ryohey/signal): browse and play the songs people published. They will replace `packages/community` of the signal repository.

The backend, its emulators and `@signal-app/api` live in [signal-backend](https://github.com/ryohey/signal-backend). Nothing here is deployed to Firebase, and no code here uses Firebase directly.

## Structure

React, Tailwind CSS, shadcn/ui, TanStack Query, Vite.

- `src/pages` - `/home` lists the published songs, by date or by plays, and searches them, `/songs/:id` shows one, `/users/:id` shows a person and their songs, `/profile` edits your own, `/reports` shows administrators what people reported, `/embed/:id` is the player that other sites show in an iframe
- `src/player` - Playback, and `NoteRoll`, which draws the notes of a song and lights them up as it plays
- `src/components/ui` - Components of shadcn/ui
- `src/lib/queries.ts` - Every call of the API from the pages
- `api` - Functions that Vercel runs, for posts on other sites. `song-page` answers `/songs/:id` with the name and the author in the HTML, `song-card` draws the picture at `/songs/:id/card.png`. `src/share` is their own code

## Development

Needs Node 24 (`fnm use` or `nvm use`) and pnpm.

- Start the backend first, in a clone of signal-backend: `pnpm emulators`, then `pnpm seed` to add songs
- `pnpm install`
- `pnpm dev` - Pages at http://localhost:5173/home, which always use the emulators
- `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build`

`pnpm dev` does not run the functions in `api`. The preview of a pull request does. They run as plain Node modules, so they and what they import need relative paths that end in `.js`, and cannot import `.tsx` files.

A production build needs the variables in `.env.example`.

The client `@signal-app/api` comes from npm and is published from signal-backend.

## Deployment

A Vercel project of its own. People see it on the domain of the editor: `vercel.json` of the signal repository forwards `/home`, `/songs`, `/users`, `/profile`, `/reports`, `/embed` and `/community-assets` here, as it does for the landing page.

## Playback

`SongPlayer` plays MIDI files with the sequencer of `spessasynth_lib`. The first song creates the audio engine and loads the SoundFont, because browsers only allow sound after a click.
