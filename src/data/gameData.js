// ================= 0. 羈絆說明資料庫 (V5 繼承 V4 10大羈絆) =================
export const TRAIT_INFO = {
  '父親大人': {
    req: '1 / 2 人觸發',
    desc: '【V4/V5 羈絆】（成員：DV、FreeTed）<br>• 【1人】父親大人角色自身開局獲得 <strong>10% 最大生命值護盾 (Shield)</strong>。<br>• 【2人】父親大人角色自身開局獲得 <strong>20% 最大生命值護盾 (Shield)</strong>（僅限父親大人本人享有）。',
    lore: '「在座各位都係垃圾——唯有父親大人的威嚴不可侵犯。」'
  },
  '大佬時代': {
    req: '1 / 2 / 3 人觸發',
    desc: '【最高 3 階】（成員：FreeTed、DVP、AN SIR）<br>• 【1人】大佬角色自身最大生命值 (HP) <strong>+10%</strong>。<br>• 【2人】大佬角色自身最大生命值 (HP) <strong>+15%</strong>。<br>• 【3人】我方<strong>全隊</strong>最大生命值 (HP) <strong>+20%</strong>！',
    lore: '「薑還是老的辣，大佬聯手鎮場，血條厚到對面絕望。」'
  },
  '窮閪走數團 / 賭狗 / 司機': {
    req: '1 人專屬 (無數值強化)',
    desc: '【DC齊發達 單兵特殊規則羈絆】鎖定 45 MP 上限、自帶 35% 受擊走數免傷偷魔，並於每次行動在【B記】與【B狗】雙形態之間隨機薛丁格切換！',
    lore: '「華爾街窮閪・FSD走數大師，今日開B記定B狗連馬斯克都算唔到。」'
  },
  'S.I.S': {
    req: '3 人觸發',
    desc: '陣營中有 3 名 S.I.S 角色時，所有 S.I.S 角色基礎生命值與攻擊力提升為 1.25 倍 (1.25x)！每位 S.I.S 角色施放大招時追加【獨立自主】75% ATK 傷害並疊加印記，其他 S.I.S 攻擊印記目標時每層增傷 +5%。',
    lore: '「W.O.K.E! 女性主義抬頭, 不需要男人」'
  },
  '貓狗領導': {
    req: '2 人觸發',
    desc: '集齊 2 名貓狗領導 (ST sis & Icy sis) 時，將雙血量合併為單一無敵強化血量條，損失 50% 生命後不再進入弱化狀態，全程保持寵物強化加成！',
    lore: '「家裡有寵物作為後盾，不會再受弱點困擾，可以迎難而上」'
  },
  '最強之兩人': {
    req: '專屬合體羈絆',
    desc: '【大和解專屬】安迪與奧本海默放下成見合體！不再需要末日儀式即可直接進場；「負油價隕石」與「槓桿爆倉」完美聯動化為金融風暴，普通攻擊與所有技能皆以【敵方全體成員】為目標！',
    lore: '「兩兄弟沒有隔夜仇，終於發揮到真正實力。」'
  },
  '3幻神': {
    req: '2 / 3 人觸發',
    desc: '【2人】全隊攻擊 +15%、速度 +12。<br>【3人】全隊生命 +20%、攻擊額外 +25%，且幻神施放大招時觸發「三位一體追擊」造成 90% 神聖傷害！',
    lore: '「Loki、大神、HUGO 全知全能的三巨頭共鳴」'
  },
  '華爾街空頭': {
    req: '2 人觸發',
    desc: '集齊 2 單位時，我方全隊攻擊力提升 +20%。（註：合體後的【安迪與奧本海默】單卡直接計為 2 名華爾街空頭！）',
    lore: '「做空世界、槓桿拉滿的金融大鱷」'
  },
  '科技代碼': {
    req: '2 人觸發',
    desc: '集齊 2 人時，我方全體開局起始魔力 (MP) 直接 +30。',
    lore: '「只要代碼寫得好，沒有系統黑不了」'
  },
  '狂熱信仰': {
    req: '2 人觸發',
    desc: '集齊 2 人時，我方全體最大生命值 (HP) 提升 +20%。',
    lore: '「偶像、神學與末日信徒的精神狂熱」'
  }
};

// ================= 1. 隱藏合體神卡：安迪與奧本海默 =================
export const FUSED_HERO_TEMPLATE = {
  id: 'andy_opp_fused',
  name: '安迪與奧本海默',
  title: '華爾街雙子星・終局大和解',
  icon: '☯️',
  traits: ['華爾街空頭', '最強之兩人'],
  traitWeight: { '華爾街空頭': 2 },
  hp: 1220,
  atk: 112,
  spd: 118,
  maxMp: 85,
  skillTarget: 'all_enemies',
  skillName: '聖杯比例・道氏牛熊終極風暴',
  skillDesc: '【最強之兩人】被動：免儀式進場，且普通攻擊直接轟炸敵方全體！大招：引爆負油價隕石與百倍槓桿核彈，對敵方全體造成 200% ATK 毀滅風暴，並為全體友軍回復 150 HP、全隊攻擊力 +25%！',
  awakeningName: '★3 極意【布雷頓森林終焉】',
  awakeningDesc: '開局全隊獲得 250 點護盾，大招額外附加敵方全體 20% 易傷並吸取全體敵人 20 MP！',
  lore: '兩兄弟沒有隔夜仇，大和解之後終於發揮出統治華爾街的真正實力。',
  voxel: {
    bodyColor: '#111827',
    accentColor: '#facc15',
    headColor: '#f5d0a9',
    hairColor: '#f8fafc',
    weapon: 'taiji_orb',
    hat: 'halo',
    scale: 1.15
  }
};

// ================= 2. 第 8 關深淵終極 Boss：楊守正 =================
export const FINAL_BOSS_TEMPLATE = {
  id: 'boss_yeung',
  name: '楊守正',
  title: 'S級深淵終極支配者・100%中的100%',
  icon: '👹',
  traits: ['深淵支配者', '柏克終末'],
  hp: 3200,
  shield: 1000,
  atk: 132,
  spd: 122,
  maxMp: 80,
  stars: 3,
  isBoss: true,
  skillTarget: 'all_enemies',
  skillName: '深淵裁決・絕對支配',
  skillDesc: '【S級深淵終極 Boss】開局自帶 3,200 HP 與 1,000 護盾！大招對我方全體造成 165% 毀滅打擊並附加 300 護盾。當生命值首次跌至 50% 以下時，立即覺醒二階段【100% 中的 100%】：獲得 800 護盾、攻擊與速度暴增 +35%，並無消耗釋放一次深淵全體轟炸！',
  awakeningName: '★3 終極極意【100% 中的 100%】',
  awakeningDesc: '半血觸發狂暴二階段，全屬性突破極限並展開深淵領域！',
  lore: '柏克佬預言中的最終災厄，鎮守 S 級柏克末日王座的終極魔王，實力達到 100% 中的 100%。',
  voxel: {
    bodyColor: '#7f1d1d',
    accentColor: '#ef4444',
    headColor: '#1f2937',
    hairColor: '#fbbf24',
    weapon: 'abyss_greatsword',
    hat: 'demon_horns',
    capeColor: '#450a0a',
    scale: 1.45
  }
};

