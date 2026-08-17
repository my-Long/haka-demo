/* ==========================================================================
   Lunavia — Zodiac Portrait 数据
   规范来源：08星座分析报告
   - 太阳星座由固定算法计算，不经过 LLM。
   - fallbackReport 为「人工审核过的完整结构化报告」，用于 8 秒硬停兜底
     （12号 §7）。fallback 成功展示 = 视为交付，不返还 Gold Coins。
   - 定位：出生日期 → 太阳星座人格画像。不做完整星盘、每日运势或未来事件推演。
   ========================================================================== */

window.ZODIAC_SIGNS = [
  {
    id: 'aries', name: 'Aries', glyph: '\u2648', element: 'Fire', modality: 'Cardinal',
    range: [[3, 21], [4, 19]], dateLabel: 'Mar 21 – Apr 19', accent: '#E8836A',
    keywords: ['initiative', 'directness', 'momentum'],
    fallbackReport: {
      title: 'The One Who Moves First',
      summary: 'You are wired to start. Where others weigh the options twice, you have usually already taken the first step and started adjusting from there.',
      core: 'Aries energy is initiating energy. Your instinct is to convert a feeling into an action almost immediately, which makes you unusually good at breaking deadlocks. You would rather begin imperfectly than wait for a plan that feels safe. The cost of that speed is that you sometimes commit before you have felt the full weight of what you are committing to.',
      innerWorld: 'Internally you run hotter than you show. Frustration arrives quickly, burns clearly, and usually clears just as fast — which can confuse people who assume your intensity means a grudge. You are more sensitive to being underestimated than to being disagreed with.',
      love: 'You show affection through directness and presence rather than through hinting. You want to know where you stand and you offer the same in return. The friction point is patience: relationships that need slow, quiet rebuilding can feel like inaction to you, when they are actually working.',
      career: 'You perform best where there is a clear objective and permission to move. Ambiguous processes and long approval chains drain you faster than hard work ever will. You are often the person who gets a stalled project moving, though maintaining it long-term suits you less than starting it.',
      strength: 'Courage that shows up as action rather than as a statement. When something needs to be confronted, you are usually the first to do it.',
      blindSpot: 'You can mistake speed for clarity. Not every pause is avoidance, and some situations resolve only if you allow them to stay unresolved for a while.',
      ending: 'Your momentum is genuinely valuable. It becomes powerful rather than exhausting when you learn to choose which things deserve it.',
    },
  },
  {
    id: 'taurus', name: 'Taurus', glyph: '\u2649', element: 'Earth', modality: 'Fixed',
    range: [[4, 20], [5, 20]], dateLabel: 'Apr 20 – May 20', accent: '#9FBF8A',
    keywords: ['steadiness', 'sensory grounding', 'endurance'],
    fallbackReport: {
      title: 'The One Who Builds to Last',
      summary: 'You do not chase. You settle in, take root, and let the value of something prove itself over time — which is why what you build tends to hold.',
      core: 'Taurus energy is stabilising energy. You measure things by whether they are dependable, not by whether they are exciting. This gives you an unusual tolerance for slow processes and an instinct for what is actually sustainable. The same quality means that once you have committed to a position, changing it feels like losing ground rather than adapting.',
      innerWorld: 'You process privately and slowly, and you resent being rushed through it. Comfort is not indulgence for you — it is regulation. Familiar textures, routines and places genuinely restore your capacity to think.',
      love: 'You express care through consistency: showing up, remembering, providing. You are slow to open and slower to leave. The tension is that your loyalty can outlast the evidence, and you may stay in something long after it stopped returning what you put in.',
      career: 'You do well where quality compounds and where you are trusted to work without constant supervision. Volatile environments cost you more than they cost others. You are the person who makes something reliable, which is often noticed only when you are absent.',
      strength: 'Endurance without drama. You keep going in conditions where enthusiasm alone would have run out.',
      blindSpot: 'Stability can quietly become avoidance. Sometimes the thing you are protecting is not the situation but the discomfort of changing it.',
      ending: 'Your steadiness is real strength. It serves you best when you occasionally test whether what you are holding is still worth holding.',
    },
  },
  {
    id: 'gemini', name: 'Gemini', glyph: '\u264A', element: 'Air', modality: 'Mutable',
    range: [[5, 21], [6, 20]], dateLabel: 'May 21 – Jun 20', accent: '#8FC4D8',
    keywords: ['curiosity', 'verbal agility', 'range'],
    fallbackReport: {
      title: 'The One Who Keeps Asking',
      summary: 'Your mind moves faster than most conversations allow. You collect ideas, connect unrelated things, and get restless the moment a topic closes.',
      core: 'Gemini energy is connecting energy. You understand things by talking them through and testing them from several angles at once. This makes you adaptable and quick to see a perspective others missed. It also means you can hold two contradictory positions comfortably for far longer than people expect, because you are still examining both.',
      innerWorld: 'There is more internal noise than you usually let on. You narrate, revise and second-guess continuously. What reads as lightness from the outside is often a way of staying mobile while you work something out.',
      love: 'You bond through conversation. Being genuinely interesting to someone matters as much to you as being desired by them. The difficulty is depth over time: you may keep moving to the next subject just as a relationship reaches the part that requires staying still.',
      career: 'You thrive where variety is built in and where communication is the actual work. Repetitive roles dull you quickly. You are strongest at translation — explaining one group to another, or turning something complicated into something usable.',
      strength: 'Mental flexibility. You can change your mind without treating it as a defeat, which is rarer than it sounds.',
      blindSpot: 'Breadth can substitute for depth. Understanding something quickly is not the same as having lived with it long enough to know it.',
      ending: 'Your curiosity is a genuine asset. It compounds when you let a few things stay long enough to become expertise.',
    },
  },
  {
    id: 'cancer', name: 'Cancer', glyph: '\u264B', element: 'Water', modality: 'Cardinal',
    range: [[6, 21], [7, 22]], dateLabel: 'Jun 21 – Jul 22', accent: '#A8B8E8',
    keywords: ['emotional attunement', 'protectiveness', 'memory'],
    fallbackReport: {
      title: 'The One Who Remembers',
      summary: 'You register the emotional temperature of a room before anyone says anything, and you carry what you notice for a long time afterwards.',
      core: 'Cancer energy is protective energy. You form attachments that are specific rather than general, and you invest in them heavily. Your sense of security comes from belonging somewhere and to someone, which makes you both deeply loyal and unusually affected by changes in a relationship\u2019s tone.',
      innerWorld: 'Your inner life runs on memory. Past moments stay vivid, including small ones, and they inform how you read the present more than you might admit. When you withdraw, it is usually to protect rather than to punish.',
      love: 'You care through anticipation — noticing what someone needs before they ask. That generosity is genuine, but it can turn into keeping score silently. You tend to test whether someone will stay before you fully let them in.',
      career: 'You do well where the work has people in it and where you can build something that feels like a home base. Cold, transactional environments deplete you. You are often the person who holds a team together emotionally without being credited for it.',
      strength: 'Emotional intelligence applied practically. You do not just perceive what someone needs; you act on it.',
      blindSpot: 'Protection can become withdrawal. Retreating to avoid being hurt often produces the distance you were afraid of.',
      ending: 'Your capacity to care deeply is not a weakness. It works best when it includes you, not only everyone else.',
    },
  },
  {
    id: 'leo', name: 'Leo', glyph: '\u264C', element: 'Fire', modality: 'Fixed',
    range: [[7, 23], [8, 22]], dateLabel: 'Jul 23 – Aug 22', accent: '#E8C87A',
    keywords: ['warmth', 'presence', 'generosity'],
    fallbackReport: {
      title: 'The One Who Warms the Room',
      summary: 'You give attention as generously as you want to receive it. Whatever you are involved in tends to become more alive because you are involved in it.',
      core: 'Leo energy is expressive energy. You need what you do to feel meaningful and to be seen as yours. That is not vanity — it is how you stay motivated. When your contribution is recognised, your generosity expands considerably; when it is repeatedly overlooked, your engagement drops in a way that is hard to fake back into place.',
      innerWorld: 'You feel things at full volume and you would rather be honest about it than manage it down. Beneath the confidence there is usually a specific question: does this matter, and do I matter here.',
      love: 'You love wholeheartedly and visibly. You want to be someone\u2019s favourite person and you make that clear. The vulnerability is that you interpret withdrawn attention as withdrawn feeling, which is not always accurate.',
      career: 'You do best where your work has a face on it and where creative ownership is possible. Anonymous, purely procedural roles waste what you are good at. You lead naturally when the group\u2019s success is genuinely yours too.',
      strength: 'Wholehearted commitment. When you are in, you are entirely in, and people can feel it.',
      blindSpot: 'Needing recognition can quietly shape your choices. Some of the most valuable things you do will never be visible.',
      ending: 'Your warmth is genuinely rare. It sustains itself better when it does not depend on the room noticing it.',
    },
  },
  {
    id: 'virgo', name: 'Virgo', glyph: '\u264D', element: 'Earth', modality: 'Mutable',
    range: [[8, 23], [9, 22]], dateLabel: 'Aug 23 – Sep 22', accent: '#B4C8A0',
    keywords: ['precision', 'usefulness', 'discernment'],
    fallbackReport: {
      title: 'The One Who Notices the Detail',
      summary: 'You see the gap between how something is and how it could work properly — and you find it very hard to leave that gap alone.',
      core: 'Virgo energy is refining energy. Your instinct is to improve, correct and make usable. This makes you extremely reliable and often the person quietly preventing problems nobody else saw coming. The same instinct turns inward easily, where it becomes a standard you can never quite meet.',
      innerWorld: 'You run an ongoing internal audit. It produces genuinely good judgement and also a low hum of dissatisfaction. Being helpful is one of the main ways you regulate anxiety.',
      love: 'You show love through service and attention to specifics — remembering the thing that matters, fixing what is broken, noticing what is off. You may struggle to accept the same care in return, because receiving feels less controllable than giving.',
      career: 'You excel where accuracy matters and where craft is respected. Chaotic environments without standards frustrate you badly. You are frequently the person whose work quality holds a whole process together.',
      strength: 'Discernment. You can tell the difference between good enough and actually good, and you act on it.',
      blindSpot: 'Improvement can become criticism, especially aimed at yourself. Not everything that could be better needs to be fixed now.',
      ending: 'Your precision is valuable. It becomes sustainable when you apply the same fairness to yourself that you apply to the work.',
    },
  },
  {
    id: 'libra', name: 'Libra', glyph: '\u264E', element: 'Air', modality: 'Cardinal',
    range: [[9, 23], [10, 22]], dateLabel: 'Sep 23 – Oct 22', accent: '#D8A8C4',
    keywords: ['balance', 'relational awareness', 'aesthetics'],
    fallbackReport: {
      title: 'The One Who Weighs Both Sides',
      summary: 'You instinctively see the other perspective, which makes you fair, diplomatic, and occasionally paralysed by how reasonable everyone sounds.',
      core: 'Libra energy is balancing energy. You think relationally — decisions are rarely just yours, because you are always accounting for their effect on someone else. This makes you an unusually good mediator and a genuinely considerate partner. It also means your own preference can get lost inside the negotiation.',
      innerWorld: 'You are more decisive internally than you appear. The hesitation usually is not about not knowing what you want; it is about the cost of the choice to someone else. Disharmony registers physically for you.',
      love: 'Partnership is where you feel most yourself. You put real effort into keeping things pleasant and equitable. The risk is accommodation: agreeing to preserve peace, then quietly accumulating resentment about the thing you agreed to.',
      career: 'You do well in roles that involve people, negotiation, design or judgement between competing needs. Environments with constant open conflict wear you down. You are often the person who makes a difficult collaboration workable.',
      strength: 'Genuine fairness. You can hold two positions honestly without collapsing into either.',
      blindSpot: 'Keeping the peace is not the same as resolving something. Avoided conflict does not disappear; it relocates.',
      ending: 'Your sense of balance is real. It works best when your own position is one of the things being weighed.',
    },
  },
  {
    id: 'scorpio', name: 'Scorpio', glyph: '\u264F', element: 'Water', modality: 'Fixed',
    range: [[10, 23], [11, 21]], dateLabel: 'Oct 23 – Nov 21', accent: '#B08AC8',
    keywords: ['intensity', 'depth', 'perceptiveness'],
    fallbackReport: {
      title: 'The One Who Sees Beneath',
      summary: 'You are rarely satisfied with the surface version of anything. You want to know what is actually going on, including the parts people would prefer to keep hidden.',
      core: 'Scorpio energy is penetrating energy. You form few attachments but they run deep, and you commit with an intensity that can unsettle people who are used to something lighter. Your perceptiveness is genuinely acute — you notice inconsistency quickly — but you also tend to interpret it in the least generous direction.',
      innerWorld: 'You keep a great deal private, not from secrecy but because exposure feels costly. Trust for you is binary and slow to build. When it breaks, rebuilding takes far longer than most people anticipate.',
      love: 'You are capable of extraordinary loyalty and want the same in return. Half-presence reads as absence to you. The difficulty is control: needing certainty about someone\u2019s feelings can turn into testing them, which erodes the very thing you were protecting.',
      career: 'You do well in work involving investigation, strategy, psychology or high-stakes decisions. Superficial environments bore you. You are often the person who identifies the real problem while everyone else is discussing the visible one.',
      strength: 'The willingness to go where things are uncomfortable. You do not flinch from difficult truths.',
      blindSpot: 'Vigilance can manufacture the threat it watches for. Not every inconsistency is a betrayal in progress.',
      ending: 'Your depth is not too much. It becomes freeing rather than heavy when you allow some things to be simple.',
    },
  },
  {
    id: 'sagittarius', name: 'Sagittarius', glyph: '\u2650', element: 'Fire', modality: 'Mutable',
    range: [[11, 22], [12, 21]], dateLabel: 'Nov 22 – Dec 21', accent: '#E8A87A',
    keywords: ['expansion', 'honesty', 'exploration'],
    fallbackReport: {
      title: 'The One Who Needs the Horizon',
      summary: 'You need room — physically, intellectually, or both. Anything that narrows your options starts to feel like a problem even when it is objectively fine.',
      core: 'Sagittarius energy is expanding energy. You are drawn to what is bigger, further, or less familiar, and you make meaning by moving toward it. Your honesty is direct to the point of bluntness, which people either find refreshing or abrasive with very little in between. Commitment worries you less than confinement does.',
      innerWorld: 'You are more philosophical than casual observers assume. You are usually asking what something means, not just whether it works. Restlessness for you is often a signal that a belief has stopped fitting.',
      love: 'You want a partner who is also a companion in exploring things. Sameness dulls you faster than conflict does. The friction point is that you can frame the desire to leave a difficult moment as a need for freedom, when it is closer to avoidance.',
      career: 'You do best with autonomy, variety and a reason behind the work. Tightly managed roles produce quiet rebellion. You are often the person who reframes a stuck problem by asking why it is being solved this way at all.',
      strength: 'Honest optimism. You can see the larger possibility without pretending the present is fine.',
      blindSpot: 'Movement can substitute for resolution. Some things only get better if you stay for the unglamorous part.',
      ending: 'Your reach is genuine. It takes you furthest when you occasionally let something become deep rather than only wide.',
    },
  },
  {
    id: 'capricorn', name: 'Capricorn', glyph: '\u2651', element: 'Earth', modality: 'Cardinal',
    range: [[12, 22], [1, 19]], dateLabel: 'Dec 22 – Jan 19', accent: '#A0A8B8',
    keywords: ['discipline', 'long view', 'responsibility'],
    fallbackReport: {
      title: 'The One Who Plays the Long Game',
      summary: 'You are comfortable with delayed reward in a way most people are not. You will do the unglamorous version of the work for years if the direction is right.',
      core: 'Capricorn energy is structuring energy. You measure yourself by what you have actually built and you carry responsibility easily, sometimes too easily. Your ambition is not loud; it is patient. You are willing to be underestimated in the short term because you are optimising for a much longer horizon.',
      innerWorld: 'You hold yourself to standards you would never impose on anyone else. Rest feels slightly illegitimate unless it has been earned. Beneath the composure there is often a persistent sense that you should be further along.',
      love: 'You show commitment through reliability and provision rather than through declaration. You are steady and you mean it. The obstacle is expression: assuming that being dependable communicates affection clearly enough on its own.',
      career: 'This is where you are most naturally at home. You build competence methodically and you handle responsibility well. The risk is letting professional identity absorb everything else until there is nothing left to come home to.',
      strength: 'Follow-through. You finish things, including the parts nobody enjoys.',
      blindSpot: 'Self-worth tied to output. The standard keeps moving, so arrival never quite happens unless you decide it has.',
      ending: 'Your discipline is real and it will get you there. The question worth holding is what you want to be true when it does.',
    },
  },
  {
    id: 'aquarius', name: 'Aquarius', glyph: '\u2652', element: 'Air', modality: 'Fixed',
    range: [[1, 20], [2, 18]], dateLabel: 'Jan 20 – Feb 18', accent: '#8AC8D0',
    keywords: ['independence', 'perspective', 'principle'],
    fallbackReport: {
      title: 'The One Who Stands Slightly Apart',
      summary: 'You observe from a small distance, which is exactly what lets you see what everyone standing inside the situation has stopped noticing.',
      core: 'Aquarius energy is perspective energy. You think in systems and principles rather than in individual cases, which makes your judgement unusually consistent and occasionally cool. You resist doing something purely because it is expected, and you will hold an unpopular position for a long time if you believe it is correct.',
      innerWorld: 'You feel more than your demeanour suggests, but you process it intellectually first. Emotional situations that demand immediate expression can leave you flat-footed even when you care a great deal.',
      love: 'You need a relationship that leaves your autonomy intact. Loyalty for you is chosen rather than assumed, which makes it strong. The difficulty is closeness: you may explain a feeling clearly rather than simply showing it, and that can read as distance.',
      career: 'You do best where original thinking is valued and where you are not managed too closely. Rigid hierarchies produce quiet non-compliance. You are often the person who proposes the approach nobody considered because it broke an unspoken rule.',
      strength: 'Independent judgement. You can hold a position that costs you social approval.',
      blindSpot: 'Detachment can become a way to avoid being affected. Distance is not the same as objectivity.',
      ending: 'Your perspective is genuinely useful. It lands most when you let people close enough to receive it.',
    },
  },
  {
    id: 'pisces', name: 'Pisces', glyph: '\u2653', element: 'Water', modality: 'Mutable',
    range: [[2, 19], [3, 20]], dateLabel: 'Feb 19 – Mar 20', accent: '#A8B0E0',
    keywords: ['empathy', 'imagination', 'permeability'],
    fallbackReport: {
      title: 'The One Who Feels the Undercurrent',
      summary: 'You absorb the emotional atmosphere around you almost automatically, which makes you deeply understanding and occasionally unsure which feelings are actually yours.',
      core: 'Pisces energy is dissolving energy. Boundaries between you and other people are naturally thin, which produces real compassion and an unusual ability to meet someone where they are. It also means you take on more than you should and can lose the outline of your own preferences inside someone else\u2019s needs.',
      innerWorld: 'Your imagination is genuinely rich and it is where you go to process. This is a real resource, though it can shade into avoidance when reality gets hard. You often know something before you can justify it.',
      love: 'You give a great deal and you idealise readily. You see who someone could be with a clarity that is sometimes more flattering than accurate. The pattern worth watching is over-adapting: becoming what the relationship seems to need until your own shape is unclear.',
      career: 'You do best where creativity, care or intuition are part of the work. Harsh, purely metric-driven environments cost you. You are often the person who understands the human dimension of a problem everyone else is treating as technical.',
      strength: 'Empathy without judgement. People tell you things they do not tell others, and you handle it well.',
      blindSpot: 'Compassion without boundaries becomes depletion. Understanding someone\u2019s reason is not the same as accepting its cost.',
      ending: 'Your sensitivity is a real capability. It serves you when you keep a clear line between feeling with someone and disappearing into them.',
    },
  },
];

window.ZODIAC_BY_ID = window.ZODIAC_SIGNS.reduce(function (a, s) { a[s.id] = s; return a; }, {});

/**
 * 太阳星座计算 —— 固定算法，不经过 LLM（08号规范）
 * @param {number} month 1-12
 * @param {number} day   1-31
 */
window.computeSunSign = function (month, day) {
  const list = window.ZODIAC_SIGNS;
  for (let i = 0; i < list.length; i++) {
    const [[sM, sD], [eM, eD]] = list[i].range;
    if (sM === eM) {
      if (month === sM && day >= sD && day <= eD) return list[i];
    } else if (sM < eM) {
      if ((month === sM && day >= sD) || (month === eM && day <= eD)) return list[i];
    } else {
      /* 跨年（摩羯座） */
      if ((month === sM && day >= sD) || (month === eM && day <= eD)) return list[i];
    }
  }
  return list[9]; /* 理论不可达；兜底返回摩羯 */
};
