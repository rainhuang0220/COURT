import { writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { agentFile, home, prompt, source } from '../docs/judge.js'
export const skill = [
  '---','name: court',
  'description: Play a fictional AI trial using a harmless detail from this conversation. Use when the user asks to play COURT, wants a personal mock verdict poster, or says 让 AI 审审我. Exclude real disputes and legal advice.',
  'license: MIT','---','',agentFile
].join('\n')
export const prompts = [
  '# COURT · Give this to your AI', '',
  '[中文](#中文) · [Download or copy](https://rainhuang0220.github.io/COURT/?lang=en) · [One file](agent.md)',
  '',
  'Paste the block into an existing conversation. Answer the charge in your own words. Open the poster link at the end and save the PNG. If you get a question about your last AI request first, the judge needs an example.',
  '',
  '```text',prompt.en,'```','',
  'Your chat provider processes the conversation. The link contains the public wording of the verdict after #. Read it before opening or sharing. If your app turns off links, copy the entire link into **Have a poster link?** on the [home page]('+home+'?lang=en).',
  '',
  '## 中文','',
  '把下面整段复制到一段已有的 AI 对话里。它起诉，你回一句。宣判后点「领取判决海报」就能保存图片。对话里没素材时，AI 会先问你最近让它做过什么。',
  '',
  '```text',prompt.zh,'```','',
  '对话由你的 AI 服务处理。判词写在链接的 # 后面。打开和分享前先检查内容。如果聊天软件没有把它变成可点的链接，可以把完整链接粘到[首页]('+home+'?lang=zh)的「已有海报链接？」里。',
  '',
  '[GitHub]('+source+') · [Agent Skill](skills/court/SKILL.md)',''
].join('\n')
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  for(const [file,text] of [['agent.md',agentFile],['skills/court/SKILL.md',skill],['PROMPT.md',prompts]]) {
    writeFileSync(new URL('../'+file,import.meta.url),text)
  }
}
