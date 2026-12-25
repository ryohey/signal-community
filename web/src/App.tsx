import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"

// Placeholder that shows the web app and the API are connected. The pages of
// the community replace it.
export function App() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["songs"],
    queryFn: async () => {
      const res = await api.songs.$get({ query: {} })
      if (!res.ok) {
        throw new Error(`The API answered ${res.status}`)
      }
      return res.json()
    },
  })

  return (
    <main className="p-8">
      <h1 className="font-semibold text-2xl">Recent songs</h1>
      {isPending && <p>Loading...</p>}
      {isError && <p>Failed to load the songs.</p>}
      <ul>
        {data?.songs.map((song) => (
          <li key={song.id}>
            {song.name}{" "}
            <span className="text-neutral-500">{song.author.name}</span>
          </li>
        ))}
      </ul>
    </main>
  )
}
