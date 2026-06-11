const { marked } = require('marked');
const { JSDOM } = require('jsdom');
const DOMPurify = require('dompurify')(new JSDOM('').window);

// 配置 marked
marked.setOptions({
  breaks: true,
  gfm: true,
});

/**
 * 将 Markdown 渲染为安全的 HTML
 * @param {string} markdown - 原始 Markdown 文本
 * @returns {string} 安全的 HTML 字符串
 */
function renderMarkdown(markdown) {
  if (!markdown) return '';
  const rawHtml = marked.parse(markdown);
  return DOMPurify.sanitize(rawHtml, {
    ALLOWED_TAGS: [
      'h1','h2','h3','h4','h5','h6','p','br','hr',
      'ul','ol','li','blockquote','pre','code',
      'table','thead','tbody','tr','th','td',
      'strong','em','del','a','img','span','div',
      'input','label','details','summary',
      'figure','figcaption','iframe','video','audio','source',
      'sup','sub','ruby','rt','rp','abbr','kbd','mark'
    ],
    ALLOWED_ATTR: [
      'href','src','alt','title','class','id','target','rel',
      'width','height','style','frameborder','allowfullscreen',
      'loading','controls','autoplay','muted','loop','poster',
      'type','checked','disabled'
    ],
    ALLOW_DATA_ATTR: false,
  });
}

/**
 * 生成文章摘要（纯文本，去掉 Markdown 标记）
 * @param {string} markdown
 * @param {number} maxLength
 * @returns {string}
 */
function generateExcerpt(markdown, maxLength = 200) {
  if (!markdown) return '';
  // 去掉 frontmatter、标题标记、图片、链接，保留纯文本
  let text = markdown
    .replace(/^---[\s\S]*?---/m, '')
    .replace(/^#+\s+/gm, '')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]*)\]\(.*?\)/g, '$1')
    .replace(/`{1,3}[^`]*`{1,3}/g, '')
    .replace(/\n+/g, ' ')
    .trim();

  if (text.length > maxLength) {
    text = text.substring(0, maxLength) + '…';
  }
  return text;
}

/**
 * 从中文标题生成拼音 slug
 * 简单策略：保留字母数字，中文直接用时间戳 + 简单哈希
 */
function generateSlug(title) {
  const now = Date.now();
  // 提取字母数字部分
  let slug = title
    .replace(/[^\w一-鿿]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();

  // 如果主要是中文，使用时间戳
  if (/[一-鿿]/.test(title)) {
    slug = title
      .replace(/[^\w]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase() || 'post';
    slug = slug + '-' + now.toString(36);
  }

  return slug;
}

module.exports = { renderMarkdown, generateExcerpt, generateSlug };
