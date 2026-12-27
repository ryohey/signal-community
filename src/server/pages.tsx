import {
  dehydrate,
  type QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query"
import { renderToStaticMarkup } from "react-dom/server"
import { Router } from "wouter"
import { App } from "@/App"
import { PAGE_DATA_ID, SERVER_HEAD_ATTRIBUTE } from "@/lib/pageData"
import {
  createQueryClient,
  parseSort,
  songQuery,
  songsQuery,
  userQuery,
  userSongsQuery,
} from "@/lib/queries"
import { LocalizationContext } from "@/localize/useLocalization"
import {
  fetchPublicSong,
  fetchPublicSongs,
  fetchPublicSongsOfUser,
  fetchUser,
  getId,
} from "./publicApi"

// The functions in /api answer with these pages. They use the components of the
// browser, as someone sees them who did not sign in, so that search engines can
// read the pages. main.tsx renders them once more, with the data from here.

/** React puts the tags for the head in front of everything else */
const HEAD_TAGS = /^(?:<(?:meta|link)\b[^>]*>|<title\b[^>]*>[^<]*<\/title>)*/

/** Makes the browser load it again, which may show more to the author */
const STALE = { updatedAt: 0 }

const renderPage = (
  template: string,
  queryClient: QueryClient,
  path: string,
  search = "",
) => {
  const html = renderToStaticMarkup(
    // The browser changes it to the language of the person
    <LocalizationContext value={{ language: "en" }}>
      <QueryClientProvider client={queryClient}>
        <Router ssrPath={path} ssrSearch={search}>
          <App />
        </Router>
      </QueryClientProvider>
    </LocalizationContext>,
  )
  const head = HEAD_TAGS.exec(html)?.[0] ?? ""
  const markedHead = head.replace(
    /<(title|meta|link)\b/g,
    `\n    <$1 ${SERVER_HEAD_ATTRIBUTE}=""`,
  )
  // Without "<" nothing in the data can end the script
  const data = JSON.stringify(dehydrate(queryClient)).replaceAll("<", "\\u003c")

  // Functions, because "$&" in the name of a song would mean something else
  return template
    .replace(/<title>.*?<\/title>/, () => markedHead.trimStart())
    .replace(
      '<div id="root"></div>',
      () =>
        `<div id="root">${html.slice(head.length)}</div>\n    <script type="application/json" id="${PAGE_DATA_ID}">${data}</script>`,
    )
}

interface Page {
  html: string
  /** Seconds. Short, so that songs that become private disappear soon */
  maxAge: string
  isIndexed?: boolean
}

/**
 * Whatever happens, people get a page that loads its data in the browser, or
 * says what is wrong. The status is for search engines: they forget a page that
 * is gone, and come back later when only the API has a problem.
 */
const respond = async (
  template: string,
  createPage: () => Promise<Page | null>,
) => {
  let page: Page | null
  let status = 200
  try {
    page = await createPage()
    if (page === null) {
      status = 404
    }
  } catch (e) {
    console.error(e)
    page = null
    status = 503
  }
  return new Response(page?.html ?? template, {
    status,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      ...(page !== null && { "Vercel-CDN-Cache-Control": page.maxAge }),
      ...(page?.isIndexed === false && { "X-Robots-Tag": "noindex" }),
    },
  })
}

export const getSongPage = (template: string, request: Request) =>
  respond(template, async () => {
    const id = getId(request)
    const song = id === null ? null : await fetchPublicSong(id)
    if (song === null) {
      return null
    }
    const queryClient = createQueryClient()
    queryClient.setQueryData(songQuery(song.id).queryKey, song, STALE)
    return {
      html: renderPage(template, queryClient, `/songs/${song.id}`),
      maxAge: "max-age=300",
    }
  })

export const getUserPage = (template: string, request: Request) =>
  respond(template, async () => {
    const id = getId(request)
    const [user, page] =
      id === null
        ? []
        : await Promise.all([fetchUser(id), fetchPublicSongsOfUser(id)])
    if (!user || !page) {
      return null
    }
    const queryClient = createQueryClient()
    queryClient.setQueryData(userQuery(user.id).queryKey, user, STALE)
    queryClient.setQueryData(
      userSongsQuery(user.id).queryKey,
      { pages: [page], pageParams: [null] },
      STALE,
    )
    return {
      html: renderPage(template, queryClient, `/users/${user.id}`),
      maxAge: "max-age=300",
      isIndexed: page.songs.length > 0,
    }
  })

/** The lists that everyone can open. Searches and tags are not rendered here. */
export const getHomePage = (template: string, request: Request) =>
  respond(template, async () => {
    const sort = parseSort(new URL(request.url).searchParams.get("sort"))
    const page = await fetchPublicSongs(sort)
    if (page === null) {
      throw new Error("The API has no list of songs")
    }
    const queryClient = createQueryClient()
    queryClient.setQueryData(
      songsQuery({ sort }).queryKey,
      { pages: [page], pageParams: [null] },
      STALE,
    )
    return {
      html: renderPage(template, queryClient, "/home", `sort=${sort}`),
      // Most people come here first, and should not wait for the API
      maxAge: "max-age=300, stale-while-revalidate=300",
    }
  })
