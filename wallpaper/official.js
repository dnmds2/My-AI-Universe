// SPDX-License-Identifier: MIT
// Shared by the wallpaper and the launcher. Only the launcher's own copy controls Windows.
(() => {
  const aliases = Object.freeze({ glm: 'zcode', study: 'opencode' });
  const pages = Object.freeze({
    claude: 'https://claude.com/download',
    deepseek: 'https://www.deepseek.com/harness/',
    gemini: 'https://gemini.google/desktop/',
    antigravity: 'https://antigravity.google/download/',
    zcode: 'https://zcode.z.ai/cn/docs/install',
    chatglm: 'https://chatglm.cn/download',
    gpt: 'https://chatgpt.com/download/',
    grok: 'https://cursor.com/download',
    'grok-bot': 'https://grok.com/bot/download',
    'grok-desktop': 'https://grok.com/product/download',
    kimi: 'https://www.kimi.com/products/download',
    'kimi-code': 'https://www.kimi.com/products/download',
    qwen: 'https://www.qianwen.com/quarkchat/download',
    'qoder-cn': 'https://qoder.cn/download',
    opencode: 'https://opencode.ai/download',
    vscode: 'https://code.visualstudio.com/Download',
  });
  const canonical = id => Object.hasOwn(aliases, id) ? aliases[id] : id;
  const official = Object.freeze({ canonical, aliases, pages });
  if (typeof module === 'object' && module.exports) module.exports = official;
  else window.universeOfficial = official;
})();
