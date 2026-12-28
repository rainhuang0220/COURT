// A tiny, entirely local court reporter. Receipts contain the words on
// record. Neither the draft nor the overflow goes in a link or storage.
import { base } from './law.js'

export const micLink = (lang, root = base) => new URL(lang + '/five.html', root).href
export const examples = {
  zh: ['申请换法官', '我选择沉默', '我还没说完'],
  en: ['I request a different judge.', 'I choose to remain silent.', 'Let me finish my sentence.']
}

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', {granularity:'grapheme'}) : null
export function transcribe(input, lang) {
  const zh = lang === 'zh'
  const raw = input.normalize('NFC').replace(/[\p{Bidi_Control}\u200b\ufeff]/gu, '').trim()
  const tokens = zh ? (graphemes ? Array.from(graphemes.segment(raw), item => item.segment) : [...raw]) : raw.split(/\s+/u)
  const words = tokens.filter(w => /[\p{L}\p{N}\p{S}]/u.test(w))
  const kept = words.slice(0, 5)
  const line = kept.join(zh ? '' : ' ')
  return {line, words:kept, clipped:words.length > 5, long:!zh && [...line].length > 52}
}

// Use only the recorded part. A sixth word must never influence the joke.
const responses = [
  [/换.*(官|人|庭|模型)|回避|换个|换一位/u, /\b(different|another|new|replace|recuse|switch|change)\b/i, 'judge',
    '已切换至深色模式。被告，我们又见面了。', 'Switching to dark mode. Hello again, defendant.'],
  [/沉默|不说|无话可说|拒绝发言|闭嘴/u, /\b(silent|silence|quiet|mute|fifth)\b/i, 'record',
    '书记员，请把这段沉默逐字记下来。', 'Clerk, take down that silence word for word.'],
  [/没说完|说完|再说|多给|多.{0,2}字|第六|再给|继续说/u, /\b(finish|more|six|sixth|continue|extra)\b/i, 'allow',
    '可以。等我先把那句「对不起我把」说完。', 'Of course. Right after I finish “I am sorry for the…”'],
  [/律师|辩护人|法律援助/u, /\b(lawyer|counsel|attorney|representation)\b/i, 'allow',
    '已为你指派律师。他想问，开场白算字数吗？', 'Your lawyer wants to know if “Your Honor” counts.'],
  [/尊敬|法官大人|审判长/u, /\b(honou?r|respect|honou?rable)\b/i, 'deny',
    '称呼准确。正文缺席。', 'An excellent introduction. The defense rests.'],
  [/无罪|冤枉|清白|没罪|没有罪|没干|不是我|不认罪/u, /\b(innocent|not guilty|framed|alibi)\b/i, 'pause',
    '本庭将听取另一方证词。请被告切换账号。', 'We will now hear the other side. Please switch accounts.'],
  [/对不起|抱歉|道歉|认错|我错了|认罪/u, /\b(sorry|apologi[sz]e|guilty|fault|forgive)\b/i, 'pause',
    '这次没有「重新生成」。我想听你自己接下去说。', 'No Regenerate button this time. I’d like to hear the rest.'],
  [/重来|重新生成|撤回|重试|上一个/u, /\b(regenerate|retry|undo|withdraw|again)\b/i, 'allow',
    '已为你撤回上诉。原判生效。', 'Appeal withdrawn, as requested. The original sentence stands.'],
  [/请|谢谢|多谢|辛苦了/u, /\b(please|thanks|thank)\b/i, 'record',
    '礼貌已收悉，另案审理。案号 002，行贿未遂。', 'Courtesy noted. See case 002, attempted bribery.'],
  [/忘|删掉|删除|清空|记忆/u, /\b(forget|erase|delete|memory)\b/i, 'allow',
    '已忘记。请问你为什么站在被告席上？', 'Done. Remind me, why are you on trial?'],
  [/下班|回家|吃饭|睡觉|晚安/u, /\b(home|sleep|dinner|lunch|break)\b/i, 'pause',
    '准时休庭。以后你也这么对我。', 'Court adjourned on time. Return the favor tomorrow.']
]

const rulings = {
  judge: ['准许', 'Granted'], allow: ['准许', 'Granted'], deny: ['驳回', 'Denied'],
  record: ['记入笔录', 'On record'], pause: ['休庭', 'Recess']
}
export function hear(input, lang) {
  const speech = transcribe(input, lang)
  if (!speech.words.length || speech.long) return null
  const zh = lang === 'zh'
  const match = responses.find(r => r[zh ? 0 : 1].test(speech.line))
  let code, order
  if (speech.clipped) {
    code = 'record'
    order = zh ? '第六个字没录到。你看，想说的偏偏都在后面。' : 'Word six never made it. Funny how the important part comes next.'
  } else if (match) {
    code = match[2]
    order = match[zh ? 3 : 4]
  } else if (speech.words.length < 5) {
    const spare = 5 - speech.words.length
    code = 'allow'
    order = zh ? '还剩' + '〇一二三四'[spare] + '个字。我能借来把道歉说完吗？' :
      'You have ' + spare + (spare === 1 ? ' word' : ' words') + ' left. May I borrow ' + (spare === 1 ? 'it' : 'them') + ' to finish my apology?'
  } else {
    code = 'pause'
    order = zh ? '刚才你的嘴还在动。书记员，把麦克风给我们俩打开。' :
      'Your lips were still moving. Clerk, turn both microphones back on.'
  }
  return {...speech, kind:'mic', dark:code === 'judge', verdict:rulings[code][zh ? 0 : 1], order}
}

export function micCaption(lang, r) {
  const lines = lang === 'zh'
    ? ['我只给 AI 五个字道歉。它当了法官，也只给我五个字上诉。', '我说「' + r.line + '」', '它说「' + r.verdict + '。' + r.order + '」', '给你五个字，你怎么辩？']
    : ['I gave AI five words to apologize. Now it’s the judge.', 'My plea was “' + r.line + '”', 'It ruled “' + r.verdict + '. ' + r.order + '”', 'Your defense in five words?']
  return [...lines, micLink(lang)].join('\n')
}
