import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { GameDisplay } from '../components/GameDisplay'
import { GameSelect } from '../components/GameSelect'
import { GamesGate } from '../components/GamesGate'
import { TeamSetup } from '../components/TeamSetup'
import { TimerView } from '../components/TimerView'
import { filterByCategory, getCategories, pickRandomGame } from '../data/games'
import type { Game } from '../data/types'
import { useCountdown } from '../hooks/useCountdown'
import { useHotkeys } from '../hooks/useHotkeys'
import { useHost } from '../host/HostContext'
import { useSession } from '../state/SessionContext'
import { useSettings } from '../state/SettingsContext'

function PlayArea({ games }: { games: Game[] }) {
  const { session, dispatch } = useSession()
  const { settings } = useSettings()
  const { say, play } = useHost()
  const [params, setParams] = useSearchParams()
  const [confirmNew, setConfirmNew] = useState(false)

  const categories = getCategories(games)
  const requested = params.get('category')
  const category = categories.some((c) => c.name === requested) ? requested : null
  const pool = filterByCategory(games, category)
  const current = games.find((g) => g.id === session.currentGameId) ?? null

  const team = session.teams[session.turnIndex]
  const teamLabel = settings.turnMode === 'turns' ? `${team.name}'s turn` : 'All teams play'

  const countdown = useCountdown({
    onIntro: (n) => {
      play('beep')
      say(String(n))
    },
    onGo: () => {
      play('go')
      say('Go!')
    },
    onSecond: (s) => {
      if (settings.tickOn) play('tick')
      if (s === 10) say('Ten seconds left!')
    },
    onFinish: () => {
      play('buzzer')
      say("Time's up!")
    },
  })

  const choose = (game: Game) => {
    countdown.reset()
    dispatch({ type: 'selectGame', id: game.id })
    say(
      settings.turnMode === 'turns'
        ? `${game.title}. ${team.name}, you're up!`
        : `${game.title}. Everyone ready!`,
    )
  }

  const pickRandom = () => {
    const game = pickRandomGame(pool, session.playedGameIds, session.currentGameId)
    if (game) choose(game)
  }

  // Deep link from the Materials page: /play?game=ID
  const requestedGame = params.get('game')
  const handledDeepLink = useRef<string | null>(null)
  useEffect(() => {
    if (!requestedGame || handledDeepLink.current === requestedGame) return
    handledDeepLink.current = requestedGame
    const game = games.find((g) => g.id === requestedGame)
    if (game && session.phase === 'playing') {
      dispatch({ type: 'selectGame', id: game.id })
      say(game.title)
    }
    setParams(
      (p) => {
        p.delete('game')
        return p
      },
      { replace: true },
    )
  }, [requestedGame, games, session.phase, dispatch, say, setParams])

  const setCategory = (name: string | null) =>
    setParams(name ? { category: name } : {}, { replace: true })

  const toggleTimer = () => {
    if (countdown.phase === 'idle') countdown.start()
    else if (countdown.phase === 'running') countdown.pause()
    else if (countdown.phase === 'paused') countdown.resume()
  }

  const onSpace = () => {
    if (!current) pickRandom()
    else toggleTimer()
  }

  useHotkeys(
    { ' ': onSpace, r: () => countdown.reset(), n: pickRandom },
    session.phase === 'playing' && !confirmNew,
  )

  if (session.phase === 'setup') return <TeamSetup onStart={() => {}} />
  if (session.phase === 'finished') return <h1 className="text-6xl">Finished</h1>

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-4 text-2xl">
        <p className="font-bold">
          Round {session.round} · {teamLabel}
        </p>
        <button className="btn" onClick={() => setConfirmNew(true)}>
          New game
        </button>
      </div>

      {current ? (
        <GameDisplay
          game={current}
          teamLabel={teamLabel}
          onStartTimer={toggleTimer}
          onChange={() => dispatch({ type: 'selectGame', id: null })}
        />
      ) : (
        <GameSelect
          games={pool}
          categories={categories}
          category={category}
          onCategoryChange={setCategory}
          onPick={choose}
          onRandom={pickRandom}
          playedIds={session.playedGameIds}
        />
      )}

      {current && countdown.phase !== 'idle' && (
        <TimerView
          phase={countdown.phase}
          remainingMs={countdown.remainingMs}
          durationMs={countdown.durationMs}
          introCount={countdown.introCount}
          gameTitle={current.title}
          teamLabel={teamLabel}
          onTogglePause={toggleTimer}
          onReset={countdown.reset}
          onNext={pickRandom}
        />
      )}

      {confirmNew && (
        <ConfirmDialog
          title="Start a new game?"
          message="This clears all teams, scores and progress."
          confirmLabel="Yes, start over"
          onCancel={() => setConfirmNew(false)}
          onConfirm={() => {
            countdown.reset()
            dispatch({ type: 'newGame' })
            setConfirmNew(false)
          }}
        />
      )}
    </>
  )
}

export function Play() {
  return <GamesGate>{(games) => <PlayArea games={games} />}</GamesGate>
}
