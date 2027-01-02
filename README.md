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
- `src/server` - The Worker that Cloudflare runs for everything that is not a file. `answer.ts` decides by the address: `pages.tsx` has the pages of songs, people and the lists, which can be read without JavaScript, `sitemap.ts` lists all of them, and `songCard.tsx` draws the picture at `/songs/:id/card.png`

## Development

Needs Node 24 (`fnm use` or `nvm use`) and pnpm.

- Start the backend first, in a clone of signal-backend: `pnpm emulators`, then `pnpm seed` to add songs
- `pnpm install`
- `pnpm dev` - Pages at http://localhost:5173/home, which always use the emulators
- `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build`

`pnpm dev` does not run the Worker, so its pages start empty. The preview of a pull request does, and so does `pnpm preview` after `pnpm build`. Both use the production API.

A production build needs the variables in `.env.example`.

The client `@signal-app/api` comes from npm and is published from signal-backend.

## Deployment

A Cloudflare Worker, `signal-community`. The routes in `wrangler.jsonc` are the addresses of signalmidi.app that this repository answers. The editor and the landing page are Workers of their own with the other addresses.

`.github/workflows/deploy.yml` builds in GitHub Actions, and deploys `main` to production and pull requests to previews. It needs these settings of the repository, and does nothing without `CLOUDFLARE_ACCOUNT_ID`:

- Variables: `CLOUDFLARE_ACCOUNT_ID`, and those in `.env.example`
- Secret: `CLOUDFLARE_API_TOKEN`, from Cloudflare's token template "Edit Cloudflare Workers"

The Worker needs the paid plan of Cloudflare: rendering a page or a picture takes more than the 10 ms of CPU time that the free plan allows. With `cache` in `wrangler.jsonc`, all requests count, those for files too.

## Pages for search engines

`pnpm build` builds the pages twice: for the browser into `dist`, and for the Worker into `dist-server`. The Worker gets the data from the API, renders the same components to HTML, and adds the data as JSON. The browser renders the page once more with this data, in the language of the person, and then asks the API for newer data.

- What renders on the server must not use `window` or similar outside of effects and handlers of events. When it does, the test of `src/server/pages.tsx` fails.
- The Worker only sees what is public. Songs that are private or taken down answer 404, with a page that still works for their owner. When the API does not answer, the status is 503, and the browser tries it by itself.
- Cloudflare keeps a page for 5 minutes, `/home` for up to 10, and the sitemap for an hour. A song that is no longer public disappears after that.
- Searches, tags, `/embed`, `/profile`, `/reports` and people without public songs are not for search engines (`X-Robots-Tag: noindex`, most of it in `answer.ts`).
- `public/robots.txt` is the one of the whole domain. Sitemaps of the other parts of the site belong there too, one `Sitemap:` line each.

## Analytics

`src/lib/analytics.ts` counts visits with Google Analytics, in the same property as the landing page and the editor. Changes of the page without loading are counted by "Page changes based on browser history events", a setting of the property under "Enhanced measurement". Not counted: previews, `/embed`, and private songs, which only their owner can open.

## Playback

`SongPlayer` plays MIDI files with the sequencer of `spessasynth_lib`. The first song creates the audio engine and loads the SoundFont, because browsers only allow sound after a click.
