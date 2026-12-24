import { useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"

// Placeholder that shows the web app and the API are connected. The pages of
// the community replace it.
export function App() {
  const { data, isPending } = useQuery({
    queryKey: ["health"],
    queryFn: async () => {
      const res = await api.health.$get()
      if (!res.ok) {
        throw new Error(`The API answered ${res.status}`)
      }
      return res.json()
    },
  })

  return (
    <main className="p-8">
      <h1 className="font-semibold text-2xl">signal community</h1>
      <p className="text-neutral-500">
        API: {isPending ? "..." : data?.ok ? "connected" : "not reachable"}
      </p>
    </main>
  )
}
