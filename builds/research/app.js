import { attachRelease } from './releases.js?v=26.3';
import { ice, firstStage, starterCard, iceDetail } from './leveling.js?v=25.1';

const $ = (id) => document.getElementById(id);
const app = $('main');

let updatedFiles = new Map();
async function read(part) {
  const route = part.startsWith('builds/') ? updatedFiles.get(part.slice(7)) : null;
  const response = await fetch(route || 'research/data/' + part + '.json?v=25.1', { credentials: 'same-origin' });
  if (!response.ok) throw new Error('数据读取失败 ' + response.status);
  return response.json();
}

function showError(label, retry) {
  app.removeAttribute('aria-busy');
  app.innerHTML =
    '<section class="opening"><h1>' +
    label +
    '</h1><p>请检查连接后重试。也可以直接打开冰喷攻略或配装合集。</p>' +
    '<div class="flow"><button id="bd-retry" class="primary">重新加载</button><a href="#home">BD 库</a>' +
    '<a href="mercenary-ice-crossbow.html">冰喷开荒</a><a href="research/downloads/loadouts.zip?v=25.1" download>配装合集</a></div></section>';
  $('bd-retry').onclick = retry;
}

function localUrl(url) {
  return /^第[一二三四五六七八九十]+阶段\//.test(url) ? 'research/evidence/' + url : url;
}

async function start() {
  try {
    const data = await read('catalog');
    if (!data?.watch?.profiles?.length) throw new Error('构筑目录不完整');
    updatedFiles = await attachRelease(data);
    await setup(data);
  } catch (error) {
    console.error(error);
    showError('构筑目录暂时无法读取', () => location.reload());
  }
}
start();

