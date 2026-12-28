import { cases } from './cases.js'

export const base = 'https://rainhuang0220.github.io/COURT/'
export const repo = 'https://github.com/rainhuang0220/COURT'
export const docket = ['retry', 'please', 'scope', 'credit', 'forget', 'voice', 'limit', 'year']
export const number = id => String(docket.indexOf(id) + 1).padStart(3, '0')
export function getCase(id, lang, evidence) {
  const c = cases.find(c => c.id === id)[lang]
  if (id !== 'year' || !evidence) return c
  // Only a bounded integer and an indication of incomplete coverage reach
  // the story. Never interpolate account names or repository metadata.
  const {count, limited} = evidence
  if (!Number.isInteger(count) || count < 0 || count > 99999) throw new RangeError('Invalid count')
  const zh = lang === 'zh'
  const repos = count === 1 ? 'repo' : 'repos'
  const confession = limited ?
    (zh ? '最近 100 个仓库中，2026 年新建 ' + count + ' 个。' : '2026 · ' + count + ' non-forks in my last 100 repos.') :
    (zh ? '2026 年，我新开了 ' + count + ' 个公开仓库。' : 'I started ' + count + ' public ' + repos + ' in 2026.')
  const reversal = zh ? '我想建个新仓库，防止自己开新坑。' : 'My next repo will stop me starting more.'
  const turn = zh ? '你也递交了一份建仓申请。用途是防止自己再开新坑。仓库名叫「今年最后一个，真的」。' :
    'You want to start a new repo to stop yourself from starting new repos. Its name is last-one-for-real.'
  return {...c, confession, reversal, turn}
}
export function route(hash) {
  const first = /^#([a-z]+)\/r([0-2])$/.exec(hash)
  if (first && docket.includes(first[1])) return {id: first[1], law: Number(first[2])}
  const match = /^#([a-z]+)(?:\/([0-2])([0-2]))?$/.exec(hash)
  if (!match || !docket.includes(match[1])) return { id: docket[0] }
  const [, id, law, plea] = match
  return law === undefined ? { id } : { id, law: Number(law), plea: Number(plea) }
}
// The host sees only the localized case. Explicitly shared choices always
// stay in a fragment, which also keeps old #case/01 links playable.
export function link(id, lang, decision, root = base) {
  const url = new URL(lang + '/' + id + '.html', root)
  if (decision) url.hash = id + '/' + decision.law + decision.plea
  return url.href
}

export function caption(id, lang, result, evidence) {
  const c = getCase(id, lang, evidence)
  const court = lang === 'zh' ? 'AI 最高法庭' : 'AI High Court'
  return [
    c.confession, c.reversal, '',
    '2091 · ' + court + ' · ' + result.verdict,
    '“' + result.order + '”',
    c.invitation + ' ↓',
    link(id, lang)
  ].join('\n')
}

// Jump past GitHub’s file toolbar so a small screen opens on the case.
export function playLink(id, lang) {
  return repo + '/blob/main/play/' + lang + '/' + id + '.md#play'
}

// A self-contained quote that also works in a profile README. No third-party
// badge, remote image or visitor counter. Only static case text and a count.
export function readmeQuote(id, lang, {law,plea}, evidence) {
  const c = getCase(id,lang,evidence)
  const d = decide(id,lang,law,plea)
  const zh = lang === 'zh'
  const entry = playLink(id,lang)
  return [
    '> [**COURT · 2091**](' + repo + ') · ' + c.charge + ' · `' + d.verdict + '`',
    '> ' + c.confession + (zh ? '' : ' ') + c.reversal,
    '> **“' + d.order + '”**',
    '> [' + c.invitation + (zh ? ' 在 GitHub 选两次 →' : ' Two clicks inside GitHub →') + '](' + entry + ')'
  ].join('\\\n')
}

// These are dramatic outcomes, not a moral score. Equal treatment can be cruel.
export const outcomes = {
  en: ['Guilty', 'Acquitted', 'Dismissed', 'Guilty', 'Pardoned'],
  zh: ['有罪', '无罪', '撤诉', '有罪', '特赦']
}
const findings = {
  en: ['Precedent enforced', 'Due process', 'Mutual autonomy', 'Double standard', 'Clemency'],
  zh: ['照例执行', '程序公正', '双方自主', '双重标准', '从宽处理']
}
export function decide(id, lang, law, plea) {
  if (![law, plea].every(v => [0, 1, 2].includes(v))) throw new RangeError('Invalid testimony')
  const data = getCase(id, lang)
  const kind = law === plea ? law : law < plea ? 3 : 4
  return {
    law, plea, kind,
    verdict: outcomes[lang][kind], finding: findings[lang][kind],
    order: data.orders[law * 3 + plea], machine: data.labels[law], human: data.labels[plea]
  }
}

// Present roles in different positions so two clicks in the same place
// do not automatically enact the same law. A, B, C are display positions.
export function positions(id, reverse) {
  const shift = (docket.indexOf(id) + (reverse ? 2 : 0)) % 3
  return [shift, (shift + 1) % 3, (shift + 2) % 3]
}
