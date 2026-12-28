import { home, verdictName } from './judge.js'
import { drawCode, wrap } from './poster.js'

const serif = 'News, "Songti SC", "Noto Serif CJK SC", SimSun, serif'
const sans = 'DM, "PingFang SC", "Microsoft YaHei", sans-serif'
const mono = 'Plex, "PingFang SC", sans-serif'
const ink='#211f1b', red='#bc2b1b', muted='#6f675f', paper='#fbf8ef'
export async function paintJudgment(canvas, art, card) {
  const zh=card.lang==='zh'
  const t=(en,cn)=>zh?cn:en
  canvas.width=1080
  canvas.height=1350
  const ctx=canvas.getContext('2d')
  const [photo]=await Promise.allSettled([art.decode(),document.fonts.load('540 48px DM'),
    document.fonts.load('500 28px Plex'),document.fonts.load('650 56px News'),document.fonts.load('italic 480 100px News')])
  function print(s,font,x,y,color=ink,width=948,right=false) {
    ctx.fillStyle=color
    ctx.font=font
    ctx.textAlign=right?'right':'left'
    ctx.fillText(s,x,y,width)
  }
  const rule=y=>{ctx.fillStyle='#a39a8a';ctx.fillRect(64,y,952,2)}
  const meta='500 25px '+mono
  const label='500 27px '+mono
  ctx.fillStyle=paper
  ctx.fillRect(0,0,1080,1350)
  print('COURT','650 54px '+serif,62,79)
  print(t('2091   /   AI HIGH COURT   /   FICTION','2091   /   AI 最高法庭   /   虚构判决'),meta,1016,75,ink,700,true)
  if(photo.status==='fulfilled'&&art.naturalWidth) {
    ctx.drawImage(art,0,art.naturalHeight*.061,art.naturalWidth,art.naturalHeight*.49,0,113,1080,353)
    const fade=ctx.createLinearGradient(0,283,0,466)
    fade.addColorStop(0,'rgba(20,13,12,0)')
    fade.addColorStop(1,'rgba(20,13,12,.94)')
    ctx.fillStyle=fade
    ctx.fillRect(0,283,1080,183)
  } else {
    ctx.fillStyle=ink
    ctx.fillRect(0,113,1080,353)
    ctx.fillStyle=red
    ctx.beginPath()
    ctx.arc(540,261,103,0,Math.PI*2)
    ctx.fill()
  }
  print(t('THE CHARGE','被控罪名'),meta,66,421,paper,190)
  print(card.charge,'630 50px '+sans,1016,422,paper,740,true)
  const ruling=verdictName(card)
  print(ruling+t('.','。'),(zh?'700 106px ':'italic 490 129px ')+serif,59,605,red,944)
  rule(645)
  // Short, independent rows stay readable if a model overruns the prompt a little.
  function body(text, left, center, width, height, size, min, face, factor) {
    let font, lines, step
    for(;size>=min;size--) {
      font=face(size)
      ctx.font=font
      lines=wrap(ctx,text, width,zh||(!text.includes(' ')&&ctx.measureText(text).width>width))
      step=Math.ceil(size*factor)
      if(lines.length*step<=height) break
    }
    step=Math.min(step,height/lines.length)
    for(const [i,line] of lines.entries()) {
      const y=center+(i-(lines.length-1)/2)*step+Math.min(size,step)*.34
      print(line,font,left,y,ink,width)
    }
  }
  print(t('EXHIBIT','证据'),label,65,720,muted,155)
  body(card.evidence,240,710,774,106,zh?41:42,22,n=>'555 '+n+'px '+sans,1.23)
  print(t('MY PLEA','我说'),label,65,839,muted,155)
  body(card.defense,240,829,774,105,zh?41:42,24,n=>'555 '+n+'px '+sans,1.23)
  rule(894)
  body('“'+card.line+'”',62,1015,951,216,zh?60:69,29,n=>(zh?'680 ':'505 ')+n+'px '+serif,zh?1.32:1.13)
  rule(1135)
  print(t('What would your AI charge you with?', '你的 AI 会告你什么？'), '630 46px '+serif,64,1224,ink,741)
  print('rainhuang0220.github.io/COURT','500 26px '+mono,64,1285,red,704)
  drawCode(ctx,home+'?lang='+card.lang)
  return canvas
}
