(function (global) {
  'use strict';
  const LogicLab = global.LogicLab;

  // Curated classic 4-char Chinese idioms with pinyin, meaning, and semantic clue
  const IDIOMS = [
    { word: '画蛇添足', pinyin: 'huà shé tiān zú', meaning: '画好了蛇再添上脚，比喻多此一举反而弄巧成拙。', clue: '做多余的事反而坏事（含动物）', cat: '寓言典故' },
    { word: '守株待兔', pinyin: 'shǒu zhū dài tù', meaning: '守着树桩等待兔子撞上来，比喻不主动努力而心存侥幸。', clue: '死守狭隘经验，不知变通（含动物）', cat: '寓言典故' },
    { word: '亡羊补牢', pinyin: 'wáng yáng bǔ láo', meaning: '丢了羊再去修补羊圈，比喻出了问题及时补救还不算晚。', clue: '出现失误后及时采取补救措施', cat: '寓言典故' },
    { word: '刻舟求剑', pinyin: 'kè zhōu qiú jiàn', meaning: '在船舷刻记号寻找落水的剑，比喻拘泥成法不知变通。', clue: '忽略客观变化，死板办事（含器物）', cat: '寓言典故' },
    { word: '掩耳盗铃', pinyin: 'yǎn ěr dào líng', meaning: '捂住自己耳朵去偷铃铛，比喻自欺欺人。', clue: '自己欺骗自己，以为别人不知道', cat: '寓言典故' },
    { word: '自相矛盾', pinyin: 'zì xiāng máo dùn', meaning: '比喻自己的言行前后抵触，不能自圆其说。', clue: '逻辑上前后冲突（含两种古代兵器）', cat: '寓言典故' },
    { word: '井底之蛙', pinyin: 'jǐng dǐ zhī wā', meaning: '比喻见识狭窄短浅的人。', clue: '比喻眼界非常狭小（含动物）', cat: '寓言典故' },
    { word: '狐假虎威', pinyin: 'hú jiǎ hǔ wēi', meaning: '狐狸借着老虎的威风吓唬百兽，比喻依仗他人权势欺压人。', clue: '借用强者的威势（含两种动物）', cat: '寓言典故' },
    { word: '叶公好龙', pinyin: 'yè gōng hào lóng', meaning: '表面上非常喜欢某事物，实际上却并不真喜欢甚至害怕。', clue: '嘴上说喜欢，真见到却害怕', cat: '寓言典故' },
    { word: '塞翁失马', pinyin: 'sài wēng shī mǎ', meaning: '坏事在一定条件下可能变成好事。', clue: '祸福相依，坏事未必一直坏', cat: '寓言典故' },
    { word: '愚公移山', pinyin: 'yú gōng yí shān', meaning: '比喻坚持不懈、不怕困难地改造自然或完成艰巨任务。', clue: '持之以恒挑战看似不可能的大工程', cat: '寓言典故' },
    { word: '精卫填海', pinyin: 'jīng wèi tián hǎi', meaning: '比喻意志坚决，不畏艰难地奋斗到底。', clue: '小鸟衔木石，立志填平大海', cat: '神话典故' },
    { word: '破釜沉舟', pinyin: 'pò fǔ chén zhōu', meaning: '砸碎锅、沉掉船，比喻下定决心不留退路。', clue: '战前断绝退路以示必胜决心', cat: '历史典故' },
    { word: '卧薪尝胆', pinyin: 'wò xīn cháng dǎn', meaning: '比喻刻苦自励，发愤图强以雪前耻。', clue: '忍辱负重、长期蓄力终成大事', cat: '历史典故' },
    { word: '三顾茅庐', pinyin: 'sān gù máo lú', meaning: '三次登门拜访隐士，比喻真心诚意地延揽人才。', clue: '多次诚心诚意请贤才出山', cat: '历史典故' },
    { word: '完璧归赵', pinyin: 'wán bì guī zhào', meaning: '把原物完好无损地归还本人。', clue: '把珍贵宝物安全完整地送回去', cat: '历史典故' },
    { word: '负荆请罪', pinyin: 'fù jīng qǐng zuì', meaning: '背着荆条向人认错，表示诚恳道歉。', clue: '主动背着工具真诚向他人赔礼', cat: '历史典故' },
    { word: '望梅止渴', pinyin: 'wàng méi zhǐ kě', meaning: '用空想安慰自己，不能解决实际问题。', clue: '想象酸甜水果缓解行军口渴', cat: '历史典故' },
    { word: '画龙点睛', pinyin: 'huà lóng diǎn jīng', meaning: '比喻在关键处用一两句精辟的话点明要旨，使内容更加生动。', clue: '在最关键的部位加上决定性的一笔', cat: '艺术比喻' },
    { word: '胸有成竹', pinyin: 'xiōng yǒu chéng zhú', meaning: '比喻做事之前心里已经有了完整的盘算。', clue: '动笔前心里早就有了完整画面', cat: '艺术比喻' },
    { word: '水落石出', pinyin: 'shuǐ luò shí chū', meaning: '水位下降石头显露，比喻事情的真相彻底暴露。', clue: '经过追查后，真相完全显现', cat: '推理真相' },
    { word: '蛛丝马迹', pinyin: 'zhū sī mǎ jì', meaning: '比喻隐约可寻的线索和痕迹。', clue: '侦探最擅长寻找的微小线索', cat: '推理真相' },
    { word: '抽丝剥茧', pinyin: 'chōu sī bō jiǎn', meaning: '形容层层深入地分析和探究问题。', clue: '一层层理清复杂问题的脉络', cat: '推理真相' },
    { word: '循序渐进', pinyin: 'xún xù jiàn jìn', meaning: '依照一定的步骤和次序逐步深入提高。', clue: '按顺序一步一步稳扎稳打推进', cat: '治学方法' },
    { word: '举一反三', pinyin: 'jǔ yī fǎn sān', meaning: '从一件事情类推而知道其他许多事情。', clue: '学会一个道理就能推导出同类问题', cat: '治学方法' },
    { word: '温故知新', pinyin: 'wēn gù zhī xīn', meaning: '温习旧知识，从而得到新的理解和体会。', clue: '复习过去学过的，获得新启发', cat: '治学方法' },
    { word: '实事求是', pinyin: 'shí shì qiú shì', meaning: '从实际情况出发，不夸大也不缩小，探求客观规律。', clue: '根据客观事实探求真实规律', cat: '治学方法' },
    { word: '滴水穿石', pinyin: 'dī shuǐ chuān shí', meaning: '比喻只要有恒心、坚持不懈，微小的力量也能完成大事。', clue: '微弱力量长期坚持也能攻克坚硬目标', cat: '品格意志' },
    { word: '聚沙成塔', pinyin: 'jù shā chéng tǎ', meaning: '比喻积少成多，一点一滴积累成可观成果。', clue: '把细小材料积攒起来建成高大建筑', cat: '品格意志' },
    { word: '集思广益', pinyin: 'jí sī guǎng yì', meaning: '集中大家的智慧，广泛吸收有益的意见。', clue: '汇聚众人的想法让方案更完善', cat: '品格意志' },
    { word: '一目了然', pinyin: 'yī mù liǎo rán', meaning: '一眼看去就清清楚楚，毫不费解。', clue: '看一眼就完全明白（含数字）', cat: '表达描写' },
    { word: '一举两得', pinyin: 'yī jǔ liǎng dé', meaning: '做一件事同时得到两方面的好处。', clue: '一个行动收获双重好处（含两个数字）', cat: '表达描写' },
    { word: '一心一意', pinyin: 'yī xīn yī yì', meaning: '心思完全集中在一件事情上，非常专心。', clue: '形容极其专心致志（ABAC结构）', cat: '表达描写' },
    { word: '三心二意', pinyin: 'sān xīn èr yì', meaning: '形容意志不坚定，犹豫不决或不够专心。', clue: '与专心相反，形容心意不专（含数字）', cat: '表达描写' },
    { word: '千方百计', pinyin: 'qiān fāng bǎi jì', meaning: '想尽一切办法，用尽各种计谋。', clue: '想出无数种办法与计策（含大数字）', cat: '表达描写' },
    { word: '百发百中', pinyin: 'bǎi fā bǎi zhòng', meaning: '每次射击都能命中，比喻做事极有把握。', clue: '形容射箭或预测准确率极高（ABAC）', cat: '表达描写' },
    { word: '十全十美', pinyin: 'shí quán shí měi', meaning: '各方面都非常完美，毫无缺陷。', clue: '没有任何缺点（ABAC结构，含数字）', cat: '表达描写' },
    { word: '雪中送炭', pinyin: 'xuě zhōng sòng tàn', meaning: '下雪天给人送去取暖的炭，比喻在别人最困难时给予帮助。', clue: '在他人急需时提供关键援助', cat: '人情世故' },
    { word: '锦上添花', pinyin: 'jǐn shàng tiān huā', meaning: '在美好的事物上再增添美好，比喻好上加好。', clue: '在原本已经很好的基础上再增加光彩', cat: '人情世故' },
    { word: '异口同声', pinyin: 'yì kǒu tóng shēng', meaning: '不同的人说出同样的话，形容意见完全一致。', clue: '所有人说出相同观点（含反义词）', cat: '表达描写' },
    { word: '半途而废', pinyin: 'bàn tú ér fèi', meaning: '路走到一半就停下来，比喻做事不能坚持到底。', clue: '做到一半就放弃了', cat: '品格意志' },
    { word: '专心致志', pinyin: 'zhuān xīn zhì zhì', meaning: '把心思全放在上面，形容非常专心。', clue: '注意力高度集中，不分散', cat: '治学方法' },
    { word: '全神贯注', pinyin: 'quán shén guàn zhù', meaning: '全部精神都集中在一起。', clue: '精神高度集中于眼前之事', cat: '治学方法' },
    { word: '豁然开朗', pinyin: 'huò rán kāi lǎng', meaning: '由狭窄幽暗突然变得开阔明亮，也比喻一下子明白了道理。', clue: '苦思冥想后突然彻底想通', cat: '推理真相' },
    { word: '茅塞顿开', pinyin: 'máo sè dùn kāi', meaning: '比喻原来心里像被茅草堵住，忽然一下子领悟明白。', clue: '经人一点拨，思路瞬间打通', cat: '推理真相' },
    { word: '深思熟虑', pinyin: 'shēn sī shú lǜ', meaning: '反复深入地思考和周密考量。', clue: '做决定前充分仔细地思考', cat: '推理真相' },
    { word: '未雨绸缪', pinyin: 'wèi yǔ chóu móu', meaning: '天没下雨前先把门窗修好，比喻事先做好准备。', clue: '在问题发生前提前做好防护准备', cat: '品格意志' },
    { word: '防微杜渐', pinyin: 'fáng wēi dù jiàn', meaning: '在错误或坏事刚露苗头时就加以制止，不让它发展。', clue: '趁问题还很微小的时候就及时阻止', cat: '品格意志' },
    { word: '胸怀大志', pinyin: 'xiōng huái dà zhì', meaning: '心中怀有远大的志向和抱负。', clue: '心里立下宏伟目标', cat: '品格意志' },
    { word: '志同道合', pinyin: 'zhì tóng dào hé', meaning: '志向相同，道路一致，形容彼此心意相通。', clue: '理念和追求高度一致的伙伴', cat: '人情世故' },
    { word: '相得益彰', pinyin: 'xiāng dé yì zhāng', meaning: '两个人或两件事互相配合，更能显出各自的优点。', clue: '互相配合使彼此优点更突出', cat: '人情世故' },
    { word: '取长补短', pinyin: 'qǔ cháng bǔ duǎn', meaning: '吸取别人的长处来弥补自己的不足。', clue: '互相学习对方的优势（含反义词）', cat: '人情世故' },
    { word: '推陈出新', pinyin: 'tuī chén chū xīn', meaning: '去掉旧事物的糟粕，并在此基础上创造出新的事物。', clue: '淘汰旧的、创造出新的（含反义词）', cat: '治学方法' },
    { word: '精益求精', pinyin: 'jīng yì qiú jīng', meaning: '已经很好了还要追求更好。', clue: '对品质要求永不满足，追求极致', cat: '治学方法' },
    { word: '锲而不舍', pinyin: 'qiè ér bù shě', meaning: '不停地雕刻，比喻有恒心、有毅力。', clue: '坚持雕刻下去绝不放弃', cat: '品格意志' },
    { word: '风调雨顺', pinyin: 'fēng tiáo yǔ shùn', meaning: '风雨及时适量，比喻自然气候非常适合农作物生长。', clue: '天气非常适宜农业丰收', cat: '自然气象' },
    { word: '山清水秀', pinyin: 'shān qīng shuǐ xiù', meaning: '形容山水风景非常优美秀丽。', clue: '形容自然山水风景极佳', cat: '自然气象' },
    { word: '春暖花开', pinyin: 'chūn nuǎn huā kāi', meaning: '春天气候温暖，百花盛开，景色宜人。', clue: '形容春季生机勃勃的美好景象', cat: '自然气象' },
    { word: '冰天雪地', pinyin: 'bīng tiān xuě dì', meaning: '形容冰雪漫天遍地，非常寒冷。', clue: '形容极度寒冷的冬日景象', cat: '自然气象' },
    { word: '晴空万里', pinyin: 'qíng kōng wàn lǐ', meaning: '天空晴朗没有云彩，视野非常开阔。', clue: '形容天空极其晴朗无云', cat: '自然气象' },
    { word: '高瞻远瞩', pinyin: 'gāo zhān yuǎn zhǔ', meaning: '站得高看得远，比喻眼光远大。', clue: '目光长远、有战略眼光', cat: '推理真相' },
    { word: '见微知著', pinyin: 'jiàn wēi zhī zhù', meaning: '看到一点微小迹象，就能预知事物的发展趋势。', clue: '从小细节看出大趋势', cat: '推理真相' },
    { word: '明察秋毫', pinyin: 'míng chá qiū háo', meaning: '连极细微的事物都能看得清清楚楚，形容洞察力极强。', clue: '观察力极其敏锐，不漏细节', cat: '推理真相' },
    { word: '统筹兼顾', pinyin: 'tǒng chóu jiān gù', meaning: '统一筹划，全面照顾各个方面。', clue: '全局规划，各部分都不遗漏', cat: '治学方法' },
    { word: '因地制宜', pinyin: 'yīn dì zhì yí', meaning: '根据各地的具体情况制定适宜的办法。', clue: '结合实际环境制定灵活策略', cat: '治学方法' },
    { word: '对症下药', pinyin: 'duì zhèng xià yào', meaning: '针对病症开药，比喻针对具体问题采取有效解决办法。', clue: '找准原因后再采取针对性措施', cat: '推理真相' },
    { word: '有的放矢', pinyin: 'yǒu dì fàng shǐ', meaning: '瞄准靶子射箭，比喻说话做事有明确目标。', clue: '行动和言论都有清晰针对目标', cat: '治学方法' },
    { word: '融会贯通', pinyin: 'róng huì guàn tōng', meaning: '把各方面的知识道理融合贯穿起来，得到全面透彻的理解。', clue: '把分散的知识彻底打通连成一体', cat: '治学方法' },
    { word: '真知灼见', pinyin: 'zhēn zhī zhuó jiàn', meaning: '正确而深刻透彻的见解。', clue: '非常有深度且正确的独到见解', cat: '推理真相' },
    { word: '不耻下问', pinyin: 'bù chǐ xià wèn', meaning: '不以向地位或学问比自己低的人请教为羞耻。', clue: '虚心向任何人请教', cat: '品格意志' },
    { word: '废寝忘食', pinyin: 'fèi qǐn wàng shí', meaning: '顾不上睡觉，忘记了吃饭，形容非常专心努力。', clue: '投入学习或工作到忘记吃睡', cat: '品格意志' },
    { word: '夜以继日', pinyin: 'yè yǐ jì rì', meaning: '晚上接着白天，形容昼夜不停地工作或学习。', clue: '连轴转、不间断地投入精力', cat: '品格意志' },
    { word: '名副其实', pinyin: 'míng fù qí shí', meaning: '名声或称号与实际完全相符。', clue: '实际表现配得上它的名字', cat: '表达描写' },
    { word: '表里如一', pinyin: 'biǎo lǐ rú yī', meaning: '外表和内心完全一致，形容为人诚实坦荡。', clue: '外在言行与内心想法一致', cat: '品格意志' },
    { word: '始终如一', pinyin: 'shǐ zhōng rú yī', meaning: '自始至终保持一个样子，绝不半途改变。', clue: '从头到尾坚持不变', cat: '品格意志' },
    { word: '奇思妙想', pinyin: 'qí sī miào xiǎng', meaning: '奇妙而富有创造力的构想。', clue: '极富创意的新奇点子', cat: '表达描写' },
    { word: '千锤百炼', pinyin: 'qiān chuí bǎi liàn', meaning: '比喻经历多次艰苦磨炼或反复修改推敲。', clue: '经过无数次打磨与考验（含大数字）', cat: '品格意志' },
    { word: '顺理成章', pinyin: 'shùn lǐ chéng zhāng', meaning: '顺着条理就能自然推导出合理的结果。', clue: '符合逻辑、自然而然得出结论', cat: '推理真相' },
    { word: '轻而易举', pinyin: 'qīng ér yì jǔ', meaning: '形容事情很容易做，毫不费力。', clue: '非常轻松就能办到', cat: '表达描写' },
    { word: '欣欣向荣', pinyin: 'xīn xīn xiàng róng', meaning: '形容草木茂盛，也比喻事业蓬勃发展。', clue: '充满生机、不断兴旺（AABC结构）', cat: '自然气象' }
  ];

  const DISTRACTOR_CHARS = '心风山海天地人月日水火木金石龙马虎鱼鸟花草春秋冬夏一二三四五六七八九十百千万大小多少上下左右前后中正光明暗清浊新旧长短高远深浅真假虚实是非对错';

  function evaluateWordGuess(secretWord, guessWord) {
    const res = new Array(4).fill('absent');
    const used = [false, false, false, false];
    for (let i = 0; i < 4; i++) {
      if (guessWord[i] === secretWord[i]) {
        res[i] = 'exact';
        used[i] = true;
      }
    }
    for (let i = 0; i < 4; i++) {
      if (res[i] === 'exact') continue;
      for (let j = 0; j < 4; j++) {
        if (!used[j] && guessWord[i] === secretWord[j]) {
          res[i] = 'present';
          used[j] = true;
          break;
        }
      }
    }
    return res;
  }

  function buildCharPool(targetWord, poolSize) {
    const set = new Set(targetWord.split(''));
    const otherChars = [];
    IDIOMS.forEach(function (item) {
      item.word.split('').forEach(function (ch) {
        if (!set.has(ch)) otherChars.push(ch);
      });
    });
    DISTRACTOR_CHARS.split('').forEach(function (ch) {
      if (!set.has(ch)) otherChars.push(ch);
    });
    // Shuffle otherChars
    for (let i = otherChars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = otherChars[i];
      otherChars[i] = otherChars[j];
      otherChars[j] = t;
    }
    for (let i = 0; i < otherChars.length && set.size < poolSize; i++) {
      set.add(otherChars[i]);
    }
    const arr = Array.from(set);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }

  function buildIdiomHint(target, rows, level, applyCharAt) {
    // Analyze what player already knows
    const exactKnown = [null, null, null, null];
    const yellowForbidden = {}; // char -> Set of indices where it was yellow
    rows.forEach(function (r) {
      for (let i = 0; i < 4; i++) {
        const ch = r.guess[i];
        if (r.marks[i] === 'exact') exactKnown[i] = ch;
        if (r.marks[i] === 'present') {
          if (!yellowForbidden[ch]) yellowForbidden[ch] = new Set();
          yellowForbidden[ch].add(i);
        }
      }
    });

    const unfixedIndices = [];
    for (let i = 0; i < 4; i++) {
      if (!exactKnown[i]) unfixedIndices.push(i);
    }

    if (level === 1) {
      const yellowEntries = Object.keys(yellowForbidden);
      let extra = '';
      if (yellowEntries.length > 0) {
        const ch = yellowEntries[0];
        const badIdx = Array.from(yellowForbidden[ch]).map(function (idx) { return `第${idx + 1}位`; }).join('、');
        const remainIdx = [0, 1, 2, 3]
          .filter(function (idx) { return !exactKnown[idx] && !yellowForbidden[ch].has(idx); })
          .map(function (idx) { return `第${idx + 1}位`; })
          .join(' 或 ');
        extra = `<br>📍 位置排除提示：黄色字「<b>${ch}</b>」已在 ${badIdx} 试错，因此只可能落在 <b>${remainIdx || '其余空位'}</b>。`;
      } else {
        extra = '<br>💡 首轮可直接任选 4 个不同汉字探路，系统不限制必须输入完整成语。';
      }
      return {
        level: 1,
        technique: '语义联想 + 位置排除',
        title: `线索类别：${target.cat}`,
        body: `这个成语的含义线索是：<b>「${target.clue}」</b>。${extra}`
      };
    }

    // Level 2: Reveal first unfixed slot's pinyin & character
    const targetIdx = unfixedIndices.length ? unfixedIndices[0] : 0;
    const pyParts = target.pinyin.split(' ');
    const targetChar = target.word[targetIdx];
    return {
      level: 2,
      technique: '拼音定位锁定',
      title: `锁定第 ${targetIdx + 1} 个字：${targetChar}`,
      body: `第 ${targetIdx + 1} 位汉字的读音是 <code>${pyParts[targetIdx]}</code>，正是「<b>${targetChar}</b>」字。<br>结合语义线索「${target.clue}」，快把其余位置拼出来吧！`,
      applyLabel: `填入「${targetChar}」到第 ${targetIdx + 1} 格`,
      apply: function () {
        applyCharAt(targetIdx, targetChar);
      }
    };
  }

  const TUTORIAL = {
    pages: [
      {
        tag: '基本规则',
        title: '三色方块反馈：绿、黄、灰',
        bodyHtml:
          '<p>从下方候选字盘中选择 4 个汉字提交试探。系统会立即用三种颜色给出反馈：</p>' +
          '<p><span class="tut-badge green">绿色</span>：该字存在，且<b>位置完全正确</b>。</p>' +
          '<p><span class="tut-badge amber">黄色</span>：成语里有这个字，但<b>位置放错了</b>。</p>' +
          '<p><span class="tut-badge" style="background:var(--bg-soft)">灰色</span>：目标成语里<b>根本没有这个字</b>。</p>',
        diagramHtml:
          '<div class="tut-mini-grid" style="grid-template-columns:repeat(4,40px)">' +
          '<div class="tut-cell ok">画</div><div class="tut-cell warn">足</div><div class="tut-cell dim">心</div><div class="tut-cell dim">山</div>' +
          '</div>' +
          '<div class="tut-flow"><span>「画」在第1位 ✓</span><span>·</span><span>「足」存在但不在第2位</span></div>',
        note: '小贴士：为了便于你用「探路字」测试候选字，提交时可以输入任意 4 个字，不必非得凑成成语！'
      },
      {
        tag: '高效开局',
        title: '前两轮尽量不重复用字',
        bodyHtml:
          '<p>第 1 轮选 4 个汉字，第 2 轮尽量避开已灰掉的字，再测 4 个新字——两轮就能排查完 <b>8 个汉字</b>！</p>' +
          '<p>下方候选字盘会自动同步颜色，灰掉的字可以直接忽略。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>第1轮测 4 字</span><span>→</span><span>第2轮测另外 4 新字</span><span>→</span><span>迅速定位 2~3 个目标字</span></div>',
        note: '即使第1轮全部变灰，也意味着候选盘立刻缩小了 4 个干扰项，是非常赚的信息！'
      },
      {
        tag: '位置排除',
        title: '用好「黄色字」的排除逻辑',
        bodyHtml:
          '<p>如果某个字在第 2 格显示<b>黄色</b>，说明它绝对不在第 2 位；如果另一轮它在第 3 格也显示黄色，加上第 1 格已是绿色，那它<b>只能在第 4 位</b>！</p>',
        diagramHtml:
          '<div class="tut-flow"><span class="tut-badge green">第1位: 水</span><span class="tut-badge amber">「出」≠第2位</span><span class="tut-badge amber">「出」≠第3位</span><span>⇒</span><span class="tut-badge green">「出」必在第4位</span></div>',
        note: '当你发现某个字已标黄，注意观察它还剩下哪几个空位合法。'
      },
      {
        tag: '语义结合',
        title: '把逻辑排除与成语语感结合',
        bodyHtml:
          '<p>在猜出 1~2 个字后，结合成语常见结构（如 <code>一X一Y</code>、<code>动物/典故</code>）和 💡 Lv.1 的语义线索，往往一秒就能豁然开朗。</p>',
        diagramHtml:
          '<div class="tut-flow"><span>字库排除</span><span>+</span><span>位置约束</span><span>+</span><span>成语语义</span><span>=</span><span class="tut-badge green">秒破成语</span></div>',
        note: '每次通关后都会展示该成语的完整拼音与释义，边练推理边涨知识！'
      }
    ],
    quickTips: [
      { title: '1. 不必强求每轮都是真成语', desc: '试探轮可以故意把 4 个不相关的新字塞进同一行，最大化获取绿/黄/灰反馈。' },
      { title: '2. 留意常见结构', desc: '遇到“一、三、百、千、自、相、不”等高频字时，优先联想常见搭配位置。' },
      { title: '3. 先看 Lv.1 语义线索', desc: '卡壳时点提示，Lv.1 只给成语含义线索和黄色字排除位置，保留自己猜出的成就感。' }
    ]
  };

  LogicLab.registerGame({
    id: 'idiom-wordle',
    name: '成语破译',
    subtitle: '6次机会内，用三色反馈与位置排除猜出四字成语',
    icon: '🀄',
    category: 'deduction',
    skillTag: '多维约束收敛',
    accent: '#0ea5e9',
    tutorial: TUTORIAL,
    mount: function (container, api) {
      let mode = 'standard'; // easy(12 pool,6 tries), standard(16 pool,6 tries), hard(20 pool,5 tries)
      let target = null;
      let pool = [];
      let rows = [];
      let draft = ['', '', '', ''];
      let cursor = 0;
      let won = false;
      let lost = false;

      function getConfig() {
        if (mode === 'easy') return { label: '入门 · 12字盘', poolSize: 12, maxRows: 6 };
        if (mode === 'hard') return { label: '挑战 · 20字盘', poolSize: 20, maxRows: 5 };
        return { label: '标准 · 16字盘', poolSize: 16, maxRows: 6 };
      }

      function reset(newMode) {
        if (newMode) mode = newMode;
        const cfg = getConfig();
        target = IDIOMS[Math.floor(Math.random() * IDIOMS.length)];
        pool = buildCharPool(target.word, cfg.poolSize);
        rows = [];
        draft = ['', '', '', ''];
        cursor = 0;
        won = false;
        lost = false;
        api.clearHint();
        api.setHeaderMeta(`${cfg.label} · 0/${cfg.maxRows} 次`);
        render();
      }

      function computeCharStatus() {
        const status = {};
        rows.forEach(function (r) {
          for (let i = 0; i < 4; i++) {
            const ch = r.guess[i];
            const m = r.marks[i];
            if (m === 'exact') status[ch] = 'exact';
            else if (m === 'present' && status[ch] !== 'exact') status[ch] = 'present';
            else if (m === 'absent' && !status[ch]) status[ch] = 'absent';
          }
        });
        return status;
      }

      function submitRow() {
        if (won || lost) return;
        if (draft.some(function (c) { return !c; })) {
          api.toast('请先填满 4 个字格');
          return;
        }
        const cfg = getConfig();
        const guess = draft.join('');
        const marks = evaluateWordGuess(target.word, guess);
        rows.push({ guess: guess, marks: marks });
        draft = ['', '', '', ''];
        cursor = 0;
        api.clearHint();
        api.setHeaderMeta(`${cfg.label} · ${rows.length}/${cfg.maxRows} 次`);

        if (guess === target.word) {
          won = true;
          render();
          api.recordWin({
            levelKey: mode,
            title: `破译成语：${target.word}`,
            statsText: `${target.pinyin} · 共用了 ${rows.length} 次`,
            summary: `【释义】${target.meaning}`,
            onReplay: function () { reset(); }
          });
          return;
        }

        if (rows.length >= cfg.maxRows) {
          lost = true;
          api.audio.play('error');
          render();
          api.toast(`次数用尽，答案是「${target.word}」`);
          return;
        }

        api.audio.play('mark');
        render();
      }

      function render() {
        const cfg = getConfig();
        const charStatus = computeCharStatus();

        const modeBar = ['easy', 'standard', 'hard']
          .map(function (m) {
            const name = m === 'easy' ? '入门 12字' : m === 'standard' ? '标准 16字' : '挑战 20字';
            return `<button type="button" class="g-seg-btn ${mode === m ? 'active' : ''}" data-mode="${m}">${name}</button>`;
          })
          .join('');

        let gridHtml = '';
        for (let r = 0; r < cfg.maxRows; r++) {
          let rowCells = '';
          if (r < rows.length) {
            for (let c = 0; c < 4; c++) {
              rowCells += `<div class="iw-tile ${rows[r].marks[c]}">${rows[r].guess[c]}</div>`;
            }
          } else if (r === rows.length && !won && !lost) {
            for (let c = 0; c < 4; c++) {
              rowCells += `<div class="iw-tile ${cursor === c ? 'active' : ''}" data-slot="${c}">${draft[c]}</div>`;
            }
          } else {
            for (let c = 0; c < 4; c++) {
              rowCells += `<div class="iw-tile"></div>`;
            }
          }
          gridHtml += `<div class="iw-row">${rowCells}</div>`;
        }

        const poolHtml = pool
          .map(function (ch) {
            const st = charStatus[ch] || '';
            return `<button type="button" class="iw-char-btn ${st}" data-ch="${ch}">${ch}</button>`;
          })
          .join('');

        const lostBanner = lost
          ? `<div class="tut-callout tip" style="margin-top:0"><strong>😢 本局未猜出</strong><p>答案是：<b>${target.word}</b>（${target.pinyin}）— ${target.meaning}</p></div>`
          : '';

        container.innerHTML = `
          <div class="g-bar">
            <div class="g-seg">${modeBar}</div>
            <button type="button" class="btn-secondary btn-sm" id="iw-reset">↻ 换一题</button>
          </div>
          ${lostBanner}
          <div class="g-panel iw-grid">${gridHtml}</div>
          <div class="g-panel" style="display:flex;flex-direction:column;gap:10px;">
            <div class="iw-pool">${poolHtml}</div>
            <div class="g-btn-row">
              <button type="button" class="btn-secondary btn-sm" id="iw-del">⌫ 删一格</button>
              <button type="button" class="btn-secondary btn-sm" id="iw-clear">清空本行</button>
              <button type="button" class="btn-primary btn-sm" id="iw-submit">提交试探 ✓</button>
            </div>
          </div>
        `;

        container.querySelectorAll('[data-mode]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            api.audio.play('tap');
            reset(btn.dataset.mode);
          });
        });
        container.querySelector('#iw-reset').addEventListener('click', function () {
          api.audio.play('tap');
          reset();
        });
        container.querySelectorAll('[data-slot]').forEach(function (tile) {
          tile.addEventListener('click', function () {
            cursor = Number(tile.dataset.slot);
            api.audio.play('tap');
            render();
          });
        });
        container.querySelectorAll('[data-ch]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (won || lost) return;
            draft[cursor] = btn.dataset.ch;
            // Advance cursor to next empty slot
            const nextEmpty = draft.findIndex(function (v, idx) { return idx > cursor && !v; });
            if (nextEmpty !== -1) cursor = nextEmpty;
            else if (cursor < 3) cursor++;
            api.clearHint();
            api.audio.play('tap');
            render();
          });
        });
        container.querySelector('#iw-del').addEventListener('click', function () {
          if (draft[cursor]) {
            draft[cursor] = '';
          } else {
            for (let i = 3; i >= 0; i--) {
              if (draft[i]) {
                draft[i] = '';
                cursor = i;
                break;
              }
            }
          }
          api.audio.play('clear');
          render();
        });
        container.querySelector('#iw-clear').addEventListener('click', function () {
          draft = ['', '', '', ''];
          cursor = 0;
          api.audio.play('clear');
          render();
        });
        container.querySelector('#iw-submit').addEventListener('click', submitRow);
      }

      reset('standard');

      return {
        getHint: function (level) {
          return buildIdiomHint(target, rows, level, function (idx, ch) {
            draft[idx] = ch;
            cursor = Math.min(3, idx + 1);
            render();
          });
        },
        clearHintHighlight: function () {},
        unmount: function () {}
      };
    },
    _testHelpers: {
      IDIOMS: IDIOMS,
      evaluateWordGuess: evaluateWordGuess,
      buildIdiomHint: buildIdiomHint
    }
  });
})(window);
