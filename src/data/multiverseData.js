export const START_YEAR = -6942; // 6942 BC
export const SPLIT_YEAR = 40; // 40 AD
export const END_YEAR = 2027.2; // 2027.1

export const UNIVERSE_TOP = 833;
export const UNIVERSE_BOTTOM = 814;

// Ordered from top (#833) to bottom (#814)
export const UNIVERSES = Array.from(
  { length: UNIVERSE_TOP - UNIVERSE_BOTTOM + 1 },
  (_, index) => UNIVERSE_TOP - index
);

export const TIMELINE_TICKS = [
  { year: -6942, label: '6942 BC' },
  { year: 40, label: '40 AD' },
  { year: 50, label: '50 AD' },
  { year: 1800, label: '1800' },
  { year: 2000, label: '2000' },
  { year: 2018, label: '2018' },
  { year: 2022, label: '2022' },
  { year: 2025, label: '2025' },
  { year: 2027, label: '2027' },
];

const POST_ANCHORS = [
  { year: 40, ratio: 0.0 },
  { year: 1935, ratio: 0.2 },
  { year: 2018, ratio: 0.38 },
  { year: 2024.5, ratio: 0.68 },
  { year: 2027.2, ratio: 1.0 },
];

export function postYearToRatio(year) {
  if (year <= POST_ANCHORS[0].year) return 0;
  const last = POST_ANCHORS[POST_ANCHORS.length - 1];
  if (year >= last.year) return 1;

  for (let i = 0; i < POST_ANCHORS.length - 1; i += 1) {
    const a = POST_ANCHORS[i];
    const b = POST_ANCHORS[i + 1];
    if (year >= a.year && year <= b.year) {
      const t = (year - a.year) / (b.year - a.year);
      return a.ratio + t * (b.ratio - a.ratio);
    }
  }
  return 1;
}

export function ratioToPostYear(ratio) {
  if (ratio <= 0) return POST_ANCHORS[0].year;
  const last = POST_ANCHORS[POST_ANCHORS.length - 1];
  if (ratio >= 1) return last.year;

  for (let i = 0; i < POST_ANCHORS.length - 1; i += 1) {
    const a = POST_ANCHORS[i];
    const b = POST_ANCHORS[i + 1];
    if (ratio >= a.ratio && ratio <= b.ratio) {
      const t = (ratio - a.ratio) / (b.ratio - a.ratio);
      return a.year + t * (b.year - a.year);
    }
  }
  return last.year;
}

