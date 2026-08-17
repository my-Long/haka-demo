/* ==========================================================================
   Lunavia — Tarot 知识库（78 张）
   规范来源：05塔罗牌知识库 / 06塔罗牌UI表现规范
   结构：id / name / arcana / suit / number / preset(P01-P10 视觉预设)
        upright{ keywords[3], meaning } / reversed{ keywords[3], meaning }
   ⚠️ 固定牌义为权威数据，LLM 不得修改；正逆位由服务端随机决定。
   ⚠️ 真实环境应由服务端 `tarot_cards` 表提供，本文件是前端镜像。
   ========================================================================== */

window.TAROT_PRESETS = {
  P01: { name: 'CELESTIAL', tone: 'Fate, cycles, cosmic scale',   color: 'var(--p01-celestial)' },
  P02: { name: 'FLAME',     tone: 'Drive, will, momentum',        color: 'var(--p02-flame)' },
  P03: { name: 'TIDE',      tone: 'Emotion, flow, intimacy',      color: 'var(--p03-tide)' },
  P04: { name: 'STONE',     tone: 'Reality, resources, patience', color: 'var(--p04-stone)' },
  P05: { name: 'BLADE',     tone: 'Thought, conflict, clarity',   color: 'var(--p05-blade)' },
  P06: { name: 'BLOOM',     tone: 'Connection, growth, care',     color: 'var(--p06-bloom)' },
  P07: { name: 'VEIL',      tone: 'Hidden, inward, unspoken',     color: 'var(--p07-veil)' },
  P08: { name: 'CROWN',     tone: 'Authority, mastery, structure',color: 'var(--p08-crown)' },
  P09: { name: 'EMBER',     tone: 'Ending, breakdown, release',   color: 'var(--p09-ember)' },
  P10: { name: 'BALANCE',   tone: 'Integration, fairness, whole', color: 'var(--p10-balance)' },
};

