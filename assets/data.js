// ===== 🐱 数据层：localStorage 为主，API 后台静默同步 =====
// 所有页面都通过这里的函数读写数据，不要直接操作 localStorage

// ========== 会话 ==========
function doLogout() {
  if (typeof API !== 'undefined') API.logout();
  else window.location.href = 'login.html';
}

// ========== 工具函数 ==========
function _read(key, fallback) {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch(e) { return fallback; }
}

function _write(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ========== 日记 (Diary) ==========
const DIARY_KEY = 'diaryEntries';

function getDiaryEntries() {
  return _read(DIARY_KEY, []);
}

function addDiaryEntry(entry) {
  const entries = getDiaryEntries();
  entries.unshift(entry);
  _write(DIARY_KEY, entries);
  _syncDiaryToServer(entries);
}

function updateDiaryEntries(entries) {
  _write(DIARY_KEY, entries);
  _syncDiaryToServer(entries);
}

function removeDiaryEntry(id) {
  const entries = getDiaryEntries().filter(e => e.id !== id);
  _write(DIARY_KEY, entries);
  _syncDiaryToServer(entries);
  // 也告诉后端删了这条（fire-and-forget）
  if (typeof API !== 'undefined' && API.isLoggedIn && API.isLoggedIn()) {
    API.del('/api/diary/' + id).catch(() => {});
  }
}

async function _syncDiaryToServer(entries) {
  if (typeof API === 'undefined' || !API.isLoggedIn || !API.isLoggedIn()) return;
  try { await API.post('/api/diary/sync', { entries }); } catch(e) {}
}

// ========== 资源 (Resources) ==========
const RESOURCES_KEY = 'resources';
const PRESETS_LOADED_KEY = 'presets_loaded';

// 预置资源（首次访问自动写入）
const PRESET_RESOURCES = [
  // 阶段一：入门认知
  { id:'preset-1', url:'https://www.woshipm.com/operate', name:'人人都是产品经理 - 运营频道', description:'国内最大的产品运营社区，看运营分类下的热门文章，快速建立对运营的认知', category:'产品运营', phase:'阶段一：入门认知', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-2', url:'https://www.niaogebiji.com', name:'鸟哥笔记 - 运营干货', description:'专注互联网运营和推广的实战文章，App推广、用户增长、活动运营都有', category:'产品运营', phase:'阶段一：入门认知', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-3', url:'https://www.sanjieke.cn', name:'三节课 - 运营课程', description:'有免费和付费的运营系统课，从入门到进阶都有体系化课程', category:'产品运营', phase:'阶段一：入门认知', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-4', url:'https://search.bilibili.com/all?keyword=产品运营入门', name:'B站 - 产品运营入门视频', description:'搜"产品运营入门"看播放量最高的视频，用视频快速理解运营是干什么的', category:'产品运营', phase:'阶段一：入门认知', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-5', url:'https://www.yunying.org', name:'运营研究社', description:'运营知识社区，有很多入门案例和实操分享', category:'产品运营', phase:'阶段一：入门认知', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  // 阶段二：核心技能
  { id:'preset-6', url:'https://36kr.com', name:'36氪 - 行业动态', description:'看互联网行业动态和新产品，培养业务感知力，了解行业在发生什么', category:'产品运营', phase:'阶段二：核心技能', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-7', url:'https://www.iresearch.cn', name:'艾瑞咨询 - 行业报告', description:'免费行业报告下载，学竞品分析和数据解读的必备数据源', category:'产品运营', phase:'阶段二：核心技能', difficulty:'进阶', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-8', url:'https://www.growingio.com', name:'GrowingIO - 数据分析教程', description:'用户行为分析工具，有免费教程教你如何做数据驱动运营', category:'产品运营', phase:'阶段二：核心技能', difficulty:'进阶', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-9', url:'https://wj.qq.com', name:'腾讯问卷 - 用户调研工具', description:'免费做用户调研问卷，练用户研究技能，学会设计问卷和分析结果', category:'产品运营', phase:'阶段二：核心技能', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-10', url:'https://js.design', name:'即时设计 - 产品原型工具', description:'免费在线原型设计工具，理解产品和设计是怎么协作的', category:'通用技能', phase:'阶段二：核心技能', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-11', url:'https://www.amazon.com/s?k=product+operations', name:'Amazon - 跨境电商选品参考', description:'看海外热销产品，理解选品逻辑和市场需求分析', category:'跨境电商', phase:'阶段二：核心技能', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  // 阶段三：求职实战
  { id:'preset-12', url:'https://www.nowcoder.com', name:'牛客网 - 运营面经', description:'搜"产品运营面经"看真实面试题和别人怎么回答的，面试前必刷', category:'产品运营', phase:'阶段三：求职实战', difficulty:'进阶', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-13', url:'https://www.xiaohongshu.com/search_result?keyword=产品运营面试', name:'小红书 - 运营求职经验', description:'搜面试经验、简历模板、转行心得，很多真实的求职分享', category:'产品运营', phase:'阶段三：求职实战', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' },
  { id:'preset-14', url:'https://maimai.cn', name:'脉脉 - 运营人脉与招聘', description:'看运营岗位的招聘JD要求，倒推你需要学什么，还可以找内推', category:'产品运营', phase:'阶段三：求职实战', difficulty:'入门', status:'未读', addedAt:'2026-06-17', meta:'' }
];

function initPresetResources() {
  if (localStorage.getItem(PRESETS_LOADED_KEY)) return;
  const existing = getResources();
  const existingUrls = new Set(existing.map(r => r.url));
  const toAdd = PRESET_RESOURCES.filter(p => !existingUrls.has(p.url));
  if (toAdd.length > 0) {
    _write(RESOURCES_KEY, [...existing, ...toAdd]);
    _syncResourcesToServer(getResources());
  }
  localStorage.setItem(PRESETS_LOADED_KEY, 'true');
}

function getResources() {
  return _read(RESOURCES_KEY, []);
}

function addResource(resource) {
  const resources = getResources();
  resources.unshift(resource);
  _write(RESOURCES_KEY, resources);
  _syncResourcesToServer(resources);
}

function updateResources(resources) {
  _write(RESOURCES_KEY, resources);
  _syncResourcesToServer(resources);
}

function removeResource(id) {
  const resources = getResources().filter(r => r.id !== id);
  _write(RESOURCES_KEY, resources);
  _syncResourcesToServer(resources);
  if (typeof API !== 'undefined' && API.isLoggedIn && API.isLoggedIn()) {
    API.del('/api/resources/' + id).catch(() => {});
  }
}

async function _syncResourcesToServer(resources) {
  if (typeof API === 'undefined' || !API.isLoggedIn || !API.isLoggedIn()) return;
  try { await API.post('/api/resources/sync', { resources }); } catch(e) {}
}

// ========== 学习知识点 (Learned Topics) ==========
const TOPICS_KEY = 'learnedTopics';

function getLearnedTopics() {
  return _read(TOPICS_KEY, []);
}

function toggleLearnedTopic(noteId) {
  const topics = getLearnedTopics();
  const idx = topics.indexOf(noteId);
  if (idx > -1) {
    topics.splice(idx, 1);
  } else {
    topics.push(noteId);
  }
  _write(TOPICS_KEY, topics);
  _syncTopicsToServer(topics);
  return idx === -1; // true = 刚学完, false = 取消
}

function setLearnedTopics(topics) {
  _write(TOPICS_KEY, topics);
  _syncTopicsToServer(topics);
}

async function _syncTopicsToServer(topics) {
  if (typeof API === 'undefined' || !API.isLoggedIn || !API.isLoggedIn()) return;
  try { await API.post('/api/topics/sync', { topics }); } catch(e) {}
}

// ========== 从服务器拉取数据（登录后调用） ==========
async function pullDataFromServer() {
  if (typeof API === 'undefined' || !API.isLoggedIn || !API.isLoggedIn()) return;
  try {
    // 拉日记
    const diaryData = await API.get('/api/diary');
    if (diaryData && !diaryData.error && Array.isArray(diaryData) && diaryData.length > 0) {
      _write(DIARY_KEY, diaryData);
    }
    // 拉资源
    const resData = await API.get('/api/resources');
    if (resData && !resData.error && Array.isArray(resData) && resData.length > 0) {
      _write(RESOURCES_KEY, resData);
    }
    // 拉知识点
    const topicsData = await API.get('/api/topics');
    if (topicsData && !topicsData.error && Array.isArray(topicsData) && topicsData.length > 0) {
      _write(TOPICS_KEY, topicsData);
    }
  } catch(e) { /* 静默失败，用本地数据 */ }
}

// ========== 登录后初始化 ==========
async function initAfterLogin() {
  await pullDataFromServer();  // 从服务器拉最新数据
  initPresetResources();       // 确保预置资源存在
}

// ========== 导出全部数据 ==========
function exportAllData() {
  const data = {
    diaryEntries: getDiaryEntries(),
    resources: getResources(),
    learnedTopics: getLearnedTopics(),
    exportedAt: new Date().toISOString()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = '小猫学运营_数据备份_' + new Date().toISOString().split('T')[0] + '.json';
  a.click();
  return data;
}

function importAllData(jsonData) {
  if (jsonData.diaryEntries) _write(DIARY_KEY, jsonData.diaryEntries);
  if (jsonData.resources) _write(RESOURCES_KEY, jsonData.resources);
  if (jsonData.learnedTopics) _write(TOPICS_KEY, jsonData.learnedTopics);
  // 后台同步到服务器
  _syncDiaryToServer(getDiaryEntries());
  _syncResourcesToServer(getResources());
  _syncTopicsToServer(getLearnedTopics());
}

function resetAllData() {
  localStorage.removeItem(DIARY_KEY);
  localStorage.removeItem(RESOURCES_KEY);
  localStorage.removeItem(TOPICS_KEY);
  localStorage.removeItem(PRESETS_LOADED_KEY);
}