// ================= 3. 英雄資料庫 (17位常駐角色) =================
export const HERO_POOL = [
  {
    id: 'dc_tesla',
    name: 'DC齊發達',
    title: '華爾街窮閪・FSD走數大師 (🚗 💸)',
    icon: '🚗',
    traits: ['窮閪走數團 / 賭狗 / 司機'],
    hp: 680,
    atk: 64,
    spd: 112,
    maxMp: 45,
    lockedMaxMp: 45,
    skillTarget: 'all_enemies',
    skillName: 'FSD 全自動走數暴衝',
    skillDesc: '【被動】MP上限鎖定減半(45 MP)，35%受擊免傷並偷15 MP；每回合50%機率抽【B記】(全隊+30%攻、自身暴擊+25%)或【B狗】(自身+50%攻、隨機吸隊友15% HP & 20 MP)。<br>【大招】Tesla全體 180% 傷害，30%機率雙倍暴衝(360%) + 全隊充能 25 MP；B記額外全隊加攻；B狗大招後獲得「受傷轉嫁 50% 給最高血量隊友」！',
    awakeningName: '★3 覺醒【極限雙重人格・全速走數】',
    awakeningDesc: '【B記】+【B狗】雙增益常駐、開局全隊 +35% 攻、大招車頭必綁隊友撞擊造成額外 150% 傷害，並使敵方全體 SPD -20（1回合）！',
    lore: '華爾街窮閪・FSD走數大師 (🚗 💸)，單兵特殊規則前排干擾者。',
    voxel: { bodyColor: '#dc2626', accentColor: '#e5e7eb', headColor: '#f5d0a9', hairColor: '#18181b', weapon: 'steering_wheel', hat: 'sunglasses' }
  },
  {
    id: 'freeted',
    name: 'FreeTed',
    title: '無慘大人 (⚡)',
    icon: '⚡',
    traits: ['父親大人', '大佬時代'],
    hp: 740,
    atk: 78,
    spd: 118,
    maxMp: 0,
    noMpHero: true,
    skillTarget: 'single_enemy',
    skillName: '在座各位都係垃圾',
    skillDesc: '【無魔力鬥士 (MaxMP=0)】每 5 下普攻觸發「擴散閃電」(對全體造成 50% 閃電傷害 + 降敵方 3、4 號位 40% 攻速 2 回合)。<br>【大招・在座各位都係垃圾】隊友全滅後觸發全面鬼化！自動移至 1 號位、常駐減傷 50%、免疫降攻減速，每擊殺 1 人隨機復活 1 名隊友至 25% HP，鬼化持續至戰鬥結束！',
    awakeningName: '★3 覺醒【父親的腳毛】',
    awakeningDesc: '基礎與戰鬥速度 (SPD) 提升 25%，普攻改為每 3 下即觸發擴散閃電！',
    lore: '「在座各位都係垃圾。」—— 當隊友全部倒下時，真正的無慘大人將會支配戰場。',
    voxel: { bodyColor: '#1e1b4b', accentColor: '#facc15', headColor: '#f5d0a9', hairColor: '#111827', weapon: 'lightning_blade', hat: 'fedora', capeColor: '#312e81' }
  },
  {
    id: 'dv',
    name: 'DV',
    title: '狂暴慈父・分靈體守護者',
    icon: '💢',
    traits: ['父親大人'],
    hp: 710,
    atk: 68,
    spd: 114,
    maxMp: 70,
    skillTarget: 'all_enemies',
    skillName: '躁狂極限連擊',
    skillDesc: '自身血量越低傷害越高！隨機狂暴連擊敵方 3 次 (每次 85% 傷害，損失血量會額外增傷)。與師姐 sis 同場時會觸發分靈體保護狂暴！',
    awakeningName: '★3 覺醒【逆鱗父愛・狂戰連斬】',
    awakeningDesc: '大招連擊次數提升至 4 次，且每次施放大招額外獲得 20% 最大生命護盾並吸血 25%！',
    lore: '身為父親大人，一旦暴走無人能擋。',
    voxel: { bodyColor: '#991b1b', accentColor: '#fb923c', headColor: '#f5d0a9', hairColor: '#27272a', weapon: 'dual_fists', hat: 'anger_mark' }
  },
  {
    id: 'mouse_sis',
    name: '鼠姐 sis',
    title: '未來抹茶少女',
    icon: '🍵',
    traits: ['S.I.S'],
    hp: 580,
    atk: 54,
    spd: 120,
    maxMp: 70,
    skillTarget: 'all_allies',
    skillName: '未來特調・抹茶奶綠',
    skillDesc: '請全隊飲用未來抹茶牛奶，為除自己以外的全體隊友瞬間灌注 +40 MP、全隊回復 90 HP 並提升 15% 攻擊力（若場上僅剩鼠姐 1 人，喝完將對敵人潑出熱抹茶造成 160% 傷害！）。',
    awakeningName: '★3 覺醒【宇治金時・超載茶會】',
    awakeningDesc: '大招額外為全隊附加 120 點護盾，且回藍提升至 +55 MP！',
    lore: '28歲來自未來的顏值偏高少女，最喜歡飲抹茶牛奶。',
    voxel: { bodyColor: '#15803d', accentColor: '#bbf7d0', headColor: '#fde68a', hairColor: '#451a03', weapon: 'matcha_cup', hat: 'mouse_ears' }
  },
  {
    id: 'st_sis',
    name: 'ST sis',
    title: '白衣天使・BUBU主人',
    icon: '🐶',
    traits: ['S.I.S', '貓狗領導'],
    hp: 640,
    atk: 52,
    spd: 114,
    maxMp: 75,
    dualHpPet: '法鬥狗 BUBU',
    petBuffDesc: '【前半50%血量：法鬥BUBU強化】治療效果 +30%、速度 +15',
    petWeakDesc: '【後半50%血量：BUBU生病弱化】攻擊力 -20%、速度 -20',
    skillTarget: 'all_allies',
    skillName: '白衣天使・BUBU急救箱',
    skillDesc: '【雙血量】前50%青色血條屬法鬥BUBU(強化：治療+30%、速度+15)；跌破50%損耗本人綠色血條進入弱化(攻-20%、速-20)。大招：全隊回復 150 HP；若自身血量回到 50% 以上則重新進入強化狀態！',
    awakeningName: '★3 覺醒【BUBU 皇家防護罩】',
    awakeningDesc: '大招治療量額外提升 35%，並將溢出或等額治療的 40% 轉化為全隊護盾！',
    lore: '22歲聰明細心愛整潔的護士，法鬥狗「BUBU」的主人。',
    voxel: { bodyColor: '#f8fafc', accentColor: '#ef4444', headColor: '#fde68a', hairColor: '#78350f', weapon: 'medkit', hat: 'nurse_cap', pet: 'bubu_dog' }
  },
  {
    id: 'icy_sis',
    name: 'Icy sis',
    title: 'IQ 250・烏冬主人',
    icon: '🐱',
    traits: ['S.I.S', '貓狗領導'],
    hp: 600,
    atk: 58,
    spd: 118,
    maxMp: 75,
    dualHpPet: '英短貓 烏冬',
    petBuffDesc: '【前半50%血量：英短烏冬強化】全隊暴擊率 +20%、自身攻擊力 +25%',
    petWeakDesc: '【後半50%血量：愛哭發作弱化】攻擊力 -20%、速度 -20',
    skillTarget: 'all_allies',
    skillName: 'IQ 250・烏冬賣萌戰術',
    skillDesc: '【雙血量】前50%青色血條屬英短貓烏冬(強化：全隊暴擊+20%、自身攻+25%)；跌破50%進入愛哭弱化(攻-20%、速-20)。大招：全隊回復 115 HP、全隊攻擊 +20%；若血量回到 50% 以上則重新進入強化狀態！',
    awakeningName: '★3 覺醒【烏冬絕對零度天才】',
    awakeningDesc: '大招額外對敵方全體造成 130% 冰霜貓爪傷害，且全隊暴擊傷害提升 +30%！',
    lore: '22歲英短貓「烏冬」的主人，IQ 250 十分聰明，但有時愛哭。',
    voxel: { bodyColor: '#38bdf8', accentColor: '#e0f2fe', headColor: '#fde68a', hairColor: '#1e3a8a', weapon: 'ice_wand', hat: 'cat_ears', pet: 'udon_cat' }
  },
  {
    id: 'shijie_sis',
    name: '師姐 sis',
    title: 'Apex 頂獵神槍手',
    icon: '🔫',
    traits: ['S.I.S'],
    hp: 550,
    atk: 74,
    spd: 123,
    maxMp: 80,
    skillTarget: 'single_enemy',
    skillName: 'Apex 頂獵・分靈體爆頭',
    skillDesc: '鎖定敵人傾瀉 Apex 火力造成 215% 傷害！【DV 專屬聯動】：若場上有 DV，DV 會認錯她是老婆分靈體而激發狂暴保護慾，立即對同一目標追加 120% 傷害且兩人攻擊力 +20%！',
    awakeningName: '★3 覺醒【克雷貝爾一槍穿雲】',
    awakeningDesc: '大招無視目標護盾直接貫穿生命值，傷害倍率提升至 280%，擊殺時返還 50 MP！',
    lore: '18歲熱愛 Apex 的少女，因名字有「珊」字常被 DV 認錯是自己老婆的分靈體。',
    voxel: { bodyColor: '#db2777', accentColor: '#18181b', headColor: '#fde68a', hairColor: '#4c1d95', weapon: 'sniper_rifle', hat: 'visor' }
  },
  {
    id: 'stock_opp',
    name: '股票奧本海默',
    title: '百倍槓桿金融核彈',
    icon: '📈',
    traits: ['華爾街空頭'],
    hp: 540,
    atk: 68,
    spd: 112,
    maxMp: 80,
    skillTarget: 'single_enemy',
    skillName: '百倍槓桿爆倉',
    skillDesc: '投下金融核彈！隨機觸發【牛市暴漲】(全隊攻擊+25% 並轟炸敵方全體) 或【割韭菜】(吸取敵方最高血量者 165% 傷害轉為自身生命)。',
    awakeningName: '★3 覺醒【曼哈頓金融計畫】',
    awakeningDesc: '大招必定同時觸發【牛市暴漲】與【割韭菜】雙重效果！',
    easterEggHint: '🔮 第 5 關【華爾街赤字裂縫】固定觸發宿敵 3D6 死鬥／兄弟合體事件！',
    voxel: { bodyColor: '#1e293b', accentColor: '#22c55e', headColor: '#f5d0a9', hairColor: '#64748b', weapon: 'nuke_briefcase', hat: 'fedora' }
  },
  {
    id: 'satsuki',
    name: '菅原咲月',
    title: '乃木坂副隊長應援',
    icon: '🎤',
    traits: ['狂熱信仰'],
    hp: 560,
    atk: 48,
    spd: 122,
    maxMp: 75,
    skillTarget: 'all_allies',
    skillName: '乃木坂應援打Call',
    skillDesc: '揮舞螢光棒為全體隊友回復 130 生命值、全隊攻擊力 +15%，並魅惑敵方攻擊力最高者使其降攻。',
    awakeningName: '★3 覺醒【神宮球場滿員Center】',
    awakeningDesc: '大招額外為全體隊友提供 150 護盾並提升全隊速度 +15！',
    lore: '用最強偶像應援能量驅散柏克末日的陰霾！',
    voxel: { bodyColor: '#9333ea', accentColor: '#f472b6', headColor: '#fde68a', hairColor: '#3b0764', weapon: 'glowsticks', hat: 'idol_ribbon' }
  },
  {
    id: 'loki',
    name: 'Loki',
    title: '時間變異管理局之神',
    icon: '🦊',
    traits: ['3幻神', '科技代碼'],
    hp: 580,
    atk: 64,
    spd: 120,
    maxMp: 85,
    skillTarget: 'single_enemy',
    skillName: '時間線收割 (附帶 Mobius)',
    skillDesc: '被動：每次行動後背後靈【Mobius】追加電擊。大招：對敵方造成 170% 傷害，並為全體隊友灌注 +30 MP。',
    awakeningName: '★3 覺醒【故事之神・世界樹王座】',
    awakeningDesc: '背後靈【Mobius】電擊升級為彈射 2 名敵人並偷取 10 MP！',
    lore: '掌控時間變異線的幻神，連柏克佬的預言線都想剪斷。',
    voxel: { bodyColor: '#065f46', accentColor: '#eab308', headColor: '#f5d0a9', hairColor: '#111827', weapon: 'time_scepter', hat: 'loki_horns', capeColor: '#064e3b' }
  },
  {
    id: 'andy',
    name: 'Andy安迪',
    title: '柏克末日・負油價先知',
    icon: '🛢️',
    traits: ['華爾街空頭', '狂熱信仰'],
    hp: 780,
    atk: 88,
    spd: 95,
    maxMp: 100,
    minStage: 2,
    skillTarget: 'all_enemies',
    skillName: '柏克末日・負油價隕石',
    skillDesc: '【特殊（第2關起解鎖）】開局在場外進行末日儀式(不可被攻擊)，友軍每施放 1 次大招完成 1 儀式。滿 3 儀式後降臨轟炸敵方全體 220% 傷害並參戰！',
    awakeningName: '★3 覺醒【WTI 負四十美元終審】',
    awakeningDesc: '末日儀式縮短為只需 2 次即可降臨，且降臨轟炸倍率提升至 300% 並附帶 300 護盾！',
    easterEggHint: '🔮 第 5 關【華爾街赤字裂縫】固定觸發宿敵 3D6 死鬥／兄弟合體事件！',
    voxel: { bodyColor: '#27272a', accentColor: '#f97316', headColor: '#f5d0a9', hairColor: '#09090b', weapon: 'oil_barrel', hat: 'hood' }
  },
  {
    id: 'aming',
    name: '阿明',
    title: '全棧刪庫工程師',
    icon: '💻',
    traits: ['科技代碼'],
    hp: 530,
    atk: 65,
    spd: 118,
    maxMp: 80,
    skillTarget: 'all_enemies',
    skillName: 'rm -rf /* 刪庫跑路',
    skillDesc: '對 2 名敵人植入致命 Bug 造成 145% 傷害，並清空其 40 點魔力 (MP) 使其實現 Glitch 當機。',
    awakeningName: '★3 覺醒【Sudo 最高權限覆寫】',
    awakeningDesc: '大招改為攻擊敵方全體、削掉敵方 50% 現有護盾並扣除 50 MP！',
    lore: '只要把異界傳送門的資料庫刪了，魔物就無法連線！',
    voxel: { bodyColor: '#0f172a', accentColor: '#06b6d4', headColor: '#f5d0a9', hairColor: '#18181b', weapon: 'laptop', hat: 'glasses' }
  },
  {
    id: 'dashen',
    name: '大神',
    title: '全知全能至高神諭',
    icon: '👑',
    traits: ['3幻神'],
    hp: 650,
    atk: 70,
    spd: 110,
    maxMp: 90,
    skillTarget: 'all_enemies',
    skillName: '全知全能・神諭裁決',
    skillDesc: '對敵方全體降下神諭造成 125% 範圍傷害；若場上有 Loki 或 HUGO，傷害額外提升 35%！',
    awakeningName: '★3 覺醒【創世神罰・天界降臨】',
    awakeningDesc: '神諭裁決傷害額外提升 45%，並為我方全體附加 140 點神聖護盾！',
    lore: '俯瞰整個 DC BON 伺服器的至高存在。',
    voxel: { bodyColor: '#fef3c7', accentColor: '#f59e0b', headColor: '#f5d0a9', hairColor: '#fbbf24', weapon: 'divine_staff', hat: 'crown', capeColor: '#b45309' }
  },
  {
    id: 'hugo',
    name: 'HUGO',
    title: '次元裂隙斬殺者',
    icon: '🌌',
    traits: ['3幻神'],
    hp: 610,
    atk: 72,
    spd: 115,
    maxMp: 85,
    skillTarget: 'single_enemy',
    skillName: '次元共鳴斬',
    skillDesc: '鎖定敵方殘血目標造成 210% 斬殺傷害；若與 Loki 或 大神 同場，同時為我方全體恢復 90 點生命。',
    awakeningName: '★3 覺醒【無間次元・連環收割】',
    awakeningDesc: '大招斬殺倍率提升至 275%，若擊殺目標則立即對下一名殘血敵人追加一次 150% 次元斬！',
    lore: '能一刀劈開異界傳送門的次元劍豪。',
    voxel: { bodyColor: '#312e81', accentColor: '#c084fc', headColor: '#f5d0a9', hairColor: '#e2e8f0', weapon: 'void_katana', hat: 'visor', capeColor: '#1e1b4b' }
  },
  {
    id: 'dvp',
    name: 'DVP (中國隊長)',
    title: '雖遠必誅・鋼鐵前鋒',
    icon: '🛡️',
    traits: ['大佬時代'],
    hp: 820,
    atk: 52,
    spd: 92,
    maxMp: 85,
    skillTarget: 'single_enemy',
    skillName: '雖遠必誅・共同富裕',
    skillDesc: '前排巨盾！恢復自身 200 生命、獲得 220 點減傷護盾，同時對敵方前排反彈 150% 攻擊力的震盪傷害。',
    awakeningName: '★3 覺醒【萬里長城永不倒】',
    awakeningDesc: '開局自帶 350 護盾，大招護盾量提升至 400 並為全隊分攤 150 護盾！',
    lore: '犯我 DC BON 者，雖遠必誅！',
    voxel: { bodyColor: '#b91c1c', accentColor: '#facc15', headColor: '#f5d0a9', hairColor: '#18181b', weapon: 'tower_shield', hat: 'helmet' }
  },
  {
    id: 'ansir',
    name: 'AN SIR',
    title: '不老傳奇・極速教官',
    icon: '🏃',
    traits: ['大佬時代'],
    hp: 640,
    atk: 62,
    spd: 126,
    maxMp: 75,
    skillTarget: 'single_enemy',
    skillName: '年輕人終究是年輕人',
    skillDesc: '憑藉年輕肉體瞬間回復自身 180 生命、獲得 120 護盾、永久提升 15 點速度，並對敵方造成 150% 嘲諷打擊。',
    awakeningName: '★3 覺醒【薑越老越辣・超音速】',
    awakeningDesc: '每次施放大招速度提升翻倍 (+30 SPD)，且依照自身速度差額追加額外真實傷害！',
    lore: '魔物？年輕人終究是年輕人。',
    voxel: { bodyColor: '#0284c7', accentColor: '#fde047', headColor: '#f5d0a9', hairColor: '#cbd5e1', weapon: 'speed_baton', hat: 'headband' }
  },
  {
    id: 'lg',
    name: 'LG (神學家)',
    title: '聖典守護・神聖牧師',
    icon: '✝️',
    traits: ['狂熱信仰'],
    hp: 590,
    atk: 56,
    spd: 108,
    maxMp: 85,
    skillTarget: 'single_enemy',
    skillName: '三位一體・神聖審判',
    skillDesc: '對敵方最高威脅目標降下 165% 天罰傷害，並為我方血量最低的隊友施加 180 點神聖治療與 100 點護盾。',
    awakeningName: '★3 覺醒【大聖堂奇蹟恩典】',
    awakeningDesc: '神聖治療改為作用於我方全體隊友 (+160 HP & +120 護盾)！',
    lore: '以聖典之名淨化柏克佬預言帶來的異界邪祟。',
    voxel: { bodyColor: '#f1f5f9', accentColor: '#eab308', headColor: '#f5d0a9', hairColor: '#475569', weapon: 'holy_cross', hat: 'mitre' }
  }
];

