/*! v9.166 Article share bars — Copy Link / WhatsApp / Facebook / Native Share (zero-dependency, no third-party plugin) | bruceleehk.com
  位置：《增設分享按鈕》文檔方案——①標題／日期下方細粒橫排（.blog-article-meta 之後）
  ②文末分享區含貼地引導語（.blog-article-tags 之後）。服務頁／首頁無文章錨點，天然不渲染。
*/
(function () {
  'use strict';
  try {
    if (document.querySelector('.share-bar')) return; /* 冪等防重 */

    var isEn = (document.documentElement.getAttribute('lang') || 'zh').toLowerCase().indexOf('en') === 0;

    var T = isEn ? {
      group: 'Share this article',
      copy: 'Copy Link', copied: 'Copied \u2713',
      wa: 'WhatsApp', fb: 'Facebook', native: 'Share',
      noteCase: 'Found this case helpful? Forward it to your family, fellow owners or renovation team to keep rats away!',
      noteArticle: 'Found this article helpful? Forward it to your family, fellow owners or property management to keep pests away!'
    } : {
      group: '分享這篇文章',
      copy: '複製連結', copied: '已複製 \u2713',
      wa: 'WhatsApp', fb: 'Facebook', native: '更多分享',
      noteCase: '覺得呢個個案幫到手？轉發畀屋企人、業主或裝修師傅一齊防鼠！',
      noteArticle: '覺得呢篇文章幫到手？轉發畀屋企人、業主或物管一齊防蟲！'
    };

    /* 乾淨正式網址：只留 origin + pathname，自動剝 query／UTM／hash 追蹤參數 */
    var cleanUrl = location.origin + location.pathname;

    /* 分享標題：優先 og:title（已去站名後綴），後備正文 h2 */
    var title = '';
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle && ogTitle.content) title = ogTitle.content;
    if (!title) {
      var h2 = document.querySelector('.blog-article-card h2');
      title = h2 ? (h2.textContent || '').trim() : (document.title || '');
    }

    function track(method) {
      try {
        (window.dataLayer = window.dataLayer || []).push({
          event: 'article_share', method: method,
          link_text: (location.pathname || '').slice(0, 80)
        });
      } catch (e) {}
    }

    /* SVG 圖示全部內聯：零請求（Feather Icons MIT／Font Awesome Free CC BY 4.0） */
    var SVG = {
      link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
      wa: '<svg viewBox="0 0 448 512" fill="currentColor" aria-hidden="true" focusable="false"><path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L0 480l117.7-30.9c32.4 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-69.8 18.3L72 359.2l-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7.9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/></svg>',
      fb: '<svg viewBox="0 0 320 512" fill="currentColor" aria-hidden="true" focusable="false"><path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z"/></svg>',
      share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>'
    };

    function el(tag, cls, text) {
      var n = document.createElement(tag);
      if (cls) n.className = cls;
      if (text) n.textContent = text;
      return n;
    }

    function makeBtn(o) {
      var a = document.createElement(o.href ? 'a' : 'button');
      a.className = 'share-btn' + (o.mod ? ' share-btn--' + o.mod : '');
      a.innerHTML = o.icon + '<span></span>';
      a.querySelector('span').textContent = o.label;
      if (o.href) {
        a.href = o.href;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.addEventListener('click', function () { track(o.event); });
      } else {
        a.type = 'button';
        a.addEventListener('click', function () { o.onClick(a); });
      }
      return a;
    }

    function fallbackCopy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = cleanUrl;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch (e) { return false; }
    }

    /* 複製連結：即時「已複製 ✓」2 秒反饋（文檔隱藏細節第一條） */
    function copyLink(btn) {
      track('copy');
      var done = function (ok) {
        if (!ok) return;
        var label = btn.querySelector('span');
        if (!label || btn.getAttribute('data-busy') === '1') return;
        btn.setAttribute('data-busy', '1');
        var old = label.textContent;
        btn.classList.add('is-copied');
        label.textContent = T.copied;
        setTimeout(function () {
          btn.classList.remove('is-copied');
          label.textContent = old;
          btn.removeAttribute('data-busy');
        }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext !== false) {
        navigator.clipboard.writeText(cleanUrl).then(function () { done(true); }).catch(function () { done(fallbackCopy()); });
      } else {
        done(fallbackCopy());
      }
    }

    /* 個案文（【師傅出更】／Master on Duty）與科普文引導語區分 */
    var cat = document.querySelector('.blog-article-category');
    var catText = cat ? (cat.textContent || '') : '';
    var isCase = /師傅出更|Master on Duty/i.test(catText);
    var noteText = isCase ? T.noteCase : T.noteArticle;

    function buildBar(kind) { /* kind: 'top' | 'bottom' */
      var bar = el('div', 'share-bar share-bar--' + kind);
      bar.setAttribute('role', 'group');
      bar.setAttribute('aria-label', T.group);
      if (kind === 'bottom') bar.appendChild(el('p', 'share-note', noteText));
      bar.appendChild(makeBtn({ mod: 'copy', icon: SVG.link, label: T.copy, onClick: copyLink }));
      bar.appendChild(makeBtn({
        mod: 'wa', icon: SVG.wa, label: T.wa, event: 'whatsapp',
        href: 'https://wa.me/?text=' + encodeURIComponent(title + ' ' + cleanUrl)
      }));
      bar.appendChild(makeBtn({
        mod: 'fb', icon: SVG.fb, label: T.fb, event: 'facebook',
        href: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(cleanUrl)
      }));
      /* 手機版原生分享：Web Share API 偵測到才渲染（涵蓋 WeChat／Signal／AirDrop 等） */
      if (navigator.share) {
        bar.appendChild(makeBtn({
          mod: 'native', icon: SVG.share, label: T.native,
          onClick: function (btn) {
            track('native');
            navigator.share({ title: title, url: cleanUrl }).catch(function (err) {
              if (err && err.name === 'AbortError') return;
              window.open('https://wa.me/?text=' + encodeURIComponent(title + ' ' + cleanUrl), '_blank', 'noopener');
            });
          }
        }));
      }
      return bar;
    }

    var meta = document.querySelector('.blog-article-meta');
    if (meta && meta.parentElement) meta.insertAdjacentElement('afterend', buildBar('top'));

    var tags = document.querySelector('.blog-article-tags');
    if (tags && tags.parentElement) tags.insertAdjacentElement('afterend', buildBar('bottom'));
  } catch (e) { /* 分享屬增強功能，任何異常靜默，絕不阻頁面 */ }
})();
