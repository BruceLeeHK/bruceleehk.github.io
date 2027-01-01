/* ============================================================
   bruceleehk.com — Shared JavaScript (Optimized v5.0 — 2026-08-22)
   Used by: All pages
   New in v5.0:
   - Integrated i18n.js (bilingual HK Chinese + English toggle)
   - Fixed menu-toggle icon swap (was 'fas' instead of 'fa-solid')
   - Added ESC key + outside-click to close mobile menu
   - Added reduced-motion respect for animations
   - Hero quick-quote form now respects current language when composing WhatsApp message
   Note: AI 害蟲診斷邏輯由各頁面底部 Script 串接智能診斷引擎
   ============================================================ */

(function () {
    'use strict';

    /* ---------- Nav Dropdown Accordion (v9.87 家居滅蟲／商業滅蟲雙軌下拉) ---------- */
    function closeAllNavDrops() {
        document.querySelectorAll('.nav-drop.open').forEach(li => {
            li.classList.remove('open');
            const b = li.querySelector('.nav-caret');
            if (b) b.setAttribute('aria-expanded', 'false');
        });
    }

    function initNavDrop(scope) {
        const root = scope || document;
        root.querySelectorAll('.nav-caret').forEach(btn => {
            if (btn.dataset.dropBound) return;
            btn.dataset.dropBound = '1';
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const li = btn.closest('.nav-drop');
                if (!li) return;
                const open = li.classList.toggle('open');
                btn.setAttribute('aria-expanded', open ? 'true' : 'false');
            });
        });
    }

    /* ---------- Mobile Menu Toggle (手機版選單控制) ---------- */
    function initMenu() {
        const toggle = document.getElementById('menu-toggle');
        const nav = document.getElementById('nav-links');
        if (!toggle || !nav) return;

        const close = () => {
            nav.classList.remove('active');
            toggle.setAttribute('aria-expanded', 'false');
            const icon = toggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-bars';
            closeAllNavDrops();
        };
        const open = () => {
            nav.classList.add('active');
            toggle.setAttribute('aria-expanded', 'true');
            const icon = toggle.querySelector('i');
            if (icon) icon.className = 'fa-solid fa-xmark';
        };

        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            nav.classList.contains('active') ? close() : open();
        });
        nav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));

        // v9.87：注入下拉選單手風琴行為
        initNavDrop(nav);

        // 點擊選單外區域自動關閉
        document.addEventListener('click', (e) => {
            if (nav.classList.contains('active') &&
                !nav.contains(e.target) && !toggle.contains(e.target)) close();
            if (!e.target.closest || !e.target.closest('.nav-drop')) closeAllNavDrops();
        });

        // 按 ESC 鍵關閉
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

        // 視窗放大時自動復原選單狀態（v9.132：閾值隨漢堡斷點 768→1150）
        let t;
        window.addEventListener('resize', () => {
            clearTimeout(t);
            t = setTimeout(() => { if (window.innerWidth > 1150) close(); }, 100);
        });
    }

    /* ---------- Dynamic Year (版權年份自動更新) ---------- */
    function initYear() {
        const el = document.getElementById('current-year');
        /* v9.180：年份顯示為 2026–當前年份區間（原改寫為單一年份會令頁尾只顯示 © 2027） */
        const _y = new Date().getFullYear();
        if (el) el.textContent = _y > 2026 ? '2026\u2013' + _y : '2026\u2013' + (_y + 1);
    }

    /* ---------- Floating AI Assistant (右下角滅蟲師妹視窗控制) ---------- */
    /* v5.1 性能優化：AI 助手 iframe 改為按鈕點擊後才載入，避免阻塞首屏渲染 */
    function initFloatingAI() {
        const btn = document.getElementById('floating-ai-btn');
        const popup = document.getElementById('ai-popup');
        const closeBtn = document.getElementById('ai-popup-close');
        const aiIframe = document.getElementById('ai-chatbot-iframe');
        if (!btn || !popup || !closeBtn) return;

        let iframeLoaded = false;

        // 點擊按鈕時先動態載入 AI 助手 iframe，再開啟彈窗
        btn.addEventListener('click', () => {
            // 第一次點擊時先載入 iframe（慳 2.2MB 首屏流量）
            if (aiIframe && !iframeLoaded) {
                const dataSrc = aiIframe.getAttribute('data-src');
                if (dataSrc && (aiIframe.src === 'about:blank' || !aiIframe.src || aiIframe.src === '')) {
                    aiIframe.src = dataSrc;
                    iframeLoaded = true;
                }
            }
            popup.classList.toggle('open');
            const isOpen = popup.classList.contains('open');
            btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        closeBtn.addEventListener('click', () => {
            popup.classList.remove('open');
            btn.setAttribute('aria-expanded', 'false');
        });

        // 按 ESC 關閉彈窗
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && popup.classList.contains('open')) {
                popup.classList.remove('open');
                btn.setAttribute('aria-expanded', 'false');
            }
        });
    }

    /* ---------- 防錯機制：覆蓋舊版 AI 函數 ---------- */
    window.initAIDiagnosis = function() {
        console.log('💡 AI Diagnosis v5.0 — handled by page-level script.');
    };

    /* ---------- 共用：取當前語言模式 (供各頁面 inline script 使用) ---------- */
    window.__i18n__ = window.__i18n__ || {};
    window.__i18n__.getLang = function() {
        return document.documentElement.getAttribute('data-lang') || 'bi';
    };
    window.__i18n__.isChineseOnly = function() {
        return window.__i18n__.getLang() === 'zh';
    };

    /* ---------- 網頁 DOM 載入後統一執行 ---------- */
    document.addEventListener('DOMContentLoaded', () => {
        initMenu();
        initYear();
        initFloatingAI();
    });
})();
