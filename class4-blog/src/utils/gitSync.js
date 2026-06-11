/**
 * GitHub 同步工具
 * 核心流程：admin 面板保存文章 → 写 .md 到 content/ → commit → push 到 GitHub
 *
 * 认证方式：GitHub Personal Access Token (ghp_xxx)
 * 设置为 .env 中的 GITHUB_TOKEN
 */
const simpleGit = require('simple-git');
const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const config = require('../config');

const CONTENT_DIR = config.contentDir;

let git = null;

/**
 * 用 token 构建带认证的 remote URL
 * 把 https://github.com/user/repo.git
 * 变成 https://ghp_xxx@github.com/user/repo.git
 */
function getAuthUrl() {
  const repo = config.githubRepo;
  const token = config.githubToken;
  if (!repo) return null;
  if (!token) return repo; // 无 token 则用 SSH 或已配置的 credential
  // 把 https:// 替换为 https://token@
  return repo.replace('https://', `https://${token}@`);
}

/**
 * 初始化 content 目录为 git 仓库
 * 首次运行时 clone，之后复用
 */
function setupGit() {
  if (!fs.existsSync(CONTENT_DIR)) {
    fs.mkdirSync(CONTENT_DIR, { recursive: true });
  }

  const gitDir = path.join(CONTENT_DIR, '.git');
  const authUrl = getAuthUrl();

  if (!fs.existsSync(gitDir)) {
    // 首次：clone 远程仓库到 content/
    if (authUrl) {
      console.log('[GitSync] 首次初始化，克隆仓库...');
      try {
        const parentDir = path.dirname(CONTENT_DIR);
        const dirName = path.basename(CONTENT_DIR);
        // 先删除空目录，让 git clone 创建
        fs.rmdirSync(CONTENT_DIR);
        execSync(`git clone --depth 1 "${authUrl}" "${dirName}"`, {
          cwd: parentDir,
          stdio: 'pipe',
          timeout: 60000,
        });
        console.log('[GitSync] 仓库克隆完成');
      } catch (err) {
        console.error('[GitSync] 克隆失败，将创建新仓库:', err.message);
        // Fallback: 创建新仓库
        fs.mkdirSync(CONTENT_DIR, { recursive: true });
        git = simpleGit(CONTENT_DIR);
        git.init();
        if (authUrl) git.addRemote('origin', authUrl);
      }
    } else {
      console.log('[GitSync] 无 GITHUB_TOKEN，跳过远程同步');
    }
  }

  if (!git) {
    git = simpleGit(CONTENT_DIR);
    // 确保 remote 指向带 token 的 URL
    if (authUrl) {
      try {
        git.remote(['set-url', 'origin', authUrl]);
      } catch { /* ignore */ }
    }
  }
}

/**
 * 提交并推送一个文件到 GitHub
 * @param {string} filepath - 相对于 content/ 的文件路径
 * @param {string} message - commit 信息
 */
async function commitAndPush(filepath, message) {
  if (!config.githubToken) {
    console.log('[GitSync] 未配置 GITHUB_TOKEN，跳过推送');
    return { success: false, message: '未配置 GitHub Token' };
  }

  try {
    const g = simpleGit(CONTENT_DIR);
    await g.add(filepath);
    await g.commit(message);
    await g.push('origin', 'main');
    console.log(`[GitSync] ✅ 已推送到 GitHub: ${message}`);
    return { success: true, message: `已同步: ${message}` };
  } catch (err) {
    console.error('[GitSync] ❌ 推送失败:', err.message);
    return { success: false, message: `同步失败: ${err.message}` };
  }
}

/**
 * 保存文章后同步到 GitHub
 * @param {object} post - { title, slug, content, category, tags, author, created_at, sticky }
 * @param {string} action - 'create' | 'update' | 'delete'
 */
async function syncPost(post, action = 'create') {
  setupGit();

  const postsDir = path.join(CONTENT_DIR, 'posts');
  if (!fs.existsSync(postsDir)) {
    fs.mkdirSync(postsDir, { recursive: true });
  }

  const filename = `${post.slug}.md`;
  const filepath = path.join(postsDir, filename);
  // 相对于 content/ 的路径（给 git 用的）
  const relPath = `posts/${filename}`;

  if (action === 'delete') {
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  } else {
    let tags = [];
    try { tags = JSON.parse(post.tags || '[]'); } catch { /* ignore */ }
    const dateStr = post.created_at
      ? new Date(post.created_at).toISOString().replace('T', ' ').substring(0, 19)
      : new Date().toISOString().replace('T', ' ').substring(0, 19);

    const frontmatter = [
      '---',
      `title: "${post.title}"`,
      `date: ${dateStr}`,
      post.category ? `categories:\n  - ${post.category}` : '',
      tags.length > 0 ? `tags:\n${tags.map(t => `  - ${t}`).join('\n')}` : '',
      post.author ? `author: ${post.author}` : '',
      post.sticky ? `sticky: ${post.sticky}` : '',
      '---',
      '',
      post.content || '',
    ].filter(line => line !== '').join('\n');

    fs.writeFileSync(filepath, frontmatter, 'utf-8');
  }

  const label = action === 'delete'
    ? `Delete: ${post.title}`
    : `${action === 'create' ? 'Add' : 'Update'}: ${post.title}`;

  return commitAndPush(relPath, label);
}

module.exports = { syncPost, setupGit };
