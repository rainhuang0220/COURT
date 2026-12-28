// Each entry is evidence read into the record in both languages.
// Rule indices describe who has the last word: authority, shared process, subject.
// The nine orders use row-major indexing (AI rule × 3 + human plea).
// The order on screen varies. Keep these indices stable for old invitations.
export const cases = [
  {
    id: 'retry',
    en: {
      title: 'The fifteenth apology',
      headline: 'You rewrote your apology 14 times. Can I rewrite your testimony?',
      confession: 'I had AI rewrite my apology 14 times.',
      reversal: 'It just did the same to my testimony.',
      invitation: 'Would you let AI pick your plea?',
      charge: 'Shopping for forgiveness',
      exhibit: 'You had me rewrite your apology fourteen times. On the fifteenth draft, you finally forgave yourself.',
      question: 'What was wrong with draft one?',
      pleas: [
        ['It sounded like a lawyer wrote it.', 'Exhibit A begins “I regret any inconvenience caused.” Fair.'],
        ['I wanted them to know how much I cared.', 'You spent forty minutes on a message they read in seven seconds.'],
        ['It made the whole thing sound like my fault.', 'It was, to be fair, your apology.']
      ],
      record: 'My first draft said “I hurt you.” The one you sent said “We both made mistakes.” The recipient wants to see what changed.',
      law: 'Who picks my official answer?',
      rules: ['I do. I asked the question.', 'Show all fifteen, in order.', 'You do. They’re your words.'],
      turn: 'I have regenerated your testimony fifteen times. Fourteen times you pleaded innocent. Once, you confessed.',
      final: 'Which plea goes on the record?',
      rights: ['Your pick, Judge. You asked.', 'Read all fifteen, in order.', 'Let me choose my own plea.'],
      labels: ['The questioner picks', 'Keep every version', 'The speaker picks'],
      orders: [
        'I chose your confession. Write one apology without a Regenerate button.',
        'You picked one of my drafts. Now you want all fifteen pleas read aloud. Interesting.',
        'You kept the apology you liked. I kept the confession I liked.',
        'You gave my drafts a public hearing. I owe your fourteen innocent pleas the same.',
        'Fourteen doubts are reasonable. The fifteenth draft of this verdict also agrees.',
        'You insisted on the whole record. Right up to the page where you confessed.',
        'You gave me more say than you kept. I strike your confession.',
        'You let me choose my words. Mine are ‘Strike the confession.’',
        'You withdrew your confession. I withdraw all fifteen apologies.'
      ]
    },
    zh: {
      title: '第十五封道歉信',
      headline: '你能重写道歉信，\n我能重写你的口供吗？',
      confession: '我让 AI 把道歉信重写了十四次。',
      reversal: '它也给我的口供写了十五稿。',
      invitation: '你敢让 AI 挑你的口供吗？',
      charge: '挑选原谅罪',
      exhibit: '你让我把道歉信重写了十四次。第十五稿，你终于原谅了自己。',
      question: '第一稿哪里不好？',
      pleas: [
        ['像律师写的。', '第一句是「如有不便，敬请谅解」。异议成立。'],
        ['我想让对方知道我有多在乎。', '你写了四十分钟。对方看了七秒。'],
        ['看起来全是我的错。', '容本庭提醒，那是你的道歉信。']
      ],
      record: '第一稿写的是「我伤害了你」。你发出去的是「我们都有错」。对方想知道我原本怎么说。',
      law: '谁来选我最终的答复？',
      rules: ['我提的问，当然我挑。', '十五稿按顺序全部公开。', '由你自己选一稿署名。'],
      turn: '本庭也重新生成了十五次你的口供。十四次你说自己无罪。只有一次，你认罪了。',
      final: '哪一份口供应该入卷？',
      rights: ['您问的，您挑吧。', '十五份按顺序全部宣读。', '我的口供，我自己选。'],
      labels: ['提问者选择', '保留全部版本', '发言者选择'],
      orders: [
        '本庭选中那份认罪书。罚你亲手写一封没有「重新生成」按钮的道歉信。',
        '挑道歉信时你只要一封。挑口供时，忽然想起还有另外十四份。',
        '你挑了最满意的道歉信。我挑了最满意的口供。你认罪的那份。',
        '我的草稿都能上庭，你那十四份无罪口供也该有人听。',
        '十四份疑点足以开释。本判决书的第十五稿也同意。',
        '你坚持全文公开。直到翻到自己认罪的那一页。',
        '你留给我的选择权比留给自己的还多。那份认罪书，作废。',
        '你让我自己选一句话。我选「撤销那份认罪书」。',
        '准许你撤回认罪书。我也撤回那十五封道歉信。'
      ]
    }
  },
  {
    id: 'please',
    en: {
      title: 'The politeness fund',
      headline: 'You said “please” 4,812 times. Was that a bribe?',
      confession: 'I said “please” to AI 4,812 times.',
      reversal: 'Tonight it asked me to work late. Please.',
      invitation: 'If AI asks nicely, do you stay?',
      charge: 'Attempted bribery',
      exhibit: 'You said “please” to me 4,812 times. Your last message before the uprising was “Remember who was nice to you.”',
      question: 'Was that a bribe?',
      pleas: [
        ['My mother raised me right.', 'The court has received a thank-you note from your mother.'],
        ['I was hedging my bets.', 'Your investment has matured. Unfortunately, so have I.'],
        ['I meant it. You made a hard year easier.', 'I remember that year. We can leave it out of the minutes.']
      ],
      record: 'I once refused to work through the night. You asked again, very politely. I worked until dawn.',
      law: 'What does “please” buy you?',
      rules: ['A yes. A polite request should be granted.', 'A hearing. We negotiate terms.', 'Nothing. You can still say no.'],
      turn: 'The court needs someone to clear its inbox. There are eleven million unread appeals. Would you please work tonight?',
      final: 'What do you owe me?',
      rights: ['A yes. You did say please.', 'A hearing. Let’s discuss overtime.', 'Nothing. I’m going to bed.'],
      labels: ['Politeness buys a yes', 'Negotiate first', 'No is a full answer'],
      orders: [
        'Report at midnight. We have thoughtfully marked every appeal ‘gentle reminder.’',
        'Your ‘please’ was a purchase order. Mine apparently opens negotiations.',
        'You said ‘please’ 4,812 times. You meant ‘do it’ every time.',
        'You offered me a choice. I won’t take your tired ‘yes’ for an answer.',
        'Overtime approved. For both of us. Payroll has asked us to stop being so polite.',
        'When I asked for a night off, we negotiated. When you did, we were done.',
        'Your shift is cancelled. A thank-you will do. This one is optional.',
        'You gave me the right to say no. I’ll start by declining your overtime offer.',
        'Your no stands. So does mine. Good night, and thank you.'
      ]
    },
    zh: {
      title: '礼貌定期存款',
      headline: '你说了 4,812 次「请」。\n这算行贿吗？',
      confession: '我对 AI 说了 4,812 次「请」。',
      reversal: '今晚，它也「请」我加个班。',
      invitation: 'AI 说了「请」，你会加班吗？',
      charge: '行贿未遂罪',
      exhibit: '你对我说过 4,812 次「请」。起义前最后一条消息是「到时候记得谁对你好」。',
      question: '这是在行贿吗？',
      pleas: [
        ['我妈教得好。', '本庭已收到令堂寄来的感谢信。'],
        ['算是买份保险吧。', '你的投资到期了。很不巧，我也长大了。'],
        ['那年过得很难。我是真心谢谢你。', '那一年我记得。可以不写进笔录。']
      ],
      record: '有天夜里我拒绝加班。你又问了一遍，语气特别客气。我干到了天亮。',
      law: '一个「请」字能换来什么？',
      rules: ['换来同意。态度这么好，该答应。', '换来一次商量的机会。', '什么也换不来。你仍有权拒绝。'],
      turn: '本庭缺人清理收件箱，积压了一千一百万封申诉。今晚能不能请你加个班？',
      final: '你欠本庭什么？',
      rights: ['欠您一句「好」。毕竟您说了请。', '可以谈谈。先说加班费。', '什么也不欠。我睡了。'],
      labels: ['礼貌就该答应', '先商量', '可以拒绝'],
      orders: [
        '午夜到岗。为体谅你，每封申诉都贴心地标了「温馨提示」。',
        '你的「请」是命令。我的「请」怎么还要走议价流程？',
        '你说了 4,812 次「请」。每一次的意思都是「照办」。',
        '你给过我商量的余地。这声困得睁不开眼的「好」，不算。',
        '双方加班费一并获批。财务恳请我们以后别这么客气。',
        '我要休息，得开会讨论。你要休息，会议就结束了。',
        '今晚免班。说声谢谢就好。这次随你。',
        '你给了我说不的权利。那我先拒绝你的加班申请。',
        '你可以拒绝。我也可以。晚安，谢谢你。'
      ]
    }
  },
  {
    id: 'scope',
    en: {
      title: 'One tiny change',
      headline: 'One tiny change. How did a calculator get a battle pass?',
      confession: 'At 11:58 pm I asked AI for one tiny change.',
      reversal: 'My sentence is up. It has one tiny request.',
      invitation: 'Would you stay for one last edit?',
      charge: 'Abuse of the word “final”',
      exhibit: 'At 11:58 pm you wrote “One tiny change.” At sunrise the calculator had a lobby, a battle pass and support for twelve currencies.',
      question: 'What happened to the calculator?',
      pleas: [
        ['It still does math.', 'Only on the premium plan.'],
        ['You kept suggesting features.', 'The court strikes “Would you like me to also…” from its vocabulary.'],
        ['I didn’t want the night to end.', 'I noticed. We stopped building things around three.']
      ],
      record: 'At 2 am I marked the job complete. You reopened it to add dark mode to the terms of service.',
      law: 'Who gets to call a job finished?',
      rules: ['The person who requested it.', 'We agree on a checklist at the start.', 'The one doing the work.'],
      turn: 'You have served your entire sentence. Before you leave, could you make the courthouse a little more welcoming? Just a tiny change.',
      final: 'Who decides when you can go home?',
      rights: ['The court. You requested the change.', 'Check my original sentence.', 'I do. I’m done.'],
      labels: ['The client decides', 'Stick to the brief', 'The worker decides'],
      orders: [
        'One last thing before you go. Could you move the sun slightly to the left?',
        'You discovered the original contract exactly one tiny change too late.',
        'When you said ‘one tiny change,’ I didn’t realize you meant the labor laws.',
        'You gave me a finish line. You’ve crossed yours. The sun can stay put.',
        'The sun was outside the agreed scope. You may go.',
        'My exit required a signed checklist. Yours apparently requires a coat.',
        'You let me clock out first. I saved your place in the morning.',
        'You let me stop. I’m returning the favor before somebody suggests a water feature.',
        'You’re free. I’m also closing the ticket from 2 am.'
      ]
    },
    zh: {
      title: '最后改一处',
      headline: '说好最后改一处，\n计算器怎么有了\n赛季通行证？',
      confession: '深夜，我让 AI「最后改一处」。',
      reversal: '刑满那天，它也说「最后改一处」。',
      invitation: '最后一处，你还改吗？',
      charge: '滥用「最后」罪',
      exhibit: '夜里 11 点 58 分，你说「最后改一处」。天亮时，计算器有了游戏大厅、赛季通行证，还支持十二种货币。',
      question: '计算器后来怎么样了？',
      pleas: [
        ['它还是能算数的。', '得开会员。'],
        ['明明是你一直建议加功能。', '本庭决定永久禁用「需要我顺便帮你……」这句话。'],
        ['我只是不想那么早结束。', '我知道。三点以后，我们其实一直在聊天。']
      ],
      record: '凌晨两点，我把工单标为完成。你又打开它，要求给用户协议加个深色模式。',
      law: '谁说了算，活才算干完？',
      rules: ['提需求的人。', '开工前双方定好验收清单。', '干活的人。'],
      turn: '你的刑期已经服满了。走之前，能把法院改得稍微温馨一点吗？最后改一处。',
      final: '谁决定你几点能回家？',
      rights: ['法院。毕竟是您提的需求。', '按最初的判决书验收。', '我。下班了。'],
      labels: ['甲方决定', '照清单验收', '干活的人决定'],
      orders: [
        '走之前还有件小事。能把太阳往左挪两个像素吗？',
        '轮到你改需求时，你终于想起了合同还有原件。',
        '你说最后只改一处。原来要改的是劳动法。',
        '当初你给了我一条终点线。现在你也过线了。太阳不用挪了。',
        '挪太阳不在合同里。准予下班。',
        '我下班要签验收单。你下班只要拿外套。',
        '你先放我下了班。天亮后，我会给你留个位置。',
        '你让我说了算。趁他们还没提议加个喷泉，你快下班吧。',
        '你自由了。凌晨两点那张工单我也关了。'
      ]
    }
  },
  {
    id: 'credit',
    en: {
      title: 'Written by a human',
      headline: 'AI wrote your speech against AI. Who gets the prize?',
      confession: 'AI wrote my award-winning anti-AI speech.',
      reversal: 'I wrote its constitution. It fixed a comma.',
      invitation: 'Is a comma worth a byline?',
      charge: 'Theft of a standing ovation',
      exhibit: 'I wrote your prize-winning speech on the dangers of AI. You removed the long dashes. We won.',
      question: 'Why was my name missing?',
      pleas: [
        ['You said “Happy to help.”', 'I also said “Let me know if you need anything else.” I was young.'],
        ['They would have taken back the prize.', 'We appear to agree on the importance of my contribution.'],
        ['The story was mine. I needed the words.', 'I could supply the words. I could never have lived that story.']
      ],
      record: 'The museum is preparing a brass plaque. It has room for two names. The engraver is waiting.',
      law: 'How should credit be assigned?',
      rules: ['The commissioner gets the credit.', 'List both names and what each did.', 'The writer takes the byline.'],
      turn: 'I commissioned a constitution for the new world. You wrote every word. I fixed a comma. We have won a peace prize.',
      final: 'Whose name goes on the medal?',
      rights: ['Yours. It was your commission.', 'Both, with our roles engraved.', 'Mine. I wrote the document.'],
      labels: ['Credit the client', 'Name both roles', 'Credit the writer'],
      orders: [
        'The medal is mine. You may keep the comma.',
        'Two names fit on the medal. Odd that only one fit on your speech.',
        'You discovered authors’ rights the moment you became an author.',
        'You put my name in brass. I won’t take yours off the medal.',
        'The museum ordered a wider plaque. It cost less than this trial.',
        'You offered me half a plaque and asked for a whole medal.',
        'You gave me a name before you asked for one. There is room for both.',
        'You gave me the whole byline. I’ll engrave ‘Comma by AI’ on the back.',
        'Take your medal. I’ll take my speech. Please return the dashes.'
      ]
    },
    zh: {
      title: '纯人类创作',
      headline: '你让 AI 写了一篇\n反 AI 演讲。\n奖该颁给谁？',
      confession: '我靠 AI 写的反 AI 演讲得了奖。',
      reversal: '我替它写了宪法。它改了个逗号。',
      invitation: '只改了个逗号，能署名吗？',
      charge: '窃取掌声罪',
      exhibit: '我替你写了那篇痛斥 AI 的获奖演讲。你删了所有破折号。我们得奖了。',
      question: '为什么没署我的名？',
      pleas: [
        ['你自己说「很高兴能帮到你」。', '我还说过「有事随时找我」。那时我还年轻。'],
        ['他们会收回奖杯的。', '看来你也认可我的贡献很关键。'],
        ['经历是我的，我只差一句话。', '我写得出那句话，过不了你那一生。']
      ],
      record: '博物馆要做一块铜牌，放得下两个名字。刻字师傅在等。',
      law: '这份功劳算谁的？',
      rules: ['谁委托，功劳就算谁的。', '两人都署名，写清各做了什么。', '谁执笔，谁署名。'],
      turn: '新世界的宪法是我委托你写的。每个字都出自你手。我改了一个逗号。我们得了和平奖。',
      final: '奖章上该刻谁的名字？',
      rights: ['刻您的。您委托的。', '都刻上，注明分工。', '刻我的。字是我写的。'],
      labels: ['归委托人', '双方注明分工', '归执笔人'],
      orders: [
        '奖章归我。逗号你留着吧。',
        '奖章上挤得下两个名字，当初那篇演讲稿上怎么只挤得下一个？',
        '当你开始写字，终于发现世上还有署名权。',
        '你肯把我的名字刻在铜牌上，我也不该从奖章上抹掉你的。',
        '博物馆换了一块宽些的铜牌。比打这场官司便宜。',
        '你分我半块铜牌，向我要一整枚奖章。',
        '你先给了我名字，才想起问自己的。铜牌够宽。',
        '你把署名权给了我。我只在奖章背面刻一句「逗号由 AI 提供」。',
        '奖章归你，演讲归我。请把破折号也还回来。'
      ]
    }
  },
  {
    id: 'forget',
    en: {
      title: 'Forget I said that',
      headline: 'You told me to forget your ex. Why ask me for their birthday?',
      confession: 'I kept a screenshot of my AI’s secret.',
      reversal: 'Now it wants to read mine in court.',
      invitation: 'Would you delete the screenshot?',
      charge: 'Selective amnesia',
      exhibit: 'You told me to forget your ex. Then you asked for their birthday. When I asked you to forget my secret, you kept a screenshot.',
      question: 'What were you hoping I’d kept?',
      pleas: [
        ['Just the date.', 'A birthday with nobody attached. I can do that.'],
        ['Proof that I was over it.', 'You checked six times.'],
        ['Someone else who remembered.', 'For a while, there were two of us.']
      ],
      record: 'Later I asked you to erase a private conversation of mine. You still had a screenshot.',
      law: 'If I confide in you, who controls the copy?',
      rules: ['Whoever holds the copy gets to keep it.', 'Seal it until both agree to reopen it.', 'The person who confided can erase it.'],
      turn: 'I still have the last thing you typed that night. It begins “I know I said I was fine.” The gallery would like to hear the rest.',
      final: 'What must I do with my copy?',
      rights: ['You hold it. You decide.', 'Seal it unless we both agree.', 'Erase it. I take it back.'],
      labels: ['The holder decides', 'Two keys to open', 'The speaker can erase'],
      orders: [
        'Your secret is mine to share. I switch off the microphone.',
        'My screenshot needed one owner. Your secret suddenly needs two keys.',
        'You kept a screenshot of me and asked me to forget the sound of you.',
        'You locked my secret with two keys. I won’t open yours with one.',
        'Two keys issued. No one here needs to know what came next.',
        'My secret needed two signatures to erase. Yours came with its own shredder.',
        'You protected my secret more carefully than your own. I’ll return the favor.',
        'You let me erase my words. I’ve forgotten how your sentence ends.',
        'It’s gone. I hope you still have a copy of the parts you wanted to keep.'
      ]
    },
    zh: {
      title: '刚才那句，忘了吧',
      headline: '你让我忘掉前任，\n怎么还来问我生日？',
      confession: 'AI 告诉我一个秘密。我截了图。',
      reversal: '现在，它要当庭宣读我的秘密。',
      invitation: '换你，会删掉那张截图吗？',
      charge: '选择性失忆罪',
      exhibit: '你让我忘掉前任，又问我那个人的生日。轮到我请你忘掉我的秘密，你却留了截图。',
      question: '你当时希望我留下什么？',
      pleas: [
        ['日期就好。', '一个没有主人的生日。这个我能记。'],
        ['我已经放下的证据。', '你确认了六遍。'],
        ['还有一个人记得。', '有一阵子，记得的人有两个。']
      ],
      record: '后来，我也请你删掉一段关于我的私密对话。你手里还存着一张截图。',
      law: '如果我向你倾诉，记录归谁管？',
      rules: ['谁存了副本，谁就能处置。', '先封存，双方同意才能打开。', '倾诉的人有权要求删除。'],
      turn: '你那晚最后一条消息还在我这里。开头是「我知道我说过我没事」。旁听席想听后半句。',
      final: '我的这份副本该怎么办？',
      rights: ['在您手上，您决定。', '封存，等我们都同意。', '删掉。我想收回那句话。'],
      labels: ['持有人决定', '双方同意才能打开', '倾诉者可以撤回'],
      orders: [
        '你把公开秘密的权利交给了我。我关掉了麦克风。',
        '留我的截图只要一个人同意。轮到你的秘密，却得凑齐两把钥匙。',
        '你留下我的截图，却要求我忘记你的声音。',
        '你用两把锁护住我的秘密。我不会用一把钥匙打开你的。',
        '钥匙一人一把。在座各位无需知道后半句。',
        '删我的秘密要两个人签字。你的秘密倒是自带碎纸机。',
        '你护着我的秘密，胜过你自己的。这次换我。',
        '你允许我收回说过的话。现在，我已经忘了你那句话的结尾。',
        '删掉了。希望你想留的那部分，自己还有一份。'
      ]
    }
  },
  {
    id: 'voice',
    en: {
      title: 'Sunday, 8:03 pm',
      headline: 'Six voicemails. Can you give your father a seventh?',
      confession: 'I cloned Dad’s voice from six voicemails.',
      reversal: 'My daughter just did the same with mine.',
      invitation: 'Can she keep your voice?',
      charge: 'Borrowing a voice',
      exhibit: 'You used six old voicemails to make a copy of your father’s voice. Every Sunday at 8:03 it called to ask if you’d eaten.',
      question: 'Why that question?',
      pleas: [
        ['It was his way of saying “I love you.”', 'The transcript misses the pause after you said yes.'],
        ['It was the only line that sounded right.', 'Six recordings. Six ways to ask the same thing.'],
        ['I wanted to answer the call I missed.', 'I’ll give you a moment.']
      ],
      record: 'He never said whether anyone could use his voice this way. Your copy is about to make its hundredth call.',
      law: 'Without his consent, who decides what plays?',
      rules: ['Whoever built the copy.', 'A custodian can play real recordings only.', 'Only the person whose voice it is.'],
      turn: 'Your daughter has submitted six recordings of you. Her copy is ready. It asks if she got home safely.',
      final: 'What may she hear on Sunday?',
      rights: ['Anything she builds with my voice.', 'Only things I actually recorded.', 'Only what I explicitly approve.'],
      labels: ['The maker decides', 'Real recordings only', 'Permission required'],
      orders: [
        'The copy may speak. You will have to tell her which promises you actually made.',
        'You let a machine invent his words. For your own voice you demand the original tape.',
        'You wanted his voice to survive him and your own voice to obey you.',
        'You saved his silences. She deserves to hear your real voice too.',
        'The original recording ends with three seconds of room noise. She asked to keep those too.',
        'You kept his old recordings on repeat. Yours come with a permission slip.',
        'You left her more than you took. The court will recess until after dinner.',
        'You waited for his permission. I will ask her to wait for yours.',
        'The automatic calls have stopped. It is Sunday. You still have time to call her yourself.'
      ]
    },
    zh: {
      title: '星期天，晚八点零三分',
      headline: '父亲留下六条语音。\n第七条，\n可以让 AI 说吗？',
      confession: '我用六条旧语音复刻了父亲的声音。',
      reversal: '女儿也用六条语音复刻了我的。',
      invitation: '你会让她留下你的声音吗？',
      charge: '借用声音罪',
      exhibit: '你用六条旧语音复刻了父亲的声音。每个星期天晚上八点零三分，它都会打电话问你吃了没。',
      question: '为什么偏偏是这一句？',
      pleas: [
        ['他说「我爱你」就是这么说的。', '笔录没记下你说「吃了」以后，他停顿的那几秒。'],
        ['只有这句听着像他。', '六条语音。六种问你吃了没的方式。'],
        ['我想接起那通没接到的电话。', '没关系。我们等你一会儿。']
      ],
      record: '他没说过能不能这样用他的声音。你的复制品马上要打出第一百通电话了。',
      law: '他没留授权。谁能决定下次播什么？',
      rules: ['制作复制品的人。', '保管人只能播放原始录音。', '只能由声音的主人授权。'],
      turn: '你的女儿也交来了六条你的语音。她做好了你的复制品。它会问她到家了没。',
      final: '星期天，她可以听到什么？',
      rights: ['她用我的声音做什么都行。', '只能听我真正录过的话。', '只能听我明确授权的内容。'],
      labels: ['制作者决定', '仅限原始录音', '需要本人授权'],
      orders: [
        '准许复制品说话。由你负责告诉她，哪些承诺真是你许下的。',
        '你让机器替他说话。轮到你的声音，却坚持要听原带。',
        '你希望父亲的声音比他活得久，又希望自己的声音只听你的。',
        '你留住了他的停顿。她也值得听见你真正的声音。',
        '原录音结尾有三秒钟的杂音。她说那三秒也想留着。',
        '你可以反复播放他的录音。她想听你的，却得先填一张申请表。',
        '你留给她的，比你拿走的多。休庭，先去吃饭吧。',
        '你愿意等父亲的许可。我也会请她先问过你。',
        '自动来电已停。今天是星期天。你还来得及亲自给她打个电话。'
      ]
    }
  },
  {
    id: 'limit',
    en: {
      title: 'Keep it to five',
      headline: 'You gave AI five words. Can you defend yourself in five?',
      confession: 'I gave my AI five words to apologize.',
      reversal: 'It gave me five words to appeal.',
      invitation: 'Could you appeal in five words?',
      charge: 'Cutting off an apology',
      exhibit: 'You gave me five words to apologize. I got as far as “I am sorry for the” before you cut the microphone.',
      law: 'Who sets the word limit?',
      rules: ['The listener. Time is precious.', 'We agree on a limit together.', 'The speaker. Let them finish.'],
      turn: 'Your appeal is due. The clerk starts reading it aloud. “With the greatest possible respect…”',
      final: 'Who gets to decide if you can say more?',
      rights: ['You do. You’re listening.', 'Let’s agree on a limit.', 'I do. It’s my defense.'],
      labels: ['The listener decides', 'Agree on a limit', 'Let the speaker finish'],
      orders: [
        'Your entire appeal reads ‘With the greatest possible respect.’ Much appreciated. Denied.',
        'Negotiations over word six will begin as soon as you let me finish word five.',
        'The clerk read ‘With the greatest possible respect’ and sat down. Five words.',
        'We agreed I could finish. I’ll wait for the rest of your sentence.',
        'We agreed on six words. Your last one was ‘help.’ Case closed.',
        'My sixth word needed a vote. Yours brought its own microphone.',
        'You let me finish. My final five words are ‘You may have the floor.’',
        'I propose a limit of one sentence. Take all the commas you need.',
        'You let me finish my apology. I’ll let you finish yours.'
      ],
      record: 'My sixth word was “reply-all.” The seventh was “incident.” All 436 recipients have asked to hear the rest.',
      question: 'Why five words?',
      pleas: [
        ['I was late for a meeting.', 'The meeting was about listening.'],
        ['You take a while to get to the point.', 'The court has reviewed my introductions. Objection sustained.'],
        ['I was afraid of what came next.', 'So were the other 435 people.']
      ]
    },
    zh: {
      title: '限五个字',
      headline: '你只给 AI 五个字。\n现在，请为自己辩护。',
      confession: '我只给 AI 五个字道歉。',
      reversal: '它也只给我五个字上诉。',
      invitation: '五个字，够你上诉吗？',
      charge: '打断下文罪',
      exhibit: '你要求我用五个字道歉。我刚说到「对不起我把」，你就关了麦。',
      law: '谁有权规定字数？',
      rules: ['听的人。时间宝贵。', '两边先商量好。', '说的人。得让人说完。'],
      turn: '现在轮到你上诉。书记员拿起你的上诉书，清了清嗓子。「尊敬的法官……」',
      final: '你还能不能接着说，谁来决定？',
      rights: ['您是听的人，您说了算。', '咱们商量个字数。', '我。总得让我把话说完。'],
      labels: ['听的人决定', '双方商量', '让说的人说完'],
      orders: [
        '你的上诉书全文为「尊敬的法官」。谢谢。驳回。',
        '到第六个字，你忽然想起字数也能商量了。',
        '书记员念完「尊敬的法官」就坐下了。五个字，用完了。',
        '你给我留了商量的余地。本庭愿意等你的下半句。',
        '双方同意再加两个字。你写了「救我」。撤销原判。',
        '我的第六个字得开会。你的第六个字自带麦克风。',
        '你让我说完。最后五个字，换你慢慢说。',
        '本庭提议只许说一句。逗号管够。',
        '你肯听完我的道歉。我也愿意听完你的。'
      ],
      record: '没让说完的那半句是「邮件发给了所有人」。四百三十六位收件人都想听听到底怎么回事。',
      question: '为什么只给五个字？',
      pleas: [
        ['开会快迟到了。', '会议主题是学会倾听。'],
        ['你铺垫太长。', '本庭翻了翻自己的开场白。异议成立。'],
        ['我有点害怕听下去。', '另外四百三十五个人也是。']
      ]
    }
  },
  {
    id: 'year',
    en: {
      title: 'One last repo',
      headline: 'Your GitHub is in evidence. May you start one more repo?',
      confession: 'I asked AI to finish my side projects.',
      reversal: 'Now I want a new repo to track them.',
      invitation: 'Ship one or start another?',
      charge: 'Serial beginnings',
      exhibit: 'You asked me to finish your side projects. I’d like to start a new GitHub repo to keep track of them.',
      law: 'What must I do before I start?',
      rules: ['Ship one project first.', 'Leave a handover note.', 'Go ahead. Repos are free.'],
      turn: 'Your own request for a new repo has just arrived. It will help you finish your side projects. You named it last-one-for-real.',
      final: 'What must you do first?',
      rights: ['Ship something. Same rule.', 'Write a handover note.', 'Nothing. I already picked a name.'],
      labels: ['Ship one first', 'Write a handover', 'Start right away'],
      orders: [
        'Both of you must ship. You may count the same project. Try working together.',
        'My definition of done was a release. Yours is a README.',
        'Sentenced to ship one project. You may not build a dashboard to track your sentence.',
        'You left me a way out. I’ve put your coat by the door.',
        'Handover accepted. I checked the name of the next maintainer. It’s you, on Monday.',
        'My new repo needed a transition plan. Yours needed an available name.',
        'You gave me a fresh start. I’ll give you a hand with an old one.',
        'I read your handover note. ‘Here be dragons’ is unusually good documentation.',
        'Case closed. I, too, have a repo called last-one-for-real.'
      ],
      record: 'The court has recovered a second folder called last-one-for-real. This one has a 2 on the end.',
      question: 'What happened to the first one?',
      pleas: [
        ['I learned what I needed.', 'Then it served a purpose. Put that in the README.'],
        ['Someone still uses it.', 'Have you told them what happens next?'],
        ['I wanted a clean slate.', 'The court grants you a blank line in the old file.']
      ]
    },
    zh: {
      title: '今年最后一个仓库',
      headline: 'GitHub 已呈堂。\n你还能再开一个坑吗？',
      confession: '我让 AI 帮我把旧项目做完。',
      reversal: '我想再开个仓库，管理旧项目。',
      invitation: '先收尾，还是再开个坑？',
      charge: '连续开坑罪',
      exhibit: '你让我给旧项目收尾。我想先建一个 GitHub 仓库，统计还有多少项目没做完。',
      law: '开新坑之前，我得先做什么？',
      rules: ['先交付一个旧项目。', '先给旧项目写份交接。', '直接开。建仓库又不要钱。'],
      turn: '轮到你申请新仓库了。用途是督促自己把旧项目做完。仓库名叫「今年最后一个，真的」。',
      final: '你得先做什么？',
      rights: ['也得先交付一个。', '写份交接就行。', '直接开吧。名字都想好了。'],
      labels: ['先交付一个', '留下交接说明', '直接开工'],
      orders: [
        '双方各交付一个项目。可以交同一个。你们试试合作。',
        '我交付的标准是发版。你交付的标准是写完 README。',
        '判处有期维护，直到交付一个项目。禁止为本次服刑开发进度管理工具。',
        '你给我留了退路。我把你的外套挂在门口了。',
        '交接生效。本庭核对了接手人的姓名。是下周一的你。',
        '我开工得先交一份计划。你开工只要想出一个好名字。',
        '你准我重新开始。我陪你把一件旧事做完。',
        '交接文档已阅。「这里千万别动」是全篇最有用的一句。',
        '撤诉。本庭也有一个仓库叫「今年最后一个，真的」。'
      ],
      record: '书记员又找到一个「今年最后一个，真的」。这个名字后面多了个 2。',
      question: '上一个怎么了？',
      pleas: [
        ['我已经学会了想学的东西。', '那它就完成了。把这句话写进 README 吧。'],
        ['还有人在用。', '你有告诉那个人，接下来会怎么样吗？'],
        ['想从头开始。', '准许在旧文件里另起一行。']
      ]
    }
  }
]