function setup(data) {
  const F = (x) => Math.round(x).toLocaleString('zh-CN'),
    G = (x) => Number(x).toFixed(2),
    pc = (x) => Number(x * 100).toFixed(1) + '%';
  const esc = (z) =>
    String(z ?? '').replace(
      /[&<>"']/g,
      (t) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[t],
    );
  const token = (t, v = '') => '<span class="token ' + v + '">' + esc(t) + '</span>',
    link = (url, t, cls = '') => '<a class="' + cls + '" href="' + esc(localUrl(url)) + '">' + esc(t) + '</a>',
    tb = (head, rows, cls = '') =>
      '<div class="scroll"><table class="' +
      cls +
      '"><thead><tr>' +
      head.map((q) => '<th>' + esc(q) + '</th>').join('') +
      '</tr></thead><tbody>' +
      rows
        .map(
          (row) =>
            '<tr>' + row.map((q, i) => (i ? '<td>' + q + '</td>' : '<th>' + q + '</th>')).join('') + '</tr>',
        )
        .join('') +
      '</tbody></table></div>';
  const chiplist = (items) => '<div class="tagline">' + items.map((v) => token(v)).join('') + '</div>',
    defs = (rows) =>
      '<dl class="def">' + rows.map(([a, b]) => '<dt>' + a + '</dt><dd>' + b + '</dd>').join('') + '</dl>',
    head = (a, t, d) =>
      '<div class="sectionhead"><div class="eyebrow">' + a + '</div><h1>' + t + '</h1><p>' + d + '</p></div>';
  const h2 = (title, sub = '') => '<div class="sectiontitle"><h2>' + title + '</h2>' + sub + '</div>',
    metric = (a, b, d) =>
      '<div class="metric"><div class="small">' +
      a +
      '</div><div class="stat">' +
      b +
      '</div><small>' +
      d +
      '</small></div>';
  const card = (no, t, sub, inside, open = false) =>
    '<details class="record" ' +
    (open ? 'open' : '') +
    '><summary><span class="num">' +
    no +
    '</span><div><div class="titleWithBadge routeTop">' +
    t +
    '</div><span class="subline">' +
    sub +
    '</span></div></summary><div class="inside">' +
    inside +
    '</div></details>';
  function download(name, text, mime = 'text/plain') {
    const uri = URL.createObjectURL(new Blob([text], { type: mime + ';charset=utf-8' })),
      a = document.createElement('a');
    a.href = uri;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(uri), 3000);
  }
  function options(d, now = '') {
    return Object.entries(d)
      .map(
        ([k, v]) =>
          '<option value="' +
          esc(k) +
          '" ' +
          (String(k) === String(now) ? 'selected' : '') +
          '>' +
          esc(v) +
          '</option>',
      )
      .join('');
  }
  const bear = '第十六阶段/武器大师自走地震熊.html';
  const skillNames = { hammer: '跃击泰坦', staff: '霹雳闪武僧', disc: '电弧门徒' },
    ids = { hammer: '02', staff: '05', disc: '08' };
  const view = {
    query: '',
    source: 'any',
    lane: '',
    start: '',
    owner: '',
    asc: '',
    restricted: false,
    nokill: false,
    limit: 10,
    kit: 'hammer',
    tier: 'base',
    book: '',
    team: 'A',
    people: '6',
    res: '-50',
    mode: 'all',
    enemy: 'unique',
    uptime: 80,
    ret: 10,
  };
  // All state lives in this browser. Only user-created notes and choices are persisted, never research data.
  const W = data.watch,
    Wdelta = data.change,
    Wcases = data.variants,
    Ws = data.probes,
    Wpairs = data.discover;
  const wStore = 'poe2.builds.watch.v1',
    wActions = ['待核', '保留候选', '需要换件', '需要复算', '停用原法', '新想法'];
  const wFilters = ['开荒', '200', '王战', '低操作', '辅助', '原档', '自研', '历史'];
  const wTags = {
    开荒: '开荒',
    200: '200 亢奋线索',
    王战: '王战线索',
    低操作: '低操作',
    辅助: '辅助与终结',
    原档: '有档可查',
    自研: '自研原型',
    历史: '历史与反例',
  };
  const w = {
    q: '',
    group: '',
    job: '',
    tag: '',
    choice: [],
    page: '',
    item: '',
    action: 'new',
    news: '',
    ver: '',
    gearText: '',
    gearSlot: '',
    onlyFav: false,
    selection: 'trials',
    pairFilter: 'clean',
  };
  let wWarning = '',
    wLocal = { schema: 1, notes: [], favorites: [], decisions: [] };
  const wBlank = (z) => '<div class="wEmpty">' + esc(z) + '</div>',
    wButton = (a, n, pressed = false) =>
      '<button type="button" data-key="' +
      esc(a) +
      '" aria-pressed="' +
      String(pressed) +
      '">' +
      esc(n) +
      '</button>';
  const wNorm = (x) =>
    String(x ?? '')
      .normalize('NFKC')
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  const wTerm = (t, x) => {
    const n = wNorm(x);
    if (!n) return false;
    let start = 0;
    while (start < t.length) {
      let k = t.indexOf(n, start);
      if (k < 0) return false;
      if (
        !(/[a-z0-9]/.test(n[0]) && /[a-z0-9]/.test(t[k - 1] || '')) &&
        !(/[a-z0-9]/.test(n.at(-1)) && /[a-z0-9]/.test(t[k + n.length] || ''))
      )
        return true;
      start = k + 1;
    }
    return false;
  };
  const wClip = (x) => String(x || '').trim(),
    wRemote = (u) => {
      if (!/^https:\/\//i.test(u)) return false;
      try {
        const a = new URL(u);
        return a.protocol === 'https:' && a.hostname && !a.username && !a.password;
      } catch {
        return false;
      }
    };
  const wRef = (u, n) =>
    wRemote(u)
      ? '<a target="_blank" rel="noreferrer noopener" href="' + esc(u) + '">' + esc(n || sourceName(u)) + ' ↗</a>'
      : '';
  const wComp = (k) => W.components[k]?.cn || W.components[k]?.name || k;
  const wBadge = (a, warm = false) => '<span class="wTag' + (warm ? ' amber' : '') + '">' + esc(a) + '</span>';
  function wRead(raw) {
    const t = JSON.parse(raw),
      err = () => {
        throw Error('文件格式不符。请选择从本页导出的个人记录 JSON。');
      };
    if (
      !t ||
      t.schema !== 1 ||
      ![t.notes, t.favorites, t.decisions].every(Array.isArray) ||
      t.notes.length > 300 ||
      t.favorites.length > 500 ||
      t.decisions.length > 3000
    )
      err();
    const seen = new Set(),
      notes = t.notes.map((x) => {
        if (!x || typeof x.id !== 'string' || !/^me_[a-z0-9-]{8,52}$/.test(x.id) || seen.has(x.id)) err();
        seen.add(x.id);
        let r = { id: x.id };
        for (let a of [
          'name',
          'job',
          'version',
          'driver',
          'source',
          'why',
          'risk',
          'boss',
          'map',
          'action',
          'tags',
          'date',
        ]) {
          if (
            typeof x[a] !== 'string' ||
            x[a].length > (['name', 'job', 'version', 'date'].includes(a) ? 110 : 800)
          )
            err();
          r[a] = x[a].trim();
        }
        if (
          !r.name ||
          !r.driver ||
          !r.version ||
          (r.source && !wRemote(r.source)) ||
          r.tags
            .split(' ')
            .filter(Boolean)
            .some((k) => !wFilters.includes(k))
        )
          err();
        return r;
      });
    const valid = new Set([ice.id, ...W.profiles.map((p) => p.id), ...seen]);
    if (t.favorites.some((k) => !valid.has(k))) err();
    const decisions = t.decisions.map((x) => {
      if (
        !x ||
        !valid.has(x.id) ||
        typeof x.version !== 'string' ||
        !x.version.trim() ||
        x.version.length > 100 ||
        !wActions.includes(x.action) ||
        typeof x.note !== 'string' ||
        x.note.length > 500
      )
        err();
      return { id: x.id, version: x.version.trim(), action: x.action, note: x.note };
    });
    return { schema: 1, notes, favorites: [...new Set(t.favorites)], decisions };
  }
  try {
    const raw = localStorage.getItem(wStore);
    if (raw) wLocal = wRead(raw);
  } catch {
    wWarning = '浏览器未能读取已有记录。当前仅保留在本页，请使用导出备份。';
  }
  function wMessage(s = '') {
    const el = $('watchMessage');
    if (el) el.textContent = [wWarning, s].filter(Boolean).join(' ');
  }
  function wSave(next, msg) {
    const valid = wRead(JSON.stringify(next));
    wLocal = valid;
    try {
      if (!wWarning) localStorage.setItem(wStore, JSON.stringify(wLocal));
    } catch {
      wWarning = '浏览器不允许本地保存，请在关页前导出个人记录。';
    }
    wMessage(msg);
    return true;
  }
  function wAll() {
    const more = wLocal.notes.map((x) => ({
      id: x.id,
      family: x.id,
      group: '个人记录',
      name: x.name,
      job: x.job || '待补职业',
      grade: 'manual',
      label: '个人线索',
      dated: x.date,
      version: { patch: x.version, realm: '自记' },
      core: x.driver
        .split(/[，、,；;\n]/)
        .map((t) => t.trim())
        .filter(Boolean),
      refs: x.source ? [x.source] : [],
      logic: x.why || x.driver,
      fail: x.risk || '待确认核心失效条件。',
      map: x.map || '待补清图证据。',
      boss: x.boss || '待补无小怪单王证据。',
      adapt: x.action || '待设计可替代部分。',
      test: '补一份同版本档案，分别测清图和王房。',
      tags: x.tags.split(' ').filter(Boolean),
      extra: [],
      hard: [],
      soft: [],
      topics: [],
      editions: [],
      controls: '详见个人记录。',
      mine: true,
    }));
    return [...more, ice, ...W.profiles];
  }
  const wFind = (id) => wAll().find((x) => x.id === id),
    wProfile = (id, title) => link('#home/' + encodeURIComponent(id), title || wFind(id)?.name || id);
  function wJoin(ids) {
    return '<span class="wLinks">' + ids.map((k) => wProfile(k)).join('') + '</span>';
  }
  function wHead(top, name, desc, nums) {
    return (
      '<section class="wHead"><div><div class="eyebrow">' +
      esc(top) +
      '</div><h1>' +
      esc(name) +
      '</h1><p>' +
      esc(desc) +
      '</p></div><div class="wStats">' +
      nums.map(([n, t]) => '<div><strong>' + esc(n) + '</strong><small>' + esc(t) + '</small></div>').join('') +
      '</div></section>'
    );
  }
  function wRow(title, tags, sub, body, open = false, id = '') {
    return (
      '<details class="wItem"' +
      (open ? ' open' : '') +
      (id ? ' data-record="' + esc(id) + '"' : '') +
      '><summary><div><div class="wTitle">' +
      title +
      '</div><div class="wBadge">' +
      tags +
      '</div></div><div class="wMain">' +
      sub +
      '</div></summary><div class="wBody">' +
      body +
      '</div></details>'
    );
  }
  function wMore(title, body, open = false) {
    return (
      '<details class="wTools"' +
      (open ? ' open' : '') +
      '><summary>' +
      esc(title) +
      '</summary>' +
      body +
      '</details>'
    );
  }
  const wDates = (p) =>
    [
      p.version.realm === '未注明' ? '服区待核' : p.version.realm,
      p.version.patch,
      p.dated && p.dated !== '未注明' ? p.dated : '',
    ]
      .filter(Boolean)
      .join(' · ');
  const wSources = (refs) =>
    '<div class="wLinks">' +
    [...new Set(refs)]
      .filter(wRemote)
      .map((q, i) => wRef(q, i + 1 + ' ' + sourceName(q)))
      .join('') +
    '</div>';
  function wPersonalForm(x) {
    const fields = [
      ['name', 'BD 名称 *', '例如，追猎者毒弓', 95],
      ['job', '职业或升华', '待确认可以留空', 80],
      ['version', '服区与版本 *', '如国际 PC 1.0。未注明请写未知', 100],
      ['source', '公开来源', 'https://…', 790],
      ['driver', '关键部件 *', '用逗号隔开，便于下次查找', 700],
      ['why', '为什么想留', '核心机制或值得学的地方', 700],
      ['map', '清图记录', '地图、难度、人数和证据', 750],
      ['boss', '打王记录', '目标和是否有小怪', 750],
      ['risk', '哪里会失效', '依赖的数值、装备和条件', 700],
      ['action', '下季先试什么', '替代装备或验证方法', 700],
    ];
    return (
      '<form class="wForm" id="noteForm"><h3>' +
      (x ? '更新个人记录' : '记一条构筑') +
      '</h3><div class="wCols">' +
      fields
        .map(
          ([id, l, ph, n]) =>
            '<label>' +
            esc(l) +
            '<input type="' +
            (id === 'source' ? 'url' : 'text') +
            '" name="' +
            id +
            '" value="' +
            esc(x?.[id] || '') +
            '" maxlength="' +
            n +
            '" placeholder="' +
            esc(ph) +
            '" ' +
            (l.endsWith('*') ? 'required' : '') +
            '></label>',
        )
        .join('') +
      '</div><div class="flow">' +
      wFilters
        .filter((k, i) => i < 6 || x?.tags.split(' ').includes(k))
        .map(
          (k) =>
            '<label style="display:inline-flex;align-items:center;gap:5px;flex-direction:row"><input type="checkbox" name="tags" value="' +
            k +
            '" ' +
            (x?.tags.split(' ').includes(k) ? 'checked' : '') +
            '>' +
            esc(wTags[k]) +
            '</label>',
        )
        .join('') +
      '</div><div class="actions"><button class="btn primary" type="submit">保存个人记录</button><button type="button" id="cancelNote">取消</button><small>只保存在当前浏览器。换设备、改文件路径或清理缓存前，请导出备份。</small></div><div id="noteErr" role="alert" class="wNotice"></div></form>'
    );
  }
  function wEdit(x = null) {
    $('noteMaker').innerHTML = wPersonalForm(x);
    const form = $('noteForm');
    $('cancelNote').onclick = () => {
      $('noteMaker').innerHTML = '';
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const entries = new FormData(form),
        obj = Object.fromEntries(entries);
      obj.tags = entries.getAll('tags').join(' ');
      obj.date = new Date().toLocaleDateString('sv-SE');
      obj.id =
        x?.id || 'me_' + Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(36)).join('-');
      if (obj.source && !wRemote(obj.source)) {
        $('noteErr').textContent = '来源请用不含账号密码的 HTTPS 公开链接。';
        return;
      }
      try {
        wSave({ ...wLocal, notes: [obj, ...wLocal.notes.filter((z) => z.id !== obj.id)] }, '');
        cleanState();
        if (location.hash === '#home/' + obj.id) route();
        else location.hash = 'home/' + obj.id;
      } catch (err) {
        $('noteErr').textContent = '请填写名称、版本和关键部件，检查来源。每份备份最多 300 条个人记录。';
      }
    };
    form.scrollIntoView({ block: 'start' });
    form.elements.namedItem('name').focus({ preventScroll: true });
  }
  const wActionsCN = { new: '新增', reworked: '重做', rebalanced: '平衡', pending: '待核名', all: '全部已匹配' };
  const wGearCN = {
    Armour: '护甲',
    Amulets: '护身符',
    Belts: '腰带',
    'Body Armours': '胸甲',
    Boots: '鞋',
    Bows: '弓',
    Bucklers: '小圆盾',
    Charms: '护符',
    'Crest Shields': '纹章盾',
    Crossbows: '弩',
    Daggers: '匕首',
    Foci: '法器',
    Gloves: '手套',
    Helmets: '头盔',
    Jewels: '宝钻',
    'Life Flasks': '生命药剂',
    'Mana Flasks': '魔力药剂',
    'One Hand Maces': '单手锤',
    'One Hand Swords': '单手剑',
    Quarterstaves: '长杖',
    Quivers: '箭袋',
    Relics: '圣物',
    Rings: '戒指',
    Sceptres: '权杖',
    Spears: '长矛',
    Staves: '法杖',
    Tablet: '碑牌',
    Talismans: '魔符',
    Targes: '轻盾',
    'Tower Shields': '塔盾',
    'Two Hand Maces': '双手锤',
    'Two Hand Swords': '双手剑',
    Wands: '魔杖',
  };
  function wItemLinks(x) {
    const ideas = Ws.cards.filter((y) => y.gear.includes(x.ref));
    const related = Wpairs.rows.filter((r) => r.parts.some((v) => v.ref === x.ref));
    const source =
      wRef(x.source, '物品原文') + '　' + wRef('https://pathofexile2.com/community/post/683', '1.0 公告');
    const signals = x.signals.map((t) => W.signals[t]);
    return (
      defs([
        ['原文', esc(x.name) + ' · ' + esc(x.base) + '<pre>' + esc(x.body) + '</pre>'],
        ['已用或关联', wJoin(x.used) || '档案中没有直接绑定'],
        ['可以联想', wJoin(x.pairs.map((t) => t.id)) || '暂未发现对应的需求。'],
        [
          '先问什么',
          signals.map((s) => esc(s.question)).join('<br>') || '先核是不是新机制，再查装备槽和效果归属。',
        ],
        [
          '相关实验',
          [
            ...ideas.map((t) => link('#ideas/test/' + t.id, esc(t.title))),
            ...(related.length ? [link('#ideas/pair/' + x.ref, '相关联动 ' + related.length + ' 组')] : []),
          ].join('<br>') || '未安排拆测',
        ],
        ['来源', source],
      ]) +
      '<div class="wTips">初筛考虑词条和已登记的武器方向。仍须核实装备能否同时使用、角色归属和触发条件。</div>'
    );
  }
  function items(path = []) {
    const only = path[1] === 'for' && wFind(path[2]) ? path[2] : '',
      item = path[1] === 'view' ? path[2] : '';
    if (only || item) {
      w.action = 'all';
      w.item = '';
    }
    const a = W.stats.gear.actions;
    app.innerHTML =
      wHead(
        '装备与机制　 /　1.0 公告',
        '哪些装备能带来新玩法？',
        '本季公告有 183 个不同名称，164 件已对上公开目录，19 个名称待核。分类有交叉。真正的下季新增要以届时公告为准。',
        [
          [a.new.mapped + ' / ' + a.new.total, '新增已匹配'],
          [a.reworked.mapped + ' / ' + a.reworked.total, '重做已匹配'],
          [a.rebalanced.mapped + ' / ' + a.rebalanced.total, '平衡已匹配'],
        ],
      ) +
      '<div class="wAct"><article><small>新装备　/　先看资源</small><h3>奇术引弦 × 闪电弓</h3><p>直接换装缺 85 精魂。只关永恒狂怒可保留两项防御，增伤还待验证。</p>' +
      link('#ideas/test/arrow', '查看 6 组对照 →') +
      '</article><article><small>跨装备　/　先看顺序</small><h3>破甲后还能算满血吗？</h3><p>用以死为荣配欧罗的贡品，尝试让已掉血的敌人继续满足点燃条件。</p>' +
      link('#ideas/pair/The_Honoured_Dead', '看关联和冲突 →') +
      '</article><article><small>重做　/　先看来源</small><h3>装备授予风暴和冰泉</h3><p>伯纳巴斯与罪罚拖绳都新增了技能。旧物与新物要分开查。</p>' +
      link('#season/history', '对照旧版词条 →') +
      '</article></div>' +
      '<div class="wPanel"><div class="wBar"><input id="gearInput" value="' +
      esc(w.item) +
      '" aria-label="检索传奇" type="search" placeholder="查装备名、词条、部位或机制"><button id="gearClear">全部装备</button></div><div class="wTab" id="gearTabs"></div>' +
      '</div>' +
      '<div id="gearCount" class="wPath" role="status"></div><div class="wList" id="gearRows"></div>';
    let related = only,
      exact = item;
    function redraw() {
      const words = terms(wNorm(w.item)),
        base = w.action === 'pending' ? W.pending : W.gear;
      let rows = base.filter((x) => {
        if (exact) return x.ref === exact;
        if (w.action === 'pending')
          return !related && words.every((q) => wNorm(x.name + ' ' + wActionsCN[x.action]).includes(q));
        if (w.action !== 'all' && !x.actions.includes(w.action)) return false;
        if (
          related &&
          !(
            x.used.includes(related) ||
            x.pairs.some((p) => p.id === related) ||
            Ws.cards.some((p) => p.ids.includes(related) && p.gear.includes(x.ref))
          )
        )
          return false;
        const txt = wNorm(
          [
            x.cn,
            x.name,
            x.body,
            x.category,
            x.base,
            x.ref,
            wGearCN[x.category],
            ...x.signals.map((k) => W.signals[k].label),
          ].join(' '),
        );
        return words.every((q) => txt.includes(q));
      });
      if (related) rows.sort((a, b) => Number(b.used.includes(related)) - Number(a.used.includes(related)));
      $('gearTabs').innerHTML = Object.entries(wActionsCN)
        .map(([k, z]) =>
          wButton(
            k,
            z + ' ' + (k === 'pending' ? W.pending.length : k === 'all' ? W.gear.length : a[k].mapped),
            w.action === k,
          ),
        )
        .join('');
      $('gearCount').innerHTML =
        '<span>' +
        (related ? wProfile(related) + '　相关装备 · ' : '') +
        rows.length +
        ' 条</span><span>点击查原文、已用方案和试验条件</span>';
      $('gearRows').innerHTML =
        rows
          .map((x) =>
            x.why
              ? wRow(
                  esc(x.name),
                  wBadge(wActionsCN[x.action] + ' · 待核', true),
                  esc(x.why),
                  wRef(x.source, '公告原文') + '　请核名称、基底和获取方式。',
                )
              : wRow(
                  esc(x.cn) + '　<span class="wSmall">' + esc(x.name) + '</span>',
                  wBadge(wGearCN[x.category] || x.category) +
                    wBadge(x.actions.map((k) => wActionsCN[k]).join(' / '), true) +
                    (x.used.length ? wBadge('已关联 ' + x.used.length + ' 条') : ''),
                  esc(x.signals.map((k) => W.signals[k].label).join(' · ') || '查看原文，核对新增条件') +
                    (x.pairs.length ? '　<span class="wSmall">' + x.pairs.length + ' 个联想</span>' : ''),
                  wItemLinks(x),
                  !!exact || rows.length === 1,
                  x.ref,
                ),
          )
          .join('') || wBlank('当前条件没有命中。可以改查英文名、清空分类，或查看待核目录。');
    }
    $('gearInput').oninput = (e) => {
      w.item = e.target.value;
      exact = '';
      redraw();
    };
    $('gearTabs').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      w.action = b.dataset.key;
      exact = '';
      if (w.action === 'pending') related = '';
      redraw();
    };
    $('gearClear').onclick = () => {
      related = exact = w.item = $('gearInput').value = '';
      w.action = 'all';
      redraw();
    };
    redraw();
  }
  function wNewGear() {
    const src = wNorm(w.gearText);
    if (!src) {
      $('newEffects').innerHTML = wBlank('先填入一条新装备效果。');
      return;
    }
    const signals = Object.entries(W.signals).filter(
      ([k, x]) =>
        x.any.some((terms) => terms.every((t) => wTerm(src, t))) ||
        wTerm(src, x.label) ||
        x.cn.some((t) => wTerm(src, t)),
    );
    $('newEffects').innerHTML = signals.length
      ? '<div class="wTips">只做文字联想。输入不会成为新赛季事实，也不会写入内置档案。</div><div class="wList">' +
        signals
          .map(([key, x]) => {
            const allowed = W.weaponCandidates[w.gearSlot];
            const rows = W.profiles.filter(
              (p) =>
                p.fit.includes(key) &&
                (!allowed || allowed.includes(p.id)) &&
                (key !== 'trigger' || signals.length === 1),
            );
            return wRow(
              esc(x.label),
              wBadge(rows.length + ' 个参考分支'),
              esc(x.question),
              wJoin(rows.map((p) => p.id)) +
                '<div class="actions">' +
                link('#lab', '到机制库查条件', 'btn') +
                '</div>',
              true,
            );
          })
          .join('') +
        '</div>'
      : wBlank('还没有对应的机制。请保留原文，并在机制库或补丁页按具体技能检索。');
  }

  function moreGear() {
    app.insertAdjacentHTML(
      'beforeend',
      wMore(
        '另试一条装备词缀，找可能受益的 BD',
        '<label>武器或副手类型<select id="gearSlot">' +
          options(
            {
              '': '未指定部位',
              ...Object.fromEntries(Object.keys(W.weaponCandidates).map((k) => [k, wGearCN[k] || k])),
            },
            w.gearSlot,
          ) +
          '</select></label><label class="wPad">中英文效果<textarea id="gearText"  placeholder="例如，大法师的增益也作用于攻击" maxlength="6000">' +
          esc(w.gearText) +
          '</textarea></label><div class="actions"><button id="runGear">匹配研究方向</button><button id="clearGearText">清空</button></div><div id="newEffects" class="wPad"></div>',
        !!w.gearText,
      ),
    );
    $('gearSlot').onchange = (e) => {
      w.gearSlot = e.target.value;
      if (w.gearText) wNewGear();
    };
    $('gearText').oninput = (e) => {
      w.gearText = e.target.value;
      $('newEffects').innerHTML = '';
    };
    $('runGear').onclick = wNewGear;
    $('clearGearText').onclick = () => {
      w.gearSlot = $('gearSlot').value = '';
      w.gearText = $('gearText').value = '';
      $('newEffects').innerHTML = '';
    };
    if (w.gearText) wNewGear();
  }
  function wResearch(path) {
    const m = path[1] || 'route',
      id = path[2] || '';
    const tabs = '';
    if (m === 'route' || !['test', 'pair'].includes(m)) {
      ideas();
      app.insertAdjacentHTML('afterbegin', tabs);
      if (id && /^\d+$/.test(id)) {
        const list = Array.from(app.querySelectorAll('.record'));
        list.forEach((q, i) => (q.open = i + 1 === Number(id)));
        requestAnimationFrame(() => list[Number(id) - 1]?.scrollIntoView({ block: 'start' }));
      }
      return;
    }
    if (m === 'test') {
      const word = (s) => (s == null ? '—' : Number(s).toLocaleString('zh-CN'));
      const table = (x) =>
        tb(
          ['对照条件', '技能等级', '单段均伤', '剩余精魂', '生命', '护盾', '魔耗', '血耗', '火 / 冰 / 电 / 混'],
          x.cases.map((t) => [
            esc(t.name + (t.reject.length ? ' · 未装入' : t.warnings.length ? ' · 有警告' : '')),
            t.reject.length ? '—' : esc(t.level),
            ...t.values.slice(0, 6).map(word),
            t.values.slice(6).map(word).join(' / '),
          ]),
        );
      app.innerHTML =
        tabs +
        wHead(
          '本地 PoB　 /　单段对照',
          '换掉一件，代价在哪里？',
          '对照同一套基础人物。巅峰模板等级 82，默认距离 20，单项改动另标。带警告的结果只用于排错。',
          [
            [Ws.tests, '组条件'],
            [Ws.runs, '次正反复算'],
            [0, '实战场次'],
          ],
        ) +
        '<div class="wList">' +
        Ws.cards
          .map((x) =>
            wRow(
              esc(x.title),
              wBadge(x.kind, true),
              esc(x.conclusion),
              defs([
                ['观察', esc(x.why)],
                ['怎么复核', esc(x.test)],
                ['不能推出', esc(x.block)],
                ['下一次实验', esc(x.follow)],
                ['参考方向', wJoin(x.ids)],
                ...(x.gear.length
                  ? [
                      [
                        '相关装备',
                        x.gear
                          .map((k) => link('#items/view/' + k, esc(W.gear.find((t) => t.ref === k)?.cn || k)))
                          .join(' '),
                      ],
                    ]
                  : []),
              ]) +
                table(x) +
                '<div class="wSmall wPad">单段均伤是模拟器对所选技能段的单次平均数，未乘发数、重叠或覆盖率。跨角色不可用此列排名。新换装用模型中档词缀测试，未核价格和实物。</div>' +
                (x.id === 'potion'
                  ? '<div class="wFoot">' +
                    wRef('https://poe2db.tw/us/Explosive_Concoction', '每次基础充能') +
                    wRef('https://pobb.in/FeygvMXOcozZ', '作者档案') +
                    '</div>'
                  : ''),
              !!id && id === x.id,
              x.id,
            ),
          )
          .join('') +
        '</div>' +
        '<div class="wFoot">' +
        link('第二十二阶段/结果/拆测.json', '60 组原始数据 ↗') +
        link('#bench', '早期三套原型的局部读数 →') +
        '</div>';
      if (id)
        requestAnimationFrame(() =>
          Array.from(document.querySelectorAll('[data-record]'))
            .find((n) => n.dataset.record === id)
            ?.scrollIntoView({ block: 'start' }),
        );
      return;
    }
    const excluded = Wpairs.rows.filter((x) =>
      ['副手冲突', '双手冲突', '同槽冲突', '箭袋冲突'].includes(x.status),
    ).length;
    app.innerHTML =
      tabs +
      wHead(
        '从物品词条找搭配　 /　冻结后再对照',
        '两件装备能否接上？',
        '检索没有读取作者成品和排行榜。规则由已知机制整理，不能据此宣称首创。每一条都要确认前置条件、效果归属和实际收益。',
        [
          [Wpairs.n, '普通传奇'],
          [Wpairs.rows.length, '组待核搭配'],
          [excluded, '组基础冲突'],
        ],
      ) +
      '<div class="wAct"><article><small>先测第一步</small><h3>破甲 → 满血判定 → 点燃</h3><p>敌人掉血后再破甲，用欧罗的贡品测试下一击是否仍必点燃。再试爆裂蔓延。武器没有物理伤，需单查破甲来源。</p>' +
      link('#ideas/pair/The_Honoured_Dead', '查看满血判定 →') +
      '</article><article><small>清图与单王分开</small><h3>移动耗尸 → 药剂充能</h3><p>涉灵的降解若算本人消费，荒途可能回充。先核归属和药剂上限，再去空王房测试缺尸。</p>' +
      link('#ideas/pair/Corpsewade', '查看耗尸搭配 →') +
      '</article><article><small>同槽反例</small><h3>侍从复活与弓箭</h3><p>棘刺冰雹需要弓与箭袋，死神之手是权杖。同组不能直接共用，换组后保留效果也待查。</p>' +
      link('#ideas/pair/Spinehail', '查看箭袋冲突 →') +
      '</article></div>' +
      '<div class="wPanel"><div class="wBar"><input type="search" id="pairQ" aria-label="筛选装备组合" placeholder="输入装备名或事件"><button id="pairReset">全部搭配</button></div><div class="wTab" id="pairTab"></div></div><div class="wPath" id="pairCount"></div><div class="wList" id="pairList"></div><div class="wFoot">' +
      link('第二十二阶段/结果/装备联想.json', '全部搭配和规则证据 ↗') +
      '</div>';
    let filter = id ? 'all' : 'clean',
      needle = id;
    function draw() {
      const tokens = terms(wNorm($('pairQ').value));
      const rows = Wpairs.rows.filter(
        (r) =>
          (!needle || r.parts.some((t) => t.ref === needle)) &&
          tokens.every((t) => wNorm(JSON.stringify(r)).includes(t)) &&
          (filter === 'all' ||
            (filter === 'clean' && r.status === '未见基础槽冲突') ||
            (filter === 'bad' && ['副手冲突', '双手冲突', '同槽冲突', '箭袋冲突'].includes(r.status)) ||
            (filter === 'three' && r.parts.length === 3) ||
            (filter === 'dual' && r.status.includes('双持'))),
      );
      $('pairTab').innerHTML = Object.entries({
        clean: '未见基础冲突',
        three: '三件联动',
        bad: '槽位冲突',
        dual: '须核双持',
        all: '全部',
      })
        .map(([k, n]) => wButton(k, n, filter === k))
        .join('');
      $('pairCount').textContent =
        (needle ? '限定 ' + needle + ' · ' : '') +
        rows.length +
        ' 组。通过基础槽位检查后，技能和属性要求仍需复核。';
      $('pairList').innerHTML =
        rows
          .map((r) =>
            wRow(
              esc(r.parts.map((x) => x.cn || x.name).join(' → ')),
              wBadge(r.status, r.status !== '未见基础槽冲突'),
              esc([...new Set(r.events.map((x) => x.event))].join(' · ')),
              r.events
                .map((e) =>
                  defs([
                    ['来源词条', esc(e.produces)],
                    ['需要条件', esc(e.requires)],
                    ['先测', esc(e.check)],
                  ]),
                )
                .join('<div class="wSplit"></div>') +
                '<div class="wFoot">' +
                r.parts.map((t) => wRef(t.source, t.cn + ' · ' + (wGearCN[t.category] || t.category))).join('') +
                '</div>',
            ),
          )
          .join('') || wBlank('没有对应的搭配。');
    }
    $('pairQ').oninput = () => {
      needle = '';
      draw();
    };
    $('pairTab').onclick = (e) => {
      const b = e.target.closest('button');
      if (b) {
        filter = b.dataset.key;
        draw();
      }
    };
    $('pairReset').onclick = () => {
      $('pairQ').value = needle = '';
      filter = 'all';
      draw();
    };
    draw();
    moreGear();
  }

  function ideas() {
    app.innerHTML =
      head(
        '原创发现　 /　早期 10 条筛选结果',
        '先看机会，再找反例',
        '三条做成了配装原型。其余保留为可检验的方向和对照。搜索没有输入作者成品、榜单或价格，研究者已知部分思路。独立生成不等于全网首创。',
      ) +
      '<div class="panel"><div class="flexline"><div><h3>优先做哪一步</h3><p class="short">想直接试人物看前三条。想找新机制，先测第 4 条侍从造柱，再测第 5 条代理漩涡。两条都要先证明效果归谁。</p></div>' +
      link('#research', '查看原型和配装', 'btn') +
      '</div></div><div class="list sub">' +
      data.laboratory
        .map((v, i) =>
          card(
            String(i + 1).padStart(2, '0'),
            esc(v.title) + ' ' + token(v.verdict, i < 3 ? 'go' : 'maybe'),
            esc(v.owner + '　·　' + v.role + '　·　' + v.lane),
            defs([
              ['联动顺序', esc(v.chain)],
              ['实际搭法', esc(v.design)],
              ['已有依据', esc(v.check)],
              ['公平替代', esc(v.reverse)],
              ['何时失效', esc(v.gate)],
              ['证据边界', esc(v.proof)],
              ['下一次试验', esc(v.action)],
            ]) +
              '<div class="actions">' +
              (v.kit ? link('#kits/' + v.kit + '/base', '查看 ' + ids[v.kit] + ' 号档', 'btn primary') : '') +
              link('#lab/' + v.id, '查原始路径　' + v.id, 'btn') +
              '</div>',
            i === 0,
          ),
        )
        .join('') +
      '</div><div class="actions">' +
      link('第十八阶段/结果/十条候选.json', '全部候选数据 ↗') +
      link('第十八阶段/结果/侍从试验.json', '侍从反例 ↗') +
      '</div>';
  }
  const sourceName = (x) => {
    if (!x.startsWith('https://')) return x.split('/').at(-1).split('.')[0];
    let a = new URL(x),
      map = {
        'www.bilibili.com': '哔哩哔哩',
        'www.youtube.com': 'YouTube',
        'www.sina.cn': '官微转载',
        'www.kdocs.cn': '作者文档',
        'docs.qq.com': '腾讯文档',
        'poe.ninja': 'PoB 分享',
        'poe2db.tw': 'PoE2DB',
        'mobalytics.gg': 'Mobalytics',
        'www.caimogu.cc': '踩蘑菇',
        'kami-labs.fr': 'Kami Labs',
      };
    return map[a.hostname] || a.hostname;
  };
  const terms = (q) =>
    q
      .toLowerCase()
      .trim()
      .split(/[\s+＋,，\/]+/)
      .filter(Boolean);
  function books() {
    app.innerHTML =
      head(
        '学习库　 /　按机制检索',
        '12 份学习笔记',
        '保留作者的原说法，另列本地能核实的部分。相近分支不重复充当通关证据。点击条目看单王门槛、迁移办法和原始来源。',
      ) +
      '<div class="panel"><div class="searchline"><input type="search" id="publicFind" placeholder="输入玩法、角色或机制" aria-label="检索公开样本" value="' +
      esc(view.book) +
      '"><button id="bookReset">全部</button></div><div id="bookchips" class="flow sub">' +
      ['侍从', '龙卷', '双解放', '日蚀', '剔骨', '苦涩', '地震熊', '历史']
        .map((t) => '<button class="pill">' + t + '</button>')
        .join('') +
      '</div></div><div class="totals" id="bookCount" role="status"></div><div class="list" id="bookResults"></div>';
    function show() {
      const t = terms(view.book),
        rows = data.public.filter((x) => t.every((k) => JSON.stringify(x).toLowerCase().includes(k)));
      $('bookCount').textContent =
        '找到 ' + rows.length + ' 套 · ' + new Set(rows.map((x) => x.family)).size + ' 类来源';
      $('bookResults').innerHTML =
        rows
          .map((x, i) =>
            card(
              String(data.public.indexOf(x) + 1).padStart(2, '0'),
              esc(x.name) +
                ' ' +
                token(
                  { author: '作者自述', archive: '旧版资料', guide: '公开指南' }[x.grade],
                  x.grade === 'archive' ? 'maybe' : '',
                ),
              esc(x.proof),
              chiplist(x.core) +
                '<div class="sub">' +
                defs([
                  ['操作', esc(x.controls)],
                  ['清图', esc(x.map)],
                  ['无小怪单王', esc(x.boss)],
                  ['装备和成本', esc(x.cost)],
                  ['可学的机制', esc(x.reason)],
                  ['主要风险', esc(x.risk)],
                  ['最小对照', esc(x.test)],
                  ['迁移方向', esc(x.borrow)],
                ]) +
                '</div><div class="flow sub">' +
                x.refs.map((r, i) => link(r, i + 1 + ' · ' + sourceName(r) + ' ↗', 'btn pill')).join('') +
                '</div><div class="actions">' +
                (x.id === 'BEAR17' ? link(bear, '地震熊复核页', 'btn primary') : '') +
                link('#lab/' + encodeURIComponent(x.core[0].split('（')[0]), '查第一项机制', 'btn') +
                '</div>',
              rows.length === 1,
            ),
          )
          .join('') || '<p class="empty">没有匹配的样本。试试单独查“侍从”或“触发”。</p>';
    }
    $('publicFind').oninput = (e) => {
      view.book = e.target.value;
      show();
    };
    $('bookReset').onclick = () => {
      $('publicFind').value = view.book = '';
      show();
    };
    $('bookchips').onclick = (e) => {
      if (e.target.matches('button')) {
        $('publicFind').value = view.book = e.target.textContent;
        show();
      }
    };
    show();
  }
  const kinds = {
    active: '主动技能',
    support: '辅助宝石',
    asc_node: '升华天赋',
    passive: '普通天赋',
    unique: '传奇装备',
    socket: '镶嵌物',
    jewel_mod: '宝钻词缀',
    affix: '装备词缀',
    effect: '附属技能',
    item: '装备授予',
  };
  const actors = { s: '本人', a: '队友', p: '代理' },
    ress = {
      glory: '荣耀',
      rage: '怒火',
      mana: '魔力',
      life: '生命',
      frenzy: '狂怒球',
      power: '暴击球',
      endurance: '耐力球',
      energy: '能量',
      darkness: '黑暗',
      minion: '召唤物',
      strength: '力量',
      dexterity: '敏捷',
      intelligence: '智慧',
      combo: '连击',
    };
  const labelstate = (s) =>
      s
        .split('→')
        .map((x) => ress[x] || x)
        .join(' → '),
    T = (i) => pool.terms[i],
    pick = (key, opts, txt) =>
      '<label>' + txt + '<select id="' + key + '">' + options(opts, view[key]) + '</select></label>';
  const knownEffects = {
    Volcanic_Steps: '火山步（先祖移动重击）',
    Crater: '陨坑',
    Charged_Shockwave: '充能冲击波',
    Fiery_Death: '炽灭',
  };
  let pool, nodeText;
  function prepareSearch(records) {
    pool = records;
    for (const v of pool.items)
      if (v[3] === 'effect' && v[0] === v[1]) v[0] = knownEffects[v[1].replaceAll(' ', '_')] || v[0];
    nodeText = pool.items.map((v) => [...v.slice(0, 6), v[7], kinds[v[3]]].join(' ').toLowerCase());
  }
  let hay = null;
  function lab() {
    const routes = pool.records;
    const names = [
      '补给循环',
      '资源转换',
      '事件触发',
      '多段命中',
      '击杀传播',
      '数值放大',
      '特殊规则',
      '代理输出',
      '多人联动',
      '装备触发',
    ];
    app.innerHTML =
      head(
        '机制库　 /　先核来源',
        '查一条联动怎么成立',
        '用空格组合多个关键词，支持中英文、节点和路径编号。技能、装备、升华选项分栏显示。只有结构线索，不能据此认定游戏中可以持续触发。',
      ) +
      '<div class="panel"><div class="searchline"><input id="query" type="search" placeholder="输入技能、装备、触发条件或路径编号" aria-label="搜索路径" value="' +
      esc(view.query) +
      '"><button id="resetLab">重置</button></div>' +
      '<div class="flow sub" id="prompts">' +
      [
        '先祖战吼 陨坑',
        '侍从 尖刺战吼 震地战吼',
        '大漠之沙',
        '共鸣 霹雳闪',
        '黑暗之蚀',
        '大法师',
        '灾厄行者',
        '元素解放',
      ]
        .map((w) => '<button class="pill">' + w + '</button>')
        .join('') +
      '</div>' +
      '<div class="filterbar">' +
      pick('lane', { '': '全部方向', ...Object.fromEntries(names.map((v) => [v, v])) }, '方向') +
      pick('start', { '': '全部起点', ...Object.fromEntries(Object.entries(kinds).slice(0, 8)) }, '起点') +
      pick('owner', { '': '全部角色', ...actors }, '动作参与者') +
      pick('asc', { '': '不限升华', ...Object.fromEntries(pool.asc.map((n) => [n, n])) }, '本人升华可兼容') +
      '<label class="check"><input id="nokill" type="checkbox" ' +
      (view.nokill ? 'checked' : '') +
      '>排除已知击杀和尸体依赖</label><label class="check"><input id="restricted" type="checkbox" ' +
      (view.restricted ? 'checked' : '') +
      '>同时看受限项</label></div></div>' +
      '<div id="poolCount" class="totals" role="status"></div><div class="tabs" id="poolSort"></div><div id="grantHead"></div><div class="list" id="poolResults"></div><div class="actions"><button id="moreLab">再看 12 条</button><button id="exportLab">导出当前筛选 JSON ↓</button></div><div class="rail note">常规筛选排除 630 条受限或特殊路径。另有 27 个升华授予选项，单独核查，不算普通路径。不依赖击杀只说明文案中没有已识别的前置，单王、冷却、动作成本、命中次数与其他触发条件仍需验证。输入越短，匹配范围越广。</div>';
    let filtered, opts, display, timer;
    function match() {
      const test = terms(view.query),
        reg = routes.filter((r, i) => {
          if (
            (view.lane && T(r[1]) !== view.lane) ||
            (view.start && pool.items[r[2][0]][3] !== view.start) ||
            (view.owner && !r[3].includes(view.owner)) ||
            (view.asc && T(r[9]) && T(r[9]) !== view.asc) ||
            (view.nokill && !T(r[5]).includes('待验'))
          )
            return false;
          if (!test.length) return true;
          return test.every((q) => hay[i].includes(q));
        });
      filtered = reg.filter((r) => view.restricted || !T(r[10]));
      opts = pool.choices.filter(
        (o) =>
          !view.lane &&
          (!view.start || view.start === 'asc_node') &&
          (!view.owner || view.owner === 's') &&
          (!view.asc || view.asc === o.asc) &&
          test.every((t) => JSON.stringify(o).toLowerCase().includes(t)),
      );
      const gear = filtered.filter((r) => r[11]),
        main = filtered.filter((r) => !r[11]);
      if (
        (view.source === 'gear' && !gear.length) ||
        (view.source === 'main' && !main.length) ||
        (view.source === 'choices' && !opts.length)
      )
        view.source = 'any';
      $('poolCount').innerHTML =
        '<b>机制路径 ' +
        F(main.length) +
        '　装备 ' +
        F(gear.length) +
        '　升华选项 ' +
        opts.length +
        '</b><span class="small">另有 ' +
        F(reg.length - filtered.length) +
        ' 条因分支受限隐藏</span>';
      $('poolSort').innerHTML = Object.entries({
        any: '所有来源',
        main: '机制路径 ' + F(main.length),
        gear: '装备触发 ' + F(gear.length),
        choices: '升华授予 ' + opts.length,
      })
        .map(
          ([k, t]) =>
            '<button data-show="' +
            k +
            '" aria-pressed="' +
            (view.source === k) +
            '" ' +
            ((k === 'main' && !main.length) || (k === 'gear' && !gear.length) || (k === 'choices' && !opts.length)
              ? 'disabled'
              : '') +
            '>' +
            t +
            '</button>',
        )
        .join('');
      display =
        view.source === 'gear'
          ? gear
          : view.source === 'main'
            ? main
            : view.source === 'choices'
              ? []
              : [...gear.slice(0, 4), ...main.slice(0, 6), ...gear.slice(4), ...main.slice(6)];
      const choices = ['any', 'choices'].includes(view.source) ? opts : [];
      $('grantHead').innerHTML = choices.length
        ? '<div class="panel sub"><div class="flexline"><h3>可选升华授予</h3>' +
          token('需要单独选中', 'maybe') +
          '</div><p class="note">这里只有来源，单王和击杀条件另核。一个父节点的并列选项不可全开。</p>' +
          choices
            .slice(0, view.source === 'choices' ? 30 : 2)
            .map(
              (v) =>
                '<div class="poolrow"><b>' +
                esc(v.aliases[0] || v.skill) +
                '</b>　' +
                esc(v.asc) +
                ' · ' +
                esc(v.node_cn || v.node_name) +
                ' → ' +
                esc(v.branch) +
                '<p class="mono">' +
                esc(v.node) +
                ' / effectId ' +
                esc(v.effect_id) +
                ' / ' +
                esc(v.effect || '待确认') +
                '</p><p>' +
                esc(v.description || '查原始升华说明') +
                '</p><p class="note">' +
                (v.match === 'tree_and_gem'
                  ? '已核对当前树与宝石映射，原档还要核实实际选项。'
                  : '只查到分支效果，不把同名宝石当作此技能。') +
                '</p></div>',
            )
            .join('') +
          (choices.length > 2 && view.source !== 'choices'
            ? '<button class="pill" id="seeChoices">查看全部升华选项</button>'
            : '') +
          '</div><div class="sub"></div>'
        : '';
      if ($('seeChoices'))
        $('seeChoices').onclick = () => {
          view.source = 'choices';
          match();
        };
      render();
    }
    function render() {
      $('poolResults').innerHTML =
        display
          .slice(0, view.limit)
          .map((r, i) => {
            const item = r[11] === 1,
              parts = r[2].map((k) => pool.items[k]),
              path = parts.map((v) => esc(v[0])).join(' → ');
            const title =
              token(T(r[1]), item ? 'maybe' : 'go') +
              (r[0] === 'eb26e657bd5122c220ee' ? token('作者档有对应组件', 'go') : '') +
              (T(r[10]) ? token('受限', 'maybe') : '') +
              '<span class="wrap">' +
              path +
              '</span>';
            const sub = [
              T(r[9]) || '升华另配',
              T(r[5]),
              labelstate(T(r[8])) ? '消耗 ' + labelstate(T(r[8])) : '',
              item ? '查词缀触发' : '',
            ]
              .filter(Boolean)
              .map(esc)
              .join('　·　');
            return card(
              String(i + 1).padStart(2, '0'),
              title,
              sub,
              defs([
                ['原始编号', '<code>' + esc(r[0]) + '</code>'],
                ['关系', esc(T(r[12]) || T(r[4]))],
                [
                  '分工',
                  r[3]
                    .split('')
                    .map((c, j) => actors[c] + ' · ' + esc(parts[j][0]))
                    .join(' → '),
                ],
                ['何时推翻', esc(T(r[7]))],
                ['还要核对', esc(T(r[6]))],
                ...(T(r[10]) ? [['特殊条件', '另行核实这些天赋或升华　' + esc(T(r[10]))]] : []),
              ]) +
                '<div class="rail">' +
                parts
                  .map(
                    (v) =>
                      '<div class="poolrow">' +
                      token(kinds[v[3]] || v[3]) +
                      '　<b>' +
                      esc(v[0]) +
                      '</b>　<span class="small">' +
                      esc(v[1]) +
                      '</span><p class="mono">' +
                      esc(v[2] + ' ' + v[5]) +
                      '</p>' +
                      (v[7] ? '<p>武器　' + esc(v[7]) + '</p>' : '') +
                      '<p>' +
                      esc(v[6]) +
                      '</p></div>',
                  )
                  .join('') +
                '</div><div class="actions"><button data-saveid="' +
                r[0] +
                '" class="pill">取这条 JSON ↓</button><a href="#lab/' +
                r[0] +
                '">固定查询链接</a></div>',
              display.length === 1,
            );
          })
          .join('') ||
        (!$('grantHead').textContent
          ? '<div class="empty">没有命中。先删掉一个条件，再查装备、授予来源或同义词。无结果不能证明机制不存在。</div>'
          : '');
      $('moreLab').hidden = display.length <= view.limit;
      $('exportLab').disabled = !display.length && !$('grantHead').textContent;
    }
    function pack(rows, choices) {
      const items = rows.map((r) => ({
        id: r[0],
        lane: T(r[1]),
        parts: r[2].map((j, i) => {
          let v = pool.items[j];
          return {
            label: v[0],
            name: v[1],
            id: v[2],
            kind: v[3],
            effect: v[5],
            condition: v[6],
            weapon: v[7],
            actor: actors[r[3][i]],
          };
        }),
        state: T(r[4]),
        boss: T(r[5]),
        risk: T(r[6]),
        fail_if: T(r[7]),
        cost: T(r[8]),
        ascendancy: T(r[9]),
        restricted: T(r[10]),
        source: r[11] ? 'gear' : 'main',
        relationship: T(r[12]),
        grade: 'hypothesis',
      }));
      download(
        '机制检索-' + (items.length === 1 ? items[0].id : '结果') + '.json',
        JSON.stringify(
          { scope: data.scope, query: view.query, choices, paths: items, game_proven: false },
          null,
          2,
        ),
        'application/json',
      );
    }
    if (!hay)
      hay = routes.map((r) =>
        [r[0], T(r[1]), T(r[4]), labelstate(T(r[4])), T(r[9]), ...r[2].map((k) => nodeText[k])]
          .join(' ')
          .toLowerCase(),
      );
    function reset(text) {
      view.query = $('query').value = text;
      for (const key of ['start', 'lane', 'asc', 'owner']) view[key] = $(key).value = '';
      view.restricted = $('restricted').checked = view.nokill = $('nokill').checked = false;
      view.source = 'any';
      view.limit = 10;
      match();
    }
    $('query').oninput = (e) => {
      view.query = e.target.value;
      view.limit = 10;
      view.source = 'any';
      clearTimeout(timer);
      timer = setTimeout(() => {
        if ($('poolCount')) match();
      }, 110);
    };
    $('prompts').onclick = (e) => {
      if (e.target.matches('button')) reset(e.target.textContent);
    };
    $('resetLab').onclick = () => reset('');
    for (const k of ['owner', 'start', 'asc', 'lane', 'nokill', 'restricted'])
      $(k).onchange = (e) => {
        view[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        view.limit = 10;
        view.source = 'any';
        match();
      };
    $('poolSort').onclick = (e) => {
      if (e.target.dataset.show) {
        view.source = e.target.dataset.show;
        view.limit = 10;
        match();
      }
    };
    $('moreLab').onclick = () => {
      view.limit += 12;
      render();
    };
    $('poolResults').onclick = (e) => {
      if (e.target.dataset.saveid)
        pack(
          display.filter((r) => r[0] === e.target.dataset.saveid),
          [],
        );
    };
    $('exportLab').onclick = () => pack(display, ['any', 'choices'].includes(view.source) ? opts : []);
    match();
  }
  function compare() {
    app.innerHTML =
      head(
        '清图和打王　/　旧版模拟记录',
        '同一目标，换招能省多少时间？',
        '统一清空队伍和临时开关，补相同的固定剧情奖励。等级、主武器、身价与命中方式仍不同。下表只比较每条路径的局部读数，不能据此给整套 BD 排名。',
      ) +
      '<div class="panel">' +
      tb(
        ['角色 / 伤害段', '等级', '可用生命', '能量护盾', '剩余精魂', '巅峰单次', '高难单次', '物理承伤'],
        data.examples.map((x) =>
          x.map((val, i) =>
            i === 0 ? esc(val) : i === 4 && val < 0 ? '<span class="warn">' + F(val) + '</span>' : F(val),
          ),
        ),
        'numtable',
      ) +
      '<p class="note sub">“巅峰”和“高难”分别用 PoB 的 Pinnacle 和 Uber 模板。数字不包括真正施放频率、击杀时间或通关判定。触发型档案保留异常，只能用作排错。' +
      link('第二十阶段/结果/场景对照.json', '83 组对照 ↗') +
      '</p></div>' +
      h2('三个能拿去试的取舍') +
      '<div class="three">' +
      [
        [
          '泰坦 · 范围还是伤害',
          '波段基准 17.04 万，宽范围替代约 15.64 万。范围集中只要比宽版少打中约 8.2% 就会失去优势。先试移动王。',
          '换掉效能 II 可到约 20.37 万。持续满速 60 秒，模型有约 5.9 秒在等蓝。',
        ],
        [
          '祈求者 · 追球是否值得',
          '按 65% 动作时间，30 秒只算首段。连续霹雳闪约 1.40 万/秒。插入幽寒打三段却没有球，约 1.27 万。',
          '每个完整循环若有一发一球投射物确实命中，替代一次近战约 1.58 万。近战和投射物没有重复记账。',
        ],
        [
          '门徒 · 要不要绕路捡灌注',
          '同一窗口纯电弧约 1.87 万/秒。穿插漩涡却捡不到灌注，降到约 1.75 万。捡到时约 1.87 万。',
          '没有把漩涡本身的伤害和曝露计入。额外绕路可能得不偿失，优先看顺手拾取和安全站位。',
        ],
      ]
        .map(
          (q) =>
            '<div class="panel"><h3>' +
            q[0] +
            '</h3><p class="short">' +
            q[1] +
            '</p><p class="note">' +
            q[2] +
            '</p></div>',
        )
        .join('') +
      '</div>' +
      h2('公开档为什么没有直接相加') +
      '<div class="panel">' +
      defs([
        [
          '地震熊',
          '锤上移除触发词缀，手填陨坑仍显示约 8,972。删掉手填组，原词缀又不能在本版引擎里单独还原完整触发。横冲直撞还受武器识别影响。',
        ],
        [
          '大狂风',
          '卸腰带后雷风暴单次不变。两枚风暴降抗戒指与消耗点燃触发未完整解析。没有贴王时间，无法从命中间隔推整套伤害。',
        ],
        [
          '双解放',
          '95 级原码清理后精魂差 11，护符多开一格。手填冰泉在摘腰带后仍显示。元技能开关、复活和药剂的真实循环需另证。',
        ],
        [
          '旧 113',
          '第十二阶段 99 级独立双箭档。瓦斯爆炸单次很高，但火鞋引爆是否连续和额外投射物命中仍未验证。装备、等级都不等价，不能宣布新原型超越它。',
        ],
      ]) +
      '<div class="actions">' +
      link('第二十阶段/结果/动作账.json', '逐次技能与魔力账 ↗', 'btn') +
      link('第十七阶段/结果/双解放与龙卷对照.json', '触发分段 ↗', 'btn') +
      link('#public', '查公开来源', 'btn') +
      '</div></div><div class="strip orange">三套原型都可以作为低操作对照，尚未证明胜过公开强者。要比较毕业上限，还缺同价挂牌、相同地图和无补给单王的连续录像。</div>';
  }
  function team() {
    const P = data.team;
    app.innerHTML =
      head(
        '单人、双人和一拖五　 /　场景试算',
        '多四名跟车，打王会慢多少？',
        '先用单人同强度作为基准。六人只算一名主输出、一名有效辅助、四名不打怪也不加增益的跟车。用实际吃到辅助效果的命中占比估算，队员在地图里不等于全程覆盖。',
      ) +
      '<div class="split"><div class="panel stack" id="inputs">' +
      pick('team', Object.fromEntries(Object.entries(P.actors).map(([k, v]) => [k, v.label])), '观察伤害段') +
      '<div class="two">' +
      pick('people', { 1: '单人', 2: '双人', 6: '六人 · 一拖五' }, '同区人数') +
      pick('enemy', { normal: '普通怪', magic: '魔法怪', rare: '稀有怪', unique: '传奇怪 / Boss' }, '目标') +
      '</div>' +
      pick('mode', { lightning: '只改电抗 · 试作甲', all: '三抗同改 · 最低抗生效假设' }, '辅助情景') +
      pick('res', { 0: '0%', '-50': '−50%', '-100': '−100%', '-200': '−200%（极端对照）' }, '覆盖时目标抗性') +
      '<label class="field">降抗有效命中占比 <output class="amount" id="upOut"></output><input type="range" min="0" max="100" value="' +
      view.uptime +
      '" id="uptime"></label>' +
      '<label class="field">亢奋下假设伤害保留 <output class="amount" id="retOut"></output><input type="range" min="1" max="100" value="' +
      view.ret +
      '" id="ret"></label><div class="small">保留值只影响与非亢奋场景的比较。没有查到 200 亢奋的统一精确减伤公式。</div></div>' +
      '<div class="panel" id="estimate" aria-live="polite"></div></div><div id="teamRoster"></div>' +
      h2('跑图验收，先保留失败局') +
      '<div class="two equal"><div class="panel"><h3>同一地图跑三轮对照</h3><ol class="short"><li>单人开图，记录亢奋标识、地图词缀、两波怪和最慢精英。打王另记目标可攻击时间与整场用时。</li><li>同一辅助加入。分别测贴近、离开、再贴近。记录真正吃到降抗的命中数，别把失联时间抹掉。</li><li>双人稳定后再加入四名跟车。四人不得补增益或输出，记录最后一击归属、死亡和整理时间。</li></ol><div class="actions">' +
      link('第二十一阶段/数据/单人和组队实测空表.csv', '全场景空表 ↓', 'btn') +
      link('第二十一阶段/数据/队伍及指纹.csv', '队伍编号与指纹 ↓', 'btn') +
      '</div></div>' +
      '<div class="panel"><h3>以后要验证的难度</h3>' +
      tb(
        ['档位', '需要的证据'],
        [
          ['C', '单人稳定 T15'],
          ['B', '单人高密度 T16 和常规巅峰'],
          ['A', '单人 100 亢奋和高难巅峰'],
          ['S', '单人 200 亢奋，清图和打王都通过'],
          ['SS', '200 亢奋，双人或三人高效打宝'],
          ['SSS', '200 亢奋，一主力、一辅助、四跟车'],
        ],
      ) +
      '<p class="small sub">净收入只计已变现减成本，再除以进图、整理与等待总时长。未售估值单列。目前没有可核验的本轮逐图记录。</p></div></div>' +
      '<div class="rail note">组队生命采用' +
      link('https://www.poe2wiki.net/wiki/Party', '社区组队表') +
      '与' +
      link('https://supercuteguild.com/poe2/party-play/', '交叉资料') +
      '，未当成实测。' +
      link('https://www.poe2wiki.net/wiki/Deliriousness', '亢奋') +
      '和韧性并非同一数值。抗性变化使用巅峰模板的单段对照，移到其他怪物只是假设同倍率，不代表常驻或整套伤害。' +
      link('第二十一阶段/结果/压力明细.csv', '4,680 条敏感性情景 ↓') +
      '</div>';
    function draw() {
      const q = P.actors[view.team],
        group = Number(view.people),
        isSolo = group === 1,
        life = 1 + (group - 1) * P.growth[view.enemy],
        rate = q.rates[view.mode][view.res],
        u = isSolo ? 0 : Number(view.uptime) / 100,
        k = 1 + (rate - 1) * u,
        ratio = life / k,
        base = ratio / (Number(view.ret) / 100),
        need = rate > 1 ? (life - 1) / (rate - 1) : Infinity;
      for (const a of ['mode', 'res', 'uptime']) $(a).disabled = isSolo;
      $('upOut').textContent = isSolo ? '单人不计辅助' : view.uptime + '%';
      $('retOut').textContent = view.ret + '% · 假设';
      const label = isSolo
        ? '单人基准'
        : Math.abs(ratio - 1) < 0.001
          ? '这一段刚好追平'
          : ratio > 1
            ? '这一段仍慢于单人'
            : '这一段有时间余量';
      const statement = isSolo
        ? '单人不计任何队友增益。下方的亢奋压力只是伤害保留假设。'
        : need > 1.00001
          ? '即使全程覆盖，这项单独增益也追不平新增生命。'
          : '想追平单人，至少 ' + pc(need) + ' 的有效命中需要吃到辅助。';
      const note = {
        B: '只改电抗不会增强这组陨坑。横冲直撞的拉其塔之流还会在被增助时反转抗性，需要拆开处理。',
        A: '电弧吃电抗变化，攻击战旗不直接增强法术。实际跑图还要扣掉走位和护盾破后的资源压力。',
        H: '大地震击带野性残暴 II，降元素抗性对这一段没有收益。实战另测战旗、破甲与存活。',
        F: '这里只看无球近战。投射物是另一段，能不能冻住、每次能打中几发都要实测。',
        G: '只用雷风暴单次。模型没有还原连续触发，不能把两枚风暴戒指默认再叠到负抗上。',
        P: '只看冰泉脉冲。法杖和辅助的两种解放没有合并，原档精魂警示仍未解除。',
      }[view.team];
      $('estimate').innerHTML =
        '<div class="eyebrow">同为 200 亢奋 · 相对单人的用时</div><div class="big">' +
        G(ratio) +
        ' ×</div><p>假如单人打这段需要 10 秒，当前假设约需 <strong>' +
        G(ratio * 10) +
        ' 秒</strong>。只算出手时间，未计跑图和转阶段。</p><h3 class="sub">' +
        label +
        '</h3><p>' +
        statement +
        '</p><div class="rail">' +
        [
          ['怪物生命', life],
          ['有效伤害', k],
        ]
          .map(
            ([n, v], i) =>
              '<div class="mixLegend">' +
              n +
              '<b>' +
              G(v) +
              ' ×</b></div><div class="bar ' +
              (i ? '' : 'amber') +
              '"><i style="width:' +
              (100 * v) / Math.max(6, k, life) +
              '%"></i></div>',
          )
          .join('') +
        '</div><div class="two sub">' +
        metric(
          '单次基础 → 情景均值',
          F(q.base) + ' → ' + F(k * q.base),
          isSolo ? '没有计入辅助' : '覆盖时单次为原先的 ' + G(rate) + ' 倍',
        ) +
        metric('相对单人非亢奋', G(base) + ' ×', '假设保留 ' + view.ret + '% 伤害') +
        '</div><div class="strip orange">' +
        note +
        '</div><p class="note">按当前估算，怪物生命 × ' +
        G(life) +
        '，伤害 × ' +
        G(k) +
        '。同强度相对时间为生命倍数除以伤害倍数。对无亢奋的时间还要再除以保留比例。没有计入额外火伤、战旗、诅咒、密度变化或死亡。</p>';
      const o = data.book.find((t) => t.id === view.team + view.people);
      if (o) {
        $('teamRoster').innerHTML =
          h2(o.name, token('分工预案，未实测', 'maybe')) +
          '<div class="panel">' +
          defs([
            ['P1 主输出', esc(o.slots[0].acts)],
            ['P2 辅助', esc(o.slots[1].job + '。' + o.slots[1].acts)],
            ...(group === 6 ? [['P3 至 P6', '只跟车。不计输出、光环、诅咒或其他增益。']] : []),
            ['失败条件', esc(o.failure)],
            [
              '记录口径',
              '主输出保留击杀，混合归属分开记录。编号 <code>' +
                o.id +
                '</code>　配置指纹 <code>' +
                o.fingerprint +
                '</code>',
            ],
          ]) +
          '<p class="note sub">' +
          (view.team === 'H'
            ? '物理主力使用战旗减伤对照位。压力表仍保留元素降抗无效的反例。'
            : '参考 73 号战术家，在这次重算中显示电抗 −200%。这里只模拟怪物抗性变化，不代表真实辅助能让全场目标同样降抗。') +
          '</p></div>';
      } else
        $('teamRoster').innerHTML =
          '<div class="strip">' +
          (isSolo
            ? '单人先确认第一包、第一次启动和第二轮补给。单王不预支击杀传播、队友增益或上一张图留下的资源。'
            : '此公开样本仅有单段压力对照，尚未登记可复用的组队配置。') +
          '</div>';
    }
    for (const id of ['team', 'mode', 'res', 'people', 'enemy', 'uptime', 'ret'])
      $(id).oninput = (e) => {
        view[id] = e.target.value;
        draw();
      };
    draw();
  }
  // A branch is a specific guide stage, copied PoB, or a separate local alternative.
  const shelf = data.shelf,
    studies = data.sandbox,
    review = W.review,
    edition = '1.0 · 瓦尔克拉斯征服者';
  const initialFilters = () => ({
    expanded: false,
    state: '',
    has: '',
    season: '',
    last: '',
    favorite: false,
    play: [],
  });
  const navState = initialFilters(),
    jobsList = () => [...new Set(wAll().filter(inLibrary).map((x) => x.job))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
  const cleanState = () => {
    w.q = w.group = w.job = w.page = '';
    Object.assign(navState, initialFilters());
  };
  const playKinds = ['开荒', '200', '王战', '低操作', '辅助'];
  const importKinds = { '': '不限', files: '有导入档', lack: '暂无导入档' };
  function libraryFilters() {
    const pick = (kind, key, label, checked) =>
      '<label class="filterPick"><input type="' +
      (kind === 'play' ? 'checkbox' : 'radio') +
      '" name="' +
      kind +
      '" value="' +
      esc(key) +
      '"' +
      (checked ? ' checked' : '') +
      '><span>' +
      esc(label) +
      '</span></label>';
    const row = (kind, caption, mode, hint, options) =>
      '<div class="filterLine ' +
      kind +
      '" role="' +
      (kind === 'play' ? 'group' : 'radiogroup') +
      '" aria-labelledby="' +
      kind +
      'Heading" aria-describedby="' +
      kind +
      'Hint">' +
      '<div class="filterTitle" id="' +
      kind +
      'Heading"><b>' +
      caption +
      '</b><span>' +
      mode +
      '</span></div><div class="filterPicks">' +
      options +
      '</div><small id="' +
      kind +
      'Hint">' +
      hint +
      '</small></div>';
    return (
      '<div id="watchFilters">' +
      row(
        'play',
        '玩法偏好',
        '可多选',
        '只显示同时满足所选条件的 BD',
        playKinds.map((k) => pick('play', k, wTags[k], navState.play.includes(k))).join(''),
      ) +
      row(
        'archive',
        '配装资料',
        '单选',
        '导入档包括游戏指引或 PoB 角色档，部分仅含技能',
        Object.entries(importKinds)
          .map(([k, v]) => pick('archive', k, v, navState.has === k))
          .join(''),
      ) +
      '<div class="filterTools"><label class="starToggle"><input type="checkbox" role="switch" name="favorite"' +
      (navState.favorite ? ' checked' : '') +
      '>只看我的收藏</label>' +
      '<button id="toggleFilters" aria-controls="watchGroup watchState watchJob watchSeason archiveHeading" aria-expanded="' +
      navState.expanded +
      '" class="textlink">' +
      (navState.expanded ? '收起筛选' : '更多筛选') +
      '</button><button id="resetWatch" class="quiet">清空筛选</button></div></div>'
    );
  }
  // Only count actual level-one or first-chapter loadouts. A cheaper endgame split is not a starter.
  const starts = new Map();
  for (const p of W.profiles) {
    const row = firstStage(shelf[p.id]);
    if (row) {
      p.tags = [...p.tags, '开荒'];
      starts.set(p.id, row.uid);
    }
  }
  const getInfo = (p) =>
    p.current || {
      season: p.version.patch,
      state: '待核',
      place: '个人补记',
      why: p.logic,
      game: p.controls || p.logic,
      equip: p.risk || p.fail,
      grow: p.adapt,
      lack: '还没有核过这个版本的资料。',
      type: '个人记录',
      options: [],
      branches: 0,
      selected: '',
    };
  // Seasonal viability and the quality of a particular import are separate.
  const inLibrary = (p) => p.group !== '自研原型' && !(p.grade === 'manual' && p.tags.includes('自研'));
  const states = ['能玩', '待确认', '不能玩'];
  const verdict = (p) =>
    data.verdicts[p.id] || {
      status: p.id === ice.id ? '开荒指南' : '个人记录',
      scene: getInfo(p).place,
      reason: getInfo(p).why,
      brief: p.logic,
    };
  const selectedStatus = (text) => {
    const key = text.replace(/\s/g, '').replace(/^(本赛季|本季|这赛季|当季)/, '');
    if (states.includes(key)) return key;
    if (['可玩', '能玩的', '可以玩'].includes(key)) return '能玩';
    return ['不可玩', '不能玩的', '不可以玩'].includes(key) ? '不能玩' : '';
  };
  const seasonBadge = (p) => {
    const status = inLibrary(p) ? verdict(p).status : '研发中';
    return seal(states.includes(status) ? '本季' + status : status);
  };
  const tiers = {
    本季能玩: 'live',
    本季待确认: 'check',
    本季不能玩: 'dead',
    开荒指南: 'live',
    可玩: 'live',
    有条件: 'check',
    待核: 'pending',
    需重搭: 'rebuild',
    已失效: 'dead',
    自研待测: 'lab',
    研发中: 'lab',
  };
  const seal = (n) => '<span class="decision ' + (tiers[n] || 'pending') + '">' + esc(n) + '</span>';
  const shortName = (p) => (p.name.includes(' · ') ? p.name.split(' · ').at(-1) : p.name);
  const hd = (p) => '<span class="stamp">' + esc(p.group) + '<i></i>' + esc(p.job) + '</span>';
  const hLink = (id, name, cl = '') => link('#home/' + encodeURIComponent(id), name || wFind(id)?.name || id, cl);
  const bLink = (k, uid, title) =>
    link('#home/' + encodeURIComponent(k) + '/' + encodeURIComponent(uid), title || uid);
  const metaTime = data.latestAudit.checked.slice(0, 16).replace('T', ' '),
    docLink = (src, label) => wRef(src, label || sourceName(src));
  const field = (label, body) => '<div class="info"><span>' + esc(label) + '</span><div>' + body + '</div></div>';
  const reasons = data.mechanisms;
  const reasonFor = (p, uid = '') => reasons.cases[reasons.byVariant[uid] || reasons.base[p.id]];
  const reasonTitle = (p) =>
    p.group === '自研原型'
      ? '自研思路'
      : verdict(p).status === '不能玩' || getInfo(p).state === '已失效'
        ? '为什么失效'
        : p.group === '历史参考'
          ? '当时强在哪'
          : getInfo(p).state === '待核'
            ? '可能强在哪'
            : p.role === 'support'
              ? '怎样帮到队友'
              : '强在哪里';
  function mechanics(p, uid) {
    const c = getInfo(p),
      forms = (shelf[p.id] || []).filter((t) => t.files.length);
    const t = forms.find((v) => v.uid === uid) || forms.find((v) => v.uid === c.selected) || forms[0],
      m = reasonFor(p, t?.uid);
    if (!m) return '';
    const choice =
      forms.length > 1
        ? '<label class="branchpick"><span>当前形态</span><select id="variant" aria-label="选择具体形态">' +
          options(
            Object.fromEntries(
              forms.map((q) => [
                q.uid,
                q.label + (q.uid === c.selected ? ' · 默认' : '') + (q.status === '有缺项' ? ' · 有缺项' : ''),
              ]),
            ),
            t.uid,
          ) +
          '</select></label>'
        : '';
    const links = m.refs.map(([title, url]) => docLink(url, title));
    const from = t?.url || p.refs.find(wRemote);
    if (from && !m.refs.some((r) => r[1] === from)) links.push(docLink(from, t?.url ? '形态来源' : '公开资料'));
    if (p.id === 'P24SPARK') links.unshift(link('#research/spark', '调整蓝耗和走位'));
    const label = reasonTitle(p);
    return (
      '<section class="whyPanel" id="bdMechanic" aria-labelledby="whyTitle" data-uid="' +
      esc(t?.uid || p.id) +
      '">' +
      '<div class="whyHeading"><h2 id="whyTitle">' +
      label +
      '</h2><span>' +
      esc(m.level) +
      '</span>' +
      choice +
      (t ? '<button type="button" class="textlink" id="openOutfit">查看配装 ↓</button>' : '') +
      '</div>' +
      '<p class="whyPoint">' +
      esc(m.point) +
      '</p><ol class="whyChain" aria-label="机制步骤">' +
      m.chain.map((step) => '<li>' + esc(step) + '</li>').join('') +
      '</ol>' +
      '<p class="whyLogic">' +
      esc(m.why) +
      '</p><div class="whyPair">' +
      field('核心依赖', esc(m.key)) +
      field(c.state === '已失效' ? '沿用的风险' : '什么时候会变弱', esc(m.weak)) +
      '</div>' +
      '<details class="whyProof"><summary>怎么验证' +
      (links.length ? ' · 查看依据' : '') +
      '</summary><p>' +
      esc(m.test) +
      '</p><div class="wLinks">' +
      links.join('') +
      '</div></details></section>'
    );
  }
  const yearStrip = (p, c) =>
    '<div class="origin"><span>来源赛季　' + esc(c.season) + '</span><span>' + seasonBadge(p) + '</span></div>';
  const detailTip = () => '<span>按卡片所列场景判断。配装限制、单王和带队证据见详情。</span>';
  const stateKey = (x, ls) => '<span class="tiny">' + esc(x) + '</span><b>' + esc(ls) + '</b>';
  function secondary(keys, cur) {
    return (
      '<div class="subnav" aria-label="栏目内导航">' +
      keys
        .map(
          (a) =>
            '<a href="#' +
            esc(a[0]) +
            '"' +
            (cur === a[0] ? ' aria-current="location"' : '') +
            '>' +
            esc(a[1]) +
            '</a>',
        )
        .join('') +
      '</div>'
    );
  }
  function qselect(id, label, values, current) {
    return (
      '<select id="' +
      id +
      '" aria-label="' +
      esc(label) +
      '">' +
      options({ '': label, ...Object.fromEntries(values.map((v) => (Array.isArray(v) ? v : [v, v]))) }, current) +
      '</select>'
    );
  }
  const isStar = (id) => wLocal.favorites.includes(id);
  const star = (p) =>
    '<button class="mark" title="' +
    (isStar(p.id) ? '取消收藏' : '收藏') +
    '" aria-label="' +
    esc((isStar(p.id) ? '取消收藏 ' : '收藏 ') + p.name) +
    '" aria-pressed="' +
    isStar(p.id) +
    '" data-star="' +
    esc(p.id) +
    '">' +
    (isStar(p.id) ? '★' : '☆') +
    '</button>';
  function favorite(id) {
    const f = new Set(wLocal.favorites);
    if (f.has(id)) f.delete(id);
    else f.add(id);
    wSave({ ...wLocal, favorites: [...f] }, f.has(id) ? '已收藏。' : '已取消收藏。');
  }
  const wordIndex = new Map();
  function lookup(p) {
    if (p.grade !== 'manual' && wordIndex.has(p.id)) return wordIndex.get(p.id);
    const c = getInfo(p),
      keys = [...p.hard, ...p.soft, ...(p.observedKeys || []), p.jobKey];
    const vals = [
      p.id,
      p.name,
      p.job,
      p.group,
      ...p.core,
      p.logic,
      p.map,
      p.boss,
      p.adapt,
      ...p.tags,
      ...p.extra,
      p.tags.includes('200') ? '200亢奋线索' : '',
      c.season,
      c.why,
      c.game,
      c.equip,
      c.place,
      verdict(p).status,
      verdict(p).scene,
      verdict(p).brief,
      ...keys.flatMap((k) => W.components[k]?.terms || []),
      ...(shelf[p.id] || []).flatMap((t) => [t.uid, t.label, t.author, t.name]),
    ];
    const shapes = new Set([
      reasonFor(p),
      ...(shelf[p.id] || []).filter((t) => t.files.length).map((t) => reasonFor(p, t.uid)),
    ]);
    for (const m of shapes) if (m) vals.push(m.point, m.key, ...m.chain);
    const r = wNorm(vals.join(' • '));
    if (p.grade !== 'manual') wordIndex.set(p.id, r);
    return r;
  }
  function home() {
    const listed = W.profiles.filter(inLibrary);
    const counts = states.map((key) => [key, listed.filter((p) => verdict(p).status === key).length]);
    app.innerHTML =
      '<section class="splash"><div><div class="overline">构筑档案　 /　' +
      listed.length +
      ' 套研究记录 · 1 套国服开荒攻略</div><h1>本赛季，哪些 BD 能玩？</h1><p>' +
      detailTip() +
      '</p></div><div class="quickstat"><div class="miniheader"><span>本季判断</span><span>' +
      listed.length +
      ' 套</span></div><div class="sums">' +
      counts
        .map(([s, n]) => '<button data-summary="' + s + '"><b>' + n + '</b><span>' + s + ' ›</span></button>')
        .join('') +
      '</div></div></section>' +
      '<section class="filterbox' +
      (navState.expanded ? ' expanded' : '') +
      '"><div class="findrow"><label class="magnify"><span aria-hidden="true"></span><input type="search" id="watchFind" aria-label="搜索 BD" placeholder="搜冰喷、地震熊、技能或作者" value="' +
      esc(w.q) +
      '"></label>' +
      qselect(
        'watchGroup',
        '全部来源',
        ['开荒攻略', '本季公开', '本地对照', '历史参考', '个人记录'],
        w.group,
      ) +
      qselect('watchState', '本季能否玩', states, navState.state) +
      qselect('watchJob', '全部升华', jobsList(), w.job) +
      qselect(
        'watchSeason',
        '来源赛季',
        [
          ['1.0', '1.0 本赛季'],
          ['0.5', '0.5 系列'],
          ['0.4', '0.4'],
          ['0.3', '0.3'],
          ['0.2', '0.2'],
          ['0.1', '0.1'],
          ['old', '全部历史'],
        ],
        navState.season,
      ) +
      '</div>' +
      libraryFilters() +
      '</section>' +
      '<div id="watchMessage" class="wNotice" role="status"></div><div id="compareInfo"></div><div class="barline"><div id="watchCount" role="status"></div><div class="lineactions"><button id="newNote" class="textlink">＋ 补记 BD</button><button id="saveData" class="textlink">导出收藏与补记</button><button id="readData" class="textlink">恢复备份</button><input hidden type="file" id="restoreData" accept=".json,application/json"></div></div>' +
      '<div id="noteMaker"></div><div id="watchList" class="cardwall"></div><div class="bottomline"><span>本机浏览器保存收藏和个人记录。跨设备请先导出。</span>' +
      link('#season', '赛季基准 ' + metaTime + ' · 查看公告研究 →') +
      '</div>';
    $('toggleFilters').onclick = (e) => {
      navState.expanded = !navState.expanded;
      app.querySelector('.filterbox').classList.toggle('expanded', navState.expanded);
      e.target.textContent = navState.expanded ? '收起筛选' : '更多筛选';
      e.target.setAttribute('aria-expanded', String(navState.expanded));
    };
    $('resetWatch').onclick = () => {
      cleanState();
      if (location.hash === '#leveling') history.replaceState(null, '', '#home');
      home();
    };
    for (const el of app.querySelectorAll('[data-summary]'))
      el.onclick = () => {
        cleanState();
        navState.state = el.dataset.summary;
        home();
      };
    $('watchFind').oninput = (e) => {
      w.q = e.target.value;
      wRender();
    };
    for (const [id, obj, field] of [
      ['watchGroup', w, 'group'],
      ['watchJob', w, 'job'],
      ['watchState', navState, 'state'],
      ['watchSeason', navState, 'season'],
    ])
      $(id).onchange = (e) => {
        obj[field] = e.target.value;
        wRender();
      };
    // 保留原控件及键盘焦点。详情返回时由同一份状态还原勾选。
    $('watchFilters').onchange = (e) => {
      const el = e.target;
      if (el.name === 'play')
        navState.play = Array.from(
          e.currentTarget.querySelectorAll('input[name="play"]:checked'),
          (node) => node.value,
        );
      else if (el.name === 'archive') navState.has = el.value;
      else if (el.name === 'favorite') navState.favorite = el.checked;
      else return;
      wRender();
    };
    $('newNote').onclick = () => wEdit();
    $('saveData').onclick = () =>
      download('BD-个人记录.json', JSON.stringify(wLocal, null, 2), 'application/json');
    $('readData').onclick = () => $('restoreData').click();
    $('restoreData').onchange = async (e) => {
      const f = e.target.files[0];
      e.target.value = '';
      if (!f) return;
      try {
        if (f.size > 4000000) throw Error('文件过大，请用本页导出的个人记录。');
        const t = wRead(await f.text()),
          a = [...wLocal.notes],
          b = [...wLocal.decisions];
        let clash = 0;
        for (const x of t.notes) {
          const y = a.find((j) => j.id === x.id);
          if (!y) a.push(x);
          else if (JSON.stringify(y) !== JSON.stringify(x)) clash++;
        }
        for (const x of t.decisions) {
          const y = b.find((j) => j.id === x.id && j.version === x.version);
          if (!y) b.push(x);
          else if (JSON.stringify(y) !== JSON.stringify(x)) clash++;
        }
        wSave(
          { schema: 1, notes: a, decisions: b, favorites: [...new Set([...wLocal.favorites, ...t.favorites])] },
          '',
        );
        cleanState();
        home();
        wMessage(
          '已合并备份。个人记录 ' +
            a.length +
            ' 条。' +
            (clash ? '保留本地冲突项 ' + clash + ' 条。' : '未覆盖旧记录。'),
        );
      } catch (err) {
        wMessage('导入失败，原记录保持不变。请用本页的个人记录 JSON。');
      }
    };

    wRender();
    wMessage();
  }
  function wDrawCompare() {
    const rows = w.choice.map(wFind).filter((p) => p && inLibrary(p)),
      el = $('compareInfo');
    if (!rows.length) {
      el.innerHTML = '';
      return;
    }
    el.innerHTML =
      '<div class="comparetray"><div class="barline"><span>对比选中的玩法 · ' +
      rows.length +
      ' / 3</span><button class="quiet" id="cmpClear">清空对比</button></div>' +
      (rows.length === 1
        ? '<p>' + esc(rows[0].name) + ' 已选。再选一套，比较强度来源、核心依赖和短板。</p>'
        : tb(
            ['对比项', ...rows.map((x) => x.name)],
            [
              ['强度来源', ...rows.map((x) => esc(reasonFor(x)?.point || x.logic))],
              ['核心依赖', ...rows.map((x) => esc(reasonFor(x)?.key || x.core.join('、')))],
              ['容易失效', ...rows.map((x) => esc(reasonFor(x)?.weak || x.fail))],
              ['赛季 / 当季', ...rows.map((x) => esc(getInfo(x).season) + ' ' + seasonBadge(x))],
              ['适用场景', ...rows.map((x) => esc(verdict(x).scene))],
              ['动作', ...rows.map((x) => esc(x.controls || x.logic))],
              ['清图', ...rows.map((x) => esc(x.map))],
              ['打王', ...rows.map((x) => esc(x.boss))],
              ['缺口', ...rows.map((x) => esc(getInfo(x).lack))],
              ['资料', ...rows.map((x) => hLink(x.id, getInfo(x).type + ' ›'))],
            ],
            'profileCompare',
          )) +
      '</div>';
    $('cmpClear').onclick = () => {
      w.choice = [];
      wRender();
    };
  }
  const hitCompare = (p) =>
    '<button class="textlink" data-cmp="' +
    esc(p.id) +
    '" aria-pressed="' +
    w.choice.includes(p.id) +
    '">' +
    (w.choice.includes(p.id) ? '移出对比' : '＋ 对比') +
    '</button>';
  function tile(p) {
    if (p.id === ice.id) return starterCard(star, hitCompare);
    const start = navState.play.includes('开荒') && starts.get(p.id);
    const c = getInfo(p),
      n = c.branches,
      brief = p.name.replace(/·基准$/, ''),
      m = reasonFor(p, start || '');
    const stage = start ? shelf[p.id].find((item) => item.uid === start)?.label : '';
    const att = n
      ? c.type === '同机制参考档' || c.type.includes('仅技能')
        ? c.type
        : n + ' 档 · ' + c.type
      : '仅看资料';
    return (
      '<article class="buildtile">' +
      '<div class="tilemeta">' +
      hd(p) +
      star(p) +
      '</div><h2>' +
      (start ? bLink(p.id, start, brief) : hLink(p.id, brief)) +
      '</h2>' +
      yearStrip(p, c) +
      '<div class="tiletext"><strong>' +
      esc(stage || verdict(p).scene) +
      '</strong><p>' +
      esc((stage ? m?.point : verdict(p).brief) || m?.point || c.why) +
      '</p></div>' +
      '<div class="badgeline">' +
      [...p.tags.filter((k) => ['开荒', '200', '低操作', '王战'].includes(k)).map((k) => wTags[k]), att]
        .map((z) => '<span>' + esc(z) + '</span>')
        .join('') +
      '</div>' +
      '<div class="tilefoot">' +
      (start
        ? link('#home/' + p.id + '/' + start, '查看开荒档 →', 'detailgo')
        : hLink(p.id, n ? '机制与配装 →' : '查看详情 →', 'detailgo')) +
      hitCompare(p) +
      '</div></article>'
    );
  }
  function phrase(n, text) {
    if (/^[a-z0-9]{1,5}$/.test(n)) return wTerm(text, n);
    if (text.includes(n)) return true;
    if (!/^[\u3400-\u9fff]{4,16}$/.test(n)) return false;
    for (let i = 2; i <= n.length - 2; i++)
      if (text.includes(n.slice(0, i)) && text.includes(n.slice(i))) return true;
    return false;
  }
  function wRender() {
    const stateTerm = selectedStatus(w.q);
    const terms0 = stateTerm ? [] : terms(wNorm(w.q)),
      exactJob = jobsList().includes(w.q.trim());
    const results = wAll().filter((p) => {
      if (!inLibrary(p)) return false;
      const c = getInfo(p);
      if (exactJob && p.job !== w.q.trim()) return false;
      const high = ['200', '200亢', '200亢奋', '200 亢奋', '200亢奋线索'].includes(w.q.trim());
      if (high && !p.tags.includes('200')) return false;
      if (
        (navState.favorite && !isStar(p.id)) ||
        (w.group && p.group !== w.group) ||
        (w.job && w.job !== p.job) ||
        !navState.play.every((k) => p.tags.includes(k))
      )
        return false;
      if (
        (navState.has === 'files' && !c.branches) ||
        (navState.has === 'lack' && c.branches) ||
        (navState.state && verdict(p).status !== navState.state) ||
        (stateTerm && verdict(p).status !== stateTerm)
      )
        return false;
      if (
        navState.season &&
        (navState.season === 'old' ? p.group !== '历史参考' : !c.season.includes(navState.season))
      )
        return false;
      return high || terms0.every((t) => phrase(t, lookup(p)));
    });
    results.sort((a, b) => {
      const pref = (x) =>
        Math.min(
          ...[x.id, ...x.extra].map((k) => (wNorm(k) === wNorm(w.q) ? -3 : 0)),
          w.q && wNorm(x.name).includes(wNorm(w.q)) ? -2 : 0,
        );
      return (
        pref(a) - pref(b) ||
        ['开荒攻略', '个人记录', '本季公开', '自研原型', '本地对照', '历史参考'].indexOf(a.group) -
          ['开荒攻略', '个人记录', '本季公开', '自研原型', '本地对照', '历史参考'].indexOf(b.group) ||
        Number(!!b.release) - Number(!!a.release) ||
        (b.release?.stage || 0) - (a.release?.stage || 0) ||
        states.indexOf(verdict(a).status) - states.indexOf(verdict(b).status)
      );
    });
    const selected = [
      w.group || '全部来源',
      navState.state,
      w.job,
      navState.season === 'old' ? '历史' : navState.season,
      ...navState.play.map((k) => wTags[k]),
      navState.has && importKinds[navState.has],
      navState.favorite && '我的收藏',
    ].filter(Boolean);
    $('watchCount').innerHTML =
      '<b>' +
      results.length +
      ' 套</b><span>　' +
      selected.map(esc).join(' · ') +
      (selected.length === 1 ? '　·　点击名称查看具体阶段和证据' : '') +
      '</span>';
    $('watchList').innerHTML = results.length
      ? results.map(tile).join('')
      : wBlank(
          navState.play.length > 1
            ? '没有同时符合这些条件的 BD。取消勾选一项玩法，或清空筛选。'
            : navState.favorite
              ? '收藏中没有符合条件的 BD。关闭“只看我的收藏”可查看其他方案。'
              : '没有符合这些条件的 BD。可清空筛选，或换一个技能名。',
        );
    $('watchList').onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.star) {
        favorite(b.dataset.star);
        wRender();
      }
      if (b.dataset.cmp) {
        const k = b.dataset.cmp;
        if (w.choice.includes(k)) w.choice = w.choice.filter((x) => x !== k);
        else if (w.choice.length < 3) w.choice.push(k);
        else {
          wMessage('最多同时对比三套。');
          return;
        }
        wRender();
        if (w.choice.length > 1) $('compareInfo').scrollIntoView({ block: 'start' });
      }
    };
    wDrawCompare();
  }
  function glossary(t) {
    const pair = Array.isArray(t) ? t : [String(t), String(t)];
    return '<span title="' + esc(pair[1]) + '">' + esc(pair[0]) + '</span>';
  }
  const warnCn = (s) => {
    if (s.includes('not meet the Intelligence')) return '智慧不足 · ' + s.split('requirement of ').at(-1);
    if (s.includes('not meet the Dexterity')) return '敏捷不足 · ' + s.split('requirement of ').at(-1);
    if (s.includes('not meet the Strength')) return '力量不足 · ' + s.split('requirement of ').at(-1);
    if (s.includes('too many gem groups')) return '启用的普通技能组超过数量上限';
    if (s.includes('unreserved Spirit')) return '精魂预留超额';
    if (s.includes('charm slots')) return '启用的护符超过槽数';
    if (s.includes('too many weapon'))
      return (
        '武器组 ' +
        (s.match(/set (\d+)/)?.[1] || '') +
        ' 多分配了 ' +
        (s.match(/allocated (\d+)/)?.[1] || '') +
        ' 点天赋'
      );
    return s;
  };
  const statline = (r) =>
    [
      'Life',
      'EnergyShield',
      'Mana',
      'SpiritUnreserved',
      'FireResist',
      'ColdResist',
      'LightningResist',
      'ChaosResist',
    ].map((k) => r[k] ?? '—');
  function statblocks(t) {
    if (!t.stats) return '';
    const vals = [
      ['原配置', t.stats, t.warnings],
      ...(t.reward ? [['加固定奖励', t.reward.stats, t.reward.warnings]] : []),
      ...(t.fix ? [['研究修订', t.fix.stats, t.fix.warnings]] : []),
    ];
    return wMore(
      '属性与警告 · 查看 ' + vals.length + ' 种状态',
      tb(
        ['条件', '生命', '护盾', '魔力', '剩余精魂', '火抗', '冰抗', '电抗', '混沌抗'],
        vals.map(([name, r]) => [
          name,
          ...statline(r).map((v, i) => (i === 3 && v < 0 ? '<b class="negative">' + v + '</b>' : esc(v))),
        ]),
      ) +
        vals
          .map(([name, stats, warn]) =>
            field(
              name,
              esc(
                warn.length
                  ? warn.map(warnCn).join('，')
                  : 'PoB 未报属性或点数警告。仍需验证游戏内开关、触发和实战。',
              ),
            ),
          )
          .join('') +
        (t.reward
          ? '<p class="muted">对照只补入缺少的固定剧情奖励。原档是否真的做完这些任务未知。属性以这一份 PoB 当前选中的武器组与开关为准。</p>'
          : '') +
        (t.fix ? field('修订代价', esc(t.fix.change + '。' + t.fix.note)) : ''),
    );
  }
  function equipPanel(t, p) {
    const kit = t.uid.startsWith('P19')
      ? data.kits.find((q) => q.id === t.uid.slice(3).replace('-', '_'))
      : t.uid.startsWith('P24SPARK')
        ? data.kits.find((q) => q.id === 'disc_base')
        : null;
    const specials = kit
      ? kit.gear
          .map(
            (a) =>
              '<div class="target"><b>' +
              esc(a[0]) +
              '</b><span>' +
              esc(a[1]) +
              ' · ' +
              esc(a[2].join('，')) +
              '</span></div>',
          )
          .join('')
      : '';
    const eq = t.equipment
      .map(
        (z) =>
          '<details class="piece"><summary>' +
          esc(z.label) +
          '　' +
          glossary(z.name) +
          '</summary><div class="mods">' +
          (z.name[0] !== z.name[1] ? '<div>' + esc(z.name[1]) + '</div>' : '') +
          (z.mods.length
            ? z.mods.map((x) => '<div>' + esc(x) + '</div>').join('')
            : '作者只列出名称，未列具体词缀。') +
          '</div></details>',
      )
      .join('');
    const grouped = {};
    for (const x of t.tree) {
      let idx = x.kind + (x.group ? ' · 武器组 ' + x.group : '');
      (grouped[idx] ??= []).push('<span class="talent" title="' + esc(x.name) + '">' + esc(x.cn) + '</span>');
    }
    const leaf = Object.entries(grouped)
      .map(([k, all]) => field(k, '<div class="talents">' + all.join('') + '</div>'))
      .join('');
    const skill = t.skills
      .map(
        (row) =>
          '<div class="socket">' +
          row.map((z, i) => (i ? '<span>' + glossary(z) + '</span>' : '<b>' + glossary(z) + '</b>')).join('') +
          '</div>',
      )
      .join('');
    return (
      '<div class="branchdata">' +
      (skill
        ? wMore(
            '技能与辅助 · ' + t.skills.length + ' 组',
            skill +
              '<p class="muted">每行按文件中的顺序展示。触发组可能内含另一个主动技能。装备授予和手工补录的同名技能不重复算伤害。</p>',
            true,
          )
        : wBlank('这份资料未导出技能组。')) +
      (eq
        ? wMore(
            '装备 · ' + t.equipment.length + ' 个位置',
            specials
              ? '<p class="muted">以下是参考词缀。原始属性可在各装备下展开。</p>' + specials + eq
              : '<p class="muted">展开部位查看来源中的词缀。保留原文数值。可选目标与穿戴实物分开看。</p>' + eq,
          )
        : wBlank('这份资料未列装备。')) +
      (t.listed
        ? wMore(
            '天赋 · 来源列出 ' + t.listed + ' 项',
            leaf +
              '<p class="muted">这里列出可识别的核心点与升华。原数可能包含出发点、剧情、武器组和多选项，并非可用天赋点数。</p>',
          )
        : wBlank('这份资料未包含天赋。')) +
      statblocks(t) +
      '</div>'
    );
  }
  function fileBox(f, i) {
    const isBuild = f.kind === 'guide';
    return (
      '<article class="filecard"><div><b>' +
      esc(f.title) +
      '</b><p>' +
      esc(f.claim) +
      '</p></div><div class="fops">' +
      (isBuild ? '' : '<button type="button" data-copy="' + i + '">复制代码</button>') +
      '<button type="button" data-download="' +
      i +
      '"' +
      (isBuild ? ' class="primary"' : '') +
      '>下载 ' +
      (isBuild ? '.build' : '.txt') +
      '</button></div></article>'
    );
  }
  function editionControls(p, uid) {
    const variants = shelf[p.id] || [],
      c = getInfo(p),
      valid = variants.filter((v) => v.files.length);
    if (!valid.length)
      return (
        '<div class="importblock nofile"><h2>配装资料</h2><p>' +
        esc(c.lack) +
        '</p><p>未找到能对应这一版的固定配装文件。' +
        (p.refs.some(wRemote) ? '可从以下公开资料查看搭配。' : '已保留已知条件。') +
        '</p>' +
        wSources(p.refs.slice(0, 3)) +
        '</div>'
      );
    const t = valid.find((x) => x.uid === uid) || valid.find((x) => x.uid === c.selected) || valid[0];
    const diff = t.uid !== c.selected,
      advice = data.advice[t.uid];
    const branch =
      '<div class="shapeName"><b class="onepick">' +
      esc(t.label) +
      '</b>' +
      (valid.length > 1 ? '<button type="button" class="textlink" id="changeShape">切换形态 ↑</button>' : '') +
      '</div>';
    const ins =
      '<div class="importblock" id="outfit" tabindex="-1" data-uid="' +
      esc(t.uid) +
      '"><div class="barline"><h2>配装与导入</h2><span>' +
      valid.length +
      ' 份可选配置</span></div>' +
      branch +
      '<div class="variantNote"><b>' +
      esc(advice.status) +
      ' · ' +
      esc(advice.focus) +
      '</b><div>' +
      esc(advice.test) +
      '</div>' +
      (diff ? '<small>路线原有成绩不移到这一档。 ' + bLink(p.id, c.selected, '回到默认形态') + '</small>' : '') +
      '</div>' +
      '<div class="branchsummary">' +
      esc(
        [
          verdict(p).review?.shapeSeason,
          t.origin,
          t.author,
          t.level ? t.level + ' 级' : '',
          t.updated ? '作者页更新于 ' + t.updated : '',
          t.status,
        ]
          .filter(Boolean)
          .join(' · '),
      ) +
      (t.url && wRemote(t.url) ? '　' + docLink(t.url, '对应来源') : '') +
      '</div>' +
      (t.name ? '<p class="filetitle">' + esc(t.name) + '</p>' : '') +
      (t.errors.length
        ? '<div class="flag">' + t.errors.map((z) => '<div>' + esc(z) + '</div>').join('') + '</div>'
        : '') +
      (t.plannerNotes.length
        ? '<div class="flag">' +
          t.plannerNotes.map(esc).join('<br>') +
          ' ' +
          docLink('https://www.pathofexile.com/developer/docs/game#buildplanner', '官方格式限制') +
          '</div>'
        : '') +
      (t.fix
        ? '<div class="fixnote"><b>已有研究修订</b>　' + esc(t.fix.change) + '。' + esc(t.fix.note) + '</div>'
        : '') +
      '<div class="filegrid">' +
      t.files.map(fileBox).join('') +
      '</div><div id="copyNotice" class="wNotice" role="status"></div><textarea aria-label="手动复制 PoB 代码" id="copyFallback" hidden readonly></textarea>' +
      wMore(
        '文件怎么用',
        field(
          '游戏指引',
          '下载 .build。Windows 国际服把文件放在实际文档目录的 My Games / Path of Exile 2 / BuildPlanner。用于查看技能、天赋和装备建议，不会自动穿装。只核过离线结构，未进游戏试导。 ' +
            docLink('https://www.pathofexile.com/developer/docs/game#buildplanner', '官方用法') +
            '',
        ) +
          field(
            'PoB 代码',
            '复制代码，或打开 .txt 复制全文，粘到 Path of Building 2 的导入页。检查当前选择的武器组、技能开关和精魂。',
          ) +
          field(
            '文件核对',
            t.files
              .map((f) => '<div class="fingerprint">' + esc(f.file) + '<br>SHA-256　' + esc(f.hash) + '</div>')
              .join(''),
          ),
      ) +
      equipPanel(t, p) +
      '</div>';
    return ins;
  }
  function bindFiles(p) {
    const row = (shelf[p.id] || []).find((x) => x.uid === $('outfit')?.dataset.uid);
    if (!row) return;
    if ($('openOutfit'))
      $('openOutfit').onclick = () => {
        $('outfit').scrollIntoView({ block: 'start' });
        $('outfit').focus({ preventScroll: true });
      };
    if ($('changeShape'))
      $('changeShape').onclick = () => {
        $('bdMechanic').scrollIntoView({ block: 'start' });
        $('variant').focus({ preventScroll: true });
      };
    if ($('variant'))
      $('variant').onchange = (e) => {
        location.hash = 'home/' + p.id + '/' + e.target.value;
      };
    for (const b of app.querySelectorAll('[data-download]'))
      b.onclick = () => {
        const f = row.files[+b.dataset.download];
        download(f.file, f.raw, f.kind === 'guide' ? 'application/json' : 'text/plain');
        $('copyNotice').textContent =
          '已请求下载 ' + f.file + '。若浏览器限制下载，可下载顶部配装合集后按编号查找。';
      };
    for (const b of app.querySelectorAll('[data-copy]'))
      b.onclick = async () => {
        const f = row.files[+b.dataset.copy],
          out = $('copyNotice'),
          box = $('copyFallback');
        out.textContent = '';
        try {
          await navigator.clipboard.writeText(f.raw.trim());
          out.textContent = '已复制 ' + row.label + ' · ' + f.title + '。';
          box.hidden = true;
        } catch {
          out.textContent = '当前浏览器不允许自动复制。已选中完整代码，可按 ⌘C 或 Ctrl+C。';
          box.hidden = false;
          box.value = f.raw.trim();
          box.select();
        }
      };
  }
  const partyKey = { P19disc: 'A', P19staff: 'F', P19hammer: 'H', GEYSER17: 'P', GALE17: 'G', BEAR17: 'B' };
  function timeline(p) {
    if (p.release && (p.current.patch !== W.scope.patch || !p.hard.length))
      return '<p>本次结论以该条的版本与来源为准，旧版公告分析未覆盖这个分支。</p>';
    const list = W.events.filter((e) => e.affected.includes(p.id) || e.variants.includes(p.id));
    const traces = (data.bodyChanges || []).filter((x) => x.branches.some((y) => y[0] === p.id));
    const summary = list.length
      ? list
          .map(
            (x) =>
              '<div class="patchline"><b>' +
              esc(x.patch) +
              ' · ' +
              esc(x.variants.includes(p.id) ? '个别分支涉及' : '核心或规则涉及') +
              '</b><p>' +
              esc(x.title) +
              ' ' +
              esc(x.action) +
              '</p>' +
              docLink(x.source, '核对来源') +
              '</div>',
          )
          .join('')
      : '<p>在本次核过的重点改动中，未定位到直接影响。仍要复核装备取得、其他技能和隐藏规则。</p>';
    const more = data.annotation.rules.filter(
      (x) => x.ids.includes(p.id) && !['41', '73', '81', '4.1', '4.2'].includes(x.k),
    );
    return (
      summary +
      (more.length
        ? wMore(
            '本期另查 ' + more.length + ' 条 · 含说明和条件限制',
            more
              .map((x) => field(x.title + ' · ' + x.kind, esc(x.why) + ' ' + docLink(x.source, '原文')))
              .join(''),
          )
        : '') +
      traces
        .map(
          (x) =>
            '<div class="patchline"><b>PoB 文本变化 · ' +
            esc(x.title) +
            '</b><p>' +
            esc(x.action) +
            '</p>' +
            branchNames(x.branches.filter((y) => y[0] === p.id)) +
            '</div>',
        )
        .join('')
    );
  }
  function ruleReview(v) {
    const r = v.review;
    if (!r) return '';
    const changes = r.parts
      .map((part) =>
        field(part.key + ' · ' + part.kind, '<strong>本季</strong> ' + esc(part.now) + '<br>此前 ' + esc(part.before)),
      )
      .join('');
    const sources = r.links.map(([label, href]) => docLink(href, label)).filter(Boolean).join(' · ');
    const note = r.modelNote || '仅复核规则，原档未按新提交重新计算。';
    return (
      wMore(
        '本季改了什么 · ' + r.parts.length + ' 项',
        changes +
          field('公开来源', sources) +
          field('规则复核', docLink('https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/commit/' + v.rulePob,
            'PoB ' + v.rulePob.slice(0, 12)) + '<br>' + esc(note)),
      )
    );
  }
  function detail(p, uid) {
    const c = getInfo(p),
      h = p.id,
      usermade = p.grade === 'manual';
    const notesa = wLocal.decisions.filter((q) => q.id === p.id),
      gear = W.gear.filter((a) => a.used.includes(h)),
      other = W.profiles.filter((z) => inLibrary(z) === inLibrary(p) && z.family === p.family && z.id !== h);
    const legacy = p.editions
      .map(
        (x) =>
          '<div class="patchline"><b>' +
          esc(x.name) +
          '</b><div>' +
          esc([x.version.patch, x.dated, x.label].join(' · ')) +
          '</div>' +
          wSources(x.refs) +
          '</div>',
      )
      .join('');
    const which = data.advice[uid] && data.advice[uid].id === h ? data.advice[uid] : null,
      alternate = !!(which && !which.default);
    const party = partyKey[h],
      steps = Ws.cards.filter((x) => x.ids.includes(p.id)),
      qty = gear.length;
    const how =
      (usermade ? field('核心思路', esc(p.logic)) : '') +
      field('按键和技能', esc(c.game)) +
      field('装备和天赋', esc(c.equip)) +
      field('先补哪项', esc(c.grow)) +
      (p.cost ? field('投入与门槛', esc(p.cost)) : '');
    const branchHow = alternate
      ? field('本档的操作顺序', esc(reasonFor(p, uid).chain.join(' → '))) +
        field('先检查这一项', esc(which.test)) +
        wMore('另看默认形态的玩法', how)
      : how;
    app.innerHTML =
      '<div class="barline topback">' +
      (inLibrary(p) ? link('#home', '← 返回 BD 库') : link('#research', '← 返回 BD 研发')) +
      '<div class="flow">' +
      (p.id === 'RUSH31'
        ? link(
            'research/rush31/' + (/^RUSH31-[KLM]$/.test(uid) ? '?build=' + uid.slice(-1) : ''),
            '打开交互试打台',
            'btn primary',
          )
        : '') +
      (usermade ? '<button id="updateNote">编辑补记</button>' : '') +
      star(p) +
      '</div></div><div id="noteMaker"></div><div id="watchMessage" class="wNotice" role="status"></div>' +
      '<section class="bdhero">' +
      hd(p) +
      '<h1>' +
      esc(p.name) +
      '</h1><div class="decisionline">' +
      seasonBadge(p) +
      '<strong>' +
      esc(alternate ? which.focus : verdict(p).scene) +
      '</strong></div>' +
      '<div class="factstrip">' +
      field('来源赛季', esc(c.season)) +
      field(
        '本季核对',
        usermade
          ? '尚未核对'
          : '国际 PC · ' +
              esc(c.patch || W.scope.patch) +
              '<br>' +
              esc((verdict(p).checked || c.checked).slice(0, 16).replace('T', ' ')),
      ) +
      field('已有资料', esc(c.type) + (c.branches ? ' · ' + c.branches + ' 档' : '')) +
      '</div></section>' +
      (p.release
        ? '<div class="sheet release-note"><b>' +
          esc(p.release.summary) +
          '</b><p>' +
          esc(p.release.note) +
          '</p><small>第 ' +
          p.release.stage +
          ' 阶段 · ' +
          esc(p.release.scope.patch) +
          ' · PoB ' +
          esc(p.release.scope.pob.slice(0, 12)) +
          '</small></div>'
        : '') +
      mechanics(p, uid) +
      '<div class="detailframe"><div class="reading"><section class="sheet"><h2>' +
      (alternate ? '当前形态怎么玩' : '怎么玩') +
      '</h2>' +
      branchHow +
      '</section>' +
      '<section class="sheet"><h2>' +
      (alternate ? '默认形态的证据' : '能打到哪里') +
      '</h2>' +
      field(inLibrary(p) ? '本季判断依据' : '待验证', esc(verdict(p).reason)) +
      ruleReview(verdict(p)) +
      field('原档核对', seal(alternate ? which.status : c.state) + ' ' + esc(verdict(p).review?.evidence || c.why)) +
      field('清图', esc(p.map)) +
      field('单独打王', esc(p.boss)) +
      field(
        '一拖五',
        esc(
          ['support', 'finisher'].includes(p.role)
            ? '只算一名有效辅助，须验证实际覆盖和自身生存。'
            : '一名主输出、一名有效辅助、四名跟车。尚无同场 200 亢奋通关记录。',
        ) + (party ? ' ' + link('#research/team/' + party, '看这段伤害的组队估算 →') : ''),
      ) +
      (p.proof ? field('现有依据', esc(p.proof)) : '') +
      field('仍缺什么', esc(c.lack)) +
      '</section>' +
      '<section class="sheet"><h2>换季重点</h2>' +
      timeline(p) +
      field(alternate ? '默认形态的限制' : '失效条件', esc(verdict(p).review?.limit || p.fail)) +
      field('本档复测', esc(reasonFor(p, which ? uid : '')?.test || p.test)) +
      field(alternate ? '默认形态的调整' : '可尝试调整', esc(p.adapt)) +
      (qty ? field('相关传奇', gear.map((z) => link('#items/view/' + z.ref, z.cn || z.name)).join('　')) : '') +
      '<div class="flow">' +
      link('#season/for/' + p.id, '查看该 BD 的改动明细 →') +
      '</div></section>' +
      '<section class="sheet"><h2>来源与后续研究</h2>' +
      (c.sourceNote ? field('补查结果', esc(c.sourceNote.method + ' ' + c.sourceNote.detail)) : '') +
      wSources(p.refs) +
      (p.id === 'BEAR17' ? field('专题复核', link(bear, '自走地震熊 · 武器组、循环与 8 份原档 →')) : '') +
      (p.id === 'P24SPARK' ? field('实验', link('#research/spark', '比较换一枚辅助后的伤害和蓝耗')) : '') +
      (steps.length ? field('已有试验', steps.map((s) => link('#ideas/test/' + s.id, s.title)).join('　')) : '') +
      (other.length ? field('同类做法', wJoin(other.map((x) => x.id))) : '') +
      (!usermade
        ? field(
            '继续研究',
            link('#lab/' + encodeURIComponent(wComp(p.hard[0]) || p.job), '找相关技能联动') +
              '　' +
              link('#items/for/' + p.id, '查相关装备'),
          )
        : '') +
      (notesa.length
        ? wMore('个人旧版备注', notesa.map((q) => field(q.version, esc(q.action + ' · ' + q.note))).join(''))
        : '') +
      (legacy ? wMore('历史来源 · 保留当时的职业与版本标记', legacy) : '') +
      '<small class="muted">编号 ' +
      esc(h) +
      '　·　证据等级 ' +
      esc(p.label) +
      '。本研究未进入游戏验证。</small></section></div><aside>' +
      editionControls(p, uid) +
      '</aside></div>';
    app.querySelector('[data-star]').onclick = () => {
      favorite(h);
      const a = app.querySelector('[data-star]');
      a.textContent = isStar(h) ? '★' : '☆';
      a.setAttribute('aria-pressed', String(isStar(h)));
      a.title = isStar(h) ? '取消收藏' : '收藏';
      a.setAttribute('aria-label', a.title + ' ' + p.name);
    };
    if (usermade) $('updateNote').onclick = () => wEdit(wLocal.notes.find((z) => z.id === h));
    bindFiles(p);
    wMessage();
  }
  function branchNames(records) {
    const names = {};
    for (const [k, v] of records) (names[k] ??= []).push(v);
    return Object.entries(names)
      .map(
        ([k, ids]) =>
          '<div class="branchrow">' +
          hLink(k) +
          '<div class="wLinks">' +
          [...new Set(ids)].map((v) => bLink(k, v, shelf[k]?.find((t) => t.uid === v)?.label || v)).join('') +
          '</div></div>',
      )
      .join('');
  }
  const seasonNav = (cur) =>
    secondary(
      [
        ['season', '本季变更'],
        ['season/details', '逐条判读'],
        ['items', '新增与改动的装备'],
        ['season/history', '跨季回看'],
        ['season/sources', '核对记录'],
      ],
      cur,
    );
  function newsCard(e, id = '') {
    const ids = [...e.affected, ...e.variants].filter((k) => !id || id === k);
    const raw = e.targets.flatMap((k) => W.branches[k] || []).filter(([k]) => ids.includes(k));
    const only = ids.filter((k) => !raw.some((y) => y[0] === k));
    return wRow(
      esc(e.title),
      wBadge(e.patch) + ' ' + wBadge(e.kind, true),
      esc(e.action),
      (ids.length ? field('涉及 BD', wJoin(ids)) : '<p>本库未定位到直接依赖。环境改动仍可能影响测试条件。</p>') +
        (raw.length ? field('具体分支', branchNames(raw)) : '') +
        (only.length ? field('按资料关联', wJoin(only)) : '') +
        '<p class="muted">被列出只表示需要检查这一项。技能或装备可能只用于练级、换组或某个分支。</p>' +
        docLink(e.source, e.id === 'GRAVE' ? '物品现行词条' : '官方原文'),
      !!id,
    );
  }
  function seasonPage(path) {
    const part = path[1],
      id = part === 'for' ? wFind(path[2])?.id || '' : '';
    if (part === 'details') {
      rulings();
      return;
    }
    if (part === 'history') {
      app.innerHTML =
        seasonNav('season/history') +
        head(
          '上季资料与现行版本',
          '老 BD 还能照搬吗？',
          '按当时的技能、装备和规则复核。需要重搭的保留旧版做法和替换思路。',
        ) +
        '<div class="oldgrid">' +
        W.profiles
          .filter((x) => x.group === '历史参考')
          .map(
            (p) =>
              '<article class="sheet">' +
              yearStrip(p, getInfo(p)) +
              '<h3>' +
              hLink(p.id) +
              '</h3><p>' +
              esc(getInfo(p).why) +
              '</p><small>' +
              esc(p.adapt) +
              '</small></article>',
          )
          .join('') +
        '</div>' +
        h2('八个具体改动') +
        '<p class="muted">' +
        esc(Wcases.limits) +
        '</p><div class="wList">' +
        Wcases.examples
          .map((x) =>
            wRow(
              esc(x.title),
              wBadge('模型与词条'),
              esc(x.action),
              field('原来', esc(x.old)) +
                field('现在', esc(x.new)) +
                field('对照对象', wJoin(x.ids)) +
                [...x.links, ...(x.source ? [x.source] : [])]
                  .map((s, i) => docLink(s, ['旧版', '本版', '相关依据'][i] || '依据'))
                  .join('　'),
            ),
          )
          .join('') +
        '</div>';
      return;
    }
    if (part === 'sources') {
      const r = W.review;
      app.innerHTML =
        seasonNav('season/sources') +
        head(
          '国际 PC　/　' + W.scope.patch,
          '本次查了哪些资料',
          '研究时由专家检查官方目录和变更正文，再对照技能、装备、天赋与原档。这里显示上次完成的结果，不会在后台联网。',
        ) +
        '<section class="sheet">' +
        field('最近一次', esc(metaTime + ' 北京时间 · ' + r.summary)) +
        field('赛季', esc(W.scope.league) + ' · 天赋树 ' + esc(W.scope.tree)) +
        field(
          '模型版本',
          docLink(
            'https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2/commit/' + W.scope.pob,
            W.scope.pob.slice(0, 12),
          ) +
            '　' +
            esc(r.model.summary),
        ) +
        field(
          '追踪范围',
          W.stats.anchors +
            ' 项技能、装备、天赋与规则，落到 ' +
            F(W.stats.bindings) +
            ' 处具体分支。' +
            W.stats.unbound +
            ' 个名称还不能唯一对应。',
        ) +
        field(
          '资料限制',
          '作者网页会更新。只把能固定的阶段和档案放在一起。官方变动、模型变化、攻略说法分开判断。',
        ) +
        '</section>' +
        h2('公开公告 · ' + r.posts.length + ' 篇') +
        '<div class="linksgrid">' +
        r.posts
          .slice()
          .reverse()
          .map((x) => docLink(x.url, x.title))
          .join('') +
        '</div>' +
        h2('模型数据如何看') +
        '<section class="sheet"><p>同一赛季热修 3 到热修 5，程序标出 ' +
        Wdelta.count +
        ' 处数据差异。' +
        data.bodyChanges.length +
        ' 项涉及天赋文字，其余还包括配方、属性表、依赖关系与模型更新。不能据此认定游戏发生了相同数量的平衡改动。</p>' +
        wMore(
          '查看暂未对应的名称',
          Object.entries(W.unbound)
            .map(([k, ids]) => field(k, esc(ids.join('、'))))
            .join(''),
        ) +
        '<div class="flow">' +
        link('第二十五阶段/结果/热修对照.json', '差异清单') +
        link('第二十三阶段/证据/本期官方核对.json', '核对记录') +
        docLink(r.official, '官方补丁目录') +
        '</div></section>';
      return;
    }
    const active = path[1] === 'for' ? id : '';
    app.innerHTML =
      seasonNav('season') +
      '<section class="headline"><div class="overline">' +
      metaTime +
      ' 核对　·　国际 PC</div><h1>' +
      esc(W.scope.patch) +
      '</h1>' +
      '<p>' +
      esc(review.summary) +
      '</p><div class="wLinks">' +
      docLink(review.posts.at(-1).url, '本次核对的公告') +
      docLink(review.official, '全部官方补丁') +
      link('#season/sources', '查看核对范围 →') +
      '</div></section>' +
      '<div class="oldgrid notegrid"><article class="sheet"><h3>最近的两次热修</h3><p>热修 5 没有点名调整库内主技能。热修 4 让血色摇篮每秒最多使用一次，也修正了旋风斩与冰缓地面的交互。</p>' +
      hLink('FIRESPIN', '查看火旋风的转型限制 →') +
      '</article>' +
      '<article class="sheet"><h3>本赛季的新组合</h3><p>翠绿獠牙放在副手，让迅猛突刺提供后续条件。武器大师拿球接剔骨，战术家换成长矛花球。这两种玩法的起手可以一起研究。</p>' +
      link('#items/view/Greentusk', '看这把新剑能接哪些 BD →') +
      '</article></div>' +
      '<div class="barline seasonfilter"><h2>哪些 BD 受影响</h2>' +
      qselect(
        'fixScope',
        '查看所有构筑',
        W.profiles.map((x) => [x.id, x.name]),
        active,
      ) +
      '</div>' +
      '<div id="impactList"></div><div class="bottomline"><span>每次研究由专家重新查版。这里展示本次核对结果。</span>' +
      link('#season/history', '看上季哪些还能用 →') +
      '</div>';
    function viewImpacts(k) {
      const p = wFind(k),
        x = W.events
          .slice()
          .reverse()
          .filter((q) => !p || q.affected.includes(k) || q.variants.includes(k));
      const parts = data.bodyChanges.filter((a) => !p || a.branches.some((t) => t[0] === k));
      $('impactList').innerHTML =
        (p
          ? '<div class="focusbox">' +
            hLink(k) +
            '　' +
            seasonBadge(p) +
            '<p>' +
            esc(getInfo(p).why) +
            '</p>' +
            field('最依赖什么', esc(reasonFor(p)?.key || p.logic)) +
            field('下次优先核对', esc(reasonFor(p)?.test || p.test)) +
            '</div>'
          : '') +
        (x.length
          ? '<div class="wList">' + x.map((q) => newsCard(q, k)).join('') + '</div>'
          : wBlank('本轮重点公告没有直接点名这套玩法。没有命中不等于它一定没变。')) +
        (p ? wMore('1.0.0c 版的逐条判读', publicChanges(k)) : '') +
        (parts.length
          ? h2('PoB 文本变化 · 另行核对') +
            '<p class="muted">同赛季两个版本的数据对照。这些文字差异不单独作为服务器改动依据。</p><div class="wList">' +
            parts
              .map((t) =>
                wRow(
                  esc(t.title),
                  wBadge('模型差异', true),
                  esc(t.action),
                  field('旧文', esc(t.before)) +
                    field('新文', esc(t.after)) +
                    branchNames(t.branches.filter((a) => !p || a[0] === k)),
                ),
              )
              .join('') +
            '</div>'
          : '');
    }
    $('fixScope').onchange = (e) => viewImpacts(e.target.value);
    viewImpacts(active);
  }
  const researchNav = (active) =>
    secondary(
      [
        ['research', '自研方案'],
        ['research/spark', '电球换孔对照'],
        ['ideas/test', '装备与技能试验'],
        ['lab', '联动搜索'],
        ['ideas/pair', '装备组合'],
        ['ideas/route', '备选思路'],
        ['bench', '清图和打王'],
        ['team', '六人带队'],
      ],
      active,
    );
  function mainResearch() {
    const own = wAll().filter((p) => p.grade === 'manual' && !inLibrary(p));
    const self = W.profiles.filter((p) => p.group === '自研原型').sort((a, b) => b.order - a.order);
    app.innerHTML =
      head(
        '原创研究　/　' + self.length + ' 套原型',
        '从一个问题开始做 BD',
        '从技能、装备、资源与触发条件找出组合，再放进同一角色测试。这里的结果来自机制核对与 PoB 模拟，未进游戏验证。',
      ) +
      '<div class="labhighlight"><div><div class="overline">本期实验　/　冰电门徒</div><h2>为了保留冰灌注，值得占用一孔吗？</h2><p>目前不建议。即使假设持有时的增伤全部生效，连续施法一分钟也没追上元素集中。额外耗蓝高时，优先换效能 II。</p>' +
      '<div class="flow">' +
      link('#research/spark', '查看换孔结果', 'btn primary') +
      hLink('P24SPARK', '三份配置与详情 →') +
      '</div></div>' +
      '<div class="factcard"><strong>92 魔力 / 秒</strong><span>这套装备满蓝起手，站桩 60 秒。额外消耗达到这一档时，效能 II 开始追平或超过元素集中。</span></div></div>' +
      h2('自研原型 · ' + self.length + ' 套') +
      '<div class="cardwall labcards">' +
      self
        .map(
          (p) =>
            '<article class="sheet">' +
            hd(p) +
            '<h3>' +
            hLink(p.id) +
            '</h3><p>' +
            esc(reasonFor(p)?.point || getInfo(p).why) +
            '</p>' +
            field('核心依赖', esc(reasonFor(p)?.key || p.logic)) +
            field('最容易失效', esc(p.fail)) +
            hLink(p.id, '配置和试法 →') +
            '</article>',
        )
        .join('') +
      '</div>' +
      (own.length
        ? h2('个人自研记录') +
          '<p class="muted">只在当前浏览器保存，不计入公开 BD 库。</p><div class="oldgrid">' +
          own
            .map(
              (p) =>
                '<article class="sheet"><h3>' + hLink(p.id) + (isStar(p.id) ? ' ★' : '') +
                '</h3><p>' + esc(p.logic) + '</p></article>',
            )
            .join('') +
          '</div>'
        : '') +
      h2('接着研究什么') +
      '<div class="oldgrid">' +
      [
        ['装备与技能', '换一件装备后，能不能放出技能，精魂还够不够？', 'ideas/test'],
        ['寻找联动', '用职业、技能、事件和资源筛出候选。可排除依赖击杀的组合。', 'lab'],
        ['看装备能否组合', '对照装备原文、角色归属和部位冲突，保留失败原因。', 'ideas/pair'],
        ['估算带队压力', '同一伤害段，增加一名辅助和四名跟车后还能否追平单人速度？', 'team'],
      ]
        .map(
          ([name, desc, to]) =>
            '<article class="sheet"><h3>' + link('#' + to, name + ' →') + '</h3><p>' + desc + '</p></article>',
        )
        .join('') +
      '</div>';
  }
  function experiment() {
    app.innerHTML =
      head(
        '冰电门徒　/　单王模板 · 95 级',
        '同一套装备，只换最后一孔',
        '固定天赋、装备和技能等级，改变电球的一枚辅助。每次施法只算一次电球命中，用于比较持续施法和魔力，不代表打王总伤害。',
      ) +
      '<div class="sheet"><div class="exinputs">' +
      [
        ['seconds', '战斗时间', { 15: '15 秒', 30: '30 秒', 60: '60 秒', 120: '120 秒' }, '60'],
        ['duty', '能施法的时间', { 1: '全程站桩', 0.65: '65% · 其余时间走位' }, '1'],
        ['cost', '每秒额外消耗魔力', { 0: '0', 75: '75', 100: '100', 150: '150', 200: '200' }, '0'],
        [
          'period',
          '选抑制器时补寒霜爆',
          { 6.1: '约每 6.1 秒', 12: '每 12 秒', 18: '每 18 秒', 25: '每 25 秒' },
          '18',
        ],
      ]
        .map(
          ([id, n, vals, cur]) =>
            '<label>' +
            n +
            '<select aria-label="' +
            esc(n) +
            '" id="' +
            id +
            '">' +
            options(vals, cur) +
            '</select></label>',
        )
        .join('') +
      '</div>' +
      '<div id="sparkResult" role="status"></div></div><div class="oldgrid"><section class="sheet"><h3>为什么还保留第三档</h3><p>冰霜抑制器阻止电球消耗冰灌注，放弃环形发射，换取有条件的火焰与闪电伤害提高。当前模型没能完整读出 15% 条件增伤，因此单列一个乐观上限。</p>' +
      docLink('https://poe2db.tw/us/Cold_Inhibitor', '辅助原文') +
      '</section>' +
      '<section class="sheet"><h3>寒霜爆也要花时间</h3><p>每次花 144 魔力，施法约 0.42 秒，冷却约 6 秒。引爆还要 4 秒。拿到冰灌注后按 20 秒计算，离开太远可能拿不到。</p>' +
      docLink('https://poe2db.tw/us/Frost_Bomb', '寒霜爆') +
      '　' +
      docLink('https://poe2db.tw/us/Elemental_Infusions', '灌注持续') +
      '</section></div>' +
      '<section class="sheet"><h3>从哪里找到这条组合</h3><p>从 862 个可对应到模型的主动与辅助条目开始，找生成、消耗与阻止消耗的关系。筛出 17 条候选后再借用同一名门徒的装备。生成阶段没有输入作者成品、价格和榜单。没有证据说明这是全网首创。</p>' +
      wMore(
        '查看 17 条候选',
        tb(
          ['制造灌注', '使用灌注', '加入限制', '需要确认'],
          studies.routes.map((r) => r.map(esc)),
        ),
      ) +
      wMore(
        '看单段和辅助的取舍',
        tb(
          ['最后一孔', '巅峰模板单次', '高难模板单次', '每秒耗蓝'],
          studies.cases.map((t) => [
            esc(t.label),
            F(t.main.AverageDamage),
            F(t.uber.AverageDamage),
            G(t.seconds),
          ]),
        ) + '<p>这里只比较电球一段。天顶 II 的高蓝条件不保证，元素集中让这组电球不能施加异常。</p>',
      ) +
      '<p class="muted">' +
      esc(studies.note) +
      '</p><div class="flow">' +
      hLink('P24SPARK', '到 BD 详情选配置 →') +
      link('第二十四阶段/结果/持续边界.json', '逐次计算条件') +
      link('第二十四阶段/研究结论.md', '研究记录') +
      '</div></section>';
    function calculate() {
      const s = +$('seconds').value,
        d = +$('duty').value,
        c = +$('cost').value,
        period = +$('period').value;
      const rows = studies.samples.filter(
          (t) => t.duration === s && t.duty === d && t.pressure === c && (!t.period || t.period === period),
        ),
        trade = studies.trade.find((t) => t.duration === s && t.duty === d);
      const label = { eff: '效能 II', element: '元素集中', hold: '冰霜抑制器' },
        best = rows.slice(0, 2).sort((a, b) => b.base - a.base)[0],
        peak = Math.max(...rows.map((t) => t.cap));
      $('sparkResult').innerHTML =
        '<div class="barline output"><h3>按当前条件，优先试 ' +
        label[best.key] +
        '</h3>' +
        bLink('P24SPARK', 'P24SPARK-' + best.key, '看这份配置 →') +
        '</div>' +
        rows
          .map(
            (t) =>
              '<div class="sample"><span>' +
              label[t.key] +
              '</span><div class="scale"><i style="width:' +
              (100 * t.base) / peak +
              '%"></i><u style="width:' +
              (100 * t.cap) / peak +
              '%"></u></div><b>' +
              F(t.base) +
              (t.cap !== t.base ? ' – ' + F(t.cap) : '') +
              '</b></div>',
          )
          .join('') +
        '<p class="muted">图中为电球每次施法命中一次时的每秒均值。金色部分是灌注增益上限。' +
        (trade.stable
          ? '每秒额外消耗达到 ' + trade.stable + ' 时，效能 II 开始追平或超过元素集中。'
          : '额外消耗在每秒 0 至 240 内，效能 II 没有持续领先。') +
        '</p>' +
        tb(
          ['同一孔位', '电球次数', '等蓝时间', '最低魔力', '寒霜爆次数', '有灌注的电球'],
          rows.map((t) => [
            label[t.key],
            t.casts,
            G(t.wait) + ' 秒',
            F(t.low),
            t.refresh,
            t.key === 'hold' ? t.held : '—',
          ]),
        );
    }
    for (const q of ['seconds', 'duty', 'cost', 'period']) $(q).onchange = calculate;
    calculate();
  }
  function publicChanges(k = '') {
    const x = data.annotation,
      all = x.rules.filter((q) => !k || q.ids.includes(k));
    const names = ['需复测', '可试新搭配', '条件相关', '说明或显示', '排除误报'];
    const body = names
      .map((n) => {
        const chooses = all.filter((q) => q.kind === n);
        if (!chooses.length) return '';
        return (
          '<section class="bucket">' +
          h2(n + ' · ' + chooses.length) +
          '<div class="wList">' +
          chooses
            .map((q) => {
              const targets = q.ids.length ? q.ids : q.raw;
              const pairs = q.forms.filter((f) => !k || f[0] === k);
              return wRow(
                esc(q.title),
                wBadge(q.part),
                esc(q.why),
                field(q.ids.length ? '相关记录' : '已排除的同名线索', wJoin(targets)) +
                  (pairs.length ? field('具体档位', branchNames(pairs)) : '') +
                  docLink(q.source, '查看官方公告'),
                !!k,
              );
            })
            .join('') +
          '</div></section>'
        );
      })
      .join('');
    return body || wBlank('已检查的版本页没有需要单列的命中。');
  }
  function rulings() {
    app.innerHTML =
      seasonNav('season/details') +
      head(
        '1.0.0c 与五次热修　 /　名称筛查后逐项核对',
        '哪些改动真的影响了玩法？',
        '公开版本页提取到 168 条变更，30 条提到了库中的名称。12 条不适用于命中的方案，5 条只改说明或画面。其余按需要复测、可试新搭配和条件相关分开。',
      ) +
      '<div class="oldgrid"><section class="sheet"><h3>值得重新试</h3><p>活动炸弹能接多重范围施法。门徒预算档正好能对照。无小怪时还要看引爆位置和额外耗蓝。</p>' +
      bLink('COMET', 'COMET_1', '查看预算档 →') +
      '</section>' +
      '<section class="sheet"><h3>容易看错</h3><p>剔骨只是补上双持说明。陨坑还有一个同名任务地点。不能仅凭名字决定一套 BD 能否继续玩。</p>' +
      hLink('SWORD17', '查看剔骨的供球条件 →') +
      '</section></div>' +
      '<div class="wLinks">' +
      docLink(data.annotation.catalog, '公开版本目录') +
      docLink('https://pathofexile2.com/community/post/12865', '1.0.0c 正文') +
      docLink('https://pathofexile2.com/community/post/15301', '热修 4') +
      link('第二十五阶段/结果/公告逐项.json', '本轮核对清单') +
      '</div>' +
      publicChanges() +
      '<p class="muted">' +
      esc(data.annotation.note) +
      '</p>';
  }

  // Data is only fetched for the route that needs it. Older requests cannot change the current page.
  let requestNumber = 0;
  const loaded = new Set();
  async function route() {
    const n = ++requestNumber;
    let path;
    try {
      path = decodeURIComponent(location.hash.slice(1)).split('/');
    } catch {
      path = [];
    }
    let [page = '', sub = '', slug = ''] = path,
      active = 'home',
      scroll = '';
    if (page === 'kits') {
      if (['staff', 'hammer', 'disc'].includes(sub)) {
        const uid = 'P19' + sub;
        page = 'home';
        sub = uid;
        slug = uid + '-' + (['low', 'base', 'high'].includes(slug) ? slug : 'base');
      } else {
        cleanState();
        navState.has = 'files';
        page = 'home';
        sub = '';
      }
    }
    if (page === 'bd' || page === 'library') page = 'home';
    if (page === 'home' && sub === 'self') {
      page = 'research';
      sub = '';
    }
    if (page === 'ice-crossbow-bd' || page === 'ice') {
      page = 'home';
      sub = ice.id;
    }
    if (page === 'leveling') {
      cleanState();
      navState.play = ['开荒'];
      page = 'home';
      sub = '';
    }
    const requested =
      page === 'home' || !page ? wFind(sub) || W.profiles.find((x) => x.extra.includes(sub)) : null;
    const key = requested?.id;
    const needsBuild =
      key && !loaded.has(key) && Object.hasOwn(shelf, key) && shelf[key].some((x) => x.files.length);
    const needsPool =
      !pool && (page === 'lab' || (['research', 'ideas', 'team', 'bench'].includes(page) && sub === 'search'));
    if (needsBuild || needsPool) {
      app.setAttribute('aria-busy', 'true');
      app.innerHTML =
        '<div class="opening" role="status"><p>' +
        (needsPool ? '正在打开联动搜索…' : '正在读取 ' + esc(requested.name) + ' 的配装…') +
        '</p><a href="#home">← 返回 BD 库</a></div>';
      try {
        const fresh = await read(needsPool ? 'pool' : 'builds/' + encodeURIComponent(key));
        if (n !== requestNumber) return;
        if (needsPool) {
          if (!Array.isArray(fresh.records) || !Array.isArray(fresh.items)) throw new Error('联动数据格式不符');
          prepareSearch(fresh);
        } else {
          if (
            !Array.isArray(fresh) ||
            fresh.length !== shelf[key].length ||
            fresh.some(
              (x, i) =>
                x.uid !== shelf[key][i].uid || x.id !== key || x.files.some((f) => typeof f.raw !== 'string'),
            )
          )
            throw new Error('配装版本不符');
          shelf[key] = fresh;
          loaded.add(key);
        }
      } catch (error) {
        if (n === requestNumber) showError('资料暂时无法读取', route);
        return;
      }
    }
    app.removeAttribute('aria-busy');
    if (page === 'home' || page === '') {
      const p = requested;
      if (p) {
        w.page = p.id;
        if (!inLibrary(p)) active = 'research';
        if (p.id === ice.id) iceDetail(app, star, favorite);
        else detail(p, slug);
        if (slug) scroll = 'bdMechanic';
      } else {
        w.page = '';
        home();
      }
    } else if (page === 'public') {
      books();
      app.insertAdjacentHTML('afterbegin', '<div class="topback">' + link('#home', '← 返回 BD 库') + '</div>');
    } else if (page === 'season' || page === 'items') {
      active = 'season';
      if (page === 'items' || sub === 'items') {
        items(page === 'items' ? path : ['items', ...path.slice(2)]);
        app.insertAdjacentHTML('afterbegin', seasonNav('items'));
      } else seasonPage(path);
    } else if (['ideas', 'lab', 'bench', 'team', 'research'].includes(page)) {
      active = 'research';
      let current = 'research';
      if (page === 'lab' || sub === 'search') {
        const asked = page === 'lab' ? sub : slug;
        if (asked)
          Object.assign(view, {
            query: asked,
            source: 'any',
            start: '',
            owner: '',
            asc: '',
            lane: '',
            nokill: false,
            restricted: false,
            limit: 10,
          });
        lab();
        current = 'lab';
      } else if (page === 'bench' || sub === 'evidence') {
        compare();
        current = 'bench';
      } else if (page === 'team' || sub === 'team') {
        const who = page === 'team' ? sub : slug;
        if (Object.hasOwn(data.team.actors, who)) view.team = who;
        team();
        current = 'team';
      } else if (page === 'ideas' || ['test', 'pair', 'route'].includes(sub)) {
        current = 'ideas/' + (['route', 'test', 'pair'].includes(sub) ? sub : 'route');
        wResearch(['ideas', current.split('/')[1], slug]);
      } else if (sub === 'spark') {
        experiment();
        current = 'research/spark';
      } else mainResearch();
      app.insertAdjacentHTML('afterbegin', researchNav(current));
    } else {
      cleanState();
      home();
    }
    for (const a of document.querySelectorAll('.navwrap nav a'))
      if (a.getAttribute('href') === '#' + active) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    window.scrollTo(0, 0);
    if (scroll && $(scroll)) $(scroll).scrollIntoView({ block: 'start' });
    document.title =
      (requested
        ? requested.name
        : { home: 'BD 库', season: '赛季研究', research: 'BD 研发' }[active]) + ' · 流放之路 2';
  }
  window.addEventListener('hashchange', route);
  return route();
}
