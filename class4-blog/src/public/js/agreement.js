/* 协议弹窗逻辑 - 移植自原 Hexo 项目 */

(function() {
  var STORAGE_KEY = 'site_agreement_v1';

  // 已同意则跳过
  if (localStorage.getItem(STORAGE_KEY) === 'yes') return;

  // 非主页面跳过（admin页面等）
  if (window.location.pathname.startsWith('/admin')) return;

  var COUNTDOWN = 7;

  var root = document.getElementById('agreement-root');
  if (!root) return;

  // 锁定滚动
  document.body.style.overflow = 'hidden';

  // 构建弹窗
  root.innerHTML = '<div class="agreement-mask">' +
    '<div class="agreement-box">' +
      '<div class="agreement-header"><h2>📋 请阅读并同意以下协议</h2></div>' +
      '<div class="agreement-content" id="agreementContent">' +
        '<p>正在加载协议内容…</p>' +
      '</div>' +
      '<div class="agreement-footer">' +
        '<label><input type="checkbox" id="agreementCheck" disabled> 我已阅读并同意《用户协议》和《免责声明》（<span id="countdown">' + COUNTDOWN + '</span>秒后可勾选）</label>' +
        '<div class="btn-row">' +
          '<button class="btn-disagree" id="btnDisagree">不同意</button>' +
          '<button class="btn-agree" id="btnAgree" disabled>同意并访问</button>' +
        '</div>' +
      '</div>' +
    '</div>' +
  '</div>';

  // 加载协议内容
  function loadContent() {
    var content = document.getElementById('agreementContent');
    Promise.all([
      fetch('/agreement').then(function(r) { return r.text(); }),
      fetch('/disclaimer').then(function(r) { return r.text(); }),
    ]).then(function(results) {
      var parser = new DOMParser();
      var agreementDoc = parser.parseFromString(results[0], 'text/html');
      var disclaimerDoc = parser.parseFromString(results[1], 'text/html');

      var agreementMain = agreementDoc.querySelector('main, .post-content, article') || agreementDoc.body;
      var disclaimerMain = disclaimerDoc.querySelector('main, .post-content, article') || disclaimerDoc.body;

      content.innerHTML = '<div style="margin-bottom:1.5rem">' + (agreementMain ? agreementMain.innerHTML : results[0]) + '</div>' +
                          '<div>' + (disclaimerMain ? disclaimerMain.innerHTML : results[1]) + '</div>';
    }).catch(function() {
      content.innerHTML = '<p>无法加载协议内容，请刷新页面重试。</p>' +
        '<p>访问 <a href="/agreement">用户协议</a> 和 <a href="/disclaimer">免责声明</a> 查看。</p>';
    });
  }
  loadContent();

  // 倒计时
  var remaining = COUNTDOWN;
  var check = document.getElementById('agreementCheck');
  var countdownEl = document.getElementById('countdown');
  var btnAgree = document.getElementById('btnAgree');

  var timer = setInterval(function() {
    remaining--;
    countdownEl.textContent = remaining;
    if (remaining <= 0) {
      clearInterval(timer);
      check.disabled = false;
      countdownEl.textContent = '0';
    }
  }, 1000);

  check.addEventListener('change', function() {
    btnAgree.disabled = !check.checked;
  });

  btnAgree.addEventListener('click', function() {
    if (!check.checked) return;
    localStorage.setItem(STORAGE_KEY, 'yes');
    document.body.style.overflow = '';
    root.innerHTML = '';
  });

  document.getElementById('btnDisagree').addEventListener('click', function() {
    history.back();
    // 如果无法后退
    setTimeout(function() {
      document.body.style.overflow = '';
      root.innerHTML = '<div class="agreement-mask">' +
        '<div class="agreement-box" style="text-align:center;padding:3rem">' +
          '<h2>需要同意协议才能访问本站</h2>' +
          '<p style="margin:1rem 0">请返回并同意协议后继续访问。</p>' +
        '</div></div>';
    }, 500);
  });
})();
