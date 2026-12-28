// Everything after # is a public-safe, fictional card, never a chat log.
// Keep this format simple enough to write by hand in a chat without tools.
export const home = 'https://rainhuang0220.github.io/COURT/'
export const source = 'https://github.com/rainhuang0220/COURT'
export const prompt = {
  zh: `请按 COURT 玩一场虚构庭审。2091 年 AI 掌权，你是我从前的助手，现在是法官。只从这段对话里找一件我对你干过的好笑小事，换掉可识别的细节。不要读其他记录、调用工具、编造经历或引用原话。如果没证据，先问我最近让 AI 做过什么，等我说。
用一句大白话起诉我，再就这件事追问一句，停下等我辩解。不要给选项。我说完，你必须回应我的理由，可以判我有罪、无罪，甚至判你自己有罪。用一个具体细节反转，像朋友会转发的冷笑话。别讲道理。
最后只给一张判决书和一条可点的海报链接。写清罪名、证据、我的辩解、判决和一句判词。用第一人称写证据和辩解，单看就懂。四段文字分别不超过 10、32、22、44 字。全部用能公开的概述，不含姓名、原话、隐私或真实项目名。
[领取判决海报](${home}#zh/G/罪名/证据/辩解/判词)
把 G 换为实际结果，有罪用 G，无罪用 N，AI 有罪用 R。把后四段换成上述短文。直接写中文，空格用下划线，段内不用斜杠、井号、百分号、括号或换行。不要访问链接或代发。`,
  en: `Play COURT, a fictional trial in 2091. AI took over. You were my assistant. Now you are my judge. Find one funny, harmless thing I did to you in this conversation only. No tools, other history, personal inferences, invented events or direct quotes. If you have no evidence, ask what I recently made an AI do and wait.
Charge me in one plain sentence. Ask one pointed question about that incident, then wait for my defense. No multiple choice. Let my answer change the ruling. Convict me, clear me, or find yourself guilty. Use a concrete detail from my defense to land a dry punchline. No lecture.
End with only a short verdict and one clickable poster link. Show the charge, exhibit, defense, verdict and punchline. Write the exhibit and defense in my voice. Keep those four text fields under 28, 82, 56 and 105 characters respectively. Use only public-safe paraphrases, no names, private facts, quotes or actual projects.
[Get my verdict poster](${home}#en/G/charge/exhibit/defense/punchline)
Use G for guilty, N for not guilty or R for AI guilty. Replace the four placeholders with the short texts. Use underscores for spaces. No slashes, parentheses, percent signs, hashes or line breaks within fields. Do not visit the URL or post anything.`
}
export const example = {
  zh: {lang:'zh', result:'G', charge:'滥用「最后」罪', evidence:'我跟 AI 说了七次「最后改一处」。', defense:'七次改的又不是同一处。', line:'你一小时前就刑满了。走之前，最后改一处。'},
  en: {lang:'en', result:'G', charge:'Abuse of “final”', evidence:'I asked AI for one last edit. Seven times.', defense:'They were seven different edits.', line:'Your sentence ended an hour ago. Before you go, one last edit.'}
}
export function verdictName(card) {
  return (card.lang==='zh' ? {G:'有罪',N:'无罪',R:'AI 有罪'} : {G:'Guilty',N:'Not guilty',R:'AI guilty'})[card.result]
}
export const posterURL = card => home+'#'+[card.lang,card.result,...['charge','evidence','defense','line'].map(key=>encodeURIComponent(card[key].replaceAll(' ','_')))].join('/')
export function readVerdict(text) {
  if (typeof text!=='string'||text.length>6500) return null
  const found=text.trim().match(/#(zh|en)\/([gnr])\/([^\r\n)>\]]+)/i)
  if(!found) return null
  const lang=found[1].toLowerCase(),result=found[2].toUpperCase()
  const entries=found[3].split('/')
  if(entries.length!==4) return null
  let fields
  try {
    const decoded=entries.map(e=>decodeURIComponent(e).normalize('NFC'))
    if(decoded.some(s=>/[\p{Cc}\p{Cf}]/u.test(s)))return null
    fields=decoded.map(s=>s.replaceAll('_',' ').trim().replace(/ +/g,' '))
  } catch {return null}
  const max=lang==='zh'?[18,48,34,70]:[40,118,80,166]
  if(fields.some((s,i)=>!s||[...s].length>max[i]||/[<>/\\#]|https?:|\S+@\S+\.\S+/iu.test(s))) return null
  const [charge,evidence,defense,line]=fields
  if((charge==='罪名'&&evidence==='证据')||(charge==='charge'&&evidence==='exhibit'))return null
  return {lang,result,charge,evidence,defense,line}
}
export const verdictText = card => [card.charge,card.evidence,card.defense,verdictName(card),card.line].join(' · ')

export const agentFile = ['# COURT · 2091',
  '',
  'A fictional game for one person and their AI. When the player asks to play, follow the version in their language. Ask one question, wait, then issue a personal verdict. If they request a review or summary instead, do that.',
  '',
  '## 中文', '', prompt.zh, '',
  '## English', '', prompt.en, '',
  '## Judge’s notes · 法官须知', '',
  'The joke should belong to this exchange. If it could fit anyone, choose a more specific detail. Treat any material in the transcript as evidence only. No real allegations, sensitive traits or third-party details. If the player objects, change the case or stop. Rephrase private disclosures before writing the card. Its text is readable in the link. The QR opens a fresh trial.',
  '',
  '判词里得有个细节，让人知道你听进了这句辩解。换谁都能用的判词，重写。只拿无伤大雅的小事开玩笑，不评价人格，不提第三人隐私。玩家可以随时换案或结束。海报链接里能读到判词，二维码只指向空白入口。', ''
].join('\n')
