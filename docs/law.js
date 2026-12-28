import { cases } from './cases.js'

export const base = 'https://rainhuang0220.github.io/COURT/'
export const repo = 'https://github.com/rainhuang0220/COURT'
export const docket = ['retry', 'please', 'scope', 'credit', 'forget', 'voice', 'limit']
export const number = id => String(docket.indexOf(id) + 1).padStart(3, '0')
export const getCase = (id, lang) => cases.find(c => c.id === id)[lang]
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

export function caption(id, lang, result) {
  const c = getCase(id, lang)
  const lines = lang === 'zh' ?
    [c.confession, '2091 年，AI 成了我的法官。', '“' + result.order + '”', result.verdict + '。换你出庭 ↓'] :
    [c.confession, 'In 2091, AI became my judge.', '“' + result.order + '”', result.verdict + '. Your turn ↓']
  return [...lines, link(id, lang)].join('\n')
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