window.TAROT_CARDS = [
  /* ------------------------- Major Arcana ------------------------- */
  { id:'M00', name:'The Fool', arcana:'major', number:0, preset:'P01',
    upright:{ keywords:['new beginnings','open possibility','leap of faith'],
      meaning:'A situation is at its earliest stage, where little is fixed and much is still open. Curiosity matters more than a finished plan, and moving without full certainty is part of how the path becomes visible.' },
    reversed:{ keywords:['hesitation','recklessness','avoiding commitment'],
      meaning:'Either the first step is being delayed until conditions feel perfect, or a move is being made without weighing what it costs. The freedom that once felt exciting now feels unanchored.' } },

  { id:'M01', name:'The Magician', arcana:'major', number:1, preset:'P08',
    upright:{ keywords:['capability','focused intent','resourcefulness'],
      meaning:'The tools required are already available; what changes the outcome is deliberate direction. This favours acting on what you can actually influence rather than waiting for external permission.' },
    reversed:{ keywords:['scattered effort','unused potential','persuasion'],
      meaning:'Energy is spread across too many directions, or capability is being talked about rather than applied. It can also point to presentation running ahead of substance.' } },

  { id:'M02', name:'The High Priestess', arcana:'major', number:2, preset:'P07',
    upright:{ keywords:['inner knowing','withheld information','patience'],
      meaning:'Something relevant has not yet surfaced. Quiet observation reveals more than pressing for answers, and the sense you cannot fully explain is worth taking seriously.' },
    reversed:{ keywords:['ignored instinct','secrecy','disconnection'],
      meaning:'A quiet signal is being overridden by noise, expectation or wishful reading. Alternatively, information is being kept back in a way that distorts the picture.' } },

  { id:'M03', name:'The Empress', arcana:'major', number:3, preset:'P06',
    upright:{ keywords:['nurture','abundance','creative growth'],
      meaning:'Something is being fed and is growing at its own pace. Care, comfort and generosity carry real weight here, and results come from tending rather than forcing.' },
    reversed:{ keywords:['depletion','over-giving','stalled growth'],
      meaning:'Care is flowing outward faster than it returns, or growth has stalled because the conditions supporting it were neglected. Self-neglect often sits underneath.' } },

  { id:'M04', name:'The Emperor', arcana:'major', number:4, preset:'P08',
    upright:{ keywords:['structure','authority','boundaries'],
      meaning:'Order, clear rules and defined responsibility stabilise the situation. Progress comes from establishing a framework rather than improvising each time.' },
    reversed:{ keywords:['rigidity','control','weak boundaries'],
      meaning:'Structure has hardened into control, or the necessary boundary was never set at all. Authority is either being resisted or applied without flexibility.' } },

  { id:'M05', name:'The Hierophant', arcana:'major', number:5, preset:'P04',
    upright:{ keywords:['tradition','guidance','shared values'],
      meaning:'An established method, institution or mentor offers something reliable. Working within an accepted framework is more useful now than inventing a private one.' },
    reversed:{ keywords:['questioning convention','nonconformity','hollow ritual'],
      meaning:'An inherited rule no longer fits the actual situation. Following the expected path would preserve appearances rather than serve the real need.' } },

  { id:'M06', name:'The Lovers', arcana:'major', number:6, preset:'P06',
    upright:{ keywords:['alignment','meaningful choice','connection'],
      meaning:'A genuine link exists, but so does a choice that defines it. What matters is whether your actions match what you actually value, not only what you feel.' },
    reversed:{ keywords:['misalignment','indecision','value conflict'],
      meaning:'Wanting and choosing have separated. Either the connection asks for something incompatible with your values, or a decision keeps being postponed.' } },

  { id:'M07', name:'The Chariot', arcana:'major', number:7, preset:'P02',
    upright:{ keywords:['determination','forward motion','self-command'],
      meaning:'Competing pressures can be held together long enough to move. Progress comes from disciplined focus rather than from conditions becoming easier.' },
    reversed:{ keywords:['loss of direction','forced push','stalling'],
      meaning:'Effort continues but direction is unclear, or momentum is being forced against genuine resistance. Control feels effortful rather than steady.' } },

  { id:'M08', name:'Strength', arcana:'major', number:8, preset:'P02',
    upright:{ keywords:['steady courage','patience','emotional control'],
      meaning:'Influence comes through calm persistence rather than force. Working with a difficult reaction rather than suppressing it produces the more durable result.' },
    reversed:{ keywords:['self-doubt','impatience','depleted resolve'],
      meaning:'Reserves are lower than the situation requires. Pushing through by willpower alone is producing frustration instead of progress.' } },

  { id:'M09', name:'The Hermit', arcana:'major', number:9, preset:'P07',
    upright:{ keywords:['reflection','withdrawal','inner search'],
      meaning:'Distance from the noise clarifies what closeness obscures. This favours honest solitary review over collecting more outside opinions.' },
    reversed:{ keywords:['isolation','avoidance','refusing help'],
      meaning:'Withdrawal has stopped producing insight and started producing distance. Solitude is being used to avoid a conversation rather than to prepare for one.' } },

  { id:'M10', name:'Wheel of Fortune', arcana:'major', number:10, preset:'P01',
    upright:{ keywords:['turning point','cycles','shifting conditions'],
      meaning:'Circumstances are moving for reasons partly outside your control. Recognising which phase of the cycle you are in matters more than trying to hold it still.' },
    reversed:{ keywords:['resistance to change','repeated pattern','delay'],
      meaning:'A familiar loop is repeating because the underlying condition has not changed. Timing feels obstructed rather than open.' } },

  { id:'M11', name:'Justice', arcana:'major', number:11, preset:'P10',
    upright:{ keywords:['fairness','accountability','clear consequence'],
      meaning:'Outcomes follow from what has actually been done. An honest accounting, including your own part, is what moves this forward.' },
    reversed:{ keywords:['imbalance','avoided responsibility','bias'],
      meaning:'The account is not being kept honestly on one side or the other. Consequences are being deflected rather than examined.' } },

  { id:'M12', name:'The Hanged Man', arcana:'major', number:12, preset:'P07',
    upright:{ keywords:['pause','changed perspective','suspension'],
      meaning:'The situation is deliberately still. What resolves it is a different way of seeing it, not a faster attempt to fix it.' },
    reversed:{ keywords:['stalling','pointless sacrifice','stuck'],
      meaning:'Waiting has lost its purpose, or something is being given up without any real return. The pause has become an avoidance.' } },

  { id:'M13', name:'Death', arcana:'major', number:13, preset:'P09',
    upright:{ keywords:['ending','transformation','clearing space'],
      meaning:'Something has genuinely finished, and continuing to maintain it costs more than letting it close. The ending is what makes the next form possible.' },
    reversed:{ keywords:['resisting the ending','prolonged limbo','fear of change'],
      meaning:'A conclusion is being postponed. Holding the old shape in place is extending the discomfort rather than preventing it.' } },

  { id:'M14', name:'Temperance', arcana:'major', number:14, preset:'P10',
    upright:{ keywords:['balance','moderation','patient blending'],
      meaning:'Two things that seem opposed can be combined if the proportion is right. Gradual adjustment works better here than a decisive swing.' },
    reversed:{ keywords:['excess','impatience','poor proportion'],
      meaning:'The mix is off. Either one element has taken over, or the process is being rushed past the point where it can settle.' } },

  { id:'M15', name:'The Devil', arcana:'major', number:15, preset:'P09',
    upright:{ keywords:['attachment','compulsion','self-imposed limits'],
      meaning:'Something is holding on more tightly than it appears to, often because it also provides something. The constraint is real but not as fixed as it feels.' },
    reversed:{ keywords:['breaking free','awareness','loosening grip'],
      meaning:'The hold is being seen clearly, which is the first genuine step out of it. Release is possible but is unlikely to feel comfortable.' } },

  { id:'M16', name:'The Tower', arcana:'major', number:16, preset:'P09',
    upright:{ keywords:['sudden disruption','exposed truth','collapse'],
      meaning:'A structure built on an unstable assumption gives way quickly. It is disorienting, but what remains afterwards is at least accurate.' },
    reversed:{ keywords:['delayed collapse','averted crisis','fear of upheaval'],
      meaning:'Pressure is being contained rather than resolved. Either a disruption was narrowly avoided, or it is being postponed at growing cost.' } },

  { id:'M17', name:'The Star', arcana:'major', number:17, preset:'P01',
    upright:{ keywords:['renewed hope','clarity','quiet recovery'],
      meaning:'After a difficult stretch, perspective returns. This is a slow, honest repair rather than a dramatic reversal, and it holds because it is not forced.' },
    reversed:{ keywords:['discouragement','lost faith','disconnection'],
      meaning:'Belief in the outcome has thinned. Recovery is still available, but current conditions make it hard to see, which distorts judgement.' } },

  { id:'M18', name:'The Moon', arcana:'major', number:18, preset:'P07',
    upright:{ keywords:['uncertainty','distortion','unclear signals'],
      meaning:'Things are not being read accurately, often because emotion is filling the gaps left by missing information. Acting on assumption is the main risk here.' },
    reversed:{ keywords:['clearing confusion','surfacing truth','releasing fear'],
      meaning:'The picture is beginning to resolve. What seemed threatening is turning out to be smaller or different than imagined.' } },

  { id:'M19', name:'The Sun', arcana:'major', number:19, preset:'P02',
    upright:{ keywords:['clarity','warmth','visible progress'],
      meaning:'Conditions are open and the situation can be seen plainly. Whatever is working here does not need to be hidden or over-managed.' },
    reversed:{ keywords:['dimmed optimism','delay','forced positivity'],
      meaning:'Something good is present but obscured, or brightness is being performed rather than felt. Progress is real but slower than hoped.' } },

  { id:'M20', name:'Judgement', arcana:'major', number:20, preset:'P01',
    upright:{ keywords:['reckoning','clear seeing','decisive call'],
      meaning:'A period is being assessed as a whole, and a decision follows from that review. Honest evaluation of what happened is what unlocks the next stage.' },
    reversed:{ keywords:['self-criticism','avoided reckoning','doubt'],
      meaning:'The review is either being avoided or turned into harsh self-judgement. Neither produces the clarity the decision requires.' } },

  { id:'M21', name:'The World', arcana:'major', number:21, preset:'P10',
    upright:{ keywords:['completion','integration','closing a cycle'],
      meaning:'A chapter reaches an actual conclusion, with its pieces connected rather than scattered. What was learned carries forward intact.' },
    reversed:{ keywords:['unfinished business','loose ends','delayed closure'],
      meaning:'Completion is near but something remains unresolved. Moving on before closing it tends to reproduce the same pattern later.' } },

  /* --------------------------- Wands (Fire) --------------------------- */
  { id:'W01', name:'Ace of Wands', arcana:'minor', suit:'wands', number:1, preset:'P02',
    upright:{ keywords:['spark','new energy','initiative'],
      meaning:'A fresh impulse appears with real energy behind it. It is early and unshaped, but the motivation is genuine and worth acting on quickly.' },
    reversed:{ keywords:['false start','lost enthusiasm','hesitation'],
      meaning:'The initial spark has not caught, or excitement faded once effort was required. The idea may be sound but the timing or commitment is not there yet.' } },

  { id:'W02', name:'Two of Wands', arcana:'minor', suit:'wands', number:2, preset:'P02',
    upright:{ keywords:['planning','wider view','considered risk'],
      meaning:'A decision is being weighed from a position of some security. The question is whether to expand beyond what is already known and safe.' },
    reversed:{ keywords:['playing safe','poor planning','fear of leaving'],
      meaning:'Ambition is being talked about rather than committed to. Comfort with the current position is quietly outweighing the desire to move.' } },

  { id:'W03', name:'Three of Wands', arcana:'minor', suit:'wands', number:3, preset:'P02',
    upright:{ keywords:['expansion','waiting for return','foresight'],
      meaning:'Effort has already been sent out and results are in motion but not yet arrived. This is a phase of watching and preparing, not restarting.' },
    reversed:{ keywords:['delay','narrow view','stalled plans'],
      meaning:'Expected returns are slower than assumed, or the plan was built on too limited a picture. Patience is being tested rather than rewarded yet.' } },

  { id:'W04', name:'Four of Wands', arcana:'minor', suit:'wands', number:4, preset:'P02',
    upright:{ keywords:['stability','milestone','belonging'],
      meaning:'Something has reached a point solid enough to acknowledge. Shared celebration, home or a settled base features strongly.' },
    reversed:{ keywords:['unsettled foundation','postponed celebration','tension at home'],
      meaning:'The sense of stability is not fully in place. Either the milestone is being skipped past, or the base underneath it is less secure than it looks.' } },

  { id:'W05', name:'Five of Wands', arcana:'minor', suit:'wands', number:5, preset:'P02',
    upright:{ keywords:['friction','competition','clashing energy'],
      meaning:'Multiple forces are pushing at once without coordination. The conflict is often more chaotic than hostile, but it drains progress.' },
    reversed:{ keywords:['avoided conflict','resolution','internal struggle'],
      meaning:'Open friction is either settling down or being suppressed. If suppressed, the disagreement continues underneath without being addressed.' } },

  { id:'W06', name:'Six of Wands', arcana:'minor', suit:'wands', number:6, preset:'P02',
    upright:{ keywords:['recognition','visible success','confidence'],
      meaning:'Effort is being acknowledged by others. The position is genuinely earned, though visibility brings its own expectations.' },
    reversed:{ keywords:['unrecognised effort','doubt','over-dependence on approval'],
      meaning:'Work is not being seen, or self-worth has become tied to whether it is. External validation is carrying too much weight.' } },

  { id:'W07', name:'Seven of Wands', arcana:'minor', suit:'wands', number:7, preset:'P02',
    upright:{ keywords:['defending position','persistence','standing ground'],
      meaning:'A position worth keeping is being challenged. Holding it takes ongoing effort, but the ground itself is defensible.' },
    reversed:{ keywords:['exhaustion','giving way','overwhelmed'],
      meaning:'The defence is costing more than the position returns. Either support is missing or the fight has continued past its usefulness.' } },

  { id:'W08', name:'Eight of Wands', arcana:'minor', suit:'wands', number:8, preset:'P02',
    upright:{ keywords:['movement','communication','rapid development'],
      meaning:'A previously slow situation begins moving quickly, often involving messages, news or fast developments arriving together.' },
    reversed:{ keywords:['delay','miscommunication','scattered momentum'],
      meaning:'Expected movement stalls or arrives distorted. Messages cross, timing slips, and momentum dissipates before it lands.' } },

  { id:'W09', name:'Nine of Wands', arcana:'minor', suit:'wands', number:9, preset:'P02',
    upright:{ keywords:['resilience','guardedness','near the end'],
      meaning:'A great deal has already been absorbed and caution is now automatic. There is more capacity left than it feels like, but the wariness is earned.' },
    reversed:{ keywords:['depletion','defensiveness','stubborn endurance'],
      meaning:'Endurance has turned into rigidity. Guarding against further difficulty is now blocking the help or change that would ease it.' } },

  { id:'W10', name:'Ten of Wands', arcana:'minor', suit:'wands', number:10, preset:'P02',
    upright:{ keywords:['overload','carrying too much','obligation'],
      meaning:'Responsibility has accumulated beyond what one person should hold. The work is real, but the distribution of it is the actual problem.' },
    reversed:{ keywords:['releasing burden','delegation','collapse under weight'],
      meaning:'Something is about to be put down, either deliberately or because it can no longer be carried. Letting go is overdue rather than premature.' } },

  { id:'W11', name:'Page of Wands', arcana:'minor', suit:'wands', number:11, preset:'P02',
    upright:{ keywords:['curiosity','enthusiasm','early exploration'],
      meaning:'An interest is new and unproven but genuinely alive. Experimentation matters more than expertise at this stage.' },
    reversed:{ keywords:['restlessness','unfocused','abandoned starts'],
      meaning:'Enthusiasm keeps moving to the next thing before anything develops. Interest is real but not yet anchored to follow-through.' } },

  { id:'W12', name:'Knight of Wands', arcana:'minor', suit:'wands', number:12, preset:'P02',
    upright:{ keywords:['bold action','momentum','impulsive drive'],
      meaning:'Energy is high and action comes fast. It creates real movement, though it tends to outrun planning and consistency.' },
    reversed:{ keywords:['recklessness','burnout','inconsistency'],
      meaning:'Speed has become the problem. Starting strongly and not sustaining it is producing more disruption than progress.' } },

  { id:'W13', name:'Queen of Wands', arcana:'minor', suit:'wands', number:13, preset:'P02',
    upright:{ keywords:['warm confidence','presence','self-assurance'],
      meaning:'Influence here comes from being clearly and comfortably yourself. Warmth and directness draw people in without effort.' },
    reversed:{ keywords:['insecurity','withdrawn spark','need for validation'],
      meaning:'Confidence is being performed rather than felt, or it depends heavily on how others respond. Self-trust has thinned.' } },

  { id:'W14', name:'King of Wands', arcana:'minor', suit:'wands', number:14, preset:'P02',
    upright:{ keywords:['vision','leadership','decisive direction'],
      meaning:'A clear direction is set and others can follow it. Authority here comes from conviction combined with the willingness to act.' },
    reversed:{ keywords:['domineering','impatience','unfocused authority'],
      meaning:'Leadership has become pressure. Either direction is imposed rather than shared, or the vision keeps shifting faster than it can be executed.' } },

  /* --------------------------- Cups (Water) --------------------------- */
  { id:'C01', name:'Ace of Cups', arcana:'minor', suit:'cups', number:1, preset:'P03',
    upright:{ keywords:['emotional opening','new feeling','receptivity'],
      meaning:'A genuine emotional beginning is available. It asks for openness rather than analysis, and it is easily lost if guarded too tightly.' },
    reversed:{ keywords:['blocked feeling','withheld emotion','emptiness'],
      meaning:'Something is being kept closed. Either the feeling is not being expressed, or the emotional return expected from a situation is not arriving.' } },

  { id:'C02', name:'Two of Cups', arcana:'minor', suit:'cups', number:2, preset:'P03',
    upright:{ keywords:['mutual connection','partnership','recognition'],
      meaning:'An exchange runs in both directions with real balance. Whatever exists here is genuinely shared rather than one-sided.' },
    reversed:{ keywords:['imbalance','disconnect','tension between two'],
      meaning:'The exchange has become uneven. One side is investing more, or a misunderstanding is interrupting what was previously mutual.' } },

  { id:'C03', name:'Three of Cups', arcana:'minor', suit:'cups', number:3, preset:'P03',
    upright:{ keywords:['friendship','shared joy','community'],
      meaning:'Support comes from a wider circle rather than a single relationship. Being among people who understand you matters here.' },
    reversed:{ keywords:['social strain','exclusion','overindulgence'],
      meaning:'Connection within the group has thinned, or socialising is being used to avoid something quieter that needs attention.' } },

  { id:'C04', name:'Four of Cups', arcana:'minor', suit:'cups', number:4, preset:'P03',
    upright:{ keywords:['dissatisfaction','withdrawal','overlooked offer'],
      meaning:'Attention is fixed on what is missing, and something available is not being registered. The flatness is real but the view is narrow.' },
    reversed:{ keywords:['renewed interest','re-engagement','clarity after apathy'],
      meaning:'Attention is returning outward. Something previously dismissed now looks worth considering.' } },

  { id:'C05', name:'Five of Cups', arcana:'minor', suit:'cups', number:5, preset:'P03',
    upright:{ keywords:['loss','regret','emotional disappointment'],
      meaning:'Attention remains focused on disappointment or what has been lost, although not everything is necessarily gone. What remains is currently out of view.' },
    reversed:{ keywords:['acceptance','moving forward','partial recovery'],
      meaning:'The focus is beginning to shift from what was lost to what is still present. Grief is easing rather than resolved.' } },

  { id:'C06', name:'Six of Cups', arcana:'minor', suit:'cups', number:6, preset:'P03',
    upright:{ keywords:['memory','familiarity','returning warmth'],
      meaning:'Something from the past is present again, whether a person, a pattern or a feeling. Its comfort is genuine but it belongs to an earlier context.' },
    reversed:{ keywords:['stuck in the past','idealised memory','moving on'],
      meaning:'Memory is being preferred over the present, or a past version of something is being remembered more kindly than it was.' } },

  { id:'C07', name:'Seven of Cups', arcana:'minor', suit:'cups', number:7, preset:'P03',
    upright:{ keywords:['too many options','imagination','unclear choice'],
      meaning:'Multiple possibilities are in view and not all of them are real. Choosing requires separating what is actually available from what is imagined.' },
    reversed:{ keywords:['clarity','narrowing down','disillusion'],
      meaning:'The options are becoming distinguishable. Some fall away once examined, which is uncomfortable but useful.' } },

  { id:'C08', name:'Eight of Cups', arcana:'minor', suit:'cups', number:8, preset:'P03',
    upright:{ keywords:['walking away','seeking meaning','emotional departure'],
      meaning:'Something that once mattered no longer provides what it should, and leaving is being considered seriously rather than impulsively.' },
    reversed:{ keywords:['staying too long','fear of leaving','return'],
      meaning:'The departure is being delayed, or a decision to leave is being reconsidered. Attachment and dissatisfaction are pulling against each other.' } },

  { id:'C09', name:'Nine of Cups', arcana:'minor', suit:'cups', number:9, preset:'P03',
    upright:{ keywords:['satisfaction','wish fulfilled','contentment'],
      meaning:'Something wanted has arrived or is close. The satisfaction is real, though it is personal rather than shared.' },
    reversed:{ keywords:['unmet expectation','surface pleasure','hollow win'],
      meaning:'What was wanted has not delivered what was expected from it. The gap between the wish and the feeling is the useful signal.' } },

  { id:'C10', name:'Ten of Cups', arcana:'minor', suit:'cups', number:10, preset:'P03',
    upright:{ keywords:['emotional fulfilment','harmony','belonging'],
      meaning:'A durable sense of connection is present, involving more than one person. It is built rather than lucky.' },
    reversed:{ keywords:['strained harmony','unmet ideal','distance'],
      meaning:'The picture of togetherness and the actual experience of it have separated. Appearances may be holding better than the substance.' } },

  { id:'C11', name:'Page of Cups', arcana:'minor', suit:'cups', number:11, preset:'P03',
    upright:{ keywords:['tender openness','emotional message','sensitivity'],
      meaning:'A soft, early feeling or an unexpected emotional message appears. It is genuine but not yet robust.' },
    reversed:{ keywords:['emotional immaturity','guardedness','moodiness'],
      meaning:'Feeling is either being deflected or expressed in a way that does not land. Vulnerability is difficult right now.' } },

  { id:'C12', name:'Knight of Cups', arcana:'minor', suit:'cups', number:12, preset:'P03',
    upright:{ keywords:['romantic gesture','following feeling','invitation'],
      meaning:'Something is offered with sincerity and charm. The intention is real, though follow-through is not yet demonstrated.' },
    reversed:{ keywords:['inconsistency','idealisation','empty gesture'],
      meaning:'The offer looks better than it functions. Feeling is being expressed without the steadiness that would make it dependable.' } },

  { id:'C13', name:'Queen of Cups', arcana:'minor', suit:'cups', number:13, preset:'P03',
    upright:{ keywords:['emotional depth','empathy','intuitive care'],
      meaning:'Understanding here comes from attunement rather than analysis. Holding space for someone, including yourself, is the strength on offer.' },
    reversed:{ keywords:['absorbing others','emotional overwhelm','boundary loss'],
      meaning:'Empathy has stopped distinguishing between your feelings and someone else\u2019s. Care is coming at the cost of self-regulation.' } },

  { id:'C14', name:'King of Cups', arcana:'minor', suit:'cups', number:14, preset:'P03',
    upright:{ keywords:['emotional steadiness','composure','mature care'],
      meaning:'Strong feeling is present but managed. Responding rather than reacting is what makes this position trustworthy.' },
    reversed:{ keywords:['suppressed feeling','manipulation','volatility'],
      meaning:'Composure is being maintained on the surface while something unsettled runs underneath, or emotion is being used as leverage.' } },

  /* --------------------------- Swords (Air) --------------------------- */
  { id:'S01', name:'Ace of Swords', arcana:'minor', suit:'swords', number:1, preset:'P05',
    upright:{ keywords:['clarity','breakthrough','naming the truth'],
      meaning:'A confusing situation resolves into a clear statement. Saying the thing plainly is what creates the opening.' },
    reversed:{ keywords:['confusion','misused clarity','withheld truth'],
      meaning:'The clear thought has not landed. Either the situation resists definition, or truth is being used to cut rather than to clarify.' } },

  { id:'S02', name:'Two of Swords', arcana:'minor', suit:'swords', number:2, preset:'P05',
    upright:{ keywords:['indecision','stalemate','avoidance'],
      meaning:'A decision is being delayed or avoided, often because neither available option feels comfortable. Information is being kept at arm\u2019s length.' },
    reversed:{ keywords:['facing the choice','released deadlock','overload'],
      meaning:'The avoided decision is coming into view. What was blocked is moving, though not necessarily comfortably.' } },

  { id:'S03', name:'Three of Swords', arcana:'minor', suit:'swords', number:3, preset:'P05',
    upright:{ keywords:['hurt','painful clarity','separation'],
      meaning:'Something true and painful has been recognised. The clarity itself is the injury, and it does not undo easily.' },
    reversed:{ keywords:['healing','releasing hurt','prolonged pain'],
      meaning:'The wound is either beginning to close or is being kept open by returning to it. Recovery has started but is incomplete.' } },

  { id:'S04', name:'Four of Swords', arcana:'minor', suit:'swords', number:4, preset:'P05',
    upright:{ keywords:['rest','pause','recovery'],
      meaning:'Stopping is the productive move. The situation needs recovery time more than it needs another attempt.' },
    reversed:{ keywords:['restlessness','resumed activity','burnout risk'],
      meaning:'Rest is being skipped or resisted. Either re-engagement is happening too early, or exhaustion is being pushed past.' } },

  { id:'S05', name:'Five of Swords', arcana:'minor', suit:'swords', number:5, preset:'P05',
    upright:{ keywords:['costly win','conflict','self-interest'],
      meaning:'Winning is possible but the cost lands elsewhere, often in the relationship. The question is whether the victory is worth what it damages.' },
    reversed:{ keywords:['making amends','stepping back','lingering resentment'],
      meaning:'The conflict is winding down, either through repair or through withdrawal. Residue remains on at least one side.' } },

  { id:'S06', name:'Six of Swords', arcana:'minor', suit:'swords', number:6, preset:'P05',
    upright:{ keywords:['transition','moving away','gradual relief'],
      meaning:'A move away from difficulty is underway. It is not dramatic and not complete, but the direction is toward calmer conditions.' },
    reversed:{ keywords:['stuck in transit','carrying baggage','resisting the move'],
      meaning:'The move is being made physically but not internally, or the transition keeps being interrupted before it settles.' } },

  { id:'S07', name:'Seven of Swords', arcana:'minor', suit:'swords', number:7, preset:'P05',
    upright:{ keywords:['strategy','concealment','acting alone'],
      meaning:'Something is being handled quietly, out of view. It may be pragmatic or evasive, but full disclosure is not happening.' },
    reversed:{ keywords:['exposure','coming clean','self-deception'],
      meaning:'What was concealed is surfacing, or the person concealing it has been deceiving themselves as much as anyone else.' } },

  { id:'S08', name:'Eight of Swords', arcana:'minor', suit:'swords', number:8, preset:'P05',
    upright:{ keywords:['feeling trapped','restricted thinking','helplessness'],
      meaning:'The constraint feels total but is partly constructed by how the situation is being framed. Options exist that are currently invisible.' },
    reversed:{ keywords:['seeing the way out','releasing limits','early freedom'],
      meaning:'The perceived trap is loosening. A route out is becoming visible, though acting on it still requires nerve.' } },

  { id:'S09', name:'Nine of Swords', arcana:'minor', suit:'swords', number:9, preset:'P05',
    upright:{ keywords:['anxiety','rumination','fear at night'],
      meaning:'Worry has grown larger than the situation that produced it. The distress is genuine even when the imagined outcome is not accurate.' },
    reversed:{ keywords:['easing worry','naming the fear','ongoing dread'],
      meaning:'Anxiety is either beginning to release as it is spoken about, or it is being carried silently past the point of usefulness.' } },

  { id:'S10', name:'Ten of Swords', arcana:'minor', suit:'swords', number:10, preset:'P05',
    upright:{ keywords:['definitive ending','rock bottom','no further down'],
      meaning:'Something has finished conclusively. It is painful, but the finality removes the exhausting question of whether it can be saved.' },
    reversed:{ keywords:['recovery','slow rise','resisting the end'],
      meaning:'The worst has passed and recovery is beginning, or the ending is being refused in a way that prolongs it.' } },

  { id:'S11', name:'Page of Swords', arcana:'minor', suit:'swords', number:11, preset:'P05',
    upright:{ keywords:['curiosity','questioning','alertness'],
      meaning:'Sharp attention is being paid, with more questions than conclusions. Learning is happening quickly but from a partial vantage point.' },
    reversed:{ keywords:['suspicion','scattered thinking','gossip'],
      meaning:'Alertness has tipped into suspicion, or information is circulating faster than it is being verified.' } },

  { id:'S12', name:'Knight of Swords', arcana:'minor', suit:'swords', number:12, preset:'P05',
    upright:{ keywords:['direct action','urgency','forceful clarity'],
      meaning:'Movement is fast and direct, driven by conviction. It cuts through hesitation but does not pause for nuance.' },
    reversed:{ keywords:['haste','harshness','unfocused aggression'],
      meaning:'Speed has outrun judgement. Directness is landing as bluntness and creating resistance rather than resolution.' } },

  { id:'S13', name:'Queen of Swords', arcana:'minor', suit:'swords', number:13, preset:'P05',
    upright:{ keywords:['clear judgement','honesty','independent perspective'],
      meaning:'Perception here is unclouded by wishful thinking. Boundaries are stated plainly and experience informs the judgement.' },
    reversed:{ keywords:['coldness','harsh criticism','defensive distance'],
      meaning:'Clarity has hardened. Protection through detachment is now keeping out things that were not threats.' } },

  { id:'S14', name:'King of Swords', arcana:'minor', suit:'swords', number:14, preset:'P05',
    upright:{ keywords:['rational authority','principle','structured thinking'],
      meaning:'Decisions are being made on logic and stated standards rather than mood. Consistency is the strength on offer.' },
    reversed:{ keywords:['rigid logic','dismissiveness','misused authority'],
      meaning:'Reason is being used to overrule rather than to understand. The framework has stopped accommodating what does not fit it.' } },

  /* ------------------------ Pentacles (Earth) ------------------------ */
  { id:'P01', name:'Ace of Pentacles', arcana:'minor', suit:'pentacles', number:1, preset:'P04',
    upright:{ keywords:['tangible opportunity','new resource','solid start'],
      meaning:'A concrete opening appears, often involving money, work or material stability. It is modest now but genuinely buildable.' },
    reversed:{ keywords:['missed opening','unstable start','delayed resource'],
      meaning:'The opportunity is not being taken up, or the foundation under it is less solid than presented.' } },

  { id:'P02', name:'Two of Pentacles', arcana:'minor', suit:'pentacles', number:2, preset:'P04',
    upright:{ keywords:['juggling','adaptability','shifting priorities'],
      meaning:'Multiple demands are being balanced and it is working, but only through constant adjustment. Nothing here is settled.' },
    reversed:{ keywords:['overcommitment','dropped ball','imbalance'],
      meaning:'The juggling has exceeded capacity. Something is slipping, and the fix is reducing load rather than improving technique.' } },

  { id:'P03', name:'Three of Pentacles', arcana:'minor', suit:'pentacles', number:3, preset:'P04',
    upright:{ keywords:['collaboration','skill recognised','building together'],
      meaning:'Work is progressing because different contributions fit together. Competence is being acknowledged rather than assumed.' },
    reversed:{ keywords:['poor coordination','unrecognised skill','misaligned effort'],
      meaning:'The pieces are not fitting. Either roles are unclear, or contribution is going unacknowledged and morale is dropping.' } },

  { id:'P04', name:'Four of Pentacles', arcana:'minor', suit:'pentacles', number:4, preset:'P04',
    upright:{ keywords:['holding on','security','caution with resources'],
      meaning:'Stability is being protected carefully. The caution is understandable, though it also limits what can circulate or grow.' },
    reversed:{ keywords:['loosening grip','scarcity fear','loss of control'],
      meaning:'The tight hold is either relaxing or failing. Fear of not having enough is driving the behaviour more than actual conditions.' } },

  { id:'P05', name:'Five of Pentacles', arcana:'minor', suit:'pentacles', number:5, preset:'P04',
    upright:{ keywords:['hardship','exclusion','material strain'],
      meaning:'A difficult stretch involving lack, whether financial, physical or in support. Help may exist nearby but is not being reached for.' },
    reversed:{ keywords:['recovery','accepting help','end of hardship'],
      meaning:'The strain is beginning to ease, often because support was finally accepted rather than because conditions changed on their own.' } },

  { id:'P06', name:'Six of Pentacles', arcana:'minor', suit:'pentacles', number:6, preset:'P04',
    upright:{ keywords:['giving and receiving','fair exchange','support'],
      meaning:'Resources move between people in a way that is currently workable. Who holds more and who needs more is visible in this exchange.' },
    reversed:{ keywords:['uneven exchange','strings attached','dependency'],
      meaning:'Generosity carries conditions, or the flow has become one-directional in a way that creates obligation rather than support.' } },

  { id:'P07', name:'Seven of Pentacles', arcana:'minor', suit:'pentacles', number:7, preset:'P04',
    upright:{ keywords:['patience','assessing progress','long game'],
      meaning:'Investment has been made and it is time to evaluate rather than add more. Growth is real but slower than desired.' },
    reversed:{ keywords:['impatience','poor return','sunk cost'],
      meaning:'The return does not justify continued investment, or impatience is prompting abandonment just before results arrive.' } },

  { id:'P08', name:'Eight of Pentacles', arcana:'minor', suit:'pentacles', number:8, preset:'P04',
    upright:{ keywords:['diligence','skill building','focused repetition'],
      meaning:'Improvement is coming from consistent, unglamorous practice. Mastery here is a function of hours rather than inspiration.' },
    reversed:{ keywords:['loss of focus','rushed work','stalled learning'],
      meaning:'The repetition has lost its purpose, or quality is slipping under pressure to finish. Engagement has thinned.' } },

  { id:'P09', name:'Nine of Pentacles', arcana:'minor', suit:'pentacles', number:9, preset:'P04',
    upright:{ keywords:['self-sufficiency','earned comfort','independence'],
      meaning:'A position of stability has been built independently. Enjoying it without justifying it is part of what this card asks.' },
    reversed:{ keywords:['insecurity','over-reliance','unearned comfort'],
      meaning:'Independence is less established than it appears, or comfort has come at the cost of connection.' } },

  { id:'P10', name:'Ten of Pentacles', arcana:'minor', suit:'pentacles', number:10, preset:'P04',
    upright:{ keywords:['lasting stability','legacy','family resources'],
      meaning:'Something durable is in place that extends beyond the individual, often involving family, property or long-term security.' },
    reversed:{ keywords:['unstable legacy','family friction','short-term thinking'],
      meaning:'Long-term structures are under strain, or decisions are being made for immediate relief at the cost of what was being built.' } },

  { id:'P11', name:'Page of Pentacles', arcana:'minor', suit:'pentacles', number:11, preset:'P04',
    upright:{ keywords:['learning','practical start','steady curiosity'],
      meaning:'A grounded new beginning, usually involving study, a role or a plan. Progress will be incremental and that is appropriate.' },
    reversed:{ keywords:['procrastination','unrealistic plan','distraction'],
      meaning:'The practical step keeps being postponed, or the plan has not been tested against actual constraints.' } },

  { id:'P12', name:'Knight of Pentacles', arcana:'minor', suit:'pentacles', number:12, preset:'P04',
    upright:{ keywords:['reliability','methodical progress','consistency'],
      meaning:'Slow, dependable effort is what carries this. It will not be exciting, but it will actually finish.' },
    reversed:{ keywords:['stagnation','over-caution','dull routine'],
      meaning:'Steadiness has become inertia. Caution is now preventing the adjustment the situation needs.' } },

  { id:'P13', name:'Queen of Pentacles', arcana:'minor', suit:'pentacles', number:13, preset:'P04',
    upright:{ keywords:['practical care','grounded support','resourcefulness'],
      meaning:'Care is expressed through practical means: managing, providing, making things workable for people.' },
    reversed:{ keywords:['self-neglect','overextension','smothering'],
      meaning:'Providing for others has crowded out your own needs, or practical help has become a way to keep control.' } },

  { id:'P14', name:'King of Pentacles', arcana:'minor', suit:'pentacles', number:14, preset:'P04',
    upright:{ keywords:['material mastery','stewardship','proven judgement'],
      meaning:'Resources and responsibilities are being managed competently. Long experience shows in how decisions are made.' },
    reversed:{ keywords:['rigid control','status focus','risk aversion'],
      meaning:'Stewardship has become possessiveness, or worth is being measured too narrowly by what has been accumulated.' } },
];

/* 便捷索引 */
window.TAROT_BY_ID = window.TAROT_CARDS.reduce(function (acc, c) {
  acc[c.id] = c; return acc;
}, {});

/* 统一牌图资源入口：兼容知识库对象的 id 与 API 返回对象的 cardId。 */
window.TAROT_ASSETS = (function () {
  const root = 'assets/images/tarot/deck-rws-v1/';

  function slug(name) {
    return String(name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  return {
    back: root + 'card-back.png',
    front: function (card) {
      const id = card && (card.cardId || card.id);
      const source = id && window.TAROT_BY_ID[id];
      return source ? root + source.id + '-' + slug(source.name) + '.png' : '';
    },
  };
})();
