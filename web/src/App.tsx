import { Toaster } from "sonner"
import { Redirect, Route, Switch } from "wouter"
import { Header } from "./components/Header"
import { PlayerBar } from "./components/PlayerBar"
import { HomePage } from "./pages/HomePage"
import { SongPage } from "./pages/SongPage"

export function App() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-2 pb-16 sm:px-6">
        <Switch>
          <Route path="/home" component={HomePage} />
          <Route path="/songs/:id">{({ id }) => <SongPage id={id} />}</Route>
          <Route>
            <Redirect to="/home" replace />
          </Route>
        </Switch>
      </main>
      <PlayerBar />
      <Toaster theme="system" position="top-center" />
    </div>
  )
}
