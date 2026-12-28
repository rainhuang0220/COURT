import { home, verdictName } from './judge.js'
import { drawCode, wrap } from './paper.js'

const serif='News, "Songti SC", "Noto Serif CJK SC", SimSun, serif'
const sans='DM, "PingFang SC", "Microsoft YaHei", sans-serif'
const mono='Plex, "PingFang SC", sans-serif'
const ink='#211f1b', red='#b32b18', muted='#625a51', paper='#fbf8ef'

// Prefer a line break at a change of speaker. If the story is long,
// fit the whole paragraph before shrinking the type.
function storyLines(ctx,text,width,zh) {
  const sentences=text.match(zh?/[^。！？]+[。！？]?[」”]?/gu:/.*?(?:[.!?][”’]?(?=\s|$)|$)/gu)
    ?.map(s=>s.trim()).filter(Boolean)||[]
  if(sentences.length>=2&&sentences.length<=4&&sentences.every(s=>ctx.measureText(s).width<=width))return sentences
  return wrap(ctx,text,width,zh)
}
export async function paintJudgment(canvas,art,card) {
  const zh=card.lang==='zh'
  const t=(en,cn)=>zh?cn:en
  canvas.width=1080
  canvas.height=1350
  const ctx=canvas.getContext('2d')
  // Even on a weak connection, a stalled web font must not block saving.
  const assets=Promise.allSettled([art.decode(),document.fonts.load('540 48px DM'),
    document.fonts.load('500 28px Plex'),document.fonts.load('650 56px News'),document.fonts.load('italic 480 100px News')])
  let timeout
  await Promise.race([assets,new Promise(resolve=>{timeout=setTimeout(resolve,2400)})])
  clearTimeout(timeout)
  function print(s,font,x,y,color=ink,width=948,align='left') {
    ctx.fillStyle=color
    ctx.font=font
    ctx.textAlign=align
    ctx.fillText(s,x,y,width)
  }
  const rule=(y,x=64,end=1016)=>{ctx.fillStyle='#a39a8a';ctx.fillRect(x,y,end-x,2)}
  const meta='500 25px '+mono
  ctx.fillStyle=paper
  ctx.fillRect(0,0,1080,1350)
  print('COURT','650 52px '+serif,62,78)
  print(t('2091   /   HIGH COURT OF AI','公元 2091 年　 /　AI 最高法院'),meta,1016,75,ink,700,'right')
  if(art.complete&&art.naturalWidth){
    ctx.drawImage(art,0,art.naturalHeight*.045,art.naturalWidth,art.naturalHeight*.47,0,110,1080,338)
  }else{
    ctx.fillStyle=ink
    ctx.fillRect(0,110,1080,338)
    ctx.fillStyle=red
    ctx.beginPath()
    ctx.arc(540,279,115,0,Math.PI*2)
    ctx.fill()
  }
  rule(535,64,305)
  rule(535,775,1016)
  print(t('Judgment','判 决 书'),(zh?'680 66px ':'560 72px ')+serif,540,557,ink,435,'center')
  const body=(text,y,height,size,min,face,factor,story=false)=>{
    let font, lines, step
    for(;size>=min;size--){
      font=face(size)
      ctx.font=font
      lines=story?storyLines(ctx,text,941,zh):wrap(ctx,text,941,zh)
      step=Math.ceil(size*factor)
      if(lines.length*step<=height)break
    }
    step=Math.min(step,height/lines.length)
    for(const [i,line] of lines.entries()){
      const base=y+(i-(lines.length-1)/2)*step+Math.min(size,step)*.34
      print(line,font,67,base,ink,943)
    }
  }
  body(card.story,722,244,zh?51:50,25,n=>'515 '+n+'px '+sans,zh?1.46:1.28,true)
  // A red court seal marks the only decision, leaving the closing line free.
  const mark=verdictName(card)
  const wide=!zh||card.result==='R'
  const width=wide?344:202
  ctx.save()
  ctx.translate(69,929)
  ctx.rotate(-.031)
  ctx.lineWidth=4
  ctx.strokeStyle=red
  ctx.strokeRect(1,-49,width,98)
  ctx.lineWidth=1.4
  ctx.strokeRect(8,-42,width-14,84)
  print(mark,(zh?'710 60px ':'italic 570 67px ')+serif,width/2,20,red,width-28,'center')
  ctx.restore()
  rule(926,99+width,1016)
  body(card.line,1067,152,zh?54:59,25,n=>(zh?'680 ':'535 ')+n+'px '+serif,zh?1.34:1.15)
  rule(1162,64,818)
  print(t('What would your AI remember?', '你的 AI 还记得什么？'),'595 42px '+serif,64,1242,ink,735)
  print('rainhuang0220.github.io/COURT','500 25px '+mono,64,1298,muted,708)
  drawCode(ctx,home+'?lang='+card.lang)
  return canvas
}
