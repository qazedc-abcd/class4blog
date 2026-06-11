const Post = require('../models/Post');
const Setting = require('../models/Setting');
const { renderMarkdown, generateExcerpt, generateSlug } = require('../utils/markdown');
const { syncPost } = require('../utils/gitSync');

class PostController {
  // 首页
  static async home(req, res) {
    const page = parseInt(req.query.page) || 1;
    const category = req.query.category || '';
    const data = Post.list({ page, perPage: 9, category });
    const categories = Post.getCategories();
    const settings = Setting.getAll();

    res.render('pages/home', {
      ...data, categories, settings,
      currentCategory: category,
      title: settings.site_title,
      subtitle: settings.site_subtitle,
    });
  }

  // 文章详情
  static async view(req, res) {
    const post = Post.getBySlug(req.params.slug);
    if (!post) {
      const err = new Error('文章不存在');
      err.status = 404;
      throw err;
    }

    const settings = Setting.getAll();

    // 如果 HTML 未预渲染，当场渲染
    if (!post.html && post.content) {
      post.html = renderMarkdown(post.content);
    }

    res.render('pages/post', { post, settings, title: post.title });
  }

  // 归档页
  static async archive(req, res) {
    const posts = Post.getArchive();
    const settings = Setting.getAll();

    res.render('pages/archive', { posts, settings, title: '文章归档' });
  }

  // 分类页
  static async categories(req, res) {
    const categories = Post.getCategories();
    const settings = Setting.getAll();

    res.render('pages/categories', { categories, settings, title: '文章分类' });
  }

  // 关于页
  static async about(req, res) {
    const settings = Setting.getAll();

    res.render('pages/about', { settings, title: '关于本站' });
  }

  // =================== Admin ===================

  static async adminList(req, res) {
    const page = parseInt(req.query.page) || 1;
    const data = Post.listAll({ page });
    res.render('admin/posts-list', { ...data, title: '文章管理' });
  }

  static async editor(req, res) {
    let post = null;
    if (req.params.id) {
      post = Post.getById(parseInt(req.params.id));
      if (!post) {
        const err = new Error('文章不存在');
        err.status = 404;
        throw err;
      }
    }
    const categories = Post.getCategories();
    res.render('admin/editor', { post, categories, title: post ? '编辑文章' : '新建文章' });
  }

  static async save(req, res) {
    const { id, title, content, author, category, tags, sticky, status, cover } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: '标题和内容不能为空' });
    }

    const html = renderMarkdown(content);
    const excerpt = generateExcerpt(content);

    const postData = {
      title, content, html, excerpt,
      author: author || '2026届4班',
      category: category || '未分类',
      tags: tags || '[]',
      sticky: parseInt(sticky) || 0,
      status: status || 'published',
      cover: cover || '',
    };

    let post;
    const isNew = !id;
    if (isNew) {
      const slug = generateSlug(title);
      post = Post.create({ ...postData, slug });
    } else {
      const existing = Post.getById(parseInt(id));
      post = Post.update(parseInt(id), { ...postData, slug: existing.slug });
    }

    // 异步同步到 GitHub（不阻塞响应）
    syncPost(post, isNew ? 'create' : 'update').then(r => {
      if (r.success) console.log('[Save]', r.message);
      else console.error('[Save]', r.message);
    });

    res.json({ success: true, post });
  }

  static async delete(req, res) {
    const id = parseInt(req.params.id);
    const post = Post.getById(id);
    Post.delete(id);
    // 异步从 GitHub 删除
    if (post) {
      syncPost(post, 'delete').then(r => {
        if (r.success) console.log('[Delete]', r.message);
        else console.error('[Delete]', r.message);
      });
    }
    res.json({ success: true });
  }
}

module.exports = PostController;
