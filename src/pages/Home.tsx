import { Link, useNavigate } from 'react-router'
import { unlockAudio } from '../audio/audio'
import { useHost } from '../host/HostContext'

export function Home() {
  const navigate = useNavigate()
  const { say, play } = useHost()

  const start = () => {
    unlockAudio()
    play('start')
    say('Welcome to Minute to Win It! Let the games begin!')
    navigate('/play')
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-8 text-center">
      <h1 className="font-display text-[6rem] leading-none font-black tracking-tight text-accent">
        Minute to Win It
      </h1>
      <p className="font-display text-5xl font-bold text-accent2">Host</p>
      <p className="max-w-4xl text-3xl text-muted">
        Your party game host. Pick a challenge, run the 60-second clock, keep score and crown the
        winner, all from one big screen.
      </p>
      <button data-silent className="btn btn-primary btn-big" onClick={start}>
        ▶ Start Playing
      </button>
      <div className="flex gap-6 text-2xl font-bold">
        <Link className="underline underline-offset-8" to="/materials">
          Materials
        </Link>
        <Link className="underline underline-offset-8" to="/categories">
          Categories
        </Link>
        <Link className="underline underline-offset-8" to="/play">
          Play
        </Link>
      </div>
    </div>
  )
}
