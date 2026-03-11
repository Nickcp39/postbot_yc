/**
 * postbotYC - Local Multi-Platform Publisher
 * Based on PostBot by GitCoffee, modified to remove cloud dependencies.
 */
<template>
  <div id="app">
    <div class="container">
      <div class="header">
        <div>
          <h1>postbotYC</h1>
          <div class="subtitle">本地多平台内容同步发布</div>
        </div>
        <div class="badge">Local Mode · 无需注册</div>
      </div>

      <div class="main">
        <div class="editor-panel">
          <h2>📝 内容编辑</h2>
          <div class="form-group">
            <label>标题</label>
            <input type="text" v-model="title" placeholder="输入文章标题..." />
          </div>
          <div class="form-group">
            <label>封面图片URL (可选)</label>
            <input type="text" v-model="coverUrl" placeholder="https://example.com/cover.jpg" />
          </div>
          <div class="form-group">
            <label>内容 (支持 HTML / 纯文本)</label>
            <textarea v-model="content" placeholder="粘贴你的文章内容...支持HTML格式"></textarea>
          </div>
        </div>

        <div class="sidebar">
          <div class="panel">
            <h3>📦 内容类型</h3>
            <div class="media-type-tabs">
              <div
                v-for="type in mediaTypes"
                :key="type.key"
                :class="['media-type-tab', { active: currentType === type.key }]"
                @click="currentType = type.key"
              >
                {{ type.label }}
              </div>
            </div>
          </div>

          <div class="panel">
            <h3>
              🌐 选择平台
              <span class="select-all" @click="toggleSelectAll">{{ isAllSelected ? '取消全选' : '全选' }}</span>
            </h3>
            <div class="platform-list">
              <div
                v-for="p in currentPlatforms"
                :key="p.code"
                :class="['platform-item', { selected: selectedPlatforms.has(p.code) }]"
                @click="togglePlatform(p.code)"
              >
                <input type="checkbox" :checked="selectedPlatforms.has(p.code)" @click.stop="togglePlatform(p.code)" />
                <div class="name">{{ p.name }}</div>
              </div>
            </div>
          </div>

          <div class="panel">
            <div class="auto-publish-toggle">
              <input type="checkbox" v-model="isAutoPublish" id="autoPublish" />
              <label for="autoPublish">自动点击发布按钮 (谨慎使用)</label>
            </div>
            <button
              class="publish-btn"
              :disabled="selectedPlatforms.size === 0 || !title.trim()"
              @click="handlePublish"
            >
              {{ selectedPlatforms.size > 0 ? `🚀 发布到 ${selectedPlatforms.size} 个平台` : '选择平台后发布' }}
            </button>
            <div :class="['status-bar', statusType]">{{ statusText }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted, reactive } from 'vue';

const title = ref('');
const content = ref('');
const coverUrl = ref('');
const currentType = ref('article');
const isAutoPublish = ref(false);
const selectedPlatforms = reactive(new Set<string>());
const statusText = ref('就绪 - 选择平台后点击发布');
const statusType = ref('');

const mediaTypes = [
  { key: 'article', label: '📄 文章' },
  { key: 'moment', label: '📝 笔记/动态' },
  { key: 'video', label: '🎬 视频' },
  { key: 'audio', label: '🎵 音频' },
];

