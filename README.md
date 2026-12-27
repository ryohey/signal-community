# signal-community

The community pages of [signal](https://github.com/ryohey/signal): browse and play the songs people published. They will replace `packages/community` of the signal repository.

The backend, its emulators and `@signal-app/api` live in [signal-backend](https://github.com/ryohey/signal-backend). Nothing here is deployed to Firebase, and no code here uses Firebase directly.

## Structure

React, Tailwind CSS, shadcn/ui, TanStack Query, Vite.

- `src/pages` - `/home` lists the published songs, by date or by plays, and searches them, `/songs/:id` shows one, `/users/:id` shows a person and their songs, `/profile` edits your own, `/reports` shows administrators what people reported, `/embed/:id` is the player that other sites show in an iframe
- `src/player` - Playback, and `NoteRoll`, which draws the notes of a song and lights them up as it plays
- `src/components/ui` - Components of shadcn/ui
- `src/lib/queries.ts` - Every call of the API from the pages
- `src/head` - The title, the description and the other tags of each page for search engines and for posts on other sites
- `api` - Functions that Vercel runs. `song-page`, `user-page` and `home-page` answer with pages that can be read without JavaScript, `sitemap` lists all of them, and `song-card` draws the picture at `/songs/:id/card.png`. `src/server` is their own code

## Development

Needs Node 24 (`fnm use` or `nvm use`) and pnpm.

- Start the backend first, in a clone of signal-backend: `pnpm emulators`, then `pnpm seed` to add songs
- `pnpm install`
- `pnpm dev` - Pages at http://localhost:5173/home, which always use the emulators
- `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build`

`pnpm dev` does not run the functions in `api`, so its pages start empty. The preview of a pull request does. They run as plain Node modules, so they and what they import need relative paths that end in `.js`, and cannot import `.tsx` files. `src/server/pages.tsx` is the exception, because Vite builds it, see below.

A production build needs the variables in `.env.example`.

The client `@signal-app/api` comes from npm and is published from signal-backend.

## Deployment

A Vercel project of its own. People see it on the domain of the editor: `vercel.json` of the signal repository forwards `/home`, `/songs`, `/users`, `/profile`, `/reports`, `/embed`, `/community-assets`, `/robots.txt` and `/community-sitemap.xml` here, as it does for the landing page.

## Pages for search engines

`pnpm build` builds the pages twice: for the browser into `dist`, and for the functions into `dist-server`. The functions get the data from the API, render the same components to HTML, and add the data as JSON. The browser renders the page once more with this data, in the language of the person, and then asks the API for newer data.

- What renders on the server must not use `window` or similar outside of effects and handlers of events. When it does, the test of `src/server/pages.tsx` fails.
- The functions only see what is public. Songs that are private or taken down answer 404, with a page that still works for their owner. When the API does not answer, the status is 503, and the browser tries it by itself.
- Vercel keeps a page for 5 minutes, `/home` for up to 10, and the sitemap for an hour. A song that is no longer public disappears after that.
- Searches, tags, `/embed`, `/profile`, `/reports` and people without public songs are not for search engines (`X-Robots-Tag: noindex`, most of it in `vercel.json`).
- `public/robots.txt` is the one of the whole domain. Sitemaps of the other parts of the site belong there too, one `Sitemap:` line each.

## Playback

`SongPlayer` plays MIDI files with the sequencer of `spessasynth_lib`. The first song creates the audio engine and loads the SoundFont, because browsers only allow sound after a click.
