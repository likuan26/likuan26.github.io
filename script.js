// 作息时间表数据
const SCHEDULE_DATA = {
  morning: {
    badge: "☀️ 早班巡逻",
    title: "用粉嫩鼻尖轻触你的脸颊",
    text: "无论闹钟设在几点，酥糖都会在清晨六点半准时上线。先是轻声发出“咪——呜”的试探，如果人类还没睁眼，就会踏着小碎步在被子上精准踩奶，直到早餐碗被端上餐垫。",
    location: "📍 地点：主卧床头",
    mood: "💬 心声：“快醒醒，该上早朝啦！”",
  },
  forenoon: {
    badge: "🕊️ 窗台观察",
    title: "每天例行的鸟类纪录片时间",
    text: "吃饱喝足后，酥糖会蹲在飘窗的亚麻垫上，认真观察窗外飞过的麻雀和晃动的树叶。遇到特别近的小鸟时，下巴会发出“咔咔咔”的神奇电报声。",
    location: "📍 地点：客厅南向飘窗",
    mood: "💬 心声：“那只小麻雀好像在挑衅本喵。”",
  },
  afternoon: {
    badge: "🥐 午睡充能",
    title: "太阳照到哪里，就融化在哪里",
    text: "下午两点半是酥糖电量最省电的模式。它会追着橡木地板上的长方形光斑移动，把自己卷成一块松软的牛角包，偶尔梦里还会抽动两下胡须。",
    location: "📍 地点：阳光地板 / 针织毯旁",
    mood: "💬 心声：“呼噜……冻干……别吵我……”",
  },
  evening: {
    badge: "🪶 狩猎高峰",
    title: "晚餐前的 15 分钟羽毛大作战",
    text: "傍晚天色刚暗下来，酥糖就会叼着最喜欢的羽毛逗猫棒放到你脚边。先是压低身体左右摇晃准备起跳，接着来一个优雅但偶尔扑空的空中转身。",
    location: "📍 地点：客厅地毯中央",
    mood: "💬 心声：“快挥起来！我要抓住那根羽毛！”",
  },
  night: {
    badge: "🌙 晚安伴眠",
    title: "短跑五分钟，然后乖乖贴着你睡",
    text: "睡前通常会有五分钟“莫名其妙满屋冲刺”的例行运动，发泄完最后一点精力后，它会跳上床尾卷成一团，用稳定又温柔的呼噜声哄你入睡。",
    location: "📍 地点：枕边与被角",
    mood: "💬 心声：“今天也辛苦啦，晚安人类。”",
  },
};

// 互动配置
const INTERACTIONS = {
  head: {
    points: 3,
    particles: ["💛", "✨", "🐾"],
    speeches: [
      "耳朵好痒~ 再多揉两下头顶嘛！",
      "呼噜噜……你的手掌好暖和呀。",
      "眯起眼睛表示非常满意本场服务！",
    ],
  },
  chin: {
    points: 5,
    particles: ["🧡", "🎵", "💛"],
    speeches: [
      "就是那里！下巴正中间！咕噜咕噜咕噜——",
      "哎呀，头都要舒服得仰到天上去了~",
      "已开启双倍马达呼噜声模式！",
    ],
  },
  treat: {
    points: 8,
    particles: ["🐟", "💖", "🌟"],
    speeches: [
      "是冻干小鱼干！！你是全世界最好的人类！",
      "啊呜啊呜……还有第二颗吗？（眨巴大眼睛）",
      "吃饱了，现在愿意给你摸一分钟肚子！",
    ],
  },
  toy: {
    points: 4,
    particles: ["🪶", "⚡", "✨"],
    speeches: [
      "看我的腾空扑击——呜哇，差点抓到！",
      "咻——！这根羽毛今天别想逃出我的手掌心！",
      "玩得好开心，尾巴尖都竖起来啦！",
    ],
  },
};

