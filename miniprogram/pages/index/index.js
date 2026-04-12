// pages/index/index.js
// 首页：艺术展厅入口 — 轮播作品 + 推荐风格
const app = getApp();

// 轮播图：本地路径（运行 scripts/download-carousel-images.sh 生成，真机不走路由、不占 downloadFile 域名）
// 代理默认 127.0.0.1:6454 见该脚本；立体主义为 PNG，其余为 JPG
const CAROUSEL_ART_IMAGE = {
  realism: '/images/carousel/realism.jpg',
  impressionism: '/images/carousel/impressionism.jpg',
  'post-impressionism': '/images/carousel/post-impressionism.jpg',
  cubism: '/images/carousel/cubism.png',
  expressionism: '/images/carousel/expressionism.jpg',
  surrealism: '/images/carousel/surrealism.jpg',
  'chinese-pre-qin-han': '/images/carousel/chinese-pre-qin-han.jpg',
  'chinese-wei-tang-figure': '/images/carousel/chinese-wei-tang-figure.jpg',
  'chinese-song-yuan': '/images/carousel/chinese-song-yuan.jpg',
  'chinese-ming-qing': '/images/carousel/chinese-ming-qing.jpg',
  'chinese-modern': '/images/carousel/chinese-modern.jpg'
};

// 编辑精选作品池（每周从池中稳定随机取 3 幅，便于运营替换条目）
const EDITOR_PICKS = [
  {
    id: 'impressionism',
    title: '印象·日出',
    artist: '克劳德·莫奈',
    period: '1860-1890',
    styleName: '印象派',
    origin: '法国',
    tagline: '捕捉光影的瞬间',
    imageUrl: CAROUSEL_ART_IMAGE.impressionism,
    gradient: 'linear-gradient(135deg, #8B9DAF 0%, #B5C4D0 50%, #D4C4A8 100%)'
  },
  {
    id: 'post-impressionism',
    title: '星月夜',
    artist: '文森特·梵高',
    period: '1880-1910',
    styleName: '后印象派',
    origin: '法国',
    tagline: '情感与色彩的碰撞',
    imageUrl: CAROUSEL_ART_IMAGE['post-impressionism'],
    gradient: 'linear-gradient(135deg, #2C2420 0%, #5C4033 50%, #C67B5C 100%)'
  },
  {
    id: 'realism',
    title: '拾穗者',
    artist: '让-弗朗索瓦·米勒',
    period: '1850-1870',
    styleName: '写实主义',
    origin: '法国',
    tagline: '忠实描绘现实之美',
    imageUrl: CAROUSEL_ART_IMAGE.realism,
    gradient: 'linear-gradient(135deg, #B5651D 0%, #D4956E 50%, #D4C4A8 100%)'
  },
  {
    id: 'chinese-song-yuan',
    title: '溪山行旅图',
    artist: '范宽',
    period: '北宋',
    styleName: '宋元山水与文人画',
    origin: '中国',
    tagline: '笔墨与三远的境界',
    imageUrl: CAROUSEL_ART_IMAGE['chinese-song-yuan'],
    gradient: 'linear-gradient(135deg, #4A5A52 0%, #7A8F84 50%, #B5ADA6 100%)'
  },
  {
    id: 'cubism',
    title: '亚维农的少女',
    artist: '巴勃罗·毕加索',
    period: '1907-1920',
    styleName: '立体主义',
    origin: '法国/西班牙',
    tagline: '解构与重组的视界',
    imageUrl: CAROUSEL_ART_IMAGE.cubism,
    gradient: 'linear-gradient(135deg, #8B7E74 0%, #A69B91 50%, #C67B5C 100%)'
  },
  {
    id: 'expressionism',
    title: '呐喊',
    artist: '爱德华·蒙克',
    period: '1905-1930',
    styleName: '表现主义',
    origin: '德国',
    tagline: '内心情感的宣泄',
    imageUrl: CAROUSEL_ART_IMAGE.expressionism,
    gradient: 'linear-gradient(135deg, #B85C5C 0%, #D4956E 50%, #D4C4A8 100%)'
  },
  {
    id: 'surrealism',
    title: '记忆的永恒',
    artist: '萨尔瓦多·达利',
    period: '1920-1950',
    styleName: '超现实主义',
    origin: '西班牙',
    tagline: '梦境与现实的交融',
    imageUrl: CAROUSEL_ART_IMAGE.surrealism,
    gradient: 'linear-gradient(135deg, #5C4033 0%, #8B7E74 50%, #D4C4A8 100%)'
  }
];

