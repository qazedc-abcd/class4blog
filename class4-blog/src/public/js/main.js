/* 班级纪念站 - 主脚本 */

// 导航栏开关
(function() {
  var toggle = document.getElementById('navToggle');
  var links = document.getElementById('navLinks');
  if (toggle && links) {
    toggle.addEventListener('click', function() {
      links.classList.toggle('open');
    });
  }
  // 点击链接后关闭
  links.querySelectorAll('a').forEach(function(a) {
    a.addEventListener('click', function() { links.classList.remove('open'); });
  });
})();

// 暗色模式自动检测
(function() {
  var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  var html = document.documentElement;
  var theme = html.getAttribute('data-theme');
  if (theme === 'auto') {
    html.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
  }
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
    if (html.getAttribute('data-theme') === 'auto' || !html.getAttribute('data-theme')) {
      html.setAttribute('data-theme', e.matches ? 'dark' : 'light');
    }
  });
})();
