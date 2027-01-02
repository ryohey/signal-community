import { useLayoutEffect } from "react"

// The same as on the other pages of signalmidi.app
const MEASUREMENT_ID = "G-C4N96XS293"

declare global {
  interface Window {
    dataLayer?: unknown[]
    /** Google Analytics sends nothing while it is true */
    [key: `ga-disable-${string}`]: boolean
  }
}

/**
 * Counts visits with Google Analytics, which also notices when people go to
 * another page. Not in previews, and not in the player on other sites, whose
 * visitors did not come to signal.
 */
export const startAnalytics = () => {
  const { hostname, pathname } = window.location
  if (hostname !== "signalmidi.app" || pathname.startsWith("/embed/")) {
    return
  }

  window.dataLayer ??= []
  const { dataLayer } = window
  // gtag.js only reads arguments objects, not arrays
  function gtag(..._args: unknown[]) {
    // biome-ignore lint/complexity/noArguments: See above
    dataLayer.push(arguments)
  }
  gtag("js", new Date())
  gtag("config", MEASUREMENT_ID)

  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  document.head.append(script)
}

/** For pages whose title only the owner should see, since every event has it */
export const usePauseAnalytics = (isPaused: boolean) => {
  useLayoutEffect(() => {
    window[`ga-disable-${MEASUREMENT_ID}`] = isPaused
    return () => {
      window[`ga-disable-${MEASUREMENT_ID}`] = false
    }
  }, [isPaused])
}