const PLATFORMS = {
  article: [
    { code: 'zhihu', name: '知乎(文章)' },
    { code: 'bilibili', name: '哔哩哔哩(专栏)' },
    { code: 'xiaohongshu', name: '小红书(长文|图文)' },
    { code: 'weixin', name: '公众号' },
    { code: 'toutiao', name: '头条号' },
    { code: 'weibo', name: '微博(头条文章)' },
    { code: 'baijiahao', name: '百家号(文章)' },
    { code: 'qq_om', name: '企鹅号(文章)' },
    { code: 'weixin_channels', name: '视频号(图文)' },
    { code: 'douyin', name: '抖音(文章)' },
    { code: 'kuaishou', name: '快手(图文)' },
    { code: 'douban', name: '豆瓣(写日记)' },
    { code: 'jianshu', name: '简书' },
    { code: 'zsxq', name: '知识星球' },
  ],
  moment: [
    { code: 'xiaohongshu', name: '小红书' },
    { code: 'zhihu', name: '知乎(写想法)' },
    { code: 'weibo', name: '微博' },
    { code: 'toutiao', name: '微头条' },
    { code: 'baijiahao', name: '百家号' },
    { code: 'weixin', name: '公众号(图文)' },
    { code: 'weixin_channels', name: '视频号(图文)' },
    { code: 'douyin', name: '抖音(图文)' },
    { code: 'kuaishou', name: '快手(图文)' },
    { code: 'bilibili', name: '哔哩哔哩(动态)' },
    { code: 'douban', name: '豆瓣' },
    { code: 'zsxq', name: '知识星球' },
  ],
  video: [
    { code: 'bilibili', name: '哔哩哔哩' },
    { code: 'xiaohongshu', name: '小红书' },
    { code: 'zhihu', name: '知乎' },
    { code: 'douyin', name: '抖音' },
    { code: 'kuaishou', name: '快手' },
    { code: 'weixin_channels', name: '视频号' },
    { code: 'toutiao', name: '头条号' },
    { code: 'qq_om', name: '企鹅号' },
    { code: 'weibo', name: '微博' },
  ],
  audio: [
    { code: 'music163', name: '网易云音乐' },
    { code: 'qqmusic', name: 'QQ音乐(TME播客)' },
    { code: 'ximalaya', name: '喜马拉雅' },
    { code: 'qingting', name: '蜻蜓FM' },
    { code: 'lizhi', name: '荔枝FM' },
    { code: 'xiaoyuzhoufm', name: '小宇宙' },
  ],
};

const currentPlatforms = computed(() => PLATFORMS[currentType.value] || []);

const isAllSelected = computed(() => {
  return currentPlatforms.value.length > 0 &&
    currentPlatforms.value.every(p => selectedPlatforms.has(p.code));
});

function togglePlatform(code: string) {
  if (selectedPlatforms.has(code)) {
    selectedPlatforms.delete(code);
  } else {
    selectedPlatforms.add(code);
  }
}

function toggleSelectAll() {
  if (isAllSelected.value) {
    currentPlatforms.value.forEach(p => selectedPlatforms.delete(p.code));
  } else {
    currentPlatforms.value.forEach(p => selectedPlatforms.add(p.code));
  }
}

function handlePublish() {
  if (!title.value.trim()) {
    statusText.value = '❌ 请输入标题';
    statusType.value = 'error';
    return;
  }
  if (!content.value.trim()) {
    statusText.value = '❌ 请输入内容';
    statusType.value = 'error';
    return;
  }

  statusText.value = `⏳ 正在发布到 ${selectedPlatforms.size} 个平台...`;
  statusType.value = 'loading';

  // First sync content data
  chrome.runtime.sendMessage({
    type: 'request',
    action: 'POSTBOT_EXTENSION.PUBLISH_SYNC_DATA',
    data: {
      title: title.value,
      content: content.value,
      cover: coverUrl.value,
      images: [],
    },
  });

  // Then trigger publish
  chrome.runtime.sendMessage({
    type: 'request',
    action: 'POSTBOT_EXTENSION.PUBLISH_NOW',
    data: {
      mediaType: currentType.value,
      platformCodes: Array.from(selectedPlatforms),
      title: title.value,
      content: content.value,
      cover: coverUrl.value,
      images: [],
      isAutoPublish: isAutoPublish.value,
    },
  }, () => {
    statusText.value = `✅ 已触发发布! 请在打开的标签页中确认各平台发布状态。`;
    statusType.value = 'success';
  });
}

