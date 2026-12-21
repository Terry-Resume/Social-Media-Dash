// The idea generator behind the Ideas tab.
//
// The published site has no server to hold a model key, so ideas are assembled
// from templates and live studio data: what is in the content library, which
// tickets just finished, and which milestone is next.
import { GAMES, read, routes } from '../studio/index.js'
import { SAMPLE_REACH, formatEngagement } from './reach.js'

const FORMATS = [
  { name: 'Before and after', format: 'Video', on: 'TikTok, Instagram', hook: t => `This room took eleven tries. Here is try one.`, why: 'A visible change holds people to the end of a short clip.', caption: t => `From grey boxes to ${t}.` },
  { name: 'One question, one developer', format: 'Video', on: 'TikTok, YouTube', hook: () => 'What did you cut that you still miss?', why: 'Faces and opinions draw more replies than footage alone.', caption: () => 'Ask us the next one in the comments.' },
  { name: 'Bug of the week', format: 'Video', on: 'TikTok, Bluesky', hook: () => 'We did not put this in the game.', why: 'Honest mistakes travel further than polished clips.', caption: () => 'Keep it or fix it?' },
  { name: 'Five-frame breakdown', format: 'Carousel', on: 'Instagram, LinkedIn', hook: t => `How ${t} gets drawn, in five steps.`, why: 'Process posts are saved, and saves keep them circulating.', caption: () => 'Save this for your own project.' },
  { name: 'Help us choose', format: 'Thread', on: 'Bluesky, X', hook: t => `Two versions of ${t}. One ships.`, why: 'A vote gives quiet followers an easy first reply.', caption: () => 'A or B?' },
]
const idea = (f, topic) => `**${f.name}: ${topic}** | ${f.on} | ${f.format}\nHook: ${f.hook(topic)}\nWhy it works: ${f.why} Its platforms average ${formatEngagement(f.on).toFixed(1)}% engagement in your recent numbers.\nCaption: ${f.caption(topic)}`

const topPlatform = () => { const [name, r] = Object.entries(SAMPLE_REACH).sort((a, b) => b[1].engagement - a[1].engagement)[0]; return `\n\nYour strongest platform lately is ${name === 'twitter' ? 'X' : name[0].toUpperCase() + name.slice(1)} at ${r.engagement}% engagement, so ideas lean toward formats that run there.` }

// Formats ranked by how their platforms have been performing, so ideas lean toward what is working.
export const rankedFormats = (reach = SAMPLE_REACH) => [...FORMATS].sort((a, b) => formatEngagement(b.on, reach) - formatEngagement(a.on, reach))

export function suggest(question) {
  const q = question.toLowerCase()
  const projects = read('workspace').projects
  const game = GAMES.find(g => q.includes(g.name.toLowerCase())) ?? GAMES[0]
  const project = projects[game.id]
  const tickets = project ? Object.values(project.tickets) : []
  const fresh = tickets.filter(t => t.status === 'done' && t.doneAt).sort((a, b) => b.doneAt.localeCompare(a.doneAt)).slice(0, 5).map(t => t.title.toLowerCase())
  const topics = fresh.length ? fresh : [game.pitch.toLowerCase()]
  const library = read('content')

  if (/analy|existing|more of|working/.test(q)) {
    const by = {}
    library.forEach(i => i.platforms.forEach(p => { by[p] = (by[p] ?? 0) + 1 }))
    const top = Object.entries(by).sort((a, b) => b[1] - a[1])
    const ready = library.filter(i => i.status === 'needs_post')
    return `You have ${library.length} pieces in the library. Most are planned for ${top[0][0]} (${top[0][1]}), and fewest for ${top.at(-1)[0]} (${top.at(-1)[1]}).\n\n${ready.length ? `${ready.length} are ready to post now:\n${ready.map((r, i) => `${i + 1}. ${r.title}`).join('\n')}` : 'Nothing is waiting to be posted.'}\n\nPost what is ready before filming more.${topPlatform()}`
  }
  if (/plan|week|7-day|calendar|sprint/.test(q)) {
    const names = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
    return `A week for ${game.name}, built from work that just finished:\n\n${rankedFormats().map((f, i) => `${i + 1}. **${names[i]}** ${f.name}: ${topics[i % topics.length]} (${f.on})`).join('\n')}\n\nThe week opens with the formats whose platforms are engaging best in your recent numbers.`
  }
  const next = project?.milestones.filter(m => m.date >= new Date().toISOString().slice(0, 10)).sort((a, b) => a.date.localeCompare(b.date))[0]
  return `Three ideas for ${game.name}, from tickets the team just closed:\n\n${rankedFormats().slice(0, 3).map((f, i) => idea(f, topics[i % topics.length])).join('\n\n')}${next ? `\n\nTime them before ${next.title} on ${new Date(`${next.date}T12:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}.` : ''}`
}

routes({ 'POST /api/ai': ({ body }) => ({ content: [{ type: 'text', text: suggest(body.messages.at(-1).content) }] }) })
