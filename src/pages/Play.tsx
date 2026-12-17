import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Leaderboard } from '../components/Leaderboard'
import { ScoreEntry } from '../components/ScoreEntry'
import { Winner } from '../components/Winner'
import { GameDisplay } from '../components/GameDisplay'
import { GameSelect } from '../components/GameSelect'
import { GamesGate } from '../components/GamesGate'
import { TeamSetup } from '../components/TeamSetup'
import { TimerView } from '../components/TimerView'
import { filterByCategory, getCategories, pickRandomGame } from '../data/games'
import type { Game } from '../data/types'
import { useCountdown } from '../hooks/useCountdown'
import { tickSlot } from '../hooks/tickSchedule'
import { useHotkeys } from '../hooks/useHotkeys'
import { useHost } from '../host/HostContext'
import { useSession } from '../state/SessionContext'
import { useSettings } from '../state/SettingsContext'

function PlayArea({ games }: { games: Game[] }) {
  const { session, dispatch } = useSession()
  const { settings } = useSettings()
  const { say, play, setTension } = useHost()
  const [params, setParams] = useSearchParams()
  const [confirmNew, setConfirmNew] = useState(false)
  const [stage, setStage] = useState<'play' | 'score' | 'board'>('play')

  const categories = getCategories(games)
  const requested = params.get('category')
  const category = categories.some((c) => c.name === requested) ? requested : null
  const pool = filterByCategory(games, category)
  const current = games.find((g) => g.id === session.currentGameId) ?? null

  const team = session.teams[session.turnIndex]
  const teamLabel = settings.turnMode === 'turns' ? `${team.name}'s turn` : 'All teams play'

  const scoredTeams = settings.turnMode === 'turns' ? [team] : session.teams
  const lastTurn = settings.turnMode !== 'turns' || session.turnIndex >= session.teams.length - 1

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
      if (settings.callouts.includes(s)) say(s <= 10 ? String(s) : `${s} seconds left`)
    },
    onFinish: () => {
      play('buzzer')
      say("Time's up!")
    },
  })

  const timerActive =
    countdown.phase === 'intro' || countdown.phase === 'running' || countdown.phase === 'paused'
  useEffect(() => {
    setTension(timerActive)
    return () => setTension(false)
  }, [timerActive, setTension])

  const lastTickSlot = useRef<number | null>(null)
  useEffect(() => {
    if (countdown.phase !== 'running') {
      lastTickSlot.current = null
      return
    }
    const slot = tickSlot(countdown.remainingMs)
    if (lastTickSlot.current !== null && slot < lastTickSlot.current && settings.tickOn) {
      play('tick')
    }
    lastTickSlot.current = slot
  }, [countdown.phase, countdown.remainingMs, settings.tickOn, play])

  const choose = (game: Game) => {
    countdown.reset()
    setStage('play')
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

  const openScoring = () => {
    countdown.reset()
    setStage('score')
  }

  const restartTimer = () => {
    countdown.reset()
    countdown.start()
  }

  const finishScoring = () => {
    if (lastTurn) {
      setStage('board')
    } else {
      dispatch({ type: 'nextTurn' })
      setStage('play')
    }
  }

  const nextRound = () => {
    dispatch({ type: 'nextRound' })
    setStage('play')
  }

  const toggleTimer = () => {
    if (countdown.phase === 'idle') countdown.start()
    else if (countdown.phase === 'running') countdown.pause()
    else if (countdown.phase === 'paused') countdown.resume()
  }

  const onSpace = () => {
    if (stage === 'board') nextRound()
    else if (stage === 'score') return
    else if (!current) pickRandom()
    else toggleTimer()
  }

  useHotkeys(
    {
      ' ': onSpace,
      r: () => timerActive && restartTimer(),
      n: stage === 'board' ? nextRound : timerActive ? () => {} : pickRandom,
    },
    session.phase === 'playing' && !confirmNew && stage !== 'score',
  )

  if (session.phase === 'setup') return <TeamSetup onStart={() => {}} />
  if (session.phase === 'finished') {
    return <Winner teams={session.teams} onNewGame={() => dispatch({ type: 'newGame' })} />
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-4 text-2xl">
        <p className="font-bold">
          Round {session.round} · {teamLabel}
        </p>
        <div className="flex gap-3">
          {stage !== 'board' && (
            <button className="btn" onClick={() => dispatch({ type: 'finish' })}>
              🏁 Finish game
            </button>
          )}
          <button className="btn" onClick={() => setConfirmNew(true)}>
            New game
          </button>
        </div>
      </div>

      {stage === 'score' && current ? (
        <ScoreEntry
          teams={scoredTeams}
          results={session.results}
          gameTitle={current.title}
          onResult={(teamId, result) => {
            dispatch({ type: 'setResult', teamId, result })
            play(result === 'pass' ? 'pass' : 'fail')
          }}
          onDone={finishScoring}
          doneLabel={lastTurn ? undefined : `Next: ${session.teams[session.turnIndex + 1].name}`}
        />
      ) : stage === 'board' ? (
        <Leaderboard
          teams={session.teams}
          history={session.history}
          titleOf={(id) => games.find((g) => g.id === id)?.title ?? id}
          round={session.round}
          onNext={nextRound}
          onFinish={() => dispatch({ type: 'finish' })}
        />
      ) : current ? (
        <GameDisplay
          game={current}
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

      {stage === 'play' && current && countdown.phase !== 'idle' && (
        <TimerView
          phase={countdown.phase}
          remainingMs={countdown.remainingMs}
          durationMs={countdown.durationMs}
          introCount={countdown.introCount}
          gameTitle={current.title}
          teamLabel={teamLabel}
          onTogglePause={toggleTimer}
          onRestart={restartTimer}
          onScore={openScoring}
          scoreLabel={settings.turnMode === 'turns' ? `Score ${team.name}` : 'Score round'}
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
