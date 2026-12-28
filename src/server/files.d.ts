// The files of the build that worker.ts needs

/** The bundler of wrangler makes a text of it */
declare module "*.html" {
  const text: string
  export default text
}

declare module "*/dist-server/pages.mjs" {
  type Pages = typeof import("@/server/pages")
  export const getHomePage: Pages["getHomePage"]
  export const getSongPage: Pages["getSongPage"]
  export const getUserPage: Pages["getUserPage"]
}