// 同系列递进：已学前一环时，优先推荐链上下一环
const PROGRESS_CHAINS = [
  ['realism', 'impressionism', 'post-impressionism'],
  ['cubism', 'expressionism', 'surrealism'],
  ['chinese-wei-tang-figure', 'chinese-song-yuan', 'chinese-ming-qing', 'chinese-modern'],
  ['chinese-pre-qin-han', 'chinese-wei-tang-figure'],
  ['impressionism', 'post-impressionism', 'expressionism']
];

function getWeeklyShuffleSeed() {
  const d = new Date();
  const y = d.getFullYear();
  const oneJan = new Date(y, 0, 1);
  const day = Math.floor((d - oneJan) / 86400000);
  const week = Math.floor((day + oneJan.getDay()) / 7);
  return y * 100 + week;
}

function seededShuffle(arr, seed) {
  const a = [...arr];
  let s = Math.abs(seed) % 2147483646 || 1;
  const rnd = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function styleToCarouselItem(s, getStyleGradient) {
  const rep = s.representatives && s.representatives[0];
  return {
    id: s.id,
    title: (rep && rep.works && rep.works[0]) || s.name,
    artist: (rep && rep.name) || '',
    period: s.period,
    styleName: s.name,
    origin: s.origin,
    tagline: (s.features && s.features[0]) || '',
    imageUrl: CAROUSEL_ART_IMAGE[s.id] || '',
    gradient: getStyleGradient(s.id)
  };
}

function nextProgressionStyles(learnedIds) {
  const learned = new Set(learnedIds || []);
  const out = [];
  for (const chain of PROGRESS_CHAINS) {
    for (let i = 0; i < chain.length - 1; i++) {
      const cur = chain[i];
      const nxt = chain[i + 1];
      if (learned.has(cur) && !learned.has(nxt) && !out.includes(nxt)) {
        out.push(nxt);
        break;
      }
    }
  }
  return out;
}

Page({
  data: {
    carouselItems: [],
    currentSlide: 0,
    recommendedStyles: []
  },

  onShow() {
    this.loadData();
  },

  loadData() {
    const learnedStyleIds = wx.getStorageSync('learnedStyles') || [];
    const level = app.globalData.learningLevel;

    app
      .request('/styles')
      .then(data => {
        const allStyles = data.styles;
        const carouselItems = this.buildCarouselItems(allStyles, learnedStyleIds);
        const recommended = this.buildRecommended(allStyles, learnedStyleIds, level);
        this.setData({
          carouselItems,
          currentSlide: 0,
          recommendedStyles: recommended
        });
      })
      .catch(err => {
        console.error('加载数据失败', err);
        const weekSeed = getWeeklyShuffleSeed();
        const fallback = seededShuffle([...EDITOR_PICKS], weekSeed).slice(0, 5);
        this.setData({
          carouselItems: fallback,
          currentSlide: 0,
          recommendedStyles: fallback.slice(0, 4).map(p => ({
            id: p.id,
            name: p.styleName,
            period: p.period,
            origin: p.origin,
            features: [p.tagline],
            gradient: p.gradient,
            imageUrl: p.imageUrl,
            learned: false
          }))
        });
      });
  },

  /**
   * 5 幅轮播：3 编辑精选（按自然周稳定随机）+ 2 个性化
   * 新用户无学习记录：5 幅均为编辑精选
   */
  buildCarouselItems(allStyles, learnedStyleIds) {
    const weekSeed = getWeeklyShuffleSeed();
    const pool = seededShuffle([...EDITOR_PICKS], weekSeed);
    const learned = learnedStyleIds || [];

    if (learned.length === 0) {
      return pool.slice(0, 5);
    }

    const editorPicks = pool.slice(0, 3);
    const byId = id => allStyles.find(s => s.id === id);

    const personalIds = [];
    for (const id of nextProgressionStyles(learned)) {
      if (personalIds.length >= 2) break;
      if (byId(id)) personalIds.push(id);
    }

    const learnedSet = new Set(learned);
    if (personalIds.length < 2) {
      const unlearned = allStyles.filter(s => !learnedSet.has(s.id));
      const shuffledUnlearned = seededShuffle(unlearned, weekSeed + 7);
      for (const s of shuffledUnlearned) {
        if (personalIds.length >= 2) break;
        if (!personalIds.includes(s.id)) personalIds.push(s.id);
      }
    }

    const personalItems = personalIds
      .map(id => byId(id))
      .filter(Boolean)
      .map(s => styleToCarouselItem(s, id => this.getStyleGradient(id)));

    const items = [...editorPicks];
    for (const p of personalItems) {
      if (items.length >= 5) break;
      if (!items.find(i => i.id === p.id)) items.push(p);
    }

    let k = 0;
    while (items.length < 5 && k < pool.length) {
      const pick = pool[k++];
      if (pick && !items.find(i => i.id === pick.id)) items.push(pick);
    }

    return items.slice(0, 5);
  },

  buildRecommended(allStyles, learnedStyleIds, level) {
    const levelMap = {
      beginner: ['realism', 'impressionism', 'chinese-song-yuan', 'cubism'],
      intermediate: ['post-impressionism', 'cubism', 'chinese-ming-qing', 'expressionism'],
      advanced: ['surrealism', 'chinese-modern', 'chinese-pre-qin-han', 'expressionism']
    };

    const preferred = levelMap[level] || levelMap.beginner;
    const learned = learnedStyleIds || [];

    const sorted = [...allStyles].sort((a, b) => {
      const aL = learned.includes(a.id) ? 1 : 0;
      const bL = learned.includes(b.id) ? 1 : 0;
      return aL - bL;
    });

    const result = [];
    for (const id of preferred) {
      const style = sorted.find(s => s.id === id);
      if (style) {
        result.push({
          ...style,
          gradient: this.getStyleGradient(style.id),
          learned: learned.includes(style.id)
        });
      }
      if (result.length >= 4) break;
    }

    if (result.length < 4) {
      for (const s of sorted) {
        if (!result.find(r => r.id === s.id)) {
          result.push({
            ...s,
            gradient: this.getStyleGradient(s.id),
            learned: learned.includes(s.id)
          });
        }
        if (result.length >= 4) break;
      }
    }

    return result;
  },

  onSwiperChange(e) {
    const cur = e.detail && e.detail.current;
    if (typeof cur === 'number') {
      this.setData({ currentSlide: cur });
    }
  },

  onCarouselTap(e) {
    const idx = e.currentTarget.dataset.index;
    const item = this.data.carouselItems[idx];
    if (!item) return;
    wx.navigateTo({
      url: `/pages/style-detail/style-detail?id=${item.id}`
    });
  },

  goToStyleDetail(e) {
    const styleId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/style-detail/style-detail?id=${styleId}`
    });
  },

  goToAllStyles() {
    wx.switchTab({
      url: '/pages/styles/styles'
    });
  },

  getStyleGradient(id) {
    const gradients = {
      realism: 'linear-gradient(135deg, #B5651D 0%, #D4956E 100%)',
      impressionism: 'linear-gradient(135deg, #8B9DAF 0%, #B5C4D0 100%)',
      'post-impressionism': 'linear-gradient(135deg, #2C2420 0%, #C67B5C 100%)',
      cubism: 'linear-gradient(135deg, #8B7E74 0%, #C67B5C 100%)',
      expressionism: 'linear-gradient(135deg, #B85C5C 0%, #D4956E 100%)',
      surrealism: 'linear-gradient(135deg, #5C4033 0%, #8B7E74 100%)',
      'chinese-pre-qin-han': 'linear-gradient(135deg, #5C4033 0%, #7B5B48 100%)',
      'chinese-wei-tang-figure': 'linear-gradient(135deg, #C67B5C 0%, #D4C4A8 100%)',
      'chinese-song-yuan': 'linear-gradient(135deg, #4A5A52 0%, #7A8F84 100%)',
      'chinese-ming-qing': 'linear-gradient(135deg, #3D2E26 0%, #5C4033 100%)',
      'chinese-modern': 'linear-gradient(135deg, #2C2420 0%, #5C4033 100%)'
    };
    return gradients[id] || 'linear-gradient(135deg, #8B7E74 0%, #B5ADA6 100%)';
  }
});
