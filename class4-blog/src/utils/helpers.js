/**
 * EJS 模板辅助函数
 */
const helpers = {
  // 格式化日期
  formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  },

  // 格式化日期时间
  formatDateTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit',
    });
  },

  // 截断文本
  truncate(text, len = 100) {
    if (!text) return '';
    return text.length > len ? text.substring(0, len) + '…' : text;
  },

  // JSON 解析 tags
  parseTags(tagsJson) {
    try {
      const arr = JSON.parse(tagsJson);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  },

  // 获取当前年份
  currentYear() {
    return new Date().getFullYear();
  },

  // 获取归档年份
  getArchiveYears(posts) {
    const years = new Set();
    for (const p of posts) {
      years.add(p.year);
    }
    return Array.from(years).sort((a, b) => b - a);
  },

  // 按月份分组
  groupByMonth(posts, year) {
    const months = {};
    for (const p of posts) {
      if (p.year === year) {
        if (!months[p.month]) months[p.month] = [];
        months[p.month].push(p);
      }
    }
    return months;
  },

  // 格式化文件大小
  formatBytes(bytes) {
    if (!bytes) return '0 B';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return (bytes / Math.pow(1024, i)).toFixed(1) + ' ' + sizes[i];
  },
};

module.exports = helpers;