// ================= 4. 原創異界魔物嘍囉與中型 Boss 資料庫 (V5 新增) =================
export const MONSTER_POOL = {
  goblin_leek: {
    id: 'goblin_leek',
    name: '韭菜哥布林',
    title: 'E級裂縫嘍囉',
    icon: '👺',
    traits: ['異界嘍囉'],
    hp: 420,
    atk: 46,
    spd: 102,
    maxMp: 85,
    isMonster: true,
    skillName: '高位接盤突刺',
    skillDesc: '發狂衝撞目標造成 135% 傷害。',
    lore: '因柏克佬預言而從赤字裂縫爬出的綠色小怪，成群結隊揮舞著虧損單。',
    voxel: { bodyColor: '#16a34a', accentColor: '#86efac', headColor: '#22c55e', hairColor: '#14532d', weapon: 'club', hat: 'goblin_ears', scale: 0.85 }
  },
  zombie_ot: {
    id: 'zombie_ot',
    name: '加班殭屍',
    title: 'E級裂縫嘍囉',
    icon: '🧟',
    traits: ['異界嘍囉'],
    hp: 500,
    atk: 42,
    spd: 90,
    maxMp: 90,
    isMonster: true,
    skillName: '無償加班啃咬',
    skillDesc: '撕咬目標造成 130% 傷害並回復自身 80 HP。',
    lore: '眼神空洞的社畜亡靈，口中不斷喃喃自語「今晚要出 build」。',
    voxel: { bodyColor: '#475569', accentColor: '#94a3b8', headColor: '#84cc16', hairColor: '#1e293b', weapon: 'keyboard', hat: 'none', scale: 0.92 }
  },
  slime_matcha: {
    id: 'slime_matcha',
    name: '變質抹茶史萊姆',
    title: 'D級廢墟嘍囉',
    icon: '🟢',
    traits: ['異界嘍囉'],
    hp: 540,
    atk: 50,
    spd: 96,
    maxMp: 80,
    isMonster: true,
    skillName: '濃稠茶泥噴射',
    skillDesc: '對全體敵人噴灑變質抹茶造成 85% 傷害並略微減速。',
    lore: '被預言魔氣污染的抹茶飲品幻化而成的體素軟泥怪。',
    voxel: { bodyColor: '#4ade80', accentColor: '#166534', headColor: '#4ade80', hairColor: '#15803d', weapon: 'none', hat: 'slime', scale: 0.88 }
  },
  boba_phantom: {
    id: 'boba_phantom',
    name: '過期珍珠幽靈',
    title: 'D級廢墟嘍囉',
    icon: '🧋',
    traits: ['異界嘍囉'],
    hp: 480,
    atk: 56,
    spd: 110,
    maxMp: 80,
    isMonster: true,
    skillName: '硬核珍珠連射',
    skillDesc: '高速射出硬化黑珍珠造成 145% 單體傷害。',
    lore: '放了三天的手搖飲怨念，珍珠硬得像穿甲彈。',
    voxel: { bodyColor: '#d97706', accentColor: '#1c1917', headColor: '#fef3c7', hairColor: '#451a03', weapon: 'straw_lance', hat: 'none', scale: 0.92 }
  },
  bug_crawler: {
    id: 'bug_crawler',
    name: 'Bug 故障蟲',
    title: 'C級代碼嘍囉',
    icon: '🐛',
    traits: ['異界嘍囉', '代碼災厄'],
    hp: 560,
    atk: 62,
    spd: 114,
    maxMp: 75,
    isMonster: true,
    skillName: '記憶體洩漏咬噬',
    skillDesc: '造成 140% 傷害並扣除目標 20 MP。',
    lore: '在矽谷裂縫中瘋狂自我複製的致命邏輯錯誤。',
    voxel: { bodyColor: '#0e7490', accentColor: '#22d3ee', headColor: '#164e63', hairColor: '#06b6d4', weapon: 'glitch_claw', hat: 'antenna', scale: 0.9 }
  },
  ghost_404: {
    id: 'ghost_404',
    name: '404 遺失幽靈',
    title: 'C級代碼嘍囉',
    icon: '👻',
    traits: ['異界嘍囉', '代碼災厄'],
    hp: 520,
    atk: 66,
    spd: 118,
    maxMp: 80,
    isMonster: true,
    skillName: 'Not Found 抹除',
    skillDesc: '無視 30% 防禦對目標造成 150% 傷害。',
    lore: '沒人找得到的伺服器幽靈，出沒時螢幕會閃爍紅字。',
    voxel: { bodyColor: '#6366f1', accentColor: '#e0e7ff', headColor: '#c7d2fe', hairColor: '#312e81', weapon: 'glitch_orb', hat: 'hood', scale: 0.94 }
  },
  neon_oni: {
    id: 'neon_oni',
    name: '霓虹鬼卒',
    title: 'B級鬼域嘍囉',
    icon: '😈',
    traits: ['異界嘍囉'],
    hp: 720,
    atk: 74,
    spd: 112,
    maxMp: 85,
    isMonster: true,
    skillName: '鬼火亂斬',
    skillDesc: '對前排造成 155% 傷害。',
    lore: '東京霓虹鬼域的先鋒小鬼，手持發光體素狼牙棒。',
    voxel: { bodyColor: '#be123c', accentColor: '#f43f5e', headColor: '#9f1239', hairColor: '#fef08a', weapon: 'club', hat: 'demon_horns', scale: 0.98 }
  },
  margin_imp: {
    id: 'margin_imp',
    name: '追繳保證金小魔',
    title: 'A級華爾街嘍囉',
    icon: '📉',
    traits: ['異界嘍囉'],
    hp: 780,
    atk: 82,
    spd: 116,
    maxMp: 80,
    isMonster: true,
    skillName: '強制平倉爪擊',
    skillDesc: '造成 160% 傷害並附加自我 120 護盾。',
    lore: '身穿破爛西裝的金融惡魔，專挑開高槓桿的獵人下手。',
    voxel: { bodyColor: '#14532d', accentColor: '#ef4444', headColor: '#dc2626', hairColor: '#000000', weapon: 'glitch_claw', hat: 'demon_horns', scale: 0.96 }
  },
  frost_wolf: {
    id: 'frost_wolf',
    name: '零度冰原狼',
    title: 'S級雪山嘍囉',
    icon: '🐺',
    traits: ['異界嘍囉'],
    hp: 960,
    atk: 96,
    spd: 124,
    maxMp: 80,
    isMonster: true,
    skillName: '極寒撕裂',
    skillDesc: '高速撲擊造成 165% 傷害並降速 15 點。',
    lore: '柏克預言降臨雪山時誕生的冰晶巨狼，速度極快。',
    voxel: { bodyColor: '#0284c7', accentColor: '#bae6fd', headColor: '#e0f2fe', hairColor: '#0369a1', weapon: 'ice_wand', hat: 'wolf_ears', scale: 1.0 }
  },
  obsidian_gargoyle: {
    id: 'obsidian_gargoyle',
    name: '黑曜石像鬼護衛',
    title: 'S級深淵菁英護衛',
    icon: '🗿',
    traits: ['深淵護衛'],
    hp: 1550,
    shield: 400,
    atk: 102,
    spd: 106,
    maxMp: 85,
    isMonster: true,
    stars: 3,
    skillName: '深淵岩壁重擊',
    skillDesc: '為自身與楊守正施加 220 護盾，並重砸前排造成 160% 傷害！',
    lore: '鎮守王座左側的漆黑石像鬼，防禦力極高。',
    voxel: { bodyColor: '#27272a', accentColor: '#dc2626', headColor: '#3f3f46', hairColor: '#18181b', weapon: 'tower_shield', hat: 'demon_horns', scale: 1.18 }
  },
  void_priest: {
    id: 'void_priest',
    name: '柏克虛空祭司',
    title: 'S級深淵菁英護衛',
    icon: '🧙',
    traits: ['深淵護衛'],
    hp: 1380,
    shield: 300,
    atk: 108,
    spd: 118,
    maxMp: 80,
    isMonster: true,
    stars: 3,
    skillName: '末日預言詠唱',
    skillDesc: '對我方全體造成 120% 虛空傷害，並為敵方全體回復 200 HP！',
    lore: '狂熱傳頌柏克佬末日預言的深淵大祭司。',
    voxel: { bodyColor: '#4c1d95', accentColor: '#f43f5e', headColor: '#1e1b4b', hairColor: '#a855f7', weapon: 'divine_staff', hat: 'hood', capeColor: '#2e1065', scale: 1.12 }
  }
};

