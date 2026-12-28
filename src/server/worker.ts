import template from "../../dist/index.html"
import * as pages from "../../dist-server/pages.mjs"
import { answer } from "./answer"

/** What Cloudflare runs when no file of the build has the address */
export default {
  fetch: (request: Request) => answer(request, { template, pages }),
}
