// The CN guide has chapter links and a talent viewer, not an import file.
// Keep it in the searchable library without changing the research snapshot.
export const ice = {
  id: 'ICE-CN',
  name: '战术家 · 佣兵冰喷',
  job: '战术家',
  group: '开荒攻略',
  version: { patch: '1.0', realm: '国服' },
  grade: 'guide',
  tags: ['开荒'],
  hard: [],
  soft: [],
  extra: [
    '佣兵冰弩',
    '冰弩开荒',
    '冰喷开荒',
    '冰噴',
    'Mercenary',
    'Tactician',
    'Permafrost Bolts',
    'Fragmentation Rounds',
  ],
  core: ['永冻弩箭', '碎裂弹药', '碎片回收', '冰冻印记'],
  logic: '永冻弩箭先冻结，切碎裂弹药炸冰。第三章补碎片回收，减少装填空档。',
  controls: '两种弹药交替，首领战补寒霜爆和冰冻印记。',
  map: '先冻住一群怪，再切碎裂弹药炸冰。进异界后按清图和首领切换辅助。',
  boss: '先挂印记，冻住后切碎裂弹药。冰消失就切回永冻。',
  fail: '弩伤太低会冻不住。元素集中别装在永冻弩箭上。',
  adapt: '每章核对换弩、辅助宝石和天赋，再看异界三档。',
  current: {
    season: '国服 1.0',
    state: '开荒指南',
    place: '六章剧情 → 初进异界 → 92 级参考',
    type: '分章攻略与天赋盘',
    branches: 0,
    why: '以原站国服开荒攻略和战术家角色快照为依据。',
    game: '佣兵开局，升华战术家。',
    equip: '战弩优先物理或冰霜点伤，防具补生命与抗性。',
    lack: '可看网页天赋与技能。本路线没有配套导入档，也没有高亢奋或巅峰王实测。',
  },
};

const campaign = 'mercenary-ice-crossbow.html';
const maps = 'mercenary-ice-crossbow-endgame.html';
const chapters = [
  ['第一章', '凑齐两种弹药', '先永冻，再碎裂。首领前补寒霜爆。'],
  ['第二章', '检查战弩', '约 16 级比较伤害。难冻的首领先挂冰冻印记。'],
  ['第三章', '开启碎片回收', '留 30 精魂。消耗冻结后立刻装填，趁机连射。'],
  ['第四章', '更新主链辅助', '先补两颗主技能，再升级霜咬和快速攻击。'],
  ['第五章', '排查卡关原因', '冻不住就补冰伤。冻住炸不动就查碎裂等级和辅助。'],
  ['第六章', '准备异界防具', '保留主链。先补足生命和抗性，再换伤害装。'],
];
const checkpoints = [
  [59, '刚进异界', '62 级可先对照 59 级的 78 个普通点。'],
  [80, '稳定推图', '核对 103 个普通点，补深度冻结和驾驭元素。'],
  [92, '两套武器组', '查看共用点和两套武器组的分配，再看升华。'],
];

export function firstStage(rows) {
  return rows?.find((row) => row.files.length && /^(第一章|1[–—-]\d+ 级)/.test(row.label));
}

export function starterCard(star, compare) {
  return (
    '<article class="buildtile ice-tile" id="ice-crossbow-bd">' +
    '<div class="tilemeta"><span class="stamp">开荒攻略<i></i>国服 1.0</span>' +
    star(ice) +
    '</div>' +
    '<h2><a href="#home/ICE-CN">佣兵冰喷 · 战术家</a></h2>' +
    '<div class="ice-flow"><span>永冻弩箭</span><i>→</i><span>碎裂弹药</span></div>' +
    '<div class="tiletext"><strong>从第一章到初进异界</strong><p>每章该换的弩、宝石和天赋。通关后接 59、80、92 级配置。</p></div>' +
    '<div class="ice-jumps"><a href="' +
    campaign +
    '#act-1">第一章</a><a href="' +
    campaign +
    '#maps">初入异界</a><a href="' +
    maps +
    '#talents">天赋盘</a></div>' +
    '<div class="tilefoot"><a class="detailgo" href="#home/ICE-CN">按阶段查看 →</a>' +
    compare(ice) +
    '</div></article>'
  );
}

export function iceDetail(app, star, toggle) {
  const card = (url, badge, title, note) =>
    '<a class="ice-step" href="' +
    url +
    '"><span>' +
    badge +
    '<i aria-hidden="true">↗</i></span><strong>' +
    title +
    '</strong><small>' +
    note +
    '</small></a>';
  app.innerHTML =
    '<div class="barline topback"><a href="#home">← 返回 BD 库</a><div class="flow">' +
    star(ice) +
    '</div></div>' +
    '<div id="watchMessage" role="status" class="wNotice"></div>' +
    '<section class="ice-lead"><div><div class="overline">国服 1.0　/　佣兵 → 战术家</div>' +
    '<h1>冰喷开荒</h1><p>永冻弩箭冻住敌人，换碎裂弹药炸冰。冻结消失后切回来。</p>' +
    '<div class="flow"><a class="btn primary" href="' +
    campaign +
    '#act-1">从第一章开始 →</a>' +
    '<a href="' +
    campaign +
    '#shop-regex">商店正则</a><a href="' +
    maps +
    '#level62">刚到 62 级</a></div></div>' +
    '<div class="ice-tactic"><b>打王时</b><p>先放寒霜爆和冰冻印记，再切换两种弹药。元素集中只给碎裂弹药，留住永冻弩箭的冻结能力。</p></div></section>' +
    '<section class="ice-chapters"><h2>选你正在玩的章节</h2><p>每章都能切换清图和首领配石，天赋盘会跟着章节切换。</p>' +
    '<div class="ice-grid">' +
    chapters.map(([label, title, note], i) => card(campaign + '#act-' + (i + 1), label, title, note)).join('') +
    '</div>' +
    '<p class="muted">第五、六章按原攻略过渡建议整理。天赋点数以已完成的任务为准。</p></section>' +
    '<section class="ice-chapters"><h2>剧情通关后</h2><p>先检查能否稳定冻结，再买弩、补抗和调整天赋。以下等级来自同一位战术家的公开角色快照。</p>' +
    '<div class="ice-grid">' +
    checkpoints
      .map(([lv, title, note]) => card(maps + '?level=' + lv + '#talents', lv + ' 级天赋', title, note))
      .join('') +
    '</div>' +
    '<div class="ice-more"><a href="' +
    campaign +
    '#maps">初进异界配石</a><a href="' +
    campaign +
    '#gear-affixes">买装词缀</a><a href="' +
    campaign +
    '#gear-crafting">底子与精华</a>' +
    '<a href="' +
    maps +
    '#gems">技能与孔位</a><a href="' +
    maps +
    '#gear">装备与符文</a><a href="' +
    maps +
    '#jewels">珠宝</a></div></section>' +
    '<div class="bottomline"><span>' +
    ice.current.lack +
    '</span><a href="' +
    maps +
    '#sources-title">查看角色来源 ↗</a></div>';
  const parent = app.querySelector('.topback .flow');
  parent.onclick = () => {
    toggle(ice.id);
    parent.innerHTML = star(ice);
    parent.querySelector('button').focus({ preventScroll: true });
  };
}