export const MID_BOSS_POOL = {
  boss_shura: {
    id: 'boss_shura',
    name: '死線修羅將軍',
    title: 'B級傳送門・中型 Boss',
    icon: '⚔️',
    traits: ['中型 Boss', '霓虹鬼域'],
    hp: 1450,
    shield: 260,
    atk: 92,
    spd: 116,
    maxMp: 80,
    stars: 2,
    isMidBoss: true,
    isMonster: true,
    skillTarget: 'all_enemies',
    skillName: '修羅百鬼・死線連斬',
    skillDesc: '【中型 Boss 必殺】揮舞雙體素太刀，對我方全體造成 135% 斬擊傷害，並提升自身攻擊力 +15%！',
    lore: '鎮守東京霓虹鬼域的武士魔物領主，最討厭拖延症獵人。',
    voxel: { bodyColor: '#9f1239', accentColor: '#fde047', headColor: '#18181b', hairColor: '#f43f5e', weapon: 'void_katana', hat: 'samurai_helm', capeColor: '#881337', scale: 1.28 }
  },
  boss_leverage_dragon: {
    id: 'boss_leverage_dragon',
    name: '百倍槓桿雙頭龍',
    title: 'A級華爾街裂縫・中型 Boss',
    icon: '🐉',
    traits: ['中型 Boss', '華爾街災厄'],
    hp: 1850,
    shield: 380,
    atk: 104,
    spd: 114,
    maxMp: 85,
    stars: 2,
    isMidBoss: true,
    isMonster: true,
    skillTarget: 'all_enemies',
    skillName: '紅綠K線・爆倉吐息',
    skillDesc: '【中型 Boss 必殺】紅綠雙頭同時噴射金融烈焰，對我方全體造成 145% 傷害並偷取每人 15 MP！',
    lore: '吸收華爾街貪婪與恐懼誕生的雙頭魔龍，一頭看漲、一頭看跌。',
    voxel: { bodyColor: '#065f46', accentColor: '#ef4444', headColor: '#15803d', hairColor: '#facc15', weapon: 'nuke_briefcase', hat: 'dragon_horns', capeColor: '#7f1d1d', scale: 1.32 }
  },
  boss_bsod: {
    id: 'boss_bsod',
    name: 'BSOD 藍屏領主',
    title: 'A級代碼深淵・中型 Boss',
    icon: '🟦',
    traits: ['中型 Boss', '代碼災厄'],
    hp: 2150,
    shield: 500,
    atk: 112,
    spd: 120,
    maxMp: 80,
    stars: 3,
    isMidBoss: true,
    isMonster: true,
    skillTarget: 'all_enemies',
    skillName: 'KERNEL_PANIC 系統崩潰',
    skillDesc: '【中型 Boss 必殺】展開致命藍屏領域，對我方全體造成 140% 傷害、清空 30 MP 並降低速度 15 點！',
    lore: '所有工程師的終極夢魘，頭頂顯示著永不結束的 0% 錯誤代碼。',
    voxel: { bodyColor: '#1d4ed8', accentColor: '#ffffff', headColor: '#2563eb', hairColor: '#60a5fa', weapon: 'laptop', hat: 'bsod_screen', capeColor: '#1e3a8a', scale: 1.32 }
  },
  boss_frost_knight: {
    id: 'boss_frost_knight',
    name: '柏克使者・冰霜騎士',
    title: 'S級雪山禁區・中型 Boss',
    icon: '❄️',
    traits: ['中型 Boss', '柏克先遣'],
    hp: 2450,
    shield: 650,
    atk: 120,
    spd: 118,
    maxMp: 80,
    stars: 3,
    isMidBoss: true,
    isMonster: true,
    skillTarget: 'all_enemies',
    skillName: '絕對零度・預言冰封',
    skillDesc: '【中型 Boss 必殺】召喚極寒冰錐貫穿我方全體造成 155% 傷害，自身獲得 320 護盾並凍結減速！',
    lore: '柏克佬預言的直屬騎士長，負責測試獵人是否具備踏入最終王座的資格。',
    voxel: { bodyColor: '#0369a1', accentColor: '#e0f2fe', headColor: '#0c4a6e', hairColor: '#7dd3fc', weapon: 'abyss_greatsword', hat: 'knight_helm', capeColor: '#075985', scale: 1.35 }
  }
};

