export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface Game {
  id: string
  title: string
  category: string[]
  materials: string[]
  description: string
  instructions: string[]
  difficulty: string
}
