import type { CefrLevel, Track } from '../types'

export interface StarterPassage {
  id: string
  title: string
  track: Track
  level: CefrLevel
  text: string
}

export const STARTER_PASSAGES: StarterPassage[] = [
  {
    id: 'ielts-urban-trees',
    title: 'IELTS Reading · Urban Microclimates & Canopy',
    track: 'ielts',
    level: 'C1',
    text: `As rapid urbanisation accelerates across major metropolitan hubs, city planners increasingly rely on green infrastructure to mitigate the urban heat island effect. Empirical findings indicate that expanding street-level tree canopy can substantially lower surface temperatures during severe heatwaves. Nevertheless, municipal authorities frequently face a dilemma when allocating scarce budgets between short-term transit upgrades and long-term ecological resilience. Studies reveal that neighbourhoods with equitable access to shaded parks consistently exhibit lower rates of heat-related hospital admissions and stronger community well-being.`,
  },
  {
    id: 'ielts-remote-work',
    title: 'IELTS Writing/Reading · Productivity & Autonomy',
    track: 'ielts',
    level: 'B2',
    text: `Although hybrid schedules were initially perceived as a temporary disruption, contemporary research suggests that workplace autonomy can markedly enhance employee retention and sustained productivity. Conversely, prolonged isolation may erode spontaneous collaboration among junior colleagues who rely on informal mentorship. Consequently, forward-thinking enterprises are adopting structured guidelines that balance focused deep work at home with purposeful in-person workshops.`,
  },
  {
    id: 'comm-coffee-catchup',
    title: 'US Dialogue · Catching Up at a Coffee Shop',
    track: 'basic',
    level: 'B1',
    text: `Hey Maya! I haven't run into you in ages. How have things been going at your new job? Honestly, the first month was pretty hectic because I had to figure out a brand-new workflow from scratch. But everyone on my team turned out to be super supportive, so I'm finally getting the hang of it. Wanna grab an iced latte and catch up for twenty minutes before your next meeting?`,
  },
  {
    id: 'comm-airport-checkin',
    title: 'US Dialogue · Handling a Flight Delay',
    track: 'basic',
    level: 'A2',
    text: `Excuse me, I just got a text saying my flight to Seattle is delayed by two hours. Could you let me know if I'll still make my connecting flight? Let me look up your reservation right away. It looks tight, so I'd be happy to put you on an earlier standby list at no extra charge. Could I see your boarding pass and ID, please?`,
  },
]