const HERO_QUOTES = [
  "今天的阳光刚刚好，适合在地板上摊成一块软绵绵的酥糖饼。",
  "只要你伸出手，我就把毛茸茸的脑袋主动塞进你的掌心里。",
  "刚刚巡视完整个客厅，一切安全，只差一小块冻干犒劳。",
  "喵呜~ 别光顾着看屏幕啦，记得多喝水，顺便摸摸我。",
];

let affection = 88;
let interactionTotal = 0;
let audioCtx = null;

// 元素引用
const navAffectionEl = document.getElementById("nav-affection");
const affectionValueEl = document.getElementById("affection-value");
const affectionBarEl = document.getElementById("affection-bar");
const affectionRankEl = document.getElementById("affection-rank");
const catSpeechEl = document.getElementById("cat-speech");
const catAvatarWrapEl = document.getElementById("cat-avatar-wrap");
const floatingHeartsEl = document.getElementById("floating-hearts");
const interactionTotalEl = document.getElementById("interaction-total");
const soundToggleEl = document.getElementById("sound-toggle");
const energyTextEl = document.getElementById("energy-text");
const energyFillEl = document.getElementById("energy-fill");
const liveStatusEl = document.getElementById("live-status");
const heroMoodQuoteEl = document.getElementById("hero-mood-quote");

// 轻柔的 Web Audio 提示音（纯合成，无外部音频依赖）
function playSoftMeowSound(type) {
  if (!soundToggleEl?.checked) return;
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type === "chin" ? "sine" : "triangle";

    const baseFreq = type === "treat" ? 580 : type === "toy" ? 640 : 490;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.28, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + 0.22);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  } catch {
    // 忽略浏览器音频限制错误
  }
}

function getRankLabel(score) {
  if (score >= 100) return "等级：满级认证 · 专属首席铲屎官 👑";
  if (score >= 95) return "等级：贴心挚友 · 准许随时摸肚皮 💛";
  return "等级：信赖小伙伴 🐾";
}

function spawnParticles(emojis) {
  if (!floatingHeartsEl) return;
  for (let i = 0; i < 4; i++) {
    const span = document.createElement("span");
    span.className = "float-particle";
    span.textContent = emojis[i % emojis.length];
    const offset = (Math.random() - 0.5) * 90;
    span.style.setProperty("--dx", `${offset}px`);
    span.style.animationDelay = `${i * 0.06}s`;
    floatingHeartsEl.appendChild(span);
    setTimeout(() => span.remove(), 1100);
  }
}

function triggerInteraction(actionKey) {
  const config = INTERACTIONS[actionKey];
  if (!config) return;

  affection = Math.min(100, affection + config.points);
  interactionTotal += 1;

  if (navAffectionEl) navAffectionEl.textContent = String(affection);
  if (affectionValueEl) affectionValueEl.textContent = `${affection} / 100`;
  if (affectionBarEl) affectionBarEl.style.width = `${affection}%`;
  if (affectionRankEl) affectionRankEl.textContent = getRankLabel(affection);
  if (interactionTotalEl) interactionTotalEl.textContent = String(interactionTotal);

  const randomSpeech = config.speeches[Math.floor(Math.random() * config.speeches.length)];
  if (catSpeechEl) catSpeechEl.textContent = randomSpeech;

  if (catAvatarWrapEl) {
    catAvatarWrapEl.classList.remove("purring");
    void catAvatarWrapEl.offsetWidth;
    catAvatarWrapEl.classList.add("purring");
  }

  spawnParticles(config.particles);
  playSoftMeowSound(actionKey);
}

// 绑定互动按钮
document.querySelectorAll(".action-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    triggerInteraction(btn.dataset.action);
  });
});

// 首屏“摸摸酥糖”按钮
const heroPetBtn = document.getElementById("hero-pet-btn");
if (heroPetBtn) {
  heroPetBtn.addEventListener("click", () => {
    const quote = HERO_QUOTES[Math.floor(Math.random() * HERO_QUOTES.length)];
    if (heroMoodQuoteEl) heroMoodQuoteEl.textContent = quote;
    if (liveStatusEl) liveStatusEl.textContent = "💛 正在享受人类抚摸中";
    const energy = Math.min(100, 92 + Math.floor(Math.random() * 8));
    if (energyTextEl) energyTextEl.textContent = `${energy}%`;
    if (energyFillEl) energyFillEl.style.width = `${energy}%`;
    triggerInteraction("head");
  });
}