export const TIMELINE_EVENTS = [
  // =========================================================================
  // 第一紀元：創世、維度爆發與羅馬分歧（6942BC — 193AD）
  // =========================================================================
  {
    id: 'era1-6942bc-lau-blood',
    year: -6942,
    dateLabel: '6942 BC',
    era: '第一紀元：創世、維度爆發與羅馬分歧',
    universe: null,
    affectedUniverses: null,
    title: '劉血之始',
    description: '劉氏先祖開啟「劉血、劉汗、劉淚、劉酒」事業。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era1-40ad-7th-dim',
    year: 40,
    dateLabel: '40 AD',
    era: '第一紀元：創世、維度爆發與羅馬分歧',
    universe: null,
    affectedUniverses: UNIVERSES,
    title: '第七維度開啟（20個宇宙爆發）',
    description:
      '劉傳釋放「廣東的崔西」，崔西打開第七維度，瞬間爆發出 20 個宇宙（#814 至 #833）。鐵則確立：宇宙編號越大，基礎能量（劉酒能量）越高，科技越發達。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era1-193ad-lower-rome',
    year: 193,
    dateLabel: '193 AD',
    era: '第一紀元：創世、維度爆發與羅馬分歧',
    universe: 818,
    affectedUniverses: [814, 815, 816, 817, 818, 819, 820, 821, 822, 823],
    title: '五帝之年歷史大分歧（下線 #814–#82X）',
    description:
      '劉馮用劉酒助羅馬帝位爭奪者奈哲爾，但因低層宇宙能量不足敗給塞維魯，劉氏全族被滅 → 走向真實世界史。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era1-193ad-upper-calendar',
    year: 193,
    dateLabel: '193 AD',
    era: '第一紀元：創世、維度爆發與羅馬分歧',
    universe: 833,
    affectedUniverses: [831, 832, 833],
    title: '五帝之年統一羅馬與 +7000 曆法分裂（#831–#833）',
    description:
      '劉酒發威助奈哲爾統一羅馬並獲讓皇位給劉氏家族，科技進度大幅拋離下線；#831–#833 新任劉馮廢除儒略曆，將 0年BC 推前 7000 年（變成 +7000 曆法）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era1-193ad-mid-upper-rome',
    year: 193,
    dateLabel: '193 AD',
    era: '第一紀元：創世、維度爆發與羅馬分歧',
    universe: 829,
    affectedUniverses: [824, 825, 826, 827, 828, 829, 830],
    title: '五帝之年皇位承繼（#82X–#830）',
    description:
      '劉酒助奈哲爾統一羅馬並讓位給劉氏；#82X–#830 劉馮戰死後由兒子接位，曆法維持不變。',
    url: 'https://undarfly.netlify.app',
  },

  // =========================================================================
  // 第二紀元：歐陽西九、劉破崙與二十個「香港」（~1500s — 1848）
  // =========================================================================
  {
    id: 'era2-1789-worksheet-rev',
    year: 1789,
    dateLabel: '1500s–1799 (#831曆 8500–8799)',
    era: '第二紀元：歐陽西九、劉破崙與二十個「香港」',
    universe: 833,
    affectedUniverses: [831, 832, 833],
    title: '歐陽西九與工作紙革命',
    description:
      '歐洲對應「歐陽西九」（民生＝法、皇仁＝英、男拔＝德等）。民生經歷關牛頓家族專制（8774–92 Newton XVI），8789 爆發工作紙革命（5月廚餘組織、6月 IS Lab 誓言、7.14 攻陷食堂監獄、8792 職員客房大戰），8793.1 Newton XVI 上蕉皮台，歷經 Rednuspierre 與 Trollectory。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-1804-laupoleon-upper',
    year: 1804,
    dateLabel: '1799–1821 (8799–8821)',
    era: '第二紀元：歐陽西九、劉破崙與二十個「香港」',
    universe: 832,
    affectedUniverses: [832, 833],
    title: '劉破崙時代、「四零十學制」與統一歐陽西九',
    description:
      '8799 劉破崙建立睿政府，8804 稱帝建民生第一帝國並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#832–#833 於第一級學校之戰勝出，統一歐陽西九。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-1815-laupoleon-exile',
    year: 1815,
    dateLabel: '1813–1821 (8813–8821)',
    era: '第二紀元：歐陽西九、劉破崙與二十個「香港」',
    universe: 831,
    affectedUniverses: [828, 829, 830, 831],
    title: '劉破崙戰敗、放逐九龍真光與聖保羅',
    description:
      '#82X–#831 劉破崙 8813 戰敗、8814 放逐九龍真光（同年東歐車禍引至 WW1）、8815 西九龍戰役敗於男拔與皇仁並放逐聖保羅秘密研究劉酒能量，8821 離世；「四零十學制」仍廣遍歐陽西九。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-1842-munsang-hk',
    year: 1842,
    dateLabel: '1818–1842 (8842)',
    era: '第二紀元：歐陽西九、劉破崙與二十個「香港」',
    universe: 833,
    affectedUniverses: [832, 833],
    title: 'WW1 與劉酒戰爭：民生皇朝香港誕生',
    description:
      '#832–#833 歸民生皇朝（#833 高宮 High Kome、#832 洪港/彤港）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-1842-diocesan-hk',
    year: 1842,
    dateLabel: '1818–1842 (8842)',
    era: '第二紀元：歐陽西九、劉破崙與二十個「香港」',
    universe: 831,
    affectedUniverses: [828, 829, 830, 831],
    title: '拔萃政府香港誕生',
    description:
      '#82Y–#831 歸拔萃政府（#831 紅宮、#829 浮宮、#828 家宮）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-1842-qc-hk',
    year: 1842,
    dateLabel: '1818–1842 (8842)',
    era: '第二紀元：歐陽西九、劉破崙與二十個「香港」',
    universe: 826,
    affectedUniverses: [824, 825, 826, 827],
    title: '皇仁管轄區誕生（後遇 #826 外星事件）',
    description: '#82X–#82Y 歸皇仁管轄（後遇 #826 外星事件）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-1842-sar-hk',
    year: 1842,
    dateLabel: '1818–1842',
    era: '第二紀元：歐陽西九、劉破崙與二十個「香港」',
    universe: 818,
    affectedUniverses: [814, 815, 816, 817, 818, 819, 820, 821, 822, 823],
    title: '中國特政區香港誕生',
    description:
      '#814–#823 歸中國特政區（#823 鄉宮、#821 閑宮、#819 香港 Globalistic、#818 香港 Globalogical、#817 寒港）。',
    url: 'https://undarfly.netlify.app',
  },

  // =========================================================================
  // 第三紀元：現代黎明與核心角色誕生（1935 — 2017）
  // =========================================================================
  {
    id: 'era3-1935-banks',
    year: 1935,
    dateLabel: '1935',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 818,
    affectedUniverses: [817, 818, 828, 833],
    title: '跨宇宙投行成立',
    description:
      '投行成立：#818 Morgan Stanley、#817 Melexia Stanley、#828 Mefferies Stanley、#833 Dyslexia Stanley。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-1996-csa-cma',
    year: 1996,
    dateLabel: '1996',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 818,
    affectedUniverses: [818, 833],
    title: '港大系會成立（CSA / CMA）',
    description: '港大系會成立：#818 CSA／#833 CMA（危機減化學會）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-1998-kgc',
    year: 1998,
    dateLabel: '1998 (2006 運入劉酒)',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 833,
    affectedUniverses: [833],
    title: 'W 創立「強擊師（KGC）」',
    description:
      '黃氏企業家 W 於高宮創立武器批發公司「強擊師（KGC）」，研發強化型精油；2006 年從歐陽西九運入「劉酒」強化士兵。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2003-births',
    year: 2003,
    dateLabel: '2000–2005',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 828,
    affectedUniverses: [818, 828, 829, 831, 833],
    title: '核心群像陸續誕生',
    description:
      '2000 Zepa／Romeo／Laurie；2002 Tracy Li／Theo；2003 Undar／Ulfred／Tenison／Fanox／Ultrod、Mandy／Epsitha、Alexia／Christine、Sandy／Sarit、Pilot／Pyrrhus、Bless／Blade；2004 Arthur／Dawson、Lewis、Lois；2005 Glisson、Sonny、Jason、Anthony。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2011-albert-33u',
    year: 2011,
    dateLabel: '2011',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 833,
    affectedUniverses: [833],
    title: '劉 Albert 登基與 W 決裂',
    description:
      '#833 劉 Albert 小四畢業變 0 歲並登基皇位，聘 Ultrod (33U) 為武器師，因愛玩弄市民引發不滿而與 W 決裂。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2011-ulfred-0yo',
    year: 2011,
    dateLabel: '2011',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 828,
    affectedUniverses: [818, 828],
    title: 'Ulfred 歸 0 歲；#818 Undar 8 歲',
    description:
      '#828 Ulfred 小四畢業正式變 0 歲（4-0-10 學制）；#818 原身 Undar 當時 8 歲，自小信奉基督教。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2016-habit-sandy',
    year: 2016,
    dateLabel: '2014–2017 (延續至 2020)',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 828,
    affectedUniverses: [828],
    title: '〈習慣〉：Ulfred 與周梓允（Sandy）',
    description:
      'Ulfred 在尖沙咀九龍皇仁書院讀中四時極度自律（每日行海濱回「宮塘」）；2016 中五坐女插班生周梓允旁並一見鍾情，染上打機、去酒吧、賭博及劈酒惡習。中五末 Sandy 轉校，中六接成績表痛哭，創傷延續至 2018–2020，從此築起情感高牆。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2016-benderlex',
    year: 2016,
    dateLabel: '2016 – 2017.5',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 818,
    affectedUniverses: [818, 831],
    title: 'Benderlex Production 與惡搞課本',
    description:
      'Undar 2016 讀中二並創立 Benderlex Production，於 2017.5 出版惡搞課本（對應 #831 History Book remake）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2016-819-four-ships',
    year: 2016,
    dateLabel: '2016 起',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 819,
    affectedUniverses: [819],
    title: '「十年青春四大沉船」起點',
    description:
      '#819 現實創作線從 2016 起展開「十年青春四大沉船」（Alexia Chan、Mandy Shiu、Chow Samantha Vigee、Tracy Li）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2016-kk-club',
    year: 2016,
    dateLabel: '2016',
    era: '第三紀元：現代黎明與核心角色誕生',
    universe: 833,
    affectedUniverses: [833],
    title: 'KK社創立',
    description: 'Blade Ip (B) 與 Sarit Chow (S) 於高宮創立 KK社。',
    url: 'https://undarfly.netlify.app',
  },

  // =========================================================================
  // 第四紀元：跨宇宙大逃殺與海難交匯（2018 — 2021）
  // =========================================================================
  {
    id: 'era4-2018-07-coup',
    year: 2018.55,
    dateLabel: '2018.7 – 8.30',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 833,
    affectedUniverses: [833],
    title: '推翻劉朝與 KK社內訌',
    description:
      'W 訓練軍師 Thundor (33T) 與 Roamer (33R) 聯手 KK社殺害劉 Albert 推翻劉朝，留 33U 一命；B 與 S 稱帝后，S 旋即愛上 33U，8月30日 B 命 33T 殺 33U。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2018-0831-832',
    year: 2018.66,
    dateLabel: '2018.8.31 – 9月',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 832,
    affectedUniverses: [831, 832, 833],
    title: '八月尾之戰與「劉之流亡」',
    description:
      '33U 與 33S 穿至 #832 彤港，引發 9 月 32A Aurelius Lau「劉之流亡」逃往 #831；兩人隨即再穿至 #831 紅港。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2018-0831-831',
    year: 2018.665,
    dateLabel: '2018.8.31',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 831,
    affectedUniverses: [821, 831, 833],
    title: '18年831事件（紅港逃亡）',
    description:
      '33U 與 33S 由九龍城民生逃至旺角東拔萃大樓，追兵 33T/33R/33軍經太子傷殺平民；33U 聯同 #831 的 Fanox (31U) 用超額 #833 能源跳穿 10 級直墜 #821 閑宮（遺下 33R 在 #831）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2018-0831-21fk',
    year: 2018.68,
    dateLabel: '2018.8.31 – 2019.1',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 821,
    affectedUniverses: [818, 821, 823],
    title: '閑宮核爆與重建「幻宮（21FK）」',
    description:
      '33U 與 33T 於 #821 閑宮核武同歸於盡；Fanox 與 Sarit 生還並依 32A 說明書將核廢區重建成幻宮（21FK），隨後於 2018.9–2019.1 展開 Fanox v Argus、1st Jan 2019 Series 並向下聯繫 #823 與 #818。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2020-06-31r',
    year: 2020.42,
    dateLabel: '2018.9 – 2020.6',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 831,
    affectedUniverses: [831],
    title: '33R 騎劫拔萃政府與 HKU Marvel 聯防',
    description:
      '滯留 #831 的 33R 騎劫拔萃政府，2020.6 聯同替身 31R Ronan Wong 企圖改名「黃港」；港島 HKU Marvel 與剛心館 GSK 張師傅聯防並任命 Laurie (L) 任 HKUKC 主席。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2020-07-am',
    year: 2020.5,
    dateLabel: '2020.7.1',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 833,
    affectedUniverses: [831, 832, 833],
    title: 'AM 晨戰（晨曦之戰1）與歐陽西九 WW1',
    description:
      '#833 Mandy Chan 在 AM 晨戰（晨曦之戰1）穿至 #832；同月歐陽西九男拔對 #831 發動 WW1。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2020-10-gsk',
    year: 2020.82,
    dateLabel: '2020.10 – 11',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 831,
    affectedUniverses: [831],
    title: '刺殺張師傅與誘騙 Daniel 入 GSK',
    description:
      '31R 與內奸 H 刺殺張師傅、囚 K 與 P，並誘騙 Daniel (D) 加入 GSK。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2020-11-apark2-christine',
    year: 2020.88,
    dateLabel: '2020.11',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 829,
    affectedUniverses: [817, 829],
    title: 'APark 2 意外：Christine 墜入 #817 寒港',
    description:
      '#829 浮宮發生 APark 2 意外，Christine Fung (#829) 意外穿梭直墜 #817 寒港並就讀寒港大學（此時 #817 本土 Udar 已跳樓身亡）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-02-karate',
    year: 2021.18,
    dateLabel: '2021.2 – 10',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 831,
    affectedUniverses: [831],
    title: '空手道保衛戰（DVA之島支線）',
    description:
      'L 刺殺 H，3 月率 HKUKC 首次擊退 GSK 並救出 D（10 月 D 反被 31R 判監 7 年）。註：同年支線另有 DVA之島企劃。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-09-epsitha-machine',
    year: 2021.7,
    dateLabel: '2021.9',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 828,
    affectedUniverses: [828],
    title: 'Ulfred 遇見 Epsitha 與研發穿梭機',
    description:
      '#828 Ulfred 升大遇見 Epsitha，結合量子瞬間傳送與 ENGG1300 粒子定形技術製成穿梭機。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-09-undar-hku',
    year: 2021.7,
    dateLabel: '2021.9',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 818,
    affectedUniverses: [818],
    title: '真 Undar 入讀港大與追逐 Mandy',
    description:
      '#818 真 Undar 入讀港大，認識 Zepa 與室友真 Pilot，並在 OCamp 追求組媽 Mandy（@mandyfung）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-11-purple-door',
    year: 2021.84,
    dateLabel: '2021.11',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 818,
    affectedUniverses: [818, 828],
    title: '香港仔海傍紫色門目擊',
    description:
      'Ulfred 將穿梭門鎖定在來自香港仔的船隻上並來港試機，於香港仔海傍被中六的 Arthur 與 Glisson 目擊拍下紫色門照片。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-11-apark2-ar',
    year: 2021.86,
    dateLabel: '2021.11',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 829,
    affectedUniverses: [829, 833],
    title: 'APark2 AR配對力：Tenison 與 Manison 赴 #833',
    description:
      '#829 因「APark2 AR配對力」將 Tenison (T) 與 Manison (M) 傳送至 #833 高宮。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-1207-bracelet',
    year: 2021.91,
    dateLabel: '2021.12.7',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 828,
    affectedUniverses: [828],
    title: 'ENGG1330 編程能量手鍊表白',
    description: '#828 Ulfred 送出 ENGG1330 編程能量手鍊向 Epsitha 表白拍拖。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-1208-ferry-crash',
    year: 2021.93,
    dateLabel: '2021.12.8 4:30pm',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 818,
    affectedUniverses: [818, 828],
    title: '渡輪自駕遊沉船與 Pilot 傷腳',
    description:
      '#818 中六 Lewis 租香港仔《渡輪自駕遊》在灣仔碼頭對外輕撞中 Ulfred 鎖定穿梭門的船隻，觸發能量起火完全沉入海底（無人傷亡）；同日真 Pilot 踢波嚴重拗柴留院。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-1209-explosion',
    year: 2021.96,
    dateLabel: '2021.12.9',
    era: '第四紀元：跨宇宙大逃殺與海難交匯',
    universe: 818,
    affectedUniverses: [818, 828],
    title: '維港紫色大爆炸與 Epsitha 遇溺身亡',
    description:
      '早上《U報》報導沉船；晚上真 Undar 表白 Mandy 失敗由 Zepa 陪散心，同刻 Ulfred、Pyrrhus (Pilot-828) 與 Epsitha 開門直落沉船海底發生紫色大爆炸。Zepa 目擊三影游上變兩影——Epsitha 遇溺身亡（手鍊沉海），Ulfred 與 Pyrrhus 被困 #818。',
    url: 'https://undarfly.netlify.app',
  },

  // =========================================================================
  // 第五紀元：竹篙灣頂包、身份替代與偵探遊戲（2022 — 2024）
  // =========================================================================
  {
    id: 'era5-2022-0205-pennybay',
    year: 2022.1,
    dateLabel: '2022.2.5 (年初五)',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [818, 828],
    title: '竹篙灣四級火與 Pyrrhus 頂包',
    description:
      '真 Pilot 染疫與 Lewis 同住竹篙灣隔離屋。大火爆發後 Lewis 先逃出，誤認剛趕抵偷探的 Pyrrhus 為室友 P 而答「屋內無人」，導致真 Pilot 活活燒死。Pyrrhus 寫《2022.2.5 日記》決定冒充 Pilot 出營，從此避見 Zepa 與真 Undar。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2022-03-abi-drug',
    year: 2022.25,
    dateLabel: '2022.3 – 9月',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 831,
    affectedUniverses: [831],
    title: 'GSK 二攻失敗與研發洗腦藥',
    description:
      '2022.3 GSK 二攻 HKU 失敗；9 月 L 與醫學生 Abi 開始研發洗腦藥。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2022-06-alexia-tour',
    year: 2022.48,
    dateLabel: '2022.6 – 7月',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 833,
    affectedUniverses: [817, 821, 825, 829, 833],
    title: 'Alexia 外交事件與囚禁 L、D',
    description:
      '#833 Alexia 巡迴 #829 -> #825 -> #821 -> #817 再返回 #833，回宮後囚禁 Laurie (#833 L) 與 Daniel (#833 D)（Charlize 則在菲律賓變為羊駝公主）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2022-0721-tenison',
    year: 2022.55,
    dateLabel: '2022.7.21 (721事件)',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 832,
    affectedUniverses: [829, 832, 833],
    title: '721事件｜鄭之逃亡',
    description: '#829 Tenison（鄭頑德）從 #833 逃亡並穿梭至 #832 洪港。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2022-09-stack-undarflow',
    year: 2022.7,
    dateLabel: '2022.9',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [818],
    title: 'Stack Undarflow 創立',
    description:
      '真 Undar 創立 Stack Undarflow 紀念 Mandy，結識新生 Arthur 與 Lewis；Pyrrhus 透過 Stack Undarflow 接近組爸，並應 Ulfred 要求上 CSA 莊偷 InnoWing 實驗室權限。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-04-pyrrhus-moveon',
    year: 2023.24,
    dateLabel: '2023.4',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [818],
    title: 'Pyrrhus 決定留在 #818 不回家',
    description: 'Pyrrhus 在 #818 拍拖，決定 move on 不回 #828。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-05-innowing',
    year: 2023.36,
    dateLabel: '2023.5.1 – 5.4',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [817, 818, 828],
    title: 'InnoWing 實驗室意外與身份頂替',
    description:
      '5.1 Ulfred 赴科大研究量子生電；5.2 CSA Superpass 當晚 Arthur 逼真 Undar 拍卡進實驗室，真 Undar 誤觸穿梭機傳送至 #817 寒港（兩分鐘後爆炸）；5.4 Ulfred 回來全面頂替 Undar 身份及 Stack Undarflow，並與 Pyrrhus 反面。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-05-undar-817',
    year: 2023.36,
    dateLabel: '2023.5 – 2026.12',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 817,
    affectedUniverses: [817, 818],
    title: '真 Undar 流落寒港墮落',
    description:
      '傳送至 #817 寒港的真 Undar 遺失學生證並被踢出 CSA 莊，此後於 #817 墮落「打劫縱火運白粉」三年半。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-06-ldr',
    year: 2023.46,
    dateLabel: '2023.6 – 7月',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 817,
    affectedUniverses: [817, 818, 831],
    title: 'Ulfred 跨宇宙聯繫 Christine',
    description:
      'Ulfred 在 #818 跨宇宙聯繫到 #817 的 Christine，出於回家私利發展遠距離戀愛。（7月 #831 Abi 洗腦藥於 Charlize 身上試用成功。）',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-10-tenacious',
    year: 2023.78,
    dateLabel: '2023.10',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [818],
    title: 'CSA Tenacious 內閣成立',
    description:
      'Ulfred 與 Arthur 組內閣 CSA Tenacious，籌劃去滑鐵盧大學研究「量子逆流」並於 2024.4 返 #828（Pyrrhus 拒絕同行）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-1209-glisson',
    year: 2023.95,
    dateLabel: '2023.12.9 (12.11 U報)',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [818],
    title: 'Glisson 跳海案與 Phase 1.0 結束',
    description:
      '游泳跳水健將 Glisson 偷拍 Ulfred 機密文件傳給 Zepa 後，為尋找海底能量手鍊跟蹤帶白花悼念的 Ulfred 至灣仔海濱並跳海溺斃。Ulfred 被拘留，CSA 解散並清空實驗室能量，Stack Undarflow Phase 1.0 結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2024-01-waterloo',
    year: 2024.06,
    dateLabel: '2024.1',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [817, 818],
    title: '絕望分手與籌備 Phase 2.0',
    description:
      '無能量造機的 Ulfred 徹底放棄，與 Christine 分手並赴加拿大滑鐵盧大學；同時開始與 Arthur、Lewis 籌備 Stack Undarflow Phase 2.0。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2024-0510-solar-storm',
    year: 2024.36,
    dateLabel: '2024.5.10',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [818],
    title: '太陽風暴奇蹟',
    description:
      '在加拿大 Kitchener 的 Ulfred 見證「20年來最強太陽風暴」，衝回實驗室發現太陽風暴可重新激活失去能量的量子，自此秘密收集能量一年。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2024-0803-detective',
    year: 2024.6,
    dateLabel: '2024.8.3',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 818,
    affectedUniverses: [818, 828],
    title: '《U記》偵探遊戲與 IG 公開身份',
    description:
      'Zepa 交出 Glisson 秘密文件截圖迫使 Ulfred 公開承認自己來自 #828；同月他在 IG 公開跨宇宙身份，社交改名「陳恩達 Ulfred」，法律保留「陳恩德」。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2024-10-ww1-end',
    year: 2024.78,
    dateLabel: '2024.10',
    era: '第五紀元：竹篙灣頂包、身份替代與偵探遊戲',
    universe: 831,
    affectedUniverses: [831],
    title: 'WW1 結束：33R 擊敗男拔',
    description: '歷時 4 年 3 個月 WW1 結束，33R 擊敗歐陽西九男拔。',
    url: 'https://undarfly.netlify.app',
  },

  // =========================================================================
  // 第六紀元：太陽風暴重聯、初選案、預言與墮落起點（2025）
  // =========================================================================
  {
    id: 'era6-2025-01-wk1',
    year: 2025.04,
    dateLabel: '2025.1',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 831,
    affectedUniverses: [831, 833],
    title: '紅港改名「黃港（WK1）」',
    description:
      '33R 聯同 31R 以 #833 科技攻陷 HKU 解散 HKUKC，紅港改名黃港（WK1），空手道團隊轉入大角咀地下化。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-02-tenison-reconnect',
    year: 2025.12,
    dateLabel: '2025.2 – 7月',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 832,
    affectedUniverses: [817, 821, 826, 829, 831, 832],
    title: 'Tenison 太陽風暴跨界聯繫與洗腦劑暗線',
    description:
      '#832 Tenison（鄭頑德）率先利用太陽風暴能量同時聯繫 #829、#826、#821 及 #817，尋回 Christine 並得知回家方法。同時 #831 Lois 與 Anthony 被注射洗腦劑，6 月 Jason 發現「反黃氏化學物」。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-0510-reunion',
    year: 2025.36,
    dateLabel: '2025.5.10 22:14',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 818,
    affectedUniverses: [817, 818, 833],
    title: '儲滿一年能量重連 Christine',
    description:
      'Ulfred 儲滿一年太陽風暴能量在 #818 再次接通 #817 的 Christine，驚悉 Tenison 已找到回家之法；隨後 Christine 與 Tenison 離開 #817 前往 #833 籌備參選。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-0609-hypalexia',
    year: 2025.47,
    dateLabel: '2025.6.9 – 7月底',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 818,
    affectedUniverses: [818, 821, 828, 829, 833],
    title: '組特別莊 HYPalexia 參加 #833 初選',
    description:
      '海難 3.5 周年，Ulfred 在灣仔海濱與 Glisson 前 O-mate 對話後決定組 HYPalexia（Stack Undarflow + UCM）；7月底 7人（Tenison、Christine、Ulfred、Manison、Starlin、Eric、John）報名 #833 HKUCMA 初選。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-08-trial',
    year: 2025.61,
    dateLabel: '2025.8.6 – 8.15',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 833,
    affectedUniverses: [818, 821, 828, 829, 833],
    title: '《HypAlexia 七人初選案》',
    description:
      '8.6 6am 高宮大學校政安全處跨宇宙拘捕 7 人指違《多元宇宙安全條例》；8.15 主席 Alexia Shiu 裁定 Ulfred 罪成（沒收 Stack Undarflow 發言權、背負跨宇宙犯罪紀錄返 #818），Tenison 與 Christine 續囚 #833 監獄結識 #833 L 與 #833 D。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-09-munsang-teacher',
    year: 2025.7,
    dateLabel: '2025.9',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 818,
    affectedUniverses: [818],
    title: '入職民生書院任教',
    description:
      '拯救 Undar 受阻且已從港大畢業的 Ulfred 入職民生書院教數學與 IT，口頭模仿 Undar 講「施比受更為有福」。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-10-prophecy',
    year: 2025.79,
    dateLabel: '2025.10.1 – 10.26',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 828,
    affectedUniverses: [828],
    title: '《出軌的預言》',
    description:
      '平行線的 Dawson（Ulfred 飾）在 #828 家宮因預言夢境驚醒，改掉遲到、忘記約束與叫錯名的壞習慣，棄 LoL 送合照並將禮物由 For Alexa! 改回 For Alexandra!，成功阻止悲劇。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-11-fired',
    year: 2025.85,
    dateLabel: '2025.11月初',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 818,
    affectedUniverses: [818],
    title: '遭民生書院解僱並研究基督教',
    description:
      '民生書院發現 Ulfred 8 月公開的跨宇宙犯罪紀錄並將其解僱；失業迷茫的他開始研究 Undar 的基督教信仰。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-1225-cheap-grace',
    year: 2025.98,
    dateLabel: '2025.12.25',
    era: '第六紀元：太陽風暴重聯、初選案、預言與墮落起點',
    universe: 818,
    affectedUniverses: [818],
    title: '「廉價恩典」誤導與煙賭墮落',
    description:
      '聖誕節聽信教會「廉價恩典」教導，以為犯罪必獲包庇而逐步墮落，開始吸煙並再次沉迷賭博。',
    url: 'https://undarfly.netlify.app',
  },

  // =========================================================================
  // 第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生（2026 — 2027.1）
  // =========================================================================
  {
    id: 'era7-2026-02-esquare',
    year: 2026.12,
    dateLabel: '2026.2',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 831,
    affectedUniverses: [831],
    title: '空手道團隊進駐 ESquare 遭抹黑',
    description: '空手道團隊進駐 ESquare，遭 33R 於黃大評論區起底抹黑。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-03-singer-church',
    year: 2026.2,
    dateLabel: '2026.3',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 818,
    affectedUniverses: [818],
    title: '香港辛格堂門徒訓練與戒煙',
    description:
      'Ulfred 煙賭深陷失去許多朋友，由師妹帶往荃灣西「香港辛格堂」接受重價門徒訓練，決志悔改奇蹟戒煙；隨後向 Lewis 與 Sonny 傳福音，但教會被抹黑為斂財邪教，兩人受壓離教。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-06-ww2',
    year: 2026.45,
    dateLabel: '2026.6',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 832,
    affectedUniverses: [832, 833],
    title: '《晨曦之戰2》（WW2）爆發',
    description:
      '#832 Stack Mandiflow 向 #833 CMA Dyslexia 宣戰（WW2），兩界狂開穿梭門令宇宙邊界開始模糊失控。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-08-art-school',
    year: 2026.66,
    dateLabel: '2026.8月底 (9月履新)',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 818,
    affectedUniverses: [818],
    title: '獲聘西幻美算中學數學科教席',
    description: '朋友協助 Ulfred 獲聘港島西幻美算（美術）中學數學科教席，9 月履新。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-09-escape-33l',
    year: 2026.7,
    dateLabel: '2026.9',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 833,
    affectedUniverses: [818, 831, 833],
    title: '33R 回宮；#33L 與 #33Ls 逃亡至 #818',
    description:
      '#831 的 33R 意外傳回 #833 重遇 W 總裁；同時 #33L (Laurie) 與 #33Ls (Lois) 政治犯逃亡，意外從 #833 穿梭至 #818 並成功找到 Ulfred！',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-10-lewis-resentment',
    year: 2026.77,
    dateLabel: '2026.10 (10.26 #828 預言2)',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 818,
    affectedUniverses: [818, 828],
    title: '弟兄勸諫、Lewis 怨恨與《出軌的預言2》',
    description:
      '主內弟兄勸諫 Ulfred 熱誠被冰封遭反駁；離教的 Lewis 在壓力下極度怨恨 Ulfred。同月 10.26 為 #828《出軌的預言 2》預定時間線。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-11-incursion',
    year: 2026.84,
    dateLabel: '2026.11',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 833,
    affectedUniverses: [828, 829, 831, 832, 833],
    title: '#832 + #833 Incursion（對撞事件）爆發',
    description:
      '#832 與 #833 正式爆發 Incursion 對撞並開始向 #831 撞擊崩塌，衝擊波逼近 #829 與 #828。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-11-poisoning',
    year: 2026.87,
    dateLabel: '2026.11月初 – 11.11',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 818,
    affectedUniverses: [818],
    title: 'Lewis 毒殺陰謀與課室掌摑案',
    description:
      'Lewis 聯同未知反派領取暗網懸紅佈局——先傳跳樓假死訊，11.7 寄出假屍 P圖與混入罕見致命混合劇毒的白粉；Ulfred 崩潰照服後於 11.9 課室掌摑學生 Gary 並在 IG 亂罵人，11.11 被捕送院驗出器官不可逆轉衰竭，僅餘約一個半月命。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-11-apology',
    year: 2026.91,
    dateLabel: '2026.11.18 – 11.30',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 818,
    affectedUniverses: [818],
    title: '改列企圖謀殺與《道歉聲明》絕筆',
    description:
      '重案組搜獲匿名信封及毒理報告，11.19《U報》報導案情逆轉改列「企圖謀殺」撤控；Ulfred 向 Gary 一家道歉後搬往大美督靜養，11.30 發佈《道歉聲明（行詐騙的基督徒）》，署名「宇宙#828 罪人陳恩達 Ulfred 絕筆」。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-1209-evacuation',
    year: 2026.96,
    dateLabel: '2026.12.9 (海難五周年)',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 818,
    affectedUniverses: [817, 818, 828, 829, 833],
    title: '大美督投海與 Anchor Being 緊急大撤離',
    description:
      'Ulfred 於 Epsitha 逝世五周年正日在大美督步入海中；因應 Incursion 威脅，#828 與 #829 科學家啟動 Anchor Being 救援——Ulfred 海中被傳送回 #828 並治癒劇毒；Christine 從 #833 獄中被接回 #829；原身 Undar 亦從 #817 被傳送回 #818！',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2027-01-battleworld',
    year: 2027.08,
    dateLabel: '2026.12 — 2027.1',
    era: '第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生',
    universe: 831,
    affectedUniverses: [818, 828, 829, 831, 832, 833],
    title: '#83X Battleworld 誕生與《Battle of the Wongs》序幕',
    description:
      '#831、#832 與 #833 徹底撞擊並合併成單一「Battleworld（#83X）」！2027年1月各路歸位主角（#828 重生 Ulfred、#818 黑化原身 Undar、#829 Christine）與滯留 #818 的 #33L (Laurie) 等人正式準備迎接終極戰役《Battle of the Wongs》。',
    url: 'https://undarfly.netlify.app',
  },
];