// ================= 5. 8 大異界傳送門關卡與《我獨自升級》式極簡吐槽劇情 =================
export const GATE_STAGES = [
  {
    stage: 1,
    rank: 'E級傳送門',
    name: '港島街市赤字裂縫',
    themeColor: '#22c55e',
    fogColor: '#09150d',
    floorAccent: '#16a34a',
    propType: 'crates',
    enemies: ['goblin_leek', 'zombie_ot'],
    scale: 0.86,
    preDialogue: [
      { speaker: '系統 [SYSTEM]', icon: '🟦', text: '【緊急警報】柏克佬的末日預言已成真！全球多地出現異界傳送門，你已覺醒成為 DC BON 獵人！' },
      { speaker: 'DC齊發達', icon: '🚗', text: '痴線！柏克佬又講中？街市門口爬咗班韭菜哥布林出嚟，先清咗呢個 E 級傳送門再講！' }
    ],
    postDialogue: [
      { speaker: 'AN SIR', icon: '🏃', text: 'E 級魔物啫，年輕人終究是年輕人，熱身都未夠喉！' },
      { speaker: '系統 [SYSTEM]', icon: '🟦', text: '傳送門已關閉！獵人等級提升，請招募新隊友並領取海克斯覺醒強化。' }
    ]
  },
  {
    stage: 2,
    rank: 'D級傳送門',
    name: '抹茶都市廢墟',
    themeColor: '#4ade80',
    fogColor: '#0a1812',
    floorAccent: '#22c55e',
    propType: 'matcha_pillars',
    enemies: ['slime_matcha', 'boba_phantom', 'slime_matcha'],
    scale: 0.94,
    preDialogue: [
      { speaker: '鼠姐 sis', icon: '🍵', text: '唔好意思，邊個搞到我最愛嘅抹茶變成魔物史萊姆？！絕對唔可以原諒！' },
      { speaker: 'ST sis', icon: '🐶', text: 'BUBU 都嬲到吠啦，大家準備開打，小心對面啲過期珍珠射擊！' }
    ],
    postDialogue: [
      { speaker: '鼠姐 sis', icon: '🍵', text: '呼～清晒啲變質史萊姆！獎勵大家每人一杯正常嘅未來抹茶奶綠～' }
    ]
  },
  {
    stage: 3,
    rank: 'C級傳送門',
    name: '矽谷代碼垃圾場',
    themeColor: '#06b6d4',
    fogColor: '#07131a',
    floorAccent: '#00e5ff',
    propType: 'data_towers',
    enemies: ['bug_crawler', 'ghost_404', 'bug_crawler'],
    scale: 1.02,
    preDialogue: [
      { speaker: '阿明', icon: '💻', text: '呢個 C 級傳送門成地都係 Bug 故障蟲同 404 幽靈……柏克佬係咪唔記得寫 try-catch？' },
      { speaker: 'Loki', icon: '🦊', text: '時間線已經被污染，讓我跟 Mobius 一齊幫佢哋做一次徹底 Garbage Collection。' }
    ],
    postDialogue: [
      { speaker: '阿明', icon: '💻', text: 'rm -rf 搞掂！不過雷達偵測到前面有【B級中型 Boss】嘅魔力反應！' }
    ]
  },
  {
    stage: 4,
    rank: 'B級傳送門',
    name: '東京霓虹鬼域',
    themeColor: '#f43f5e',
    fogColor: '#1a070d',
    floorAccent: '#e60012',
    propType: 'torii_neon',
    enemies: ['boss_shura', 'neon_oni', 'neon_oni'],
    scale: 1.0,
    preDialogue: [
      { speaker: '系統 [SYSTEM]', icon: '🟥', text: '【紅色傳送門警告】偵測到 B 級中型 Boss【⚔️ 死線修羅將軍】！全隊請注意高頻率全體斬擊！' },
      { speaker: '師姐 sis', icon: '🔫', text: '終於有似樣啲嘅 Boss！DV 你唔好亂認老婆住，幫我頂住前排我瞄準佢個頭！' }
    ],
    postDialogue: [
      { speaker: 'DV', icon: '💢', text: '哼，區區修羅將軍都敢攔住我哋 DC BON 救世？下一個傳送門喺華爾街！' }
    ]
  },
  {
    stage: 5,
    rank: 'A級傳送門',
    name: '華爾街赤字裂縫',
    themeColor: '#facc15',
    fogColor: '#171206',
    floorAccent: '#eab308',
    propType: 'kline_bars',
    enemies: ['boss_leverage_dragon', 'margin_imp', 'margin_imp'],
    scale: 1.0,
    hasFixedNemesisEvent: true,
    preDialogue: [
      { speaker: '系統 [SYSTEM]', icon: '🟨', text: '【A級異變】華爾街赤字裂縫開啟！中型 Boss【🐉 百倍槓桿雙頭龍】盤踞於此——同時偵測到宿敵時空波動！' },
      { speaker: '股票奧本海默', icon: '📈', text: '呢條雙頭龍嘅 K 線走勢簡直係藝術……等等，點解時空裂縫入面飄緊負油價嘅味道？！' }
    ],
    postDialogue: [
      { speaker: '大神', icon: '👑', text: '華爾街裂縫已經封印，但柏克佬嘅預言核心正在藍屏深處加速運轉……' }
    ]
  },
  {
    stage: 6,
    rank: 'A級傳送門',
    name: '藍屏死機核心',
    themeColor: '#3b82f6',
    fogColor: '#060d1f',
    floorAccent: '#2563eb',
    propType: 'bsod_monoliths',
    enemies: ['boss_bsod', 'bug_crawler', 'ghost_404'],
    scale: 1.06,
    preDialogue: [
      { speaker: '系統 [SYSTEM]', icon: '🟦', text: '【系統警告】A 級核心 Boss【🟦 BSOD 藍屏領主】現身！牠會強制抽乾獵人的魔力 (MP)！' },
      { speaker: 'FreeTed', icon: '⚡', text: '抽魔？笑死，我根本冇魔力條。在座各位魔物都係垃圾！' }
    ],
    postDialogue: [
      { speaker: 'HUGO', icon: '🌌', text: '藍屏已經重啟修復！仲有最後兩座 S 級傳送門，準備迎接最終決戰。' }
    ]
  },
  {
    stage: 7,
    rank: 'S級傳送門',
    name: '雪山零度禁區',
    themeColor: '#38bdf8',
    fogColor: '#071420',
    floorAccent: '#0ea5e9',
    propType: 'ice_crystals',
    enemies: ['boss_frost_knight', 'frost_wolf', 'frost_wolf'],
    scale: 1.08,
    preDialogue: [
      { speaker: '系統 [SYSTEM]', icon: '🟥', text: '【S級傳送門】柏克預言直屬先遣【❄️ 冰霜騎士】鎮守極寒禁區！請確保隊伍羈絆與 ★3 極意已成型！' },
      { speaker: 'Icy sis', icon: '🐱', text: '烏冬話對面隻騎士好凍呀！不過論絕對零度同 IQ 250，我點會輸比佢！' }
    ],
    postDialogue: [
      { speaker: 'LG (神學家)', icon: '✝️', text: '先遣騎士已經倒下，通往終極深淵王座的大門打開了……大家調整好最佳陣容！' }
    ]
  },
  {
    stage: 8,
    rank: 'S級・終極深淵',
    name: '柏克末日王座',
    themeColor: '#e60012',
    fogColor: '#160406',
    floorAccent: '#ff0022',
    propType: 'abyss_throne',
    enemies: ['boss_yeung', 'obsidian_gargoyle', 'void_priest'],
    scale: 1.0,
    preDialogue: [
      { speaker: '👹 楊守正', icon: '👹', text: '歡迎來到柏克預言的終點。能走到這裡，證明你們有資格見識真正的「100% 中的 100%」！' },
      { speaker: 'DVP (中國隊長)', icon: '🛡️', text: '全體 DC BON 獵人集結！打低呢個終極 Boss，將世界變返正常！' }
    ],
    postDialogue: [
      { speaker: '系統 [SYSTEM]', icon: '🟨', text: '【S級深淵制霸】終極支配者【楊守正】已擊潰！全球異界傳送門全數關閉，DC BON 眾人成功拯救世界！' },
      { speaker: '菅原咲月', icon: '🎤', text: '太好了大家！！今晚慶功宴由 DC齊發達請客（唔准走數）！！' }
    ]
  }
];

