/**
 * 虹小蜜 · AI 销售策略助手
 * 交互控制器：选品筛选、双端自然语言识别、知识库融合、话术收藏复制、复盘表单与本地持久化
 */
(function (global) {
    'use strict';

    const HXM = global.HXM;
    const STORAGE_KEYS = {
        USER: 'hxm_user_v1',
        REVIEWS: 'hxm_reviews_v1',
        FAVORITES: 'hxm_favorites_v1',
        STATS: 'hxm_stats_v1'
    };

    const state = {
        scene: 'general',
        ourKey: null,
        theirKey: null,
        pickerSide: null,
        activeFilters: { brand: new Set(), size: new Set(), year: new Set() },
        kbItems: [],
        kbSeq: 0,
        cardSubTab: 'quick',
        reviewResult: 'win',
        reviewTag: '临门一脚',
        user: null,
        reviews: [],
        favorites: [],
        stats: { generatedCount: 0 }
    };

    let smsTimer = null;
    let welcomeTimer = null;
    let toastTimer = null;
    let kbProcessTimer = null;
    let kbHideTimer = null;

    /* ========== STORAGE HELPERS ========== */
    function loadJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return fallback;
            return JSON.parse(raw);
        } catch (_) {
            return fallback;
        }
    }

    function saveJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (_) {
            // 隐私模式下忽略写入异常
        }
    }

    function initPersistedState() {
        state.user = loadJSON(STORAGE_KEYS.USER, null);
        const savedReviews = loadJSON(STORAGE_KEYS.REVIEWS, null);
        state.reviews = Array.isArray(savedReviews)
            ? savedReviews
            : HXM.DEFAULT_REVIEWS.map(item => ({ ...item }));
        const savedFavs = loadJSON(STORAGE_KEYS.FAVORITES, []);
        state.favorites = Array.isArray(savedFavs) ? savedFavs : [];
        const savedStats = loadJSON(STORAGE_KEYS.STATS, { generatedCount: 12 });
        state.stats = savedStats && typeof savedStats.generatedCount === 'number'
            ? savedStats
            : { generatedCount: 12 };

        syncAuthUI();
        updateFavCountBadge();
    }

    /* ========== BODY SCROLL LOCK & TOAST ========== */
    function syncBodyScrollLock() {
        const anyOpen = document.querySelector(
            '.modal-bg.show, .login-overlay.show, .alert-overlay.show, .welcome-overlay.show'
        );
        document.body.classList.toggle('modal-open', Boolean(anyOpen));
    }

    function showToast(msg) {
        const el = document.getElementById('toast');
        if (!el) return;
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    }

    function copyText(text) {
        if (!text) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text)
                .then(() => showToast('已复制话术，可直接发给顾客或备忘'))
                .catch(() => fallbackCopy(text));
        } else {
            fallbackCopy(text);
        }
    }

    function fallbackCopy(text) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            showToast('已复制话术');
        } catch (_) {
            showToast('当前环境不支持自动复制，请长按文本复制');
        }
        ta.remove();
    }

    /* ========== PRODUCT PICKER ========== */
    function resetFilters() {
        state.activeFilters = { brand: new Set(), size: new Set(), year: new Set() };
    }

    function openPicker(side) {
        state.pickerSide = side;
        resetFilters();
        document.getElementById('pickerTitle').textContent = side === 'ours' ? '选择我方产品' : '选择竞品';
        const input = document.getElementById('pickerSearch');
        input.value = '';
        renderFilters(side);
        renderList(side, '');
        document.getElementById('pickerModal').classList.add('show');
        syncBodyScrollLock();
        setTimeout(() => input.focus(), 260);
    }

    function closePicker() {
        document.getElementById('pickerModal').classList.remove('show');
        syncBodyScrollLock();
    }

    function renderFilters(side) {
        const prods = HXM.PRODUCTS.filter(p => p.side === side);
        const brands = [...new Set(prods.map(p => p.brand))];
        // 尺寸按数值升序排序，修复 100" 排在 55" 前面的 Bug
        const sizes = [...new Set(prods.flatMap(p => p.sizes))]
            .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
        const years = [...new Set(prods.map(p => p.year))].sort((a, b) => b - a);

        let h = '';
        if (brands.length > 1) {
            brands.forEach(b => {
                h += `<div class="m-chip" onclick="togFilter(this,'brand','${HXM.escapeHtml(b)}')">${HXM.escapeHtml(b)}</div>`;
            });
        }
        sizes.forEach(s => {
            const safe = HXM.escapeHtml(s);
            h += `<div class="m-chip" onclick="togFilter(this,'size','${safe}')">${safe}</div>`;
        });
        years.forEach(y => {
            h += `<div class="m-chip" onclick="togFilter(this,'year','${y}')">${y}年</div>`;
        });
        document.getElementById('pickerFilters').innerHTML = h;
    }

    function togFilter(el, type, val) {
        const set = state.activeFilters[type];
        if (!set) return;
        if (set.has(val)) {
            set.delete(val);
            el.classList.remove('active');
        } else {
            set.add(val);
            el.classList.add('active');
        }
        filterPicker(document.getElementById('pickerSearch').value);
    }

    function filterPicker(q) {
        renderList(state.pickerSide, q);
    }

    function renderList(side, q) {
        let prods = HXM.PRODUCTS.filter(p => p.side === side);

        if (q && q.trim()) {
            const ql = q.trim().toLowerCase();
            prods = prods.filter(p =>
                p.name.toLowerCase().includes(ql) ||
                p.brand.toLowerCase().includes(ql) ||
                p.series.toLowerCase().includes(ql) ||
                p.panel.toLowerCase().includes(ql) ||
                p.tags.some(t => t.toLowerCase().includes(ql)) ||
                String(p.priceFrom).includes(ql) ||
                String(p.year).includes(ql) ||
                p.sizes.some(s => s.includes(ql))
            );
        }

        // 同维度多选取并集（OR），不同维度之间取交集（AND）
        if (state.activeFilters.brand.size > 0) {
            prods = prods.filter(p => state.activeFilters.brand.has(p.brand));
        }
        if (state.activeFilters.size.size > 0) {
            prods = prods.filter(p => p.sizes.some(s => state.activeFilters.size.has(s)));
        }
        if (state.activeFilters.year.size > 0) {
            prods = prods.filter(p => state.activeFilters.year.has(String(p.year)));
        }

        document.getElementById('pickerCnt').textContent = prods.length + '款';

        const groups = [];
        const brandMap = new Map();
        prods.forEach(p => {
            if (!brandMap.has(p.brand)) {
                const g = { brand: p.brand, items: [] };
                brandMap.set(p.brand, g);
                groups.push(g);
            }
            brandMap.get(p.brand).items.push(p);
        });

        const renderItem = p => `
            <div class="m-item" onclick="selectProd('${p.id}')">
                <div class="m-item-top">
                    <div class="m-item-name">${HXM.escapeHtml(p.brand)} ${HXM.escapeHtml(p.name)}</div>
                    <div class="m-item-brand ${p.side === 'ours' ? 'ob' : 'tb'}">${p.side === 'ours' ? '主推' : HXM.escapeHtml(p.brand)}</div>
                </div>
                <div class="m-item-sub">${HXM.escapeHtml(p.series)} · ${p.year} · ${p.sizes.join('/')} · ${HXM.formatPrice(p.priceFrom)}起</div>
                <div class="m-item-tags">
                    <span class="m-item-tag">${HXM.escapeHtml(p.panel)}</span>
                    <span class="m-item-tag">${p.nit}尼特</span>
                    <span class="m-item-tag">${HXM.escapeHtml(p.gamut)}</span>
                    <span class="m-item-tag">${p.hz}Hz</span>
                </div>
            </div>`;

        const listEl = document.getElementById('pickerList');
        if (prods.length === 0) {
            listEl.innerHTML = '<div style="text-align:center;padding:40px;color:var(--label3);font-size:14px">无匹配产品，请调整关键词或筛选条件</div>';
        } else if (groups.length <= 1) {
            listEl.innerHTML = prods.map(renderItem).join('');
        } else {
            listEl.innerHTML = '<div class="m-list-wrap">' + groups.map(g =>
                `<div class="m-brand-hd">${HXM.escapeHtml(g.brand)} <span class="m-brand-cnt">${g.items.length}款</span></div>` +
                g.items.map(renderItem).join('')
            ).join('') + '</div>';
        }
    }

    function applyProductSelection(prod) {
        if (!prod) return;
        if (prod.side === 'ours') {
            state.ourKey = prod.id;
            document.getElementById('ourName').textContent = prod.name;
            document.getElementById('ourSub').textContent = `${prod.series} · ${prod.sizes[0]}起`;
            document.getElementById('ourCard').classList.add('sel');
        } else {
            state.theirKey = prod.id;
            document.getElementById('theirName').textContent = `${prod.brand} ${prod.name}`;
            document.getElementById('theirSub').textContent = `${prod.series} · ${prod.sizes[0]}起`;
            document.getElementById('theirCard').classList.add('sel');
        }
    }

    function selectProd(id) {
        const p = HXM.getProductById(id);
        if (!p) return;
        applyProductSelection(p);
        resetFilters();
        closePicker();
    }

    function matchBestProduct(text, side) {
        const tl = text.toLowerCase().replace(/\s+/g, '');
        const prods = HXM.PRODUCTS.filter(p => p.side === side);
        let best = null;
        let bestScore = 0;

        prods.forEach(p => {
            let score = 0;
            const fullName = p.name.toLowerCase().replace(/\s+/g, '');
            const firstToken = p.name.toLowerCase().split(' ')[0];
            const brandName = (p.brand + p.name).toLowerCase().replace(/\s+/g, '');
            const brandFirst = (p.brand + firstToken).toLowerCase();

            if (tl.includes(brandName)) score += brandName.length * 3;
            if (tl.includes(fullName) && fullName.length >= 2) score += fullName.length * 2.5;
            if (tl.includes(brandFirst) && brandFirst.length >= 3) score += brandFirst.length * 2;
            if (tl.includes(firstToken) && firstToken.length >= 2) score += firstToken.length * 1.5;
            if (p.series && tl.includes(p.series.toLowerCase())) score += 2;
            if (tl.includes(p.brand.toLowerCase())) score += 1;

            if (score > bestScore) {
                bestScore = score;
                best = p;
            }
        });

        // 避免仅命中品牌名却没命中型号时误匹配另一侧
        return bestScore >= 2 ? { prod: best, score: bestScore } : null;
    }

    /**
     * 智能识别搜索框内容：支持单型号识别，也支持一句话同时识别我方 + 竞品
     */
    function parseSearchInput() {
        const text = document.getElementById('pickerSearch').value.trim();
        if (!text) return;

        const ourMatch = matchBestProduct(text, 'ours');
        const theirMatch = matchBestProduct(text, 'theirs');

        if (ourMatch && theirMatch) {
            applyProductSelection(ourMatch.prod);
            applyProductSelection(theirMatch.prod);
            resetFilters();
            closePicker();
            showToast(`已自动识别：${ourMatch.prod.name} vs ${theirMatch.prod.brand} ${theirMatch.prod.name}`);
            return;
        }

        const primary = state.pickerSide === 'ours' ? ourMatch : theirMatch;
        const secondary = state.pickerSide === 'ours' ? theirMatch : ourMatch;

        if (primary) {
            selectProd(primary.prod.id);
            showToast(`已选中：${primary.prod.brand} ${primary.prod.name}`);
        } else if (secondary) {
            applyProductSelection(secondary.prod);
            resetFilters();
            closePicker();
            showToast(`已为你填入${secondary.prod.side === 'ours' ? '我方产品' : '竞品'}：${secondary.prod.brand} ${secondary.prod.name}`);
        } else {
            showAlert('warning', '未在产品库中识别到对应型号。\n\n请尝试输入如“Q70S”或“Q70S对比E8S”，也可以直接从下方列表点选。');
        }
    }

    /* ========== SCENARIO ========== */
    function pickChip(el) {
        document.querySelectorAll('#chips .chip').forEach(c => c.classList.remove('active'));
        el.classList.add('active');
        state.scene = el.dataset.s;
    }

    /* ========== AUTH & ACCOUNT ========== */
    function syncAuthUI() {
        const loginBtn = document.getElementById('loginBtn');
        const avatarBtn = document.getElementById('avatarBtn');
        if (state.user) {
            loginBtn.style.display = 'none';
            avatarBtn.classList.add('show');
        } else {
            loginBtn.style.display = '';
            avatarBtn.classList.remove('show');
        }
    }

    function openLoginModal() {
        document.getElementById('loginModal').classList.add('show');
        syncBodyScrollLock();
    }

    function closeLoginModal() {
        document.getElementById('loginModal').classList.remove('show');
        syncBodyScrollLock();
    }

    function openAccountModal() {
        if (!state.user) {
            openLoginModal();
            return;
        }
        const meta = document.getElementById('accountMeta');
        const modeText = state.user.type === 'phone' ? '手机号登录' : '工号登录';
        meta.innerHTML = `
            <div class="account-row"><span>登录方式</span><span>${modeText}</span></div>
            <div class="account-row"><span>当前账号</span><span>${HXM.escapeHtml(state.user.account)}</span></div>
            <div class="account-row"><span>已收藏话术</span><span>${state.favorites.length} 条</span></div>
            <div class="account-row"><span>实战复盘数</span><span>${state.reviews.length} 条</span></div>
        `;
        document.getElementById('accountModal').classList.add('show');
        syncBodyScrollLock();
    }

    function closeAccountModal() {
        document.getElementById('accountModal').classList.remove('show');
        syncBodyScrollLock();
    }

    function doLogout() {
        state.user = null;
        try { localStorage.removeItem(STORAGE_KEYS.USER); } catch (_) {}
        syncAuthUI();
        closeAccountModal();
        showToast('已退出登录');
    }

    function switchLoginTab(el, tab) {
        el.parentElement.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
        el.classList.add('active');
        document.getElementById('loginPhone').classList.toggle('active', tab === 'phone');
        document.getElementById('loginEmp').classList.toggle('active', tab === 'emp');
    }

    function clearSmsTimer() {
        if (smsTimer) {
            clearInterval(smsTimer);
            smsTimer = null;
        }
        const btn = document.getElementById('smsBtn');
        if (btn) {
            btn.disabled = false;
            btn.classList.remove('disabled');
            btn.textContent = '获取验证码';
        }
    }

    function sendSms() {
        const btn = document.getElementById('smsBtn');
        if (btn.disabled || smsTimer) return;

        const phone = document.getElementById('phoneInput').value.trim();
        if (!/^1\d{10}$/.test(phone)) {
            showAlert('phone', '请输入正确的11位手机号');
            return;
        }

        btn.disabled = true;
        btn.classList.add('disabled');
        let sec = 60;
        btn.textContent = sec + 's';
        showToast('演示验证码已发送（输入任意4-6位数字即可）');

        smsTimer = setInterval(() => {
            sec--;
            if (sec <= 0) {
                clearSmsTimer();
            } else {
                btn.textContent = sec + 's';
            }
        }, 1000);
    }

    function doLogin(type) {
        if (type === 'phone') {
            const phone = document.getElementById('phoneInput').value.trim();
            const sms = document.getElementById('smsInput').value.trim();
            if (!/^1\d{10}$/.test(phone)) {
                showAlert('phone', '请输入正确的11位手机号');
                return;
            }
            if (!sms || sms.length < 4) {
                showAlert('key', '请输入至少4位短信验证码');
                return;
            }
            clearSmsTimer();
            const masked = phone.slice(0, 3) + '****' + phone.slice(7);
            state.user = { type: 'phone', account: masked };
        } else {
            const emp = document.getElementById('empInput').value.trim();
            if (!emp) {
                showAlert('warning', '请输入公司员工号');
                return;
            }
            state.user = { type: 'emp', account: emp };
        }

        saveJSON(STORAGE_KEYS.USER, state.user);
        syncAuthUI();
        closeLoginModal();
        setTimeout(showWelcome, 180);
    }

    /* ========== ALERT & WELCOME ========== */
    function showAlert(type, msg) {
        const icons = {
            success: '<svg viewBox="0 0 24 24" fill="none" stroke="#34C759" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
            error: '<svg viewBox="0 0 24 24" fill="none" stroke="#FF3B30" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15 9l-6 6M9 9l6 6"/></svg>',
            warning: '<svg viewBox="0 0 24 24" fill="none" stroke="#FF9500" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>',
            phone: '<svg viewBox="0 0 24 24" fill="none" stroke="#007AFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><line x1="12" y1="18" x2="12" y2="18.01" stroke-width="3"/></svg>',
            key: '<svg viewBox="0 0 24 24" fill="none" stroke="#AF52DE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="15" r="4"/><path d="M10.85 12.15L19 4M18 5l-3 3M15 8l3 3"/></svg>',
            info: '<svg viewBox="0 0 24 24" fill="none" stroke="#5AC8FA" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/></svg>'
        };
        document.getElementById('alertIcon').innerHTML = icons[type] || icons.info;
        document.getElementById('alertMsg').textContent = msg;
        document.getElementById('alertModal').classList.add('show');
        syncBodyScrollLock();
    }

    function closeAlert() {
        document.getElementById('alertModal').classList.remove('show');
        syncBodyScrollLock();
    }

    function showWelcome() {
        const ov = document.getElementById('welcomeOverlay');
        ov.classList.add('show');
        syncBodyScrollLock();
        requestAnimationFrame(() => requestAnimationFrame(() => ov.classList.add('visible')));
        clearTimeout(welcomeTimer);
        welcomeTimer = setTimeout(closeWelcome, 2400);
    }

    function closeWelcome() {
        clearTimeout(welcomeTimer);
        const ov = document.getElementById('welcomeOverlay');
        ov.classList.remove('visible');
        setTimeout(() => {
            ov.classList.remove('show');
            syncBodyScrollLock();
        }, 320);
    }

    /* ========== FAVORITE SCRIPTS ========== */
    function buildFavKey(matchLabel, title, text) {
        return `${matchLabel}|${title}|${text.slice(0, 32)}`;
    }

    function isFavorited(key) {
        return state.favorites.some(f => f.key === key);
    }

    function updateFavCountBadge() {
        const badge = document.getElementById('favCountBadge');
        if (badge) badge.textContent = String(state.favorites.length);
    }

    function toggleFavoriteByIndex(el) {
        const key = el.dataset.favKey;
        const matchLabel = el.dataset.match || '';
        const question = el.dataset.q || '';
        const answer = el.dataset.a || '';
        const method = el.dataset.m || '';

        const idx = state.favorites.findIndex(f => f.key === key);
        if (idx >= 0) {
            state.favorites.splice(idx, 1);
            el.classList.remove('saved');
            el.textContent = '☆ 收藏';
            showToast('已取消收藏');
        } else {
            state.favorites.unshift({
                key,
                matchLabel,
                question,
                answer,
                method,
                savedAt: formatDate(new Date())
            });
            el.classList.add('saved');
            el.textContent = '★ 已收藏';
            showToast('已收藏至“收藏话术”');
        }

        saveJSON(STORAGE_KEYS.FAVORITES, state.favorites);
        updateFavCountBadge();
        if (state.cardSubTab === 'fav') renderFavoritesList();
        refreshBriefIfVisible();
    }

    function removeFavorite(idx) {
        state.favorites.splice(idx, 1);
        saveJSON(STORAGE_KEYS.FAVORITES, state.favorites);
        updateFavCountBadge();
        renderFavoritesList();
        refreshBriefIfVisible();
        showToast('已移除收藏话术');
    }

    function copyScriptFromBtn(el) {
        copyText(el.dataset.copy || '');
    }

    /* ========== GENERATE STRATEGY ========== */
    function generate() {
        if (!state.ourKey || !state.theirKey) {
            showAlert('warning', '请先选择我方产品和竞品型号，再生成攻防策略。');
            return;
        }
        const ov = document.createElement('div');
        ov.className = 'loading-bg';
        ov.innerHTML = '<div class="loading-card"><div class="loading-spin"></div><div class="loading-txt">AI 正在分析竞争态势...</div></div>';
        document.body.appendChild(ov);

        setTimeout(() => {
            ov.remove();
            renderResult();
            state.stats.generatedCount += 1;
            saveJSON(STORAGE_KEYS.STATS, state.stats);
            refreshBriefIfVisible();
        }, 800);
    }

    function renderResult() {
        const ours = HXM.getProductById(state.ourKey);
        const theirs = HXM.getProductById(state.theirKey);
        if (!ours || !theirs) return;

        const data = HXM.generateBattleStrategy(ours, theirs, state.scene, state.kbItems);
        const a = data.analysis;
        const matchLabel = `${ours.name} vs ${theirs.brand} ${theirs.name}`;

        const cell = (val, w, side) => {
            const cls = w === side ? 'win' : w === 'tie' ? 'tie' : 'lose';
            return `<td class="${cls}">${HXM.escapeHtml(val)}</td>`;
        };

        const specs = [
            ['面板', ours.panel, theirs.panel, 'tie'],
            ['峰值亮度', ours.nit + '尼特', theirs.nit + '尼特', a.nit.w],
            ['色域覆盖', ours.gamut, theirs.gamut, a.gamut.w],
            ['刷新率', ours.hz + 'Hz', theirs.hz + 'Hz', a.hz.w],
            ['控光分区', HXM.formatZones(ours.zones), HXM.formatZones(theirs.zones), a.zones.w],
            ['HDMI接口', ours.hdmi, theirs.hdmi, a.hdmi.w],
            ['起售价格', HXM.formatPrice(ours.priceFrom), HXM.formatPrice(theirs.priceFrom), a.price.w]
        ];

        const kbPill = data.kbCount > 0
            ? `<span class="r-kb-pill">已融合 ${data.kbCount} 份知识库</span>`
            : '';

        let h = '<div class="fade-up">';

        // 1. Product overview
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--blue)"></div>
                <div class="r-title">产品概览 · ${HXM.SCENES[state.scene].label}</div>
                ${kbPill}
            </div>
            <div class="r-body">
                <div class="r-prods">
                    ${renderOverviewSide(ours, 'ours')}
                    ${renderOverviewSide(theirs, 'theirs')}
                </div>
            </div>
        </div></div>`;

        // 2. Spec table
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--purple)"></div>
                <div class="r-title">核心参数对比</div>
            </div>
            <div class="r-body">
                <table class="r-table">
                    <thead><tr><th>参数</th><th>${HXM.escapeHtml(ours.name)}</th><th>${HXM.escapeHtml(theirs.brand)} ${HXM.escapeHtml(theirs.name)}</th></tr></thead>
                    <tbody>${specs.map(([label, ov, tv, w]) => `<tr><td>${label}</td>${cell(ov, w, 'ours')}${cell(tv, w, 'theirs')}</tr>`).join('')}</tbody>
                </table>
            </div>
        </div></div>`;

        // 3. Scene focus
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--purple)"></div>
                <div class="r-title">场景化分析</div>
            </div>
            <div class="r-body">
                <div class="scene-note">${HXM.escapeHtml(HXM.SCENES[state.scene].focus)}</div>
            </div>
        </div></div>`;

        // 4. Advantages
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--green)"></div>
                <div class="r-title">我方核心优势 · 主攻方向</div>
            </div>
            <div class="r-body">
                ${data.advantages.map(v => `<div class="strat-item adv">${v}</div>`).join('')}
            </div>
        </div></div>`;

        // 5. Weaknesses
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--orange)"></div>
                <div class="r-title">竞品薄弱点 · 可攻击方向</div>
            </div>
            <div class="r-body">
                ${data.weaknesses.map(v => `<div class="strat-item weak">${HXM.escapeHtml(v)}</div>`).join('')}
            </div>
        </div></div>`;

        // 6. Objections with copy & favorite
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--blue)"></div>
                <div class="r-title">常见犹豫点 · 金牌话术</div>
            </div>
            <div class="r-body">
                ${data.objections.map(v => {
                    const favKey = buildFavKey(matchLabel, v.q, v.a);
                    const saved = isFavorited(favKey);
                    const methodCls = v.kbSource ? 'obj-method kb' : 'obj-method';
                    const methodIcon = v.kbSource ? '📎' : '📖';
                    return `
                    <div class="obj-item">
                        <div class="obj-row">
                            <div class="obj-badge q">顾客</div>
                            <div class="obj-text">${HXM.escapeHtml(v.q)}</div>
                        </div>
                        <div class="obj-row">
                            <div class="obj-badge a">话术</div>
                            <div class="obj-text normal">
                                ${HXM.escapeHtml(v.a)}
                                <div class="obj-foot">
                                    <span class="${methodCls}">${methodIcon} ${HXM.escapeHtml(v.m)} · ${HXM.escapeHtml(v.s)}</span>
                                    <span class="script-actions">
                                        <button type="button" class="act-btn" data-copy="${HXM.escapeHtml(v.a)}" onclick="copyScriptFromBtn(this)">复制</button>
                                        <button type="button" class="act-btn ${saved ? 'saved' : ''}"
                                            data-fav-key="${HXM.escapeHtml(favKey)}"
                                            data-match="${HXM.escapeHtml(matchLabel)}"
                                            data-q="${HXM.escapeHtml(v.q)}"
                                            data-a="${HXM.escapeHtml(v.a)}"
                                            data-m="${HXM.escapeHtml(v.m + ' · ' + v.s)}"
                                            onclick="toggleFavoriteByIndex(this)">${saved ? '★ 已收藏' : '☆ 收藏'}</button>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>`;
                }).join('')}
            </div>
        </div></div>`;

        // 7. Closing strategies
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--red)"></div>
                <div class="r-title">临门一脚 · 成交策略</div>
            </div>
            <div class="r-body">
                <div class="close-box">
                    <div class="close-strat">${data.closing.strat}</div>
                    <div class="close-tags">${data.closing.tags.map(k => `<span class="close-tag">${HXM.escapeHtml(k)}</span>`).join('')}</div>
                </div>
                <div style="margin-top:14px">
                    ${data.closing.techs.map(t => {
                        const favKey = buildFavKey(matchLabel, t.n, t.t);
                        const saved = isFavorited(favKey);
                        return `
                        <div class="obj-item">
                            <div class="obj-row">
                                <div class="obj-text normal">
                                    <strong>${HXM.escapeHtml(t.n)}：</strong>${HXM.escapeHtml(t.t)}
                                    <div class="obj-foot">
                                        <span class="obj-method">📖 ${HXM.escapeHtml(t.s)}</span>
                                        <span class="script-actions">
                                            <button type="button" class="act-btn" data-copy="${HXM.escapeHtml(t.t)}" onclick="copyScriptFromBtn(this)">复制</button>
                                            <button type="button" class="act-btn ${saved ? 'saved' : ''}"
                                                data-fav-key="${HXM.escapeHtml(favKey)}"
                                                data-match="${HXM.escapeHtml(matchLabel)}"
                                                data-q="${HXM.escapeHtml('临门一脚 · ' + t.n)}"
                                                data-a="${HXM.escapeHtml(t.t)}"
                                                data-m="${HXM.escapeHtml(t.s)}"
                                                onclick="toggleFavoriteByIndex(this)">${saved ? '★ 已收藏' : '☆ 收藏'}</button>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        </div></div>`;

        h += '<div class="reset-wrap"><button class="reset-btn" type="button" onclick="resetAll()">重新选择</button></div>';
        h += '</div>';

        const resultEl = document.getElementById('result');
        resultEl.innerHTML = h;
        resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function renderOverviewSide(p, side) {
        const rows = [
            ['面板', p.panel],
            ['亮度', p.nit + '尼特'],
            ['色域', p.gamut],
            ['刷新', p.hz + 'Hz'],
            ['分区', HXM.formatZones(p.zones)]
        ];
        return `
            <div class="r-prod ${side}">
                <div class="r-prod-brand">${HXM.escapeHtml(p.brandEn)}</div>
                <div class="r-prod-name">${HXM.escapeHtml(p.name)}</div>
                <div class="r-prod-sub">${HXM.escapeHtml(p.series)}</div>
                <div class="r-prod-price">${HXM.formatPrice(p.priceFrom)} 起</div>
                <div class="r-specs">
                    ${rows.map(([l, v]) => `<div class="r-spec"><span class="r-spec-l">${l}</span><span class="r-spec-v">${HXM.escapeHtml(v)}</span></div>`).join('')}
                </div>
            </div>`;
    }

    /* ========== KNOWLEDGE BASE ========== */
    function handleKbFile(files) {
        if (!files || files.length === 0) return;
        for (const f of files) {
            const ext = (f.name.split('.').pop() || '').toLowerCase();
            const icon = ext === 'pdf' ? '📄' : (ext === 'png' || ext === 'jpg' || ext === 'jpeg') ? '🖼️' : '📝';
            state.kbItems.push({
                id: 'kb_' + Date.now() + '_' + (++state.kbSeq),
                name: f.name,
                type: 'file',
                icon,
                meta: Math.max(1, Math.round(f.size / 1024)) + 'KB',
                tag: '产品资料'
            });
        }
        renderKbItems();
        simulateKbProcess();
        document.getElementById('kbFileInput').value = '';
    }

    function handleKbLink() {
        const input = document.getElementById('kbLinkInput');
        const url = input.value.trim();
        if (!url) {
            showToast('请先粘贴京东或商品链接');
            return;
        }
        const isJd = url.includes('jd.com') || url.includes('京东');
        state.kbItems.push({
            id: 'kb_' + Date.now() + '_' + (++state.kbSeq),
            name: isJd ? '京东商品参数解析' : '外部竞品参考链接',
            type: 'link',
            icon: '🔗',
            meta: url,
            tag: isJd ? '竞品参数' : '参考链接'
        });
        renderKbItems();
        simulateKbProcess();
        input.value = '';
    }

    function renderKbItems() {
        const el = document.getElementById('kbItems');
        el.innerHTML = state.kbItems.map(it => `
            <div class="kb-item">
                <div class="kb-item-icon">${it.icon}</div>
                <div class="kb-item-info">
                    <div class="kb-item-name">${HXM.escapeHtml(it.name)}</div>
                    <div class="kb-item-meta">${HXM.escapeHtml(it.meta || it.tag)}</div>
                </div>
                <div class="kb-item-tag">${HXM.escapeHtml(it.tag)}</div>
                <button type="button" class="kb-item-del" onclick="delKbItem('${it.id}')">×</button>
            </div>
        `).join('');
    }

    function delKbItem(id) {
        state.kbItems = state.kbItems.filter(i => i.id !== id);
        renderKbItems();
    }

    function simulateKbProcess() {
        const st = document.getElementById('kbStatus');
        clearTimeout(kbProcessTimer);
        clearTimeout(kbHideTimer);
        st.textContent = '🤖 AI 正在解析并提取核心卖点...';
        st.className = 'kb-status show processing';
        kbProcessTimer = setTimeout(() => {
            st.textContent = '✓ 已就绪，点击“生成攻防策略”将自动融合引用';
            st.className = 'kb-status show';
            kbHideTimer = setTimeout(() => { st.className = 'kb-status'; }, 3500);
        }, 1200);
    }

    /* ========== RESET ========== */
    function resetAll() {
        state.ourKey = null;
        state.theirKey = null;
        document.getElementById('ourName').textContent = '请选择';
        document.getElementById('ourSub').textContent = '点击选择我方主推型号';
        document.getElementById('theirName').textContent = '请选择';
        document.getElementById('theirSub').textContent = '点击选择竞品型号';
        document.getElementById('ourCard').classList.remove('sel');
        document.getElementById('theirCard').classList.remove('sel');
        document.getElementById('result').innerHTML = '';
        state.scene = 'general';
        document.querySelectorAll('#chips .chip').forEach(c => c.classList.remove('active'));
        document.querySelector('#chips .chip[data-s="general"]').classList.add('active');
        state.kbItems = [];
        renderKbItems();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    /* ========== QUICK JUMP TO BATTLE ========== */
    function jumpToBattle(ourId, theirId) {
        const ours = HXM.getProductById(ourId);
        const theirs = HXM.getProductById(theirId);
        if (!ours || !theirs) return;
        applyProductSelection(ours);
        applyProductSelection(theirs);
        const homeTab = document.querySelector('.tab-item[data-tab="Home"]');
        switchTab('Home', homeTab);
        generate();
    }

    /* ========== TAB SWITCHING & INDICATOR ========== */
    function switchTab(name, el) {
        document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.tab-item').forEach(t => t.classList.remove('active'));
        document.getElementById('tab' + name).classList.add('active');
        if (el) el.classList.add('active');

        // 切页时恢复导航栏完整尺寸，避免停留在缩小态
        const tabBar = document.getElementById('tabBar');
        if (tabBar) tabBar.classList.remove('compact');

        moveIndicator(el);
        window.scrollTo({ top: 0 });

        if (name === 'Cards') {
            if (state.cardSubTab === 'quick') generateQuickCards();
            else renderFavoritesList();
        } else if (name === 'Brief') {
            generateBrief();
        } else if (name === 'Review') {
            renderReviewList();
        }
    }

    /**
     * 通过 CSS 变量 --tab-index 驱动四等分果冻滑块，天然免疫缩放/resize 偏移
     */
    function moveIndicator(el) {
        const ind = document.getElementById('tabIndicator');
        if (!ind || !el) return;
        const items = Array.from(document.querySelectorAll('.tab-item'));
        const idx = Math.max(0, items.indexOf(el));
        ind.style.setProperty('--tab-index', String(idx));
    }

    /* ========== QUICK CARDS & FAVORITES ========== */
    function switchCardSubTab(sub) {
        state.cardSubTab = sub;
        document.getElementById('subTabQuick').classList.toggle('active', sub === 'quick');
        document.getElementById('subTabFav').classList.toggle('active', sub === 'fav');
        document.getElementById('quickCardPanel').style.display = sub === 'quick' ? '' : 'none';
        document.getElementById('favPanel').style.display = sub === 'fav' ? '' : 'none';

        if (sub === 'quick') generateQuickCards();
        else renderFavoritesList();
    }

    function generateQuickCards() {
        const matchups = [];

        // 若用户在首页已选好型号，优先作为第一张“当前关注”速查卡置顶
        if (state.ourKey && state.theirKey) {
            const curOurs = HXM.getProductById(state.ourKey);
            const curTheirs = HXM.getProductById(state.theirKey);
            if (curOurs && curTheirs) {
                matchups.push({ our: curOurs, their: curTheirs, scene: '当前选品', pinned: true });
            }
        }

        const presets = [
            { ourId: 'our_q70s', theirId: 'comp_a_e8s', scene: '旗舰主战' },
            { ourId: 'our_d6h', theirId: 'comp_c_espro', scene: '性价比之战' },
            { ourId: 'our_q10t', theirId: 'comp_d_a10h', scene: '壁挂美学' }
        ];

        presets.forEach(p => {
            const exists = matchups.some(m => m.our.id === p.ourId && m.their.id === p.theirId);
            if (!exists) {
                const o = HXM.getProductById(p.ourId);
                const t = HXM.getProductById(p.theirId);
                if (o && t) matchups.push({ our: o, their: t, scene: p.scene, pinned: false });
            }
        });

        const html = matchups.map(m => {
            const card = HXM.buildQuickCardData(m.our, m.their, m.scene);
            const o = card.ours;
            const t = card.theirs;
            const copyContent = `【${o.brand} ${o.name} vs ${t.brand} ${t.name}】核心优势：${card.wins.join('；')}。应对要点：${card.counters.join(' ')}`;

            return `
            <div class="qcard">
                <div class="qcard-head">
                    <div class="qcard-tag ${m.pinned ? 'pinned' : ''}">${HXM.escapeHtml(card.sceneLabel)}</div>
                    <div class="qcard-vs">${HXM.escapeHtml(o.brand)} ${HXM.escapeHtml(o.name)} vs ${HXM.escapeHtml(t.brand)} ${HXM.escapeHtml(t.name)}</div>
                </div>
                <div class="qcard-body">
                    <div class="qcard-row"><span class="qcard-label">面板</span><span class="qcard-val">${HXM.escapeHtml(o.panel)} vs ${HXM.escapeHtml(t.panel)}</span></div>
                    <div class="qcard-row"><span class="qcard-label">亮度</span><span class="qcard-val${o.nit >= t.nit ? ' win' : ''}">${o.nit} vs ${t.nit} nit</span></div>
                    <div class="qcard-row"><span class="qcard-label">色域</span><span class="qcard-val${o.gv >= t.gv ? ' win' : ''}">${HXM.escapeHtml(o.gamut)} vs ${HXM.escapeHtml(t.gamut)}</span></div>
                    <div class="qcard-row"><span class="qcard-label">刷新率</span><span class="qcard-val${o.hz >= t.hz ? ' win' : ''}">${o.hz}Hz vs ${t.hz}Hz</span></div>
                    <div class="qcard-row"><span class="qcard-label">控光分区</span><span class="qcard-val${o.zones >= t.zones ? ' win' : ''}">${HXM.formatZones(o.zones)} vs ${HXM.formatZones(t.zones)}</span></div>
                    <div class="qcard-row"><span class="qcard-label">起步价</span><span class="qcard-val${o.priceFrom <= t.priceFrom ? ' win' : ''}">${HXM.formatPrice(o.priceFrom)} vs ${HXM.formatPrice(t.priceFrom)}</span></div>
                </div>
                <div class="qcard-counter">
                    <strong>✅ 核心优势：</strong>${HXM.escapeHtml(card.wins.join('；'))}<br>
                    <strong>🛡 应对话术：</strong>${card.counters.map(c => HXM.escapeHtml(c)).join('<br>')}
                </div>
                <div class="qcard-actions">
                    <button type="button" class="act-btn" data-copy="${HXM.escapeHtml(copyContent)}" onclick="copyScriptFromBtn(this)">复制速查要点</button>
                    <button type="button" class="qcard-jump" onclick="jumpToBattle('${o.id}','${t.id}')">查看完整攻防 ›</button>
                </div>
            </div>`;
        }).join('');

        document.getElementById('quickCardList').innerHTML = html;
    }

    function regenerateQuickCards() {
        const btn = document.getElementById('genQcardBtn');
        btn.textContent = '正在刷新主推速查卡...';
        btn.disabled = true;
        setTimeout(() => {
            generateQuickCards();
            btn.textContent = '已更新 ✓';
            btn.disabled = false;
            showToast(state.ourKey && state.theirKey ? '已置顶你当前的对比车型速查卡' : '已生成今日主推竞品速查卡');
            setTimeout(() => { btn.textContent = '生成我的主推竞品速查卡'; }, 1400);
        }, 450);
    }

    function renderFavoritesList() {
        const el = document.getElementById('favList');
        if (state.favorites.length === 0) {
            el.innerHTML = '<div class="empty-state">还没有收藏任何话术。<br>在首页生成攻防策略后，点击话术右下角「☆ 收藏」即可随时沉淀在此处。</div>';
            return;
        }

        el.innerHTML = state.favorites.map((f, idx) => `
            <div class="fav-card">
                <div class="fav-head">
                    <span class="fav-match">${HXM.escapeHtml(f.matchLabel)}</span>
                    <span class="review-date">${HXM.escapeHtml(f.savedAt || '')}</span>
                </div>
                <div class="fav-q">${HXM.escapeHtml(f.question)}</div>
                <div class="fav-a">${HXM.escapeHtml(f.answer)}</div>
                <div class="obj-foot">
                    <span class="obj-method">📖 ${HXM.escapeHtml(f.method)}</span>
                    <span class="script-actions">
                        <button type="button" class="act-btn" data-copy="${HXM.escapeHtml(f.answer)}" onclick="copyScriptFromBtn(this)">复制</button>
                        <button type="button" class="act-btn" onclick="removeFavorite(${idx})">移除</button>
                    </span>
                </div>
            </div>
        `).join('');
    }

    /* ========== BRIEFING ========== */
    function refreshBriefIfVisible() {
        const briefTab = document.getElementById('tabBrief');
        if (briefTab && briefTab.classList.contains('active')) {
            generateBrief();
        }
    }

    function generateBrief() {
        const today = new Date();
        const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
        const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日 星期${weekdays[today.getDay()]}`;
        const season = HXM.getSeasonMarketNote(today);

        const h = `
            <div class="brief-date">${dateStr}</div>
            <div class="brief-section">
                <div class="brief-label">📊 今日市场速览</div>
                <div class="brief-value">${HXM.escapeHtml(season.title)}</div>
                <div class="brief-hint">${HXM.escapeHtml(season.hint)}</div>
            </div>
            <div class="brief-section">
                <div class="brief-label">🔥 今日主推对决（点击直达攻防）</div>
                <div class="brief-compete" onclick="jumpToBattle('our_q70s','comp_a_e8s')">
                    <span class="brief-vs">Q70S Pro vs 品牌A E8S</span>
                    <span class="brief-tip" style="color:var(--green)">亮度3倍领先 ›</span>
                </div>
                <div class="brief-compete" onclick="jumpToBattle('our_d6h','comp_c_espro')">
                    <span class="brief-vs">D6H Mini vs 品牌C ES Pro</span>
                    <span class="brief-tip" style="color:var(--green)">价格更低+回音壁 ›</span>
                </div>
                <div class="brief-compete" onclick="jumpToBattle('our_x7s','comp_b_t7k')">
                    <span class="brief-vs">X7S vs 品牌B T7K Pro</span>
                    <span class="brief-tip" style="color:var(--orange)">势均力敌·主攻体验 ›</span>
                </div>
            </div>
            <div class="brief-section">
                <div class="brief-label">💡 今日金句（来自门店实战库）</div>
                <div class="brief-tip-text">
                    “顾客说再看看的时候，不是拒绝，是在等你给他一个立刻下单的理由。”<br>
                    <span style="font-size:11px;color:var(--label3)">—— 资深门店顾问 · 实战经验分享</span>
                </div>
            </div>
            <div class="brief-section">
                <div class="brief-label">📈 实战数据看板</div>
                <div class="brief-stats">
                    <div class="brief-stat"><div class="brief-stat-num">${state.stats.generatedCount}</div><div class="brief-stat-l">生成策略次数</div></div>
                    <div class="brief-stat"><div class="brief-stat-num">${state.favorites.length}</div><div class="brief-stat-l">收藏话术</div></div>
                    <div class="brief-stat"><div class="brief-stat-num">${state.reviews.length}</div><div class="brief-stat-l">复盘记录</div></div>
                </div>
            </div>
        `;
        document.getElementById('briefContent').innerHTML = h;
    }

    /* ========== REVIEW ========== */
    function formatDate(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function renderReviewList() {
        const el = document.getElementById('reviewList');
        if (state.reviews.length === 0) {
            el.innerHTML = '<div class="empty-state">还没有复盘记录，点击下方按钮开始沉淀你的第一条实战复盘。</div>';
            return;
        }

        el.innerHTML = state.reviews.map(r => {
            const badgeClass = r.result === 'win' ? 'win' : 'lose';
            const badgeText = r.result === 'win' ? '赢单' : '待改进';
            return `
            <div class="review-item">
                <div class="review-head">
                    <span class="review-badge ${badgeClass}">${badgeText}</span>
                    <div class="review-head-right">
                        <span class="review-date">${HXM.escapeHtml(r.date)}</span>
                        <button type="button" class="review-del" onclick="deleteReviewEntry('${HXM.escapeHtml(r.id)}')">删除</button>
                    </div>
                </div>
                <div class="review-script">${HXM.escapeHtml(r.script)}</div>
                <div class="review-tag-row"><span class="review-tag">${HXM.escapeHtml(r.tag)}</span></div>
            </div>`;
        }).join('');
    }

    function openReviewModal() {
        document.getElementById('reviewScriptInput').value = '';
        document.getElementById('reviewModal').classList.add('show');
        syncBodyScrollLock();
        setTimeout(() => document.getElementById('reviewScriptInput').focus(), 240);
    }

    function closeReviewModal() {
        document.getElementById('reviewModal').classList.remove('show');
        syncBodyScrollLock();
    }

    function pickReviewResult(el) {
        el.parentElement.querySelectorAll('.seg-opt').forEach(b => b.classList.remove('active'));
        el.classList.add('active');
        state.reviewResult = el.dataset.res;
    }

    function pickReviewTag(el) {
        document.querySelectorAll('#reviewTagChips .tag-chip').forEach(b => b.classList.remove('active'));
        el.classList.add('active');
        state.reviewTag = el.textContent.trim();
    }

    function submitReviewEntry() {
        const script = document.getElementById('reviewScriptInput').value.trim();
        if (!script) {
            showAlert('warning', '请先填写本单使用的话术或复盘总结');
            return;
        }
        state.reviews.unshift({
            id: 'rev_' + Date.now(),
            date: formatDate(new Date()),
            result: state.reviewResult,
            script,
            tag: state.reviewTag
        });
        saveJSON(STORAGE_KEYS.REVIEWS, state.reviews);
        renderReviewList();
        closeReviewModal();
        refreshBriefIfVisible();
        showToast('复盘记录已保存');
    }

    function deleteReviewEntry(id) {
        state.reviews = state.reviews.filter(r => r.id !== id);
        saveJSON(STORAGE_KEYS.REVIEWS, state.reviews);
        renderReviewList();
        refreshBriefIfVisible();
        showToast('已删除该条复盘');
    }

    /* ========== TAB BAR SCROLL BEHAVIOR ========== */
    function bindScrollBehavior() {
        const tabBar = document.getElementById('tabBar');
        if (!tabBar) return;
        let lastY = window.scrollY;
        let ticking = false;

        window.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                const y = window.scrollY;
                const d = y - lastY;
                if (d > 4 && y > 20) {
                    tabBar.classList.add('compact');
                } else if (d < -4 || y <= 20) {
                    tabBar.classList.remove('compact');
                }
                lastY = y;
                ticking = false;
            });
        }, { passive: true });
    }

    /* ========== KEYBOARD & OVERLAY EVENTS ========== */
    function bindEvents() {
        // 点击遮罩关闭弹窗
        document.getElementById('pickerModal').addEventListener('click', e => {
            if (e.target === e.currentTarget) closePicker();
        });
        document.getElementById('reviewModal').addEventListener('click', e => {
            if (e.target === e.currentTarget) closeReviewModal();
        });
        document.getElementById('loginModal').addEventListener('click', e => {
            if (e.target === e.currentTarget) closeLoginModal();
        });
        document.getElementById('accountModal').addEventListener('click', e => {
            if (e.target === e.currentTarget) closeAccountModal();
        });
        document.getElementById('alertModal').addEventListener('click', e => {
            if (e.target === e.currentTarget) closeAlert();
        });

        // 回车快捷键绑定
        document.getElementById('pickerSearch').addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); parseSearchInput(); }
        });
        document.getElementById('kbLinkInput').addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); handleKbLink(); }
        });
        document.getElementById('smsInput').addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); doLogin('phone'); }
        });
        document.getElementById('empInput').addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); doLogin('emp'); }
        });

        // 屏幕缩放或横竖屏切换时重新对齐果冻滑块
        const repositionIndicator = () => {
            const activeTab = document.querySelector('.tab-item.active');
            if (activeTab) moveIndicator(activeTab);
        };
        window.addEventListener('resize', repositionIndicator);
        window.addEventListener('orientationchange', () => setTimeout(repositionIndicator, 120));
        window.addEventListener('load', repositionIndicator);
        repositionIndicator();
    }

    /* ========== EXPORT HANDLERS FOR INLINE ATTRIBUTES ========== */
    Object.assign(global, {
        openPicker, closePicker, togFilter, filterPicker, selectProd, parseSearchInput,
        pickChip,
        openLoginModal, closeLoginModal, openAccountModal, closeAccountModal,
        switchLoginTab, sendSms, doLogin, doLogout,
        showAlert, closeAlert, closeWelcome,
        generate, resetAll, jumpToBattle,
        handleKbFile, handleKbLink, delKbItem,
        switchTab, switchCardSubTab, regenerateQuickCards,
        toggleFavoriteByIndex, removeFavorite, copyScriptFromBtn,
        openReviewModal, closeReviewModal, pickReviewResult, pickReviewTag, submitReviewEntry, deleteReviewEntry
    });

    /* ========== BOOTSTRAP ========== */
    initPersistedState();
    bindScrollBehavior();
    bindEvents();
})(window);
