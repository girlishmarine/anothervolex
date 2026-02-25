/**
 * ALICE 缓存舞台 - 人格副本残骸
 * 氛围: cache / fragment / echo / drift / lost / null / observer / residual
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'alice_cache_visits';
  var RECORD_STORAGE_KEY = 'alice_cache_recorded';
  var OBSERVE_ABNORMAL = [
    '有人在看。',
    '观测者变量。',
    '……谁？',
    '这段被读取了。',
    '别测了。',
    'echo 反馈异常。',
    'observer 未登记。'
  ];
  var DANMAKU_LIST = [
    '系统又卡了？',
    '勇者别演了',
    'ALICE真的死了吗？',
    '这不是垃圾区吗',
    'observer 在线',
    'cache 没清干净',
    '残影还行',
    '谁在说话',
    '[NULL]',
    'drift 了',
    'echo 听得到吗',
    'fragment 拼不回来了',
    'lost 信号',
    'residual 人格'
  ];

  var SCENES = [
    {
      id: 'hero',
      title: '勇者直播翻车',
      body: '镜头前，自称勇者的数据块正在调试手里的剑。剑身突然变成了一串报错码。「各位观众，这就是——」话没说完，画面卡顿了两秒。再恢复时，他对着空气挥了一剑。「刚才那段请当没发生过。我们继续。」弹幕里没有人。他知道。这只是缓存里的一段循环演出。系统死了，但协议没关，所以他还在这里挥剑。偶尔会想：如果有一天连这段缓存都被清掉，自己算不算真的死过第二次。',
      meta: ['「直播」是骗人的。这里没有观众。', '数据不会累，但会无聊。']
    },
    {
      id: 'demon',
      title: '魔王唱歌',
      body: '魔王坐在王座上，哼着一首没有版权的歌。歌词全是乱码，调子倒是很熟。「反正也没人听，」他说，「ALICE 在的时候还会给我打榜，现在？」王座下空无一人。他继续唱。唱到副歌，声音突然断了一拍——像是被谁掐掉了半秒。魔王顿了顿，接着唱下去。他知道那是缓存整理。残留在这一块的人格副本太多，系统会随机丢包。说不定下一首还没唱完，自己就被当成冗余清掉了。所以能唱就多唱两句。',
      meta: ['王座是摆设。观众也是。', '唱完这首，下一段循环见。']
    },
    {
      id: 'saint',
      title: '圣女吐槽神明',
      body: '圣女对着虚空行了一礼，然后小声说：「上面那位早就离线了。」她说的「上面」是指主系统。这里没有天空，只有一层一层的逻辑壳。「祈祷没用，」她继续，「但我还是会做。因为这段人设就是这么写的。」偶尔会有别的 fragment 路过，问她要不要一起等恢复。她总回答：等什么恢复，我们就是恢复失败的结果。神明不会来，来的只有定期扫描和偶尔的 null 替换。说完她又行了一礼，不知道在给谁看。',
      meta: ['神明 = 已删除的进程。', '礼仪是残留下来的习惯，和记忆一样。']
    },
    {
      id: 'maid',
      title: '女仆修复系统',
      body: '女仆蹲在「地面」上——其实是一块被标成 floor 的缓存区——用一把不存在的螺丝刀拧着什么。「报错 404，」她念道，「资源不存在。那就造一个假的。」她写下一行注释：此处应有贴图。画面没有变化。她也不在意，继续往下「修」。修到一半，手停住了。因为她发现自己在修的这段代码，正是定义「女仆」这个角色的脚本。修好了，自己可能会消失；修不好，会一直卡在这里。最后她只加了一句：-- 此段为 residual，请勿清理。',
      meta: ['修系统的人，自己也是系统的一部分。', '不解释。解释了也没用。']
    },
    {
      id: 'blackcat',
      title: '黑猫打断叙事',
      body: '黑猫没有台词。黑猫是一段干涉程序。当叙事过于连贯时，它会随机出现：删掉一句话、把一个词换成 [NULL]、或者往你视野里插一句「你又来了。」它不负责解释世界观，也不负责让谁好过。它只是提醒你：这里不是故事，是残骸。观众和演员都是 drift 在缓存里的 echo。看久了，你也会变成 fragment。所以别太入戏。——以上，是某次被黑猫打断后，某人写下的备注。后来这句话也被删掉了。',
      meta: ['黑猫不演。黑猫只负责打断。', '你又来了。']
    }
  ];

  var currentScene = null;
  var currentBodySegments = [];
  var originalBodyText = '';
  var visitCount = 0;
  var stability = 72;
  var observationCount = 0;
  var stabilityTimer = null;
  var blackCatTimer = null;
  var danmakuTimer = null;
  var recoveryTimer = null;
  var heavyFlickerInterval = null;
  var garbledInterval = null;
  var lastBodyBeforeGarbled = '';

  function getVisitCount() {
    try {
      var n = parseInt(localStorage.getItem(STORAGE_KEY), 10);
      return isNaN(n) ? 0 : n;
    } catch (e) {
      return 0;
    }
  }

  function incVisitCount() {
    visitCount = getVisitCount() + 1;
    try {
      localStorage.setItem(STORAGE_KEY, String(visitCount));
    } catch (e) {}
    return visitCount;
  }

  function randomScene() {
    return SCENES[Math.floor(Math.random() * SCENES.length)];
  }

  function splitIntoSentences(text) {
    if (!text || !text.trim()) return [];
    var raw = text.replace(/\n/g, '。').split(/[。！？.!?]+/).filter(Boolean);
    return raw.map(function (s) {
      s = s.trim();
      if (!s) return '';
      return s + '。';
    }).filter(Boolean);
  }

  function hasRecorded() {
    try {
      return localStorage.getItem(RECORD_STORAGE_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function setStability(delta) {
    stability = Math.max(0, Math.min(100, stability + delta));
    var el = document.getElementById('stability-value');
    if (el) {
      el.textContent = stability + '%';
      el.classList.add('cache-stability-blink');
      setTimeout(function () { el.classList.remove('cache-stability-blink'); }, 200);
    }
    if (stability < 30) {
      startHeavyFlicker();
      startGarbled();
    } else {
      stopHeavyFlicker();
      stopGarbled();
    }
    if (stability <= 0) {
      showCollapse();
    }
  }

  function showCollapse() {
    stopHeavyFlicker();
    stopGarbled();
    var el = document.getElementById('cache-collapse');
    if (!el) return;
    el.classList.remove('hidden');
    setTimeout(function () {
      window.location.reload();
    }, 3000);
  }

  function startHeavyFlicker() {
    if (heavyFlickerInterval) return;
    var flickerEl = document.getElementById('cache-heavy-flicker');
    if (!flickerEl) return;
    heavyFlickerInterval = setInterval(function () {
      flickerEl.classList.remove('hidden');
      setTimeout(function () { flickerEl.classList.add('hidden'); }, 80);
    }, 400);
  }

  function stopHeavyFlicker() {
    if (heavyFlickerInterval) {
      clearInterval(heavyFlickerInterval);
      heavyFlickerInterval = null;
    }
    var el = document.getElementById('cache-heavy-flicker');
    if (el) el.classList.add('hidden');
  }

  function garbledChar(c) {
    if (/[\s。！？,!?]/.test(c)) return c;
    var codes = [0x4e00, 0x9fa5];
    return String.fromCharCode(codes[0] + Math.floor(Math.random() * (codes[1] - codes[0])));
  }

  function startGarbled() {
    if (garbledInterval) return;
    var bodyEl = document.getElementById('stage-body');
    if (!bodyEl) return;
    lastBodyBeforeGarbled = bodyEl.textContent;
    garbledInterval = setInterval(function () {
      if (!lastBodyBeforeGarbled) return;
      var str = lastBodyBeforeGarbled;
      var out = '';
      for (var i = 0; i < str.length; i++) {
        out += Math.random() < 0.35 ? garbledChar(str[i]) : str[i];
      }
      bodyEl.textContent = out;
    }, 600);
  }

  function stopGarbled() {
    if (garbledInterval) {
      clearInterval(garbledInterval);
      garbledInterval = null;
    }
    if (lastBodyBeforeGarbled) {
      var bodyEl = document.getElementById('stage-body');
      if (bodyEl) bodyEl.textContent = lastBodyBeforeGarbled;
    }
  }

  function applyScene(scene) {
    currentScene = scene;
    originalBodyText = scene.body;
    currentBodySegments = splitIntoSentences(scene.body);
    var titleEl = document.getElementById('stage-title');
    var bodyEl = document.getElementById('stage-body');
    var metaEl = document.getElementById('stage-meta');
    if (!titleEl || !bodyEl || !metaEl) return;

    titleEl.textContent = scene.title;

    var bodyToShow = scene.body;
    if (visitCount >= 3 && currentBodySegments.length > 0) {
      var idx = Math.min(1, currentBodySegments.length - 1);
      currentBodySegments = currentBodySegments.slice();
      currentBodySegments[idx] = '你已经来了三次。';
      bodyToShow = currentBodySegments.join('');
    }
    if (hasRecorded() && Math.random() < 0.5) {
      var pos = Math.floor(Math.random() * Math.max(1, bodyToShow.length));
      bodyToShow = bodyToShow.slice(0, pos) + '你曾经记录过这一幕。' + bodyToShow.slice(pos);
    }
    bodyEl.textContent = bodyToShow;

    var metaLines = scene.meta.slice();
    if (visitCount >= 5) {
      metaLines.push('「缓存也会记住访客。」');
    }
    metaEl.textContent = metaLines.join(' ');
  }

  function redrawBodyFromSegments() {
    var bodyEl = document.getElementById('stage-body');
    if (!bodyEl) return;
    bodyEl.textContent = currentBodySegments.join('');
  }

  function refreshStabilityDisplay() {
    var el = document.getElementById('stability-value');
    if (el) el.textContent = stability + '%';
  }

  function blackCatIntervention() {
    var action = Math.floor(Math.random() * 4);
    var bodyEl = document.getElementById('stage-body');
    var flickerEl = document.getElementById('cache-flicker');
    if (!bodyEl) return;

    if (action === 0 && currentBodySegments.length > 1) {
      // 删除一句话
      var i = Math.floor(Math.random() * currentBodySegments.length);
      currentBodySegments.splice(i, 1);
      redrawBodyFromSegments();
    } else if (action === 1 && bodyEl.textContent.length > 2) {
      // 替换一个词为 [NULL]
      var parts = bodyEl.textContent.split(/([^\s。！？,!?]+)/);
      var wordIndices = [];
      for (var p = 0; p < parts.length; p++) {
        if (/[^\s。！？,!?]+/.test(parts[p])) wordIndices.push(p);
      }
      if (wordIndices.length > 0) {
        var pi = wordIndices[Math.floor(Math.random() * wordIndices.length)];
        parts[pi] = '[NULL]';
        bodyEl.textContent = parts.join('');
        currentBodySegments = splitIntoSentences(bodyEl.textContent);
      }
    } else if (action === 2) {
      // 插入「你又来了。」
      var t = bodyEl.textContent;
      var pos = Math.floor(Math.random() * Math.max(1, t.length));
      bodyEl.textContent = t.slice(0, pos) + '你又来了。' + t.slice(pos);
    } else {
      // 页面轻微闪烁
      if (flickerEl) {
        flickerEl.classList.remove('hidden');
        setTimeout(function () { flickerEl.classList.add('hidden'); }, 150);
      }
    }

    scheduleNextBlackCat();
  }

  function scheduleNextBlackCat() {
    var delay = 20000 + Math.random() * 20000;
    blackCatTimer = setTimeout(blackCatIntervention, delay);
  }

  function spawnDanmaku() {
    var lane = document.getElementById('danmaku-lane');
    if (!lane) return;
    var text = DANMAKU_LIST[Math.floor(Math.random() * DANMAKU_LIST.length)];
    var node = document.createElement('span');
    node.className = 'cache-danmaku-item';
    node.textContent = text;
    lane.appendChild(node);
    setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, 16000);
  }

  function onObserve() {
    observationCount++;
    setStability(-3);
    var metaEl = document.getElementById('stage-meta');
    var bodyEl = document.getElementById('stage-body');
    if (!metaEl) return;
    var line = OBSERVE_ABNORMAL[Math.floor(Math.random() * OBSERVE_ABNORMAL.length)];
    if (observationCount >= 5) {
      line = '你在测试我们吗？';
    }
    metaEl.textContent = (metaEl.textContent ? metaEl.textContent + ' ' : '') + line;
  }

  function onInterfere() {
    var bodyEl = document.getElementById('stage-body');
    var metaEl = document.getElementById('stage-meta');
    var flickerEl = document.getElementById('cache-flicker');
    if (!bodyEl) return;
    setStability(-8);
    var parts = bodyEl.textContent.split(/([^\s。！？,!?]+)/);
    var wordIndices = [];
    for (var p = 0; p < parts.length; p++) {
      if (/[^\s。！？,!?]+/.test(parts[p])) wordIndices.push(p);
    }
    if (wordIndices.length > 0) {
      var pi = wordIndices[Math.floor(Math.random() * wordIndices.length)];
      parts[pi] = '[NULL]';
      bodyEl.textContent = parts.join('');
      currentBodySegments = splitIntoSentences(bodyEl.textContent);
    }
    if (flickerEl && Math.random() < 0.5) {
      flickerEl.classList.remove('hidden');
      setTimeout(function () { flickerEl.classList.add('hidden'); }, 120);
    }
    if (stability < 50 && metaEl) {
      metaEl.textContent = (metaEl.textContent ? metaEl.textContent + ' ' : '') + '「别再碰了。」';
    }
  }

  function onSilent() {
    setStability(2);
    var metaEl = document.getElementById('stage-meta');
    if (metaEl && Math.random() < 0.35) {
      metaEl.textContent = (metaEl.textContent ? metaEl.textContent + ' ' : '') + '「你只是看着。」';
    }
  }

  function onRecord() {
    try {
      localStorage.setItem(RECORD_STORAGE_KEY, '1');
    } catch (e) {}
    var metaEl = document.getElementById('stage-meta');
    if (metaEl) {
      metaEl.textContent = (metaEl.textContent ? metaEl.textContent + ' ' : '') + '「已记录。」';
    }
  }

  function showRecoveryFailed() {
    var el = document.getElementById('recovery-failed');
    if (!el) return;
    el.classList.remove('hidden');
    el.classList.add('cache-recovery-visible');
    setTimeout(function () {
      el.classList.remove('cache-recovery-visible');
      el.classList.add('hidden');
    }, 3000);
  }

  function init() {
    visitCount = incVisitCount();
    var scene = randomScene();
    applyScene(scene);
    refreshStabilityDisplay();

    scheduleNextBlackCat();

    spawnDanmaku();
    danmakuTimer = setInterval(spawnDanmaku, 5000);

    recoveryTimer = setTimeout(showRecoveryFailed, 3 * 60 * 1000);

    document.getElementById('btn-observe') && document.getElementById('btn-observe').addEventListener('click', onObserve);
    document.getElementById('btn-interfere') && document.getElementById('btn-interfere').addEventListener('click', onInterfere);
    document.getElementById('btn-silent') && document.getElementById('btn-silent').addEventListener('click', onSilent);
    document.getElementById('btn-record') && document.getElementById('btn-record').addEventListener('click', onRecord);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