// 性格进度条滚动触发动画
const traitFills = document.querySelectorAll(".trait-fill");
if ("IntersectionObserver" in window && traitFills.length) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.style.width = `${el.dataset.width || 0}%`;
          obs.unobserve(el);
        }
      });
    },
    { threshold: 0.25 }
  );
  traitFills.forEach((el) => observer.observe(el));
} else {
  traitFills.forEach((el) => {
    el.style.width = `${el.dataset.width || 0}%`;
  });
}

// 作息时间轴切换
const timeTabs = document.querySelectorAll(".time-tab");
const detailBadgeEl = document.getElementById("detail-badge");
const detailTitleEl = document.getElementById("detail-title");
const detailTextEl = document.getElementById("detail-text");
const detailLocationEl = document.getElementById("detail-location");
const detailMoodEl = document.getElementById("detail-mood");

timeTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const slot = tab.dataset.slot;
    const data = SCHEDULE_DATA[slot];
    if (!data) return;

    timeTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");

    if (detailBadgeEl) detailBadgeEl.textContent = data.badge;
    if (detailTitleEl) detailTitleEl.textContent = data.title;
    if (detailTextEl) detailTextEl.textContent = data.text;
    if (detailLocationEl) detailLocationEl.textContent = data.location;
    if (detailMoodEl) detailMoodEl.textContent = data.mood;
  });
});

// 照片画廊灯箱
const lightboxEl = document.getElementById("lightbox");
const lightboxImgEl = document.getElementById("lightbox-img");
const lightboxDateEl = document.getElementById("lightbox-date");
const lightboxCaptionEl = document.getElementById("lightbox-caption");
const lightboxCloseEl = document.getElementById("lightbox-close");
const lightboxBackdropEl = document.getElementById("lightbox-backdrop");

function closeLightbox() {
  if (lightboxEl) lightboxEl.hidden = true;
}

document.querySelectorAll(".photo-card").forEach((card) => {
  card.addEventListener("click", () => {
    const img = card.querySelector("img");
    if (!img || !lightboxEl) return;
    lightboxImgEl.src = img.getAttribute("src");
    lightboxImgEl.alt = img.getAttribute("alt") || "酥糖照片";
    lightboxDateEl.textContent = card.dataset.date || "";
    lightboxCaptionEl.textContent = card.dataset.caption || "";
    lightboxEl.hidden = false;
  });
});

lightboxCloseEl?.addEventListener("click", closeLightbox);
lightboxBackdropEl?.addEventListener("click", closeLightbox);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeLightbox();
});

// 留言板新增便签
const noteForm = document.getElementById("note-form");
const notesWall = document.getElementById("notes-wall");
const visitorNameInput = document.getElementById("visitor-name");
const visitorMessageInput = document.getElementById("visitor-message");

noteForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = visitorNameInput.value.trim();
  const message = visitorMessageInput.value.trim();
  if (!name || !message || !notesWall) return;

  const article = document.createElement("article");
  article.className = `sticky-note ${notesWall.children.length % 2 === 0 ? "note-warm" : "note-sage"}`;

  const bodyP = document.createElement("p");
  bodyP.className = "note-body";
  bodyP.textContent = `“${message}”`;

  const footer = document.createElement("footer");
  footer.className = "note-meta";
  const authorEl = document.createElement("strong");
  authorEl.textContent = `—— ${name}`;
  const timeEl = document.createElement("span");
  timeEl.textContent = "刚刚";

  footer.appendChild(authorEl);
  footer.appendChild(timeEl);
  article.appendChild(bodyP);
  article.appendChild(footer);

  notesWall.prepend(article);
  noteForm.reset();
});
