import { Toaster } from "sonner"
import { Redirect, Route, Switch } from "wouter"
import { Header } from "./components/Header"
import { PlayerBar } from "./components/PlayerBar"
import { EmbedPage } from "./pages/EmbedPage"
import { HomePage } from "./pages/HomePage"
import { ProfilePage } from "./pages/ProfilePage"
import { ReportsPage } from "./pages/ReportsPage"
import { SongPage } from "./pages/SongPage"
import { UserPage } from "./pages/UserPage"

export function App() {
  return (
    <Switch>
      <Route path="/embed/:id">{({ id }) => <EmbedPage id={id} />}</Route>
      <Route>
        <Site />
      </Route>
    </Switch>
  )
}

function Site() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-2 pb-16 sm:px-6">
        <Switch>
          <Route path="/home" component={HomePage} />
          <Route path="/songs/:id">{({ id }) => <SongPage id={id} />}</Route>
          <Route path="/users/:id">{({ id }) => <UserPage id={id} />}</Route>
          <Route path="/profile" component={ProfilePage} />
          <Route path="/reports" component={ReportsPage} />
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
