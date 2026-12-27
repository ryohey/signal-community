import { hydrate, type QueryClient } from "@tanstack/react-query"

/** Has the data that the server rendered the page with */
export const PAGE_DATA_ID = "page-data"
/** On the tags of the head that the server added */
export const SERVER_HEAD_ATTRIBUTE = "data-server"

/** So that the page appears at once, instead of empty until the API answers */
export const readPageData = (queryClient: QueryClient) => {
  const text = document.getElementById(PAGE_DATA_ID)?.textContent
  if (text) {
    hydrate(queryClient, JSON.parse(text))
  }
}

/** The pages add their own, which change when people go to another page */
export const removeServerHead = () => {
  for (const element of document.querySelectorAll(
    `[${SERVER_HEAD_ATTRIBUTE}]`,
  )) {
    if (element instanceof HTMLTitleElement) {
      // Stays for pages without a title
      element.textContent = "signal"
    } else {
      element.remove()
    }
  }
}