// ================= 6. 海克斯增幅資料庫 (14款) =================
export const AUGMENT_POOL = [
  {
    id: 'aug_lettuce',
    name: '🥬 大力生菜',
    desc: '【指定升星】立即彈出戰術視窗，由你手動指定 1 名未滿 ★3 的隊員直接提升 1 個星級（基礎 HP 與 ATK +35%，達 ★3 立即解鎖專屬覺醒極意）！',
    isImmediateAction: true
  },
  {
    id: 'aug_bankrupt',
    name: '🛡️ 破產保護令',
    desc: '每場戰鬥中，我方最先受到致命傷害的角色不會死亡，生命值鎖定在 1 點（維持存活）、獲得 200 護盾、清除負面弱化狀態，並立即補滿 MP！'
  },
  {
    id: 'aug_overdrive',
    name: '🔥 伺服器過載 / 死線戰神',
    desc: '戰鬥進入第 4 輪行動（或經過 15 秒）後，我方全體角色進入「爆肝狀態」，造成的最終傷害提升 50%，持續至戰鬥結束！'
  },
  {
    id: 'aug_key_echo',
    name: '⌨️ 機械鍵盤的回音',
    desc: '每當我方角色施放大招時，額外對當前生命值最低的敵人造成 110 點真實傷害！'
  },
  {
    id: 'aug_leverage',
    name: '📈 只要開槓桿就好了',
    desc: '我方後排角色（2～4號位）起始魔力 +30 MP 且造成的傷害提升 35%；但最大生命值扣除 25%，受到的傷害增加 15%。'
  },
  {
    id: 'aug_baemon',
    name: '👾 寶怪回歸',
    desc: '【股票奧本海默專屬】股票奧本海默捨棄「華爾街空頭」羈絆並轉職為「狂熱信仰」；大招變更為【寶怪應援・SHEESH打Call】，施放時為全隊回復 145 生命值、附加 100 護盾並提升全體友軍 +18 攻速(SPD)！',
    reqHero: 'stock_opp'
  },
  { id: 'aug_3god', name: '✨ 幻神之冕', desc: '全體友軍最大生命 +150，且【3幻神】角色起始魔力 +40。' },
  { id: 'aug_oil', name: '🛢️ 末日加速主義', desc: 'Andy安迪開局直接完成 1 個儀式；全隊技能傷害、護盾與治療量 +20%。' },
  { id: 'aug_glitch', name: '💻 Mobius & Ultron Glitch', desc: '開場時敵方全體陷入代碼混亂，扣除 20% 現有生命值與護盾，並減速 15 點。' },
  { id: 'aug_short', name: '📉 10倍空頭狙擊', desc: '我方全體暴擊率大幅提升（攻擊有 35% 機率造成 1.6 倍傷害）。' },
  { id: 'aug_idol', name: '💖 絕對偶像應援', desc: '每當我方任何角色施放大招時，全隊回復 65 點生命值並獲得 45 點護盾。' },
  { id: 'aug_battery', name: '🔋 超級充電站', desc: '我方全體每次普攻額外獲得 +15 MP，放大招速度大幅提升！' },
  { id: 'aug_youth', name: '🏃 青春肉體風暴', desc: '我方全體速度 (SPD) +25，攻擊力 +18%。' },
  { id: 'aug_shield', name: '🛡️ 紅利鋼鐵防線', desc: '1號位前排英雄最大生命值 +350、開局獲得 250 護盾，且受到的傷害降低 20%。' }
];

export function getAllUnitTemplates() {
  return [
    FUSED_HERO_TEMPLATE,
    FINAL_BOSS_TEMPLATE,
    ...HERO_POOL,
    ...Object.values(MID_BOSS_POOL),
    ...Object.values(MONSTER_POOL)
  ];
}

export function getTemplateById(id) {
  if (id === FUSED_HERO_TEMPLATE.id) return FUSED_HERO_TEMPLATE;
  if (id === FINAL_BOSS_TEMPLATE.id) return FINAL_BOSS_TEMPLATE;
  const hero = HERO_POOL.find(h => h.id === id);
  if (hero) return hero;
  if (MID_BOSS_POOL[id]) return MID_BOSS_POOL[id];
  if (MONSTER_POOL[id]) return MONSTER_POOL[id];
  return null;
}
