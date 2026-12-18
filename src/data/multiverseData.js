export const START_YEAR = -7000; // 7000 BC
export const SPLIT_YEAR = 40; // 40 AD
export const END_YEAR = 2027.2; // 2027.1

export const UNIVERSE_TOP = 833;
export const UNIVERSE_BOTTOM = 814;

// Ordered from top (#8XX, above #833) to bottom (#814)
export const UNIVERSES = [
  '8XX',
  ...Array.from(
    { length: UNIVERSE_TOP - UNIVERSE_BOTTOM + 1 },
    (_, index) => UNIVERSE_TOP - index
  ),
];

// Order shown in the universe selection modal: #8XX goes first (top-left)
export const MODAL_UNIVERSES = [...UNIVERSES];

export const TIMELINE_TICKS = [
  { year: -7000, label: '7000 BC' },
  { year: 40, label: '40 AD (Fracture)' },
  { year: 193, label: '193 AD' },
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

// ===========================================================================
// Classes: ZoomTime & GroupEvent (group_events)
// ===========================================================================
export class ZoomTime {
  constructor(zoomfrom, zoomto, zoomfromlabel = '', zoomtolabel = '', id = null) {
    this.id = id ?? `zt-${zoomfrom}-${zoomto}`;
    this.zoomfrom = zoomfrom;
    this.zoomto = zoomto;
    this.zoomfromlabel = zoomfromlabel;
    this.zoomtolabel = zoomtolabel;
  }
}

export class GroupEvent {
  constructor({
    id,
    title = '',
    description = '',
    dateLabel = '',
    tags = [],
    url = 'https://undarfly.netlify.app',
    events = [],
    arrows = [],
    zoom = null,
  }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.dateLabel = dateLabel;
    this.tags = tags;
    this.url = url;
    this.zoom = zoom;

    this.events = events.map((evt) => ({
      ...evt,
      groupId: id,
      groupTitle: evt.groupTitle ?? title,
      groupDescription: evt.groupDescription ?? description,
      dateLabel: evt.dateLabel ?? dateLabel,
      tags: evt.tags ?? tags,
      url: evt.url ?? url,
      zoomtimeid: zoom ? zoom.id : evt.zoomtimeid ?? null,
    }));

    this.arrows = arrows.map((arrow) => ({
      ...arrow,
      groupId: id,
    }));
  }
}

// ===========================================================================
// 1. Group Events (each owns: list of events, list of arrows, and zoom)
// ===========================================================================
export const GROUP_EVENTS = [
  new GroupEvent({
    id: 'grp-prime-7000bc',
    title: 'Prime Timeline 7000–6800 BC',
    description: '（待填）',
    dateLabel: '7000–6800 BC',
    tags: [],
    zoom: new ZoomTime(-7000, -6800, '7000 BC', '6800 BC'),
    events: [
      {
        id: 'prime-6900bc',
        year: -6900,
        universe: null,
        title: '6900 BC（待填）',
        description: '（待填）',
        dateLabel: '6900 BC',
      },
      {
        id: 'prime-6867bc',
        year: -6867,
        universe: null,
        title: '6867 BC（待填）',
        description: '（待填）',
        dateLabel: '6867 BC',
      },
    ],
    arrows: [],
  }),
  new GroupEvent({
    id: 'grp-193ad-rome',
    title: '五帝之年歷史大分歧',
    description:
      '193 AD 劉馮以劉酒助奈哲爾爭奪羅馬帝位：上線（#82X–#833）成功統一羅馬並大幅推進科技（#831–#833 更改用 +7000 曆法）；下線（#814–#82X）能量不足戰敗滅族，走向真實世界史。',
    dateLabel: '193 AD',
    tags: ['第一紀元：創世、維度爆發與羅馬分歧'],
    zoom: null,
    events: [
      {
        id: 'era1-193ad-upper-calendar',
        year: 193,
        universe: 833,
        title: '五帝之年歷史大分歧（#831–#833 +7000 曆法）',
        description:
          '劉酒發威助奈哲爾統一羅馬並獲讓皇位給劉氏家族；#831–#833 廢除儒略曆並將 0年BC 推前 7000 年（+7000 曆法）。',
      },
      {
        id: 'era1-193ad-mid-upper-rome',
        year: 193,
        universe: 829,
        title: '五帝之年皇位承繼（#82X–#830）',
        description:
          '劉酒助奈哲爾統一羅馬並讓位給劉氏；#82X–#830 劉馮戰死後由兒子接位，曆法維持不變。',
      },
      {
        id: 'era1-193ad-lower-rome',
        year: 193,
        universe: 818,
        title: '五帝之年歷史大分歧（下線 #814–#82X）',
        description:
          '劉馮用劉酒助奈哲爾，但因低層宇宙能量不足敗給塞維魯，劉氏全族被滅 → 走向真實世界史。',
      },
    ],
    arrows: [
      {
        id: 'arr-193-833-829',
        fromEventId: 'era1-193ad-upper-calendar',
        toEventId: 'era1-193ad-mid-upper-rome',
      },
      {
        id: 'arr-193-829-818',
        fromEventId: 'era1-193ad-mid-upper-rome',
        toEventId: 'era1-193ad-lower-rome',
      },
    ],
  }),

  new GroupEvent({
    id: 'grp-1842-twenty-hk',
    title: 'WW1 與劉酒戰爭：二十個「香港」誕生',
    description:
      'WW1 與劉酒戰爭結束後，20 個香港分歸不同政權：#832–#833 民生皇朝、#82Y–#831 拔萃政府、#82X–#82Y 皇仁（後遇 #826 外星事件）、#814–#823 中國特政區。',
    dateLabel: '1818–1842 (8842)',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    zoom: null,
    events: [
      {
        id: 'era2-1842-munsang-hk',
        year: 1842,
        universe: 833,
        title: '民生皇朝香港誕生（#833 高宮 / #832 彤港）',
        description: '#832–#833 歸民生皇朝（#833 高宮 High Kome、#832 洪港/彤港）。',
      },
      {
        id: 'era2-1842-diocesan-hk',
        year: 1842,
        universe: 831,
        title: '拔萃政府香港誕生（#831 紅宮 / #829 浮宮 / #828 家宮）',
        description: '#82Y–#831 歸拔萃政府（#831 紅宮、#829 浮宮、#828 家宮）。',
      },
      {
        id: 'era2-1842-qc-hk',
        year: 1842,
        universe: 826,
        title: '皇仁管轄區誕生（後遇 #826 外星事件）',
        description: '#82X–#82Y 歸皇仁管轄（後遇 #826 外星事件）。',
      },
      {
        id: 'era2-1842-sar-hk',
        year: 1842,
        dateLabel: '1818–1842',
        universe: 818,
        title: '中國特政區香港誕生（#814–#823）',
        description:
          '#814–#823 歸中國特政區（#823 鄉宮、#821 閑宮、#819 Globalistic、#818 Globalogical、#817 寒港）。',
      },
    ],
    arrows: [],
  }),

  new GroupEvent({
    id: 'grp-2018-0831',
    title: '2018.8.31 八月尾之戰（跨宇宙連鎖追殺）',
    description:
      '33U 與 33S 從 #833 穿至 #832（觸發劉之流亡），再逃至 #831 紅港引發 18年831事件；最終 33U 聯同 Fanox (31U) 跳穿 10 級直墜 #821 閑宮與 33T 核武同歸於盡，Fanox 與 Sarit 重建幻宮（21FK）。',
    dateLabel: '2018.8.31',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    zoom: new ZoomTime(2018.5, 2018.75, '2018.7', '2018.10', 'zt-2018-aug'),
    events: [
      {
        id: 'era4-2018-0831-833',
        year: 2018.655,
        universe: 833,
        title: '八月尾之戰：33U 與 33S 逃離高宮',
        description: '面對 B 與 33T 追殺，33U 與 33S 啟動穿梭門逃離 #833 高宮。',
      },
      {
        id: 'era4-2018-0831-832',
        year: 2018.66,
        dateLabel: '2018.8.31 – 9月',
        universe: 832,
        title: '八月尾之戰與「劉之流亡」',
        description:
          '33U 與 33S 穿至 #832 彤港，引發 9 月 32A Aurelius Lau「劉之流亡」逃往 #831。',
      },
      {
        id: 'era4-2018-0831-831',
        year: 2018.665,
        universe: 831,
        title: '18年831事件（紅港追殺）',
        description:
          '33U 與 33S 由九龍城民生逃至旺角東拔萃大樓，追兵經太子傷殺平民；33U 聯同 Fanox (31U) 跳穿 10 級直墜 #821（遺下 33R）。',
      },
      {
        id: 'era4-2018-0831-21fk',
        year: 2018.675,
        dateLabel: '2018.8.31 – 2019.1',
        universe: 821,
        title: '閑宮核爆與重建「幻宮（21FK）」',
        description:
          '33U 與 33T 核武同歸於盡；Fanox 與 Sarit 生還並重建成幻宮（21FK），展開 Fanox v Argus 並向下聯繫 #823 與 #818。',
      },
    ],
    arrows: [
      {
        id: 'arr-2018-833-832',
        fromEventId: 'era4-2018-0831-833',
        toEventId: 'era4-2018-0831-832',
      },
      {
        id: 'arr-2018-832-831',
        fromEventId: 'era4-2018-0831-832',
        toEventId: 'era4-2018-0831-831',
      },
      {
        id: 'arr-2018-831-821',
        fromEventId: 'era4-2018-0831-831',
        toEventId: 'era4-2018-0831-21fk',
      },
    ],
  }),

  new GroupEvent({
    id: 'grp-2021-1209-sea',
    title: '2021.12.9 維港紫色大爆炸與海難交匯',
    description:
      '同一時刻於維港海域交匯：#828 Ulfred、Pyrrhus 與 Epsitha 開門墜入海底發生紫色大爆炸致 Epsitha 遇溺身亡；#818 真 Undar 表白失敗與 Zepa 搭船散心目擊紫光三影游上變兩影。',
    dateLabel: '2021.12.9',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    zoom: new ZoomTime(2021.82, 2021.98, '2021.11', '2021.12', 'zt-2021-dec'),
    events: [
      {
        id: 'era4-2021-1209-explosion-828',
        year: 2021.955,
        universe: 828,
        title: '維港紫色大爆炸：Epsitha 遇溺、二人被困',
        description:
          'Ulfred、Pyrrhus 與 Epsitha 開門直落沉船海底發生紫色大爆炸，Epsitha 遇溺身亡（手鍊沉海），Ulfred 與 Pyrrhus 被困 #818。',
      },
      {
        id: 'era4-2021-1209-explosion-818',
        year: 2021.96,
        universe: 818,
        title: '真 Undar 表白失敗與 Zepa 目擊紫光',
        description:
          '真 Undar 表白 Mandy 失敗由 Zepa 陪飲酒搭船散心，兩人目擊海底紫光爆炸及三影游上變兩影。',
      },
    ],
    arrows: [
      {
        id: 'arr-2021-828-818',
        fromEventId: 'era4-2021-1209-explosion-828',
        toEventId: 'era4-2021-1209-explosion-818',
      },
    ],
  }),

  new GroupEvent({
    id: 'grp-2023-05-innowing',
    title: 'InnoWing 實驗室意外：身份互換',
    description:
      '2023.5.2 真 Undar 誤觸穿梭機由 #818 被傳送至 #817 寒港並從此墮落；Ulfred 順勢在 #818 全面頂替其身份及 Stack Undarflow，並與 Pyrrhus 反面。',
    dateLabel: '2023.5.1 – 5.4',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    zoom: null,
    events: [
      {
        id: 'era5-2023-05-innowing',
        year: 2023.36,
        universe: 818,
        title: 'InnoWing 實驗室意外與身份頂替',
        description:
          '5.2 Arthur 逼真 Undar 拍卡進實驗室，真 Undar 誤觸穿梭機傳送至 #817 寒港（兩分鐘後爆炸）；5.4 Ulfred 回來全面頂替 Undar 身份及 Stack Undarflow。',
      },
      {
        id: 'era5-2023-05-undar-817',
        year: 2023.37,
        dateLabel: '2023.5 – 2026.12',
        universe: 817,
        title: '真 Undar 流落寒港墮落',
        description:
          '傳送至 #817 寒港的真 Undar 遺失學生證並被踢出 CSA 莊，此後於 #817 墮落「打劫縱火運白粉」三年半。',
      },
    ],
    arrows: [
      {
        id: 'arr-2023-818-817',
        fromEventId: 'era5-2023-05-innowing',
        toEventId: 'era5-2023-05-undar-817',
      },
    ],
  }),

  new GroupEvent({
    id: 'grp-2025-hypalexia',
    title: '《HypAlexia 七人初選案》跨宇宙拘捕與審訊',
    description:
      '2025.8.6–8.15 高宮大學校政安全處跨宇宙拘捕來自 #829、#828、#821、#818 的 7 名參選人。8.15 裁定 Ulfred 罪成遣返 #818 並沒收 Stack Undarflow 發言權；Tenison 與 Christine 則續囚 #833 監獄。',
    dateLabel: '2025.8.6 – 8.15',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    zoom: new ZoomTime(2025.34, 2025.68, '2025.5', '2025.9', 'zt-2025-hyp'),
    events: [
      {
        id: 'era6-2025-08-trial-833',
        year: 2025.61,
        universe: 833,
        title: '《HypAlexia 七人初選案》主審庭（高宮）',
        description: '高宮校政安全處於 8.6 拘捕 7 人，主席 Alexia Shiu 於 8.15 宣判。',
      },
      {
        id: 'era6-2025-08-trial-829',
        year: 2025.615,
        universe: 829,
        title: 'Tenison、Christine、Manison 被囚 #833',
        description:
          '來自 #829 的三名成員落網，Tenison 與 Christine 續囚 #833 監獄結識 L 與 D。',
      },
      {
        id: 'era6-2025-08-trial-828',
        year: 2025.618,
        universe: 828,
        title: 'Ulfred（#828 Anchor Being）被判罪成',
        description: 'Ulfred 被判意圖洩露宇宙機密等罪成，留下跨宇宙犯罪紀錄。',
      },
      {
        id: 'era6-2025-08-trial-821',
        year: 2025.62,
        universe: 821,
        title: 'John（#821）涉案受審',
        description: '代表 #821 參選的 John 亦同列 HypAlexia 七人案被告。',
      },
      {
        id: 'era6-2025-08-trial-818',
        year: 2025.622,
        universe: 818,
        title: 'Starlin、Eric 被捕及 Ulfred 被遣返 #818',
        description:
          '高宮上門拘捕 #818 的 Starlin 與 Eric，Ulfred 遭沒收 Stack Undarflow 發言權遣返。',
      },
    ],
    arrows: [
      {
        id: 'arr-2025-829-833',
        fromEventId: 'era6-2025-08-trial-829',
        toEventId: 'era6-2025-08-trial-833',
      },
      {
        id: 'arr-2025-828-833',
        fromEventId: 'era6-2025-08-trial-828',
        toEventId: 'era6-2025-08-trial-833',
        direction: 'right',
      },
      {
        id: 'arr-2025-821-833',
        fromEventId: 'era6-2025-08-trial-821',
        toEventId: 'era6-2025-08-trial-833',
      },
      {
        id: 'arr-2025-818-833',
        fromEventId: 'era6-2025-08-trial-818',
        toEventId: 'era6-2025-08-trial-833',
        direction: 'right',
      },
    ],
  }),

  new GroupEvent({
    id: 'grp-2026-09-escape',
    title: '2026.9 政治犯跨宇宙逃亡（#833 → #818）',
    description:
      '2026.9 政治犯 #33L (Laurie) 與 #33Ls (Lois) 從 #833 高宮成功逃亡，意外穿梭至 #818 並成功找到 Ulfred！',
    dateLabel: '2026.9',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    zoom: new ZoomTime(2026.66, 2027.14, '2026.9', '2027.2', 'zt-2026-end'),
    events: [
      {
        id: 'era7-2026-09-escape-833',
        year: 2026.69,
        universe: 833,
        title: '33R 回宮；#33L 與 #33Ls 逃出高宮',
        description:
          '#831 的 33R 意外傳回 #833 重遇 W 總裁；同時政治犯 #33L (Laurie) 與 #33Ls (Lois) 從 #833 獄中逃亡並跨宇宙穿梭。',
      },
      {
        id: 'era7-2026-09-escape-818',
        year: 2026.71,
        universe: 818,
        title: '#33L 與 #33Ls 抵達 #818 找到 Ulfred',
        description:
          '從 #833 逃亡的 #33L (Laurie) 與 #33Ls (Lois) 意外落入 #818，並成功會合 Ulfred。',
      },
    ],
    arrows: [
      {
        id: 'arr-2026-09-833-818',
        fromEventId: 'era7-2026-09-escape-833',
        toEventId: 'era7-2026-09-escape-818',
      },
    ],
  }),

  new GroupEvent({
    id: 'grp-2026-1209-anchor',
    title: '2026.12.9 Anchor Being 緊急大撤離',
    description:
      'Incursion 逼近下，各宇宙科學家於 12.9 緊急定位並撤離各自 Anchor Being：Ulfred 於大美督海中瞬間傳回 #828 治癒劇毒；Christine 從 #833 接回 #829；流落 #817 的黑化原身 Undar 亦被接回 #818。',
    dateLabel: '2026.12.9 (海難五周年)',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    zoom: new ZoomTime(2026.66, 2027.14, '2026.9', '2027.2', 'zt-2026-end'),
    events: [
      {
        id: 'era7-2026-1209-evac-828',
        year: 2026.96,
        universe: 828,
        title: 'Ulfred（#828 Anchor Being）海中傳送獲救',
        description: '於大美督投海一刻被 #828 科學家緊急傳送回 #828 並治癒劇毒。',
      },
      {
        id: 'era7-2026-1209-evac-818',
        year: 2026.963,
        universe: 818,
        title: '原身 Undar（#818 Anchor Being）歸位',
        description: '黑化原身 Undar 從 #817 被接回 #818，直面 Pyrrhus 與舊友。',
      },
      {
        id: 'era7-2026-1209-evac-817',
        year: 2026.966,
        universe: 817,
        title: '原身 Undar 撤離 #817 寒港',
        description: '結束在 #817 寒港長達三年半的犯罪流亡並傳回 #818。',
      },
    ],
    arrows: [
      {
        id: 'arr-2026-1209-818-828',
        fromEventId: 'era7-2026-1209-evac-818',
        toEventId: 'era7-2026-1209-evac-828',
        direction: 'right',
      },
      {
        id: 'arr-2026-1209-817-818',
        fromEventId: 'era7-2026-1209-evac-817',
        toEventId: 'era7-2026-1209-evac-818',
      },
    ],
  }),

  new GroupEvent({
    id: 'grp-2027-battleworld',
    title: '#83X Battleworld 誕生與《Battle of the Wongs》序幕',
    description:
      '#831、#832 與 #833 徹底撞擊並合併成單一巨大的「Battleworld（#83X）」！2027年1月各路歸位主角與滯留 #818 的 #33L (Laurie) 正式迎戰終極戰役《Battle of the Wongs》。',
    dateLabel: '2026.12 — 2027.1',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    zoom: new ZoomTime(2026.66, 2027.14, '2026.9', '2027.2', 'zt-2026-end'),
    events: [
      {
        id: 'era7-2027-01-bw-833',
        year: 2027.06,
        universe: 833,
        title: '#833 併入 #83X Battleworld',
        description: '高宮宇宙撞擊合併成為 #83X Battleworld 一部分。',
      },
      {
        id: 'era7-2027-01-bw-832',
        year: 2027.07,
        universe: 832,
        title: '#832 併入 #83X Battleworld',
        description: '彤港宇宙與 #833、#831 融合為 #83X Battleworld。',
      },
      {
        id: 'era7-2027-01-bw-831',
        year: 2027.08,
        universe: 831,
        title: '#831 併入 #83X Battleworld',
        description: '黃港（WK1）徹底撞擊合併進 #83X Battleworld。',
      },
    ],
    arrows: [
      {
        id: 'arr-2027-833-831',
        fromEventId: 'era7-2027-01-bw-833',
        toEventId: 'era7-2027-01-bw-831',
      },
      {
        id: 'arr-2027-832-831',
        fromEventId: 'era7-2027-01-bw-832',
        toEventId: 'era7-2027-01-bw-831',
        direction: 'right',
      },
    ],
  }),
];

// ===========================================================================
// 2. Standalone Events (not part of a multi-universe group)
// ===========================================================================
export const SINGLE_EVENTS = [
  // 第一紀元
  {
    id: 'era1-6942bc-lau-blood',
    year: -6942,
    dateLabel: '6942 BC',
    tags: ['第一紀元：創世、維度爆發與羅馬分歧'],
    universe: null,
    title: '劉血之始',
    description: '劉氏先祖開啟「劉血、劉汗、劉淚、劉酒」事業。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era1-40ad-7th-dim',
    year: 40,
    dateLabel: '40 AD',
    tags: ['第一紀元：創世、維度爆發與羅馬分歧'],
    universe: null,
    title: '第七維度開啟（20個宇宙爆發）',
    description:
      '劉傳釋放「廣東的崔西」，崔西打開第七維度，瞬間爆發出 20 個宇宙（#814 至 #833）。鐵則確立：宇宙編號越大，基礎能量（劉酒能量）越高，科技越發達。',
    url: 'https://undarfly.netlify.app',
  },

  // 第二紀元
  {
    id: 'era2-1789-worksheet-rev',
    year: 1789,
    dateLabel: '1500s–1799 (#831曆 8500–8799)',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 833,
    title: '歐陽西九與工作紙革命',
    description:
      '民生經歷關牛頓家族專制（8774–92 Newton XVI），8789 爆發工作紙革命（廚餘組織、IS Lab 誓言、攻陷食堂監獄、8792 職員客房大戰），8793.1 Newton XVI 上蕉皮台，歷經 Rednuspierre 與 Trollectory。',
    url: 'https://undarfly.netlify.app',
  },

  {
    id: 'era2-napoleon-814',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 814,
    title: '拿破崙時代',
    description:
      '#814 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-815',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 815,
    title: '拿破崙時代',
    description:
      '#815 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-816',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 816,
    title: '拿破崙時代',
    description:
      '#816 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-817',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 817,
    title: '拿破崙時代',
    description:
      '#817 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-818',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 818,
    title: '拿破崙時代',
    description:
      '#818 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-819',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 819,
    title: '拿破崙時代',
    description:
      '#819 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-820',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 820,
    title: '拿破崙時代',
    description:
      '#820 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-821',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 821,
    title: '拿破崙時代',
    description:
      '#821 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-822',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 822,
    title: '拿破崙時代',
    description:
      '#822 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-napoleon-823',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 823,
    title: '拿破崙時代',
    description:
      '#823 拿破崙時代與真實世界史相同：1799 年霧月政變建立執政府，1804 年稱帝建立法蘭西第一帝國並頒布《拿破崙法典》，1812 年遠征俄國失敗，1813 年萊比錫戰役戰敗放逐厄爾巴島，1815 年百日王朝後滑鐵盧戰敗放逐聖赫勒拿，1821 年逝世。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-824',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 824,
    title: '劉破崙時代與戰敗放逐',
    description:
      '1799 劉破崙建立睿政府，1804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#824 劉破崙於1813 第一級學校之戰戰敗，放逐九龍真光；1815 西九龍戰役再敗，放逐聖保羅，1821 離世。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-825',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 825,
    title: '劉破崙時代與戰敗放逐',
    description:
      '1799 劉破崙建立睿政府，1804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#825 劉破崙於1813 第一級學校之戰戰敗，放逐九龍真光；1815 西九龍戰役再敗，放逐聖保羅，1821 離世。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-826',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 826,
    title: '劉破崙時代與戰敗放逐',
    description:
      '1799 劉破崙建立睿政府，1804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#826 劉破崙於1813 第一級學校之戰戰敗，放逐九龍真光；1815 西九龍戰役再敗，放逐聖保羅，1821 離世。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-827',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 827,
    title: '劉破崙時代與戰敗放逐',
    description:
      '1799 劉破崙建立睿政府，1804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#827 劉破崙於1813 第一級學校之戰戰敗，放逐九龍真光；1815 西九龍戰役再敗，放逐聖保羅，1821 離世。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-828',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 828,
    title: '劉破崙時代與戰敗放逐',
    description:
      '1799 劉破崙建立睿政府，1804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#828 劉破崙於1813 第一級學校之戰戰敗，放逐九龍真光；1815 西九龍戰役再敗，放逐聖保羅，1821 離世。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-829',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 829,
    title: '劉破崙時代與戰敗放逐',
    description:
      '1799 劉破崙建立睿政府，1804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#829 劉破崙於1813 第一級學校之戰戰敗，放逐九龍真光；1815 西九龍戰役再敗，放逐聖保羅，1821 離世。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-830',
    year: 1804,
    dateLabel: '1799–1821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 830,
    title: '劉破崙時代與戰敗放逐',
    description:
      '1799 劉破崙建立睿政府，1804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#830 劉破崙於1813 第一級學校之戰戰敗，放逐九龍真光；1815 西九龍戰役再敗，放逐聖保羅，1821 離世。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-831',
    year: 1804,
    dateLabel: '8799–8821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 831,
    title: '劉破崙時代與戰敗放逐',
    description:
      '8799 劉破崙建立睿政府，8804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#831 劉破崙於8813 第一級學校之戰戰敗，放逐九龍真光；8815 西九龍戰役再敗，放逐聖保羅，8821 離世。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-832',
    year: 1804,
    dateLabel: '8799–8821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 832,
    title: '劉破崙時代、「四零十學制」與統一歐陽西九',
    description:
      '8799 劉破崙建立睿政府，8804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#832 劉破崙於8813 第一級學校之戰勝出，8820 統一歐陽西九（Euro Yeung West 9）。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-laupoleon-833',
    year: 1804,
    dateLabel: '8799–8821',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 833,
    title: '劉破崙時代、「四零十學制」與統一歐陽西九',
    description:
      '8799 劉破崙建立睿政府，8804 稱帝並頒布《劉破崙法典》，確立「四零十（4-0-10）學制」（讀4年小學後年齡歸0歲，再讀10年中學）。#833 劉破崙於8813 第一級學校之戰勝出，8820 統一歐陽西九（Euro Yeung West 9）。',
    zoom: new ZoomTime(1789, 1821, '1789 (8789)', '1821 (8821)', 'zt-laupoleon'),
    zoomtimeid: 'zt-laupoleon',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-814',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 814,
    title: '第一次世界大戰',
    description:
      '#814 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-815',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 815,
    title: '第一次世界大戰',
    description:
      '#815 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-816',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 816,
    title: '第一次世界大戰',
    description:
      '#816 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-817',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 817,
    title: '第一次世界大戰',
    description:
      '#817 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-818',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 818,
    title: '第一次世界大戰',
    description:
      '#818 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-819',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 819,
    title: '第一次世界大戰',
    description:
      '#819 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-820',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 820,
    title: '第一次世界大戰',
    description:
      '#820 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-821',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 821,
    title: '第一次世界大戰',
    description:
      '#821 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-822',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 822,
    title: '第一次世界大戰',
    description:
      '#822 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-823',
    year: 1914,
    dateLabel: '1914–1918',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 823,
    title: '第一次世界大戰',
    description:
      '#823 第一次世界大戰與真實世界史相同：1914 年奧匈帝國皇儲斐迪南大公遇刺引發大戰，1918 年同盟國戰敗，戰爭結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-824',
    year: 1814,
    dateLabel: '1814',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 824,
    title: '第一次世界大戰（歐陽西九）',
    description:
      '#824 第一次世界大戰於1814 爆發，歐陽西九各校混戰，最終由皇仁書院（QC）勝出。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-825',
    year: 1814,
    dateLabel: '1814',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 825,
    title: '第一次世界大戰（歐陽西九）',
    description:
      '#825 第一次世界大戰於1814 爆發，歐陽西九各校混戰，最終由皇仁書院（QC）勝出。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-826',
    year: 1814,
    dateLabel: '1814',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 826,
    title: '第一次世界大戰（歐陽西九）',
    description:
      '#826 第一次世界大戰於1814 爆發，歐陽西九各校混戰，最終由皇仁書院（QC）勝出。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-827',
    year: 1814,
    dateLabel: '1814',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 827,
    title: '第一次世界大戰（歐陽西九）',
    description:
      '#827 第一次世界大戰於1814 爆發，歐陽西九各校混戰，最終由皇仁書院（QC）勝出。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-828',
    year: 1814,
    dateLabel: '1814',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 828,
    title: '第一次世界大戰（歐陽西九）',
    description:
      '#828 第一次世界大戰於1814 爆發，歐陽西九各校混戰，最終由皇仁書院（QC）勝出。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-829',
    year: 1814,
    dateLabel: '1814',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 829,
    title: '第一次世界大戰（歐陽西九）',
    description:
      '#829 第一次世界大戰於1814 爆發，歐陽西九各校混戰，最終由皇仁書院（QC）勝出。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-830',
    year: 1814,
    dateLabel: '1814',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 830,
    title: '第一次世界大戰（歐陽西九）',
    description:
      '#830 第一次世界大戰於1814 爆發，歐陽西九各校混戰，最終由男拔萃書院（DB）勝出。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era2-ww1-831',
    year: 1814,
    dateLabel: '8814',
    tags: ['第二紀元：歐陽西九、劉破崙與二十個「香港」'],
    universe: 831,
    title: '第一次世界大戰（歐陽西九）',
    description:
      '#831 第一次世界大戰於8814 爆發，歐陽西九各校混戰，最終由男拔萃書院（DB）勝出。',
    url: 'https://undarfly.netlify.app',
  },

  // 第三紀元
  {
    id: 'era3-1935-banks',
    year: 1935,
    dateLabel: '1935',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 818,
    title: '跨宇宙投行成立',
    description:
      '投行成立：#818 Morgan Stanley、#817 Melexia Stanley、#828 Mefferies Stanley、#833 Dyslexia Stanley。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-1996-csa-cma',
    year: 1996,
    dateLabel: '1996',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 818,
    title: '港大系會成立（CSA / CMA）',
    description: '港大系會成立：#818 CSA／#833 CMA（危機減化學會）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-1998-kgc',
    year: 1998,
    dateLabel: '1998 (2006 運入劉酒)',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 833,
    title: 'W 創立「強擊師（KGC）」',
    description:
      '黃氏企業家 W 於高宮創立武器批發公司「強擊師（KGC）」，研發強化型精油；2006 年從歐陽西九運入「劉酒」強化士兵。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2003-births',
    year: 2003,
    dateLabel: '2000–2005',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 828,
    title: '核心群像陸續誕生',
    description:
      '2000 Zepa／Romeo／Laurie；2002 Tracy Li／Theo；2003 Undar／Ulfred／Tenison／Fanox／Ultrod、Mandy／Epsitha、Alexia／Christine、Sandy／Sarit、Pilot／Pyrrhus、Bless／Blade；2004 Arthur／Dawson、Lewis、Lois；2005 Glisson、Sonny、Jason、Anthony。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2011-albert-33u',
    year: 2011,
    dateLabel: '2011',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 833,
    title: '劉 Albert 登基與 W 決裂',
    description:
      '#833 劉 Albert 小四畢業變 0 歲並登基皇位，聘 Ultrod (33U) 為武器師，因愛玩弄市民引發不滿而與 W 決裂。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2011-ulfred-0yo',
    year: 2011,
    dateLabel: '2011',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 828,
    title: 'Ulfred 歸 0 歲；#818 Undar 8 歲',
    description:
      '#828 Ulfred 小四畢業正式變 0 歲（4-0-10 學制）；#818 原身 Undar 當時 8 歲，自小信奉基督教。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2016-habit-sandy',
    year: 2016,
    dateLabel: '2014–2017 (延續至 2020)',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 828,
    title: '〈習慣〉：Ulfred 與周梓允（Sandy）',
    description:
      'Ulfred 在尖沙咀九龍皇仁書院讀中四時極度自律；2016 中五坐女插班生周梓允旁並一見鍾情，染上打機、酒吧、賭博及劈酒惡習。中五末 Sandy 轉校，中六接成績表痛哭，創傷延續至 2018–2020。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2016-benderlex',
    year: 2016,
    dateLabel: '2016 – 2017.5',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 818,
    title: 'Benderlex Production 與惡搞課本',
    description:
      'Undar 2016 讀中二並創立 Benderlex Production，於 2017.5 出版惡搞課本（對應 #831 History Book remake）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2016-819-four-ships',
    year: 2016,
    dateLabel: '2016 起',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 819,
    title: '「十年青春四大沉船」起點',
    description:
      '#819 現實創作線從 2016 起展開「十年青春四大沉船」（Alexia Chan、Mandy Shiu、Chow Samantha Vigee、Tracy Li）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era3-2016-kk-club',
    year: 2016,
    dateLabel: '2016',
    tags: ['第三紀元：現代黎明與核心角色誕生'],
    universe: 833,
    title: 'KK社創立',
    description: 'Blade Ip (B) 與 Sarit Chow (S) 於高宮創立 KK社。',
    url: 'https://undarfly.netlify.app',
  },

  // 第四紀元（非群組單體事件）
  {
    id: 'era4-2018-07-coup',
    year: 2018.55,
    dateLabel: '2018.7 – 8.30',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 833,
    zoomtimeid: 'zt-2018-aug',
    title: '推翻劉朝與 KK社內訌',
    description:
      'W 訓練軍師 Thundor (33T) 與 Roamer (33R) 聯手 KK社殺害劉 Albert 推翻劉朝，留 33U 一命；B 與 S 稱帝后，S 旋即愛上 33U，8月30日 B 命 33T 殺 33U。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2020-06-31r',
    year: 2020.42,
    dateLabel: '2018.9 – 2020.6',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 831,
    title: '33R 騎劫拔萃政府與 HKU Marvel 聯防',
    description:
      '滯留 #831 的 33R 聯同替身 31R Ronan Wong 企圖改名「黃港」；HKU Marvel 與剛心館 GSK 張師傅聯防並任命 Laurie (L) 任 HKUKC 主席。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2020-07-am',
    year: 2020.5,
    dateLabel: '2020.7.1',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 833,
    title: 'AM 晨戰（晨曦之戰1）與歐陽西九 WW1',
    description:
      '#833 Mandy Chan 在 AM 晨戰（晨曦之戰1）穿至 #832；同月歐陽西九男拔對 #831 發動 WW1。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2020-10-gsk',
    year: 2020.82,
    dateLabel: '2020.10 – 11',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 831,
    title: '刺殺張師傅與誘騙 Daniel 入 GSK',
    description: '31R 與內奸 H 刺殺張師傅、囚 K 與 P，並誘騙 Daniel (D) 加入 GSK。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2020-11-apark2-christine',
    year: 2020.88,
    dateLabel: '2020.11',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 829,
    title: 'APark 2 意外：Christine 墜入 #817 寒港',
    description:
      '#829 浮宮發生 APark 2 意外，Christine Fung (#829) 意外穿梭直墜 #817 寒港並就讀寒港大學（此時 #817 本土 Udar 已跳樓身亡）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-02-karate',
    year: 2021.18,
    dateLabel: '2021.2 – 10',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 831,
    title: '空手道保衛戰（DVA之島支線）',
    description:
      'L 刺殺 H，3 月率 HKUKC 首次擊退 GSK 並救出 D（10 月 D 反被 31R 判監 7 年）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-09-epsitha-machine',
    year: 2021.7,
    dateLabel: '2021.9',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 828,
    title: 'Ulfred 遇見 Epsitha 與研發穿梭機',
    description:
      '#828 Ulfred 升大遇見 Epsitha，結合量子瞬間傳送與 ENGG1300 粒子定形技術製成穿梭機。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-09-undar-hku',
    year: 2021.7,
    dateLabel: '2021.9',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 818,
    title: '真 Undar 入讀港大與追逐 Mandy',
    description:
      '#818 真 Undar 入讀港大，認識 Zepa 與室友真 Pilot，並在 OCamp 追求組媽 Mandy（@mandyfung）。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-11-purple-door',
    year: 2021.84,
    dateLabel: '2021.11',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 818,
    zoomtimeid: 'zt-2021-dec',
    title: '香港仔海傍紫色門目擊',
    description:
      'Ulfred 將穿梭門鎖定在來自香港仔的船隻上並來港試機，於香港仔海傍被中六的 Arthur 與 Glisson 目擊拍下紫色門照片。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-11-apark2-ar',
    year: 2021.86,
    dateLabel: '2021.11',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 829,
    zoomtimeid: 'zt-2021-dec',
    title: 'APark2 AR配對力：Tenison 與 Manison 赴 #833',
    description:
      '#829 因「APark2 AR配對力」將 Tenison (T) 與 Manison (M) 傳送至 #833 高宮。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-1207-bracelet',
    year: 2021.91,
    dateLabel: '2021.12.7',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 828,
    zoomtimeid: 'zt-2021-dec',
    title: 'ENGG1330 編程能量手鍊表白',
    description: '#828 Ulfred 送出 ENGG1330 編程能量手鍊向 Epsitha 表白拍拖。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era4-2021-1208-ferry-crash',
    year: 2021.93,
    dateLabel: '2021.12.8 4:30pm',
    tags: ['第四紀元：跨宇宙大逃殺與海難交匯'],
    universe: 818,
    zoomtimeid: 'zt-2021-dec',
    title: '渡輪自駕遊沉船與 Pilot 傷腳',
    description:
      '#818 中六 Lewis 租船在灣仔碼頭對外輕撞中 Ulfred 鎖定穿梭門的船隻，觸發能量起火完全沉入海底；同日真 Pilot 踢波嚴重拗柴留院。',
    url: 'https://undarfly.netlify.app',
  },

  // 第五紀元
  {
    id: 'era5-2022-0205-pennybay',
    year: 2022.1,
    dateLabel: '2022.2.5 (年初五)',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 818,
    title: '竹篙灣四級火與 Pyrrhus 頂包',
    description:
      '真 Pilot 染疫與 Lewis 同住竹篙灣隔離屋。大火爆發後 Lewis 誤認剛趕抵的 Pyrrhus 為室友 P 而答「屋內無人」，導致真 Pilot 活活燒死；Pyrrhus 寫日記決定冒充 Pilot 出營。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2022-03-abi-drug',
    year: 2022.25,
    dateLabel: '2022.3 – 9月',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 831,
    title: 'GSK 二攻失敗與研發洗腦藥',
    description:
      '2022.3 GSK 二攻 HKU 失敗；9 月 L 與醫學生 Abi 開始研發洗腦藥。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2022-06-alexia-tour',
    year: 2022.48,
    dateLabel: '2022.6 – 7月',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 833,
    title: 'Alexia 外交事件與囚禁 L、D',
    description:
      '#833 Alexia 巡迴 #829 -> #825 -> #821 -> #817 再返回 #833，回宮後囚禁 Laurie (#833 L) 與 Daniel (#833 D)。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2022-0721-tenison',
    year: 2022.55,
    dateLabel: '2022.7.21 (721事件)',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 832,
    title: '721事件｜鄭之逃亡',
    description: '#829 Tenison（鄭頑德）從 #833 逃亡並穿梭至 #832 洪港。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2022-09-stack-undarflow',
    year: 2022.7,
    dateLabel: '2022.9',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 818,
    title: 'Stack Undarflow 創立',
    description:
      '真 Undar 創立 Stack Undarflow 紀念 Mandy，結識新生 Arthur 與 Lewis；Pyrrhus 上 CSA 莊偷 InnoWing 實驗室權限。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-04-pyrrhus-moveon',
    year: 2023.24,
    dateLabel: '2023.4',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 818,
    title: 'Pyrrhus 決定留在 #818 不回家',
    description: 'Pyrrhus 在 #818 拍拖，決定 move on 不回 #828。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-06-ldr',
    year: 2023.46,
    dateLabel: '2023.6 – 7月',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 817,
    title: 'Ulfred 跨宇宙聯繫 Christine',
    description:
      'Ulfred 在 #818 跨宇宙聯繫到 #817 的 Christine，出於回家私利發展遠距離戀愛。（7月 #831 Abi 洗腦藥於 Charlize 試用成功。）',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-10-tenacious',
    year: 2023.78,
    dateLabel: '2023.10',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 818,
    title: 'CSA Tenacious 內閣成立',
    description:
      'Ulfred 與 Arthur 組內閣 CSA Tenacious，籌劃赴滑鐵盧大學研究「量子逆流」並於 2024.4 返 #828。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2023-1209-glisson',
    year: 2023.95,
    dateLabel: '2023.12.9 (12.11 U報)',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 818,
    title: 'Glisson 跳海案與 Phase 1.0 結束',
    description:
      'Glisson 偷拍機密給 Zepa 後，為尋海底能量手鍊跟蹤 Ulfred 至灣仔海濱跳海溺斃；Ulfred 被拘留、CSA 解散、Stack Undarflow Phase 1.0 結束。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2024-01-waterloo',
    year: 2024.06,
    dateLabel: '2024.1',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 818,
    title: '絕望分手與籌備 Phase 2.0',
    description:
      '無能量造機的 Ulfred 與 Christine 分手並赴加拿大滑鐵盧大學，同時與 Arthur、Lewis 籌備 Stack Undarflow Phase 2.0。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2024-0510-solar-storm',
    year: 2024.36,
    dateLabel: '2024.5.10',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 818,
    title: '太陽風暴奇蹟',
    description:
      '在加拿大 Kitchener 見證「20年來最強太陽風暴」，發現其可重新激活失去能量的量子，自此秘密收集能量一年。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2024-0803-detective',
    year: 2024.6,
    dateLabel: '2024.8.3',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 818,
    title: '《U記》偵探遊戲與 IG 公開身份',
    description:
      'Zepa 交出 Glisson 截圖迫使 Ulfred 承認來自 #828；他在 IG 公開跨宇宙身份並改社交名為「陳恩達 Ulfred」。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era5-2024-10-ww1-end',
    year: 2024.78,
    dateLabel: '2024.10',
    tags: ['第五紀元：竹篙灣頂包、身份替代與偵探遊戲'],
    universe: 831,
    title: 'WW1 結束：33R 擊敗男拔',
    description: '歷時 4 年 3 個月 WW1 結束，33R 擊敗歐陽西九男拔。',
    url: 'https://undarfly.netlify.app',
  },

  // 第六紀元
  {
    id: 'era6-2025-01-wk1',
    year: 2025.04,
    dateLabel: '2025.1',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    universe: 831,
    title: '紅港改名「黃港（WK1）」',
    description:
      '33R 聯同 31R 以 #833 科技攻陷 HKU 解散 HKUKC，紅港改名黃港（WK1），空手道團隊轉入大角咀地下化。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-02-tenison-reconnect',
    year: 2025.12,
    dateLabel: '2025.2 – 7月',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    universe: 832,
    title: 'Tenison 太陽風暴跨界聯繫與洗腦劑暗線',
    description:
      '#832 Tenison 率先利用太陽風暴聯繫 #829、#826、#821 及 #817 尋回 Christine 並得知回家方法。同時 #831 Lois 與 Anthony 被注射洗腦劑。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-0510-reunion',
    year: 2025.36,
    dateLabel: '2025.5.10 22:14',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    universe: 818,
    zoomtimeid: 'zt-2025-hyp',
    title: '儲滿一年能量重連 Christine',
    description:
      'Ulfred 儲滿一年太陽風暴能量接通 #817 的 Christine，驚悉 Tenison 已找到回家方法；Christine 與 Tenison 隨後赴 #833 籌備參選。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-0609-hypalexia',
    year: 2025.47,
    dateLabel: '2025.6.9 – 7月底',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    universe: 818,
    zoomtimeid: 'zt-2025-hyp',
    title: '組建特別莊 HYPalexia 參選 #833 初選',
    description:
      '海難 3.5 周年之日，Ulfred 決定組 HYPalexia（Stack Undarflow + UCM）；7月底 7人（橫跨 #829/#828/#821/#818）報名 #833 HKUCMA 初選。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-09-munsang-teacher',
    year: 2025.7,
    dateLabel: '2025.9',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    universe: 818,
    title: '入職民生書院任教',
    description:
      'Ulfred 入職民生書院教數學與 IT，口頭模仿 Undar 講「施比受更為有福」。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-10-prophecy',
    year: 2025.79,
    dateLabel: '2025.10.1 – 10.26',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    universe: 828,
    title: '《出軌的預言》',
    description:
      '平行線 Dawson（Ulfred 飾）在 #828 家宮因預言夢境驚醒，改掉遲到與叫錯名壞習慣，棄 LoL 送合照並把禮物改回 For Alexandra!，阻止悲劇。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-11-fired',
    year: 2025.85,
    dateLabel: '2025.11月初',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    universe: 818,
    title: '遭民生書院解僱並研究基督教',
    description:
      '民生書院發現 Ulfred 跨宇宙犯罪紀錄將其解僱；失業的他開始研究 Undar 的基督教信仰。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era6-2025-1225-cheap-grace',
    year: 2025.98,
    dateLabel: '2025.12.25',
    tags: ['第六紀元：太陽風暴重聯、初選案、預言與墮落起點'],
    universe: 818,
    title: '「廉價恩典」誤導與煙賭墮落',
    description:
      '聖誕節聽信教會「廉價恩典」教導以為犯罪必獲包庇，開始吸煙並再次沉迷賭博。',
    url: 'https://undarfly.netlify.app',
  },

  // 第七紀元
  {
    id: 'era7-2026-02-esquare',
    year: 2026.12,
    dateLabel: '2026.2',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    universe: 831,
    title: '空手道團隊進駐 ESquare 遭抹黑',
    description: '空手道團隊進駐 ESquare，遭 33R 於黃大評論區起底抹黑。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-03-singer-church',
    year: 2026.2,
    dateLabel: '2026.3',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    universe: 818,
    title: '香港辛格堂門徒訓練與戒煙',
    description:
      'Ulfred 往荃灣西「香港辛格堂」悔改奇蹟戒煙；向 Lewis 與 Sonny 傳福音，但教會遭抹黑導致兩人受壓離教。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-06-ww2',
    year: 2026.45,
    dateLabel: '2026.6',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    universe: 832,
    title: '《晨曦之戰2》（WW2）爆發',
    description:
      '#832 Stack Mandiflow 向 #833 CMA Dyslexia 宣戰（WW2），兩界狂開穿梭門令宇宙邊界失控模糊。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-08-art-school',
    year: 2026.66,
    dateLabel: '2026.8月底 (9月履新)',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    universe: 818,
    zoomtimeid: 'zt-2026-end',
    title: '獲聘西幻美算中學數學科教席',
    description: '朋友協助 Ulfred 獲聘港島西幻美算（美術）中學數學科教席，9 月履新。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-10-lewis-resentment',
    year: 2026.77,
    dateLabel: '2026.10 (10.26 #828 預言2)',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    universe: 818,
    zoomtimeid: 'zt-2026-end',
    title: '弟兄勸諫、Lewis 怨恨與《出軌的預言2》',
    description:
      '主內弟兄勸諫 Ulfred 熱誠被冰封遭反駁；離教的 Lewis 極度怨恨 Ulfred。同月 10.26 為 #828《出軌的預言 2》時間線。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-11-poisoning',
    year: 2026.87,
    dateLabel: '2026.11月初 – 11.11',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    universe: 818,
    zoomtimeid: 'zt-2026-end',
    title: 'Lewis 毒殺陰謀與課室掌摑案',
    description:
      'Lewis 寄出假死訊與混入劇毒的白粉；Ulfred 崩潰服食後於 11.9 掌摑學生 Gary，11.11 被捕送院驗出器官衰竭僅餘個半月命。',
    url: 'https://undarfly.netlify.app',
  },
  {
    id: 'era7-2026-11-apology',
    year: 2026.91,
    dateLabel: '2026.11.18 – 11.30',
    tags: ['第七紀元：毒殺、宇宙對撞、投海與「Battleworld」誕生'],
    universe: 818,
    zoomtimeid: 'zt-2026-end',
    title: '改列企圖謀殺與《道歉聲明》絕筆',
    description:
      '11.19《U報》報導改列「企圖謀殺」撤控；Ulfred 向 Gary 一家道歉後搬往大美督，11.30 發佈《行詐騙的基督徒》道歉聲明絕筆。',
    url: 'https://undarfly.netlify.app',
  },
];

// ===========================================================================
// 3. Derived Flat Exports (consumed by MultiverseTimeline & Arrow)
// ===========================================================================
export const TIMELINE_EVENTS = [
  ...SINGLE_EVENTS,
  ...GROUP_EVENTS.flatMap((group) => group.events),
];

export const TIMELINE_ARROWS = GROUP_EVENTS.flatMap((group) => group.arrows);

export const ZOOM_TIMES = GROUP_EVENTS.reduce((acc, group) => {
  if (group.zoom) {
    acc[group.zoom.id] = group.zoom;
  }
  return acc;
}, {});

// Include any standalone ZoomTime references if attached directly to SINGLE_EVENTS
SINGLE_EVENTS.forEach((evt) => {
  if (evt.zoom instanceof ZoomTime) {
    ZOOM_TIMES[evt.zoom.id] = evt.zoom;
  }
});
