import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"

type Pages = typeof import("./pages")

// vercel.json adds these files of the build to the functions
const PAGES = "dist-server/pages.mjs"
const TEMPLATE = "dist/index.html"

const load = async () => {
  const [pages, template] = await Promise.all([
    import(pathToFileURL(resolve(PAGES)).href) as Promise<Pages>,
    readFile(TEMPLATE, "utf8"),
  ])
  return { pages, template }
}

let loading: ReturnType<typeof load> | undefined

export const loadPages = () => {
  loading ??= load()
  return loading
}