// Try load synced content on mount
onMounted(() => {
  chrome.runtime.sendMessage(
    { type: 'request', action: 'POSTBOT_EXTENSION.PUBLISH_SYNC_CONTENT' },
    (response) => {
      if (response?.title) title.value = response.title;
      if (response?.content) content.value = response.content;
      if (response?.cover) coverUrl.value = response.cover;
    }
  );
});
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f5f5f5; color: #333; }
.container { max-width: 1200px; margin: 0 auto; padding: 20px; }

.header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; padding: 20px 30px; border-radius: 12px; margin-bottom: 20px;
  display: flex; align-items: center; justify-content: space-between;
}
.header h1 { font-size: 24px; font-weight: 600; }
.header .subtitle { opacity: 0.8; font-size: 14px; margin-top: 4px; }
.header .badge { background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 20px; font-size: 12px; }

.main { display: grid; grid-template-columns: 1fr 340px; gap: 20px; }

.editor-panel { background: white; border-radius: 12px; padding: 24px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.editor-panel h2 { font-size: 16px; margin-bottom: 16px; color: #555; }

.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; font-weight: 500; color: #666; margin-bottom: 6px; }
.form-group input, .form-group textarea {
  width: 100%; padding: 10px 14px; border: 1px solid #ddd; border-radius: 8px;
  font-size: 14px; transition: border-color 0.2s;
}
.form-group input:focus, .form-group textarea:focus { border-color: #667eea; outline: none; }
.form-group textarea { min-height: 420px; resize: vertical; font-family: inherit; line-height: 1.6; }

.sidebar { display: flex; flex-direction: column; gap: 16px; }

.panel { background: white; border-radius: 12px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
.panel h3 { font-size: 14px; color: #555; margin-bottom: 12px; display: flex; align-items: center; gap: 6px; }

.media-type-tabs { display: flex; gap: 8px; flex-wrap: wrap; }
.media-type-tab {
  padding: 6px 14px; border-radius: 20px; border: 1px solid #ddd;
  cursor: pointer; font-size: 13px; transition: all 0.2s; background: white;
}
.media-type-tab.active { background: #667eea; color: white; border-color: #667eea; }
.media-type-tab:hover { border-color: #667eea; }

.platform-list { display: flex; flex-direction: column; gap: 6px; max-height: 360px; overflow-y: auto; }
.platform-item {
  display: flex; align-items: center; gap: 10px; padding: 10px 12px;
  border: 1px solid #eee; border-radius: 8px; cursor: pointer; transition: all 0.2s;
}
.platform-item:hover { border-color: #667eea; background: #f8f7ff; }
.platform-item.selected { border-color: #667eea; background: #f0eeff; }
.platform-item input[type="checkbox"] { accent-color: #667eea; width: 16px; height: 16px; cursor: pointer; }
.platform-item .name { font-size: 13px; font-weight: 500; }

.publish-btn {
  width: 100%; padding: 14px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; border: none; border-radius: 10px; font-size: 16px; font-weight: 600;
  cursor: pointer; transition: transform 0.1s, box-shadow 0.2s;
}
.publish-btn:hover { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(102,126,234,0.4); }
.publish-btn:active { transform: translateY(0); }
.publish-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

.auto-publish-toggle { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; font-size: 13px; }
.auto-publish-toggle input { accent-color: #667eea; cursor: pointer; }

.status-bar {
  margin-top: 12px; padding: 10px 14px; background: #f8f9fa; border-radius: 8px;
  font-size: 12px; color: #666;
}
.status-bar.success { background: #d4edda; color: #155724; }
.status-bar.error { background: #f8d7da; color: #721c24; }
.status-bar.loading { background: #fff3cd; color: #856404; }

.select-all { font-size: 12px; color: #667eea; cursor: pointer; margin-left: auto; }
.select-all:hover { text-decoration: underline; }

@media (max-width: 768px) { .main { grid-template-columns: 1fr; } }
</style>
