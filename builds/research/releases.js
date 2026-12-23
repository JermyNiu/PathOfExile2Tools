// A single manifest pins the entire update. Every payload is immutable and
// cached by content, so an open tab keeps using its original file set.
const allowed = /^[0-9a-f]{64}\.(?:csv|json|zip)$/;
const baseDigest = '0dc88f213ea677fc1eb0addcde369d48c5732a4eb6915446e42ac64a1f517c98';

function asset(manifest, name, extension) {
  if (!allowed.test(name) || !name.endsWith(extension) || !Object.hasOwn(manifest.objects, name)) {
    throw new Error('BD 发布文件未登记');
  }
  return 'research/live/objects/' + name;
}

async function jsonAt(path, noCache = false) {
  const res = await fetch(path, { credentials: 'same-origin', cache: noCache ? 'no-store' : 'default' });
  if (!res.ok) throw new Error('研究数据未就绪');
  return res.json();
}

export async function attachRelease(data) {
  const manifest = await jsonAt('research/live/manifest.json?rev=' + Date.now(), true);
  if (manifest.schema !== 1 || manifest.base !== baseDigest) throw new Error('BD 基准版本不匹配');
  const W = data.watch;
  const fallback = { 可玩: '能玩', 已失效: '不能玩' };
  if (!manifest.index && !manifest.parent) {
    // Initialization is useful when deploying the new reader before the first data release.
    data.verdicts = Object.fromEntries(
      W.profiles.map((p) => [
        p.id,
        {
          status: fallback[p.current.state] || '待确认',
          scene: p.current.place,
          reason: p.current.why,
          checked: p.current.checked,
          variant: p.current.selected,
        },
      ]),
    );
    return new Map();
  }
  const [changes, judgments] = await Promise.all([
    jsonAt(asset(manifest, manifest.index, '.json')),
    jsonAt(asset(manifest, manifest.judgments, '.json')),
  ]);
  const sources = new Map();
  const index = new Map(W.profiles.map((p, i) => [p.id, i]));
  if (Object.keys(changes).length !== Object.keys(manifest.records).length) throw new Error('不完整的发布记录');
  for (const [key, row] of Object.entries(changes)) {
    if (
      !Object.hasOwn(manifest.records, key) ||
      key !== row.profile.id ||
      !/^[a-zA-Z][\w-]{1,47}$/.test(key) ||
      key.startsWith('me_') ||
      key === 'ICE-CN' ||
      row.scope.realm !== W.scope.realm ||
      row.scope.league !== W.scope.league ||
      row.scope.tree !== W.scope.tree
    )
      throw new Error('跨版本或错误的 BD');
    const previous = index.has(key);
    if (row.asset === 'base' && !previous) throw new Error('找不到基准配装');
    if (row.asset && row.asset !== 'base') sources.set(key, asset(manifest, row.asset, '.json'));
    const profile = { ...row.profile, release: row.release };
    if (previous) W.profiles[index.get(key)] = profile;
    else W.profiles.push(profile);
    data.shelf[key] = row.shelf;
    data.mechanisms.base[key] = key;
    data.mechanisms.cases[key] = row.base;
    for (const [uid, detail] of Object.entries(row.detail)) {
      const id = 'published:' + key + '/' + uid;
      data.mechanisms.byVariant[uid] = id;
      data.mechanisms.cases[id] = detail.mechanism;
      data.advice[uid] = detail.advice;
    }
  }
  if (
    W.profiles.length !== manifest.counts.profiles ||
    W.profiles.some(
      (p) =>
        judgments[p.id]?.variant !== p.current.selected ||
        judgments[p.id]?.research !== (p.group === '自研原型') ||
        (judgments[p.id]?.rulePob && !/^[a-f0-9]{40}$/.test(judgments[p.id].rulePob)) ||
        !['能玩', '待确认', '不能玩'].includes(judgments[p.id]?.status),
    )
  )
    throw new Error('构筑与复核的形态不一致');
  for (const p of W.profiles) {
    const review = judgments[p.id].review;
    if (review) {
      if (review.sourceNoteUpdated) delete p.current.sourceNote;
      if (review.mechanism && !Object.hasOwn(changes, p.id)) {
        data.mechanisms.cases[data.mechanisms.base[p.id]] = review.mechanism;
      }
      for (const key of ['season', 'game', 'equip', 'grow', 'lack']) {
        if (typeof review.display[key] === 'string') p.current[key] = review.display[key];
      }
    }
  }
  data.verdicts = judgments;
  W.stats.profiles = W.profiles.length;
  W.stats.families = new Set(W.profiles.map((p) => p.family)).size;
  const pack = document.querySelector('.pack-link');
  pack.href = asset(manifest, manifest.exports.loadouts, '.zip');
  pack.download = 'POE2-BD-' + manifest.exports.loadouts.slice(0, 10) + '.zip';
  const publicFiles = W.profiles
    .filter((p) => p.group !== '自研原型')
    .flatMap((p) => data.shelf[p.id] || [])
    .reduce((n, form) => n + form.files.length, 0);
  pack.title = '下载 BD 库的 ' + publicFiles + ' 份配装文件和 3 张资料表。自研原型请在 BD 研发中单独下载。';
  for (const anchor of document.querySelectorAll('[data-table]')) {
    anchor.href = asset(manifest, manifest.exports[anchor.dataset.table], '.csv');
    anchor.download = anchor.dataset.table + '.csv';
  }
  return sources;
}
