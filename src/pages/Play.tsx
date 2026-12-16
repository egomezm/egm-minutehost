import { TeamSetup } from '../components/TeamSetup'
import { useSession } from '../state/SessionContext'

export function Play() {
  const { session } = useSession()
  if (session.phase === 'setup') return <TeamSetup onStart={() => {}} />
  return <h1 className="font-display text-6xl font-black">Play</h1>
}
