import type { Song, User } from "@/lib/queries"
import {
  CARD_SIZE,
  describeSong,
  describeUser,
  getSongTitle,
  ORIGIN,
} from "./describe"

/**
 * What search engines and posts on other sites show of a page. React moves the
 * tags to the head, and src/server does the same with the HTML it answers with.
 */
export function PageHead({
  title,
  description,
  path,
  og,
}: {
  title: string
  description: string
  path: string
  /** Added to the usual properties of Open Graph, or instead of them */
  og?: Record<string, string>
}) {
  const url = `${ORIGIN}${path}`
  const properties = {
    "og:type": "website",
    "og:site_name": "signal",
    "og:title": title,
    "og:description": description,
    "og:url": url,
    ...og,
  }
  return (
    <>
      <title>{`${title} - signal`}</title>
      <meta name="description" content={description} />
      {/* One address for the page, whatever is added to it */}
      <link rel="canonical" href={url} />
      {Object.entries(properties).map(([property, content]) => (
        <meta key={property} property={property} content={content} />
      ))}
    </>
  )
}

/** Facts for search engines, see schema.org */
function StructuredData({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: No "<" is left that could end the script
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replaceAll("<", "\\u003c"),
      }}
    />
  )
}

export function SongHead({ song }: { song: Song }) {
  const { id, author, updatedAt } = song
  const title = getSongTitle(song)
  const path = `/songs/${id}`
  const description = describeSong(song)
  // Sites keep the picture, so an edited song needs another address
  const image = `${ORIGIN}${path}/card.png?v=${Date.parse(updatedAt)}`
  return (
    <>
      <PageHead
        title={author.name ? `${title} - ${author.name}` : title}
        description={description}
        path={path}
        og={{
          "og:type": "music.song",
          // The picture and the description name the author
          "og:title": title,
          "og:image": image,
          "og:image:width": String(CARD_SIZE.width),
          "og:image:height": String(CARD_SIZE.height),
          "og:image:alt": `The notes of ${title}`,
        }}
      />
      <meta name="twitter:card" content="summary_large_image" />
      <StructuredData
        data={{
          "@type": "MusicRecording",
          name: title,
          description,
          url: `${ORIGIN}${path}`,
          image,
          datePublished: song.publishedAt ?? undefined,
          keywords: song.tags.length > 0 ? song.tags.join(", ") : undefined,
          byArtist: author.name
            ? {
                "@type": "Person",
                name: author.name,
                url: `${ORIGIN}/users/${author.id}`,
              }
            : undefined,
        }}
      />
    </>
  )
}

export function UserHead({ user }: { user: User }) {
  const path = `/users/${user.id}`
  return (
    <>
      <PageHead
        title={user.name}
        description={describeUser(user)}
        path={path}
        og={{ "og:type": "profile" }}
      />
      <StructuredData
        data={{
          "@type": "ProfilePage",
          mainEntity: {
            "@type": "Person",
            name: user.name,
            description: user.bio || undefined,
            url: `${ORIGIN}${path}`,
          },
        }}
      />
    </>
  )
}
