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
        selectedSize: null,
        pickerSide: null,
        activeFilters: { brand: new Set(), size: new Set(), year: new Set(), price: new Set() },
        kbItems: [],
        kbSeq: 0,
        cardSubTab: 'quick',
        reviewResult: 'win',
        reviewTag: '临门一脚',
        user: null,
        reviews: [],
        favorites: [],
        stats: { generatedCount: 0 },
        lastStrategyData: null,
        aiMessages: [],
        aiLatestText: '',
        aiStreaming: false,
        aiTempStyle: 'consultant',
        reviewSubTab: 'review',
        coach: {
            personaId: 'bargainer',
            maxTurns: 4,
            turn: 0,
            intent: 32,
            mood: '保持观望',
            active: false,
            busy: false,
            strategyData: null,
            messages: [],
            transcript: [],
            lastReport: null
        }
    };

    const PRICE_BUCKETS = [
        { id: 'p_low', label: '3千内', min: 0, max: 3000 },
        { id: 'p_mid', label: '3k-6k', min: 3000, max: 6000 },
        { id: 'p_high', label: '6k-1w', min: 6000, max: 10000 },
        { id: 'p_flag', label: '1万+', min: 10000, max: Infinity }
    ];

    let smsTimer = null;
    let localSmsChallenge = null; // { phone, code, expiresAt }
    let pendingAuthAction = null;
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

    function applyBrandConfig() {
        const cfg = HXM.BRAND_CONFIG || {};
        const setTxt = (id, val) => { const el = document.getElementById(id); if (el && val) el.textContent = val; };
        setTxt('sloganPosition', cfg.sloganPosition);
        setTxt('ourSub', state.ourKey ? null : cfg.ourPlaceholderSub);
        setTxt('disclaimerText', cfg.disclaimer);
        setTxt('accountSub', cfg.accountSub);
        setTxt('welcomeLine2', cfg.welcomeLine2);
        setTxt('empTabBtn', cfg.empLoginLabel);
        const empInput = document.getElementById('empInput');
        if (empInput && cfg.empPlaceholder) empInput.placeholder = cfg.empPlaceholder;
        const searchInput = document.getElementById('pickerSearch');
        if (searchInput && cfg.searchPlaceholder) searchInput.placeholder = cfg.searchPlaceholder;
        updateCatalogPill();
    }

    function updateCatalogPill() {
        const btn = document.getElementById('catalogPillBtn');
        if (!btn) return;
        const total = HXM.PRODUCTS.length;
        const brands = new Set(HXM.PRODUCTS.map(p => p.brand)).size;
        btn.textContent = `产品库 ${brands}品牌·${total}款`;
    }

    function initPersistedState() {
        if (HXM.CatalogManager) HXM.CatalogManager.syncMergedCatalog();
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

        applyBrandConfig();
        syncAuthUI();
        updateFavCountBadge();
        syncAiStatusBadge();
        if (HXM.AI) {
            HXM.AI.probeLocalProxy().then(() => syncAiStatusBadge());
        }
    }

    function syncAiStatusBadge() {
        const dot = document.getElementById('aiStatusDot');
        const txt = document.getElementById('aiStatusText');
        if (!dot || !txt || !HXM.AI) return;
        const ready = HXM.AI.isReady();
        dot.classList.toggle('ready', ready);
        txt.textContent = ready ? 'AI 已就绪' : 'AI 引擎';
    }

    /* ========== AI SETTINGS MODAL ========== */
    const AI_PRESETS = {
        deepseek: { baseUrl: 'https://api.deepseek.com', model: 'deepseek-chat' },
        qwen: { baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-plus' },
        doubao: { baseUrl: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-1-5-pro-32k-250115' }
    };

    function openAiModal() {
        if (!HXM.AI) return;
        const cfg = HXM.AI.loadConfig();
        document.getElementById('aiEnabledToggle').checked = cfg.enabled !== false;
        document.getElementById('aiApiKeyInput').value = cfg.apiKey || '';
        document.getElementById('aiBaseUrlInput').value = cfg.baseUrl || AI_PRESETS.deepseek.baseUrl;
        document.getElementById('aiModelInput').value = cfg.model || AI_PRESETS.deepseek.model;
        state.aiTempStyle = cfg.style || 'consultant';
        document.querySelectorAll('#aiStyleChips .tag-chip').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.style === state.aiTempStyle);
        });
        const hintEl = document.getElementById('aiProxyHint');
        if (hintEl) {
            hintEl.textContent = HXM.AI.isServerProxyReady()
                ? '✓ 已检测到本地 server.py 服务端 API Key，可直接启用'
                : '未配置 Key 时自动使用本地极速规则引擎（Key 仅保存在你的浏览器）';
        }
        document.getElementById('aiModal').classList.add('show');
        syncBodyScrollLock();
    }

    function closeAiModal() {
        document.getElementById('aiModal').classList.remove('show');
        syncBodyScrollLock();
    }

    function applyAiPreset(name, el) {
        const preset = AI_PRESETS[name];
        if (!preset) return;
        document.getElementById('aiBaseUrlInput').value = preset.baseUrl;
        document.getElementById('aiModelInput').value = preset.model;
        el.parentElement.querySelectorAll('.tag-chip').forEach(b => b.classList.remove('active'));
        el.classList.add('active');
    }

    function pickAiStyle(el) {
        state.aiTempStyle = el.dataset.style || 'consultant';
        document.querySelectorAll('#aiStyleChips .tag-chip').forEach(b => b.classList.remove('active'));
        el.classList.add('active');
    }

    function collectAiModalConfig() {
        return {
            enabled: document.getElementById('aiEnabledToggle').checked,
            apiKey: document.getElementById('aiApiKeyInput').value.trim(),
            baseUrl: document.getElementById('aiBaseUrlInput').value.trim() || AI_PRESETS.deepseek.baseUrl,
            model: document.getElementById('aiModelInput').value.trim() || AI_PRESETS.deepseek.model,
            style: state.aiTempStyle
        };
    }

    function saveAiSettings() {
        if (!HXM.AI) return;
        const cfg = HXM.AI.saveConfig(collectAiModalConfig());
        syncAiStatusBadge();
        closeAiModal();
        showToast(HXM.AI.isReady() ? `AI 深度引擎已启用 (${cfg.model})` : '已保存，当前使用离线规则引擎');
        // 如果当前已有对比结果且刚开启 AI，立即为当前对决补跑定制话术
        if (HXM.AI.isReady() && state.lastStrategyData && document.getElementById('aiDeepSlot')) {
            runAiDeepStrategy(state.lastStrategyData);
        }
    }

    async function testAiConnection() {
        if (!HXM.AI) return;
        const btn = document.getElementById('aiTestBtn');
        HXM.AI.saveConfig(collectAiModalConfig());
        syncAiStatusBadge();
        btn.disabled = true;
        btn.textContent = '正在测试连接...';
        try {
            const res = await HXM.AI.testConnection();
            showToast(`✓ 连接成功 (${res.latencyMs}ms)：${res.reply}`);
        } catch (err) {
            showAlert('error', '模型连接测试失败：\n' + (err.message || '请检查 API Key 或网络'));
        } finally {
            btn.disabled = false;
            btn.textContent = '⚡ 测试连通性';
        }
    }

    function fillCustomerPreset(text) {
        const el = document.getElementById('customerCtxInput');
        if (!el) return;
        el.value = text;
        el.focus();
        showToast('已填入顾客实况示例');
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
        state.activeFilters = { brand: new Set(), size: new Set(), year: new Set(), price: new Set() };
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
        const sizes = [...new Set(prods.flatMap(p => p.sizes))]
            .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
        const years = [...new Set(prods.map(p => p.year))].sort((a, b) => b - a);

        let h = '';
        if (brands.length > 1) {
            h += '<div class="m-filter-row">' + brands.map(b =>
                `<div class="m-chip" onclick="togFilter(this,'brand','${HXM.escapeHtml(b)}')">${HXM.escapeHtml(b)}</div>`
            ).join('') + '</div>';
        }
        h += '<div class="m-filter-row">' +
            PRICE_BUCKETS.map(b => `<div class="m-chip" onclick="togFilter(this,'price','${b.id}')">${b.label}</div>`).join('') +
            years.map(y => `<div class="m-chip" onclick="togFilter(this,'year','${y}')">${y}年</div>`).join('') +
            '</div>';
        h += '<div class="m-filter-row">' + sizes.map(s => {
            const safe = HXM.escapeHtml(s);
            return `<div class="m-chip" onclick="togFilter(this,'size','${safe}')">${safe}</div>`;
        }).join('') + '</div>';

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

    function matchesPriceBucket(price, bucketIds) {
        for (const id of bucketIds) {
            const b = PRICE_BUCKETS.find(x => x.id === id);
            if (b && price >= b.min && price < b.max) return true;
        }
        return false;
    }

    function renderList(side, q) {
        let prods = HXM.PRODUCTS.filter(p => p.side === side);

        if (q && q.trim()) {
            const ql = q.trim().toLowerCase();
            const qlCompact = ql.replace(/\s+/g, '');
            prods = prods.filter(p =>
                p.name.toLowerCase().includes(ql) ||
                (p.brand + p.name).toLowerCase().replace(/\s+/g, '').includes(qlCompact) ||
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
        if (state.activeFilters.price.size > 0) {
            prods = prods.filter(p => matchesPriceBucket(p.priceFrom, state.activeFilters.price));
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
                    <div class="m-item-brand ${p.side === 'ours' ? 'ob' : 'tb'}">${HXM.escapeHtml(p.brand)}</div>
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

    function refreshSelectedCardsDisplay() {
        const ours = state.ourKey ? HXM.resolveProductForSize(HXM.getProductById(state.ourKey), state.selectedSize) : null;
        const theirs = state.theirKey ? HXM.resolveProductForSize(HXM.getProductById(state.theirKey), state.selectedSize) : null;

        if (ours) {
            document.getElementById('ourName').textContent = ours.name;
            const sizeTag = state.selectedSize && ours.sizes.includes(state.selectedSize) ? state.selectedSize : `${ours.sizes[0]}起`;
            document.getElementById('ourSub').textContent = `${ours.series} · ${sizeTag} · ${HXM.formatPrice(ours.priceFrom)}`;
            document.getElementById('ourCard').classList.add('sel');
        }
        if (theirs) {
            document.getElementById('theirName').textContent = `${theirs.brand} ${theirs.name}`;
            const sizeTag = state.selectedSize && theirs.sizes.includes(state.selectedSize) ? state.selectedSize : `${theirs.sizes[0]}起`;
            document.getElementById('theirSub').textContent = `${theirs.series} · ${sizeTag} · ${HXM.formatPrice(theirs.priceFrom)}`;
            document.getElementById('theirCard').classList.add('sel');
        }
    }

    function renderSizeBar() {
        const bar = document.getElementById('sizeBar');
        if (!bar) return;
        const ours = state.ourKey ? HXM.getProductById(state.ourKey) : null;
        const theirs = state.theirKey ? HXM.getProductById(state.theirKey) : null;
        if (!ours && !theirs) {
            bar.classList.remove('show');
            bar.innerHTML = '';
            return;
        }

        const ourSet = new Set(ours ? ours.sizes : []);
        const theirSet = new Set(theirs ? theirs.sizes : []);
        const allSizes = [...new Set([...ourSet, ...theirSet])]
            .sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
        const commonSizes = allSizes.filter(s => ourSet.has(s) && theirSet.has(s));

        if (!state.selectedSize || !allSizes.includes(state.selectedSize)) {
            // 优先默认选中双方共同的主流尺寸（优先 75" 或 85"）
            state.selectedSize = commonSizes.includes('75"') ? '75"'
                : commonSizes.includes('85"') ? '85"'
                    : commonSizes[0] || allSizes[0] || null;
        }

        bar.innerHTML = '<span class="size-bar-lbl">对比尺寸：</span>' + allSizes.map(s => {
            const active = state.selectedSize === s ? 'active' : '';
            const common = (ours && theirs && commonSizes.includes(s)) ? 'common' : '';
            return `<button type="button" class="size-pill ${active} ${common}" onclick="pickCompareSize('${HXM.escapeHtml(s)}')">${HXM.escapeHtml(s)}</button>`;
        }).join('');
        bar.classList.add('show');
        refreshSelectedCardsDisplay();
    }

    function pickCompareSize(sz) {
        state.selectedSize = sz;
        renderSizeBar();
        // 如果已生成结果，顺滑同步更新结果区的尺寸对比
        if (state.ourKey && state.theirKey && document.getElementById('result').innerHTML.trim()) {
            renderResult(false);
            showToast(`已切换为 ${sz} 精准规格对比`);
        }
    }

    function applyProductSelection(prod) {
        if (!prod) return;
        if (prod.side === 'ours') state.ourKey = prod.id;
        else state.theirKey = prod.id;
        renderSizeBar();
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

            if (tl.includes(brandName)) score += brandName.length * 3.5;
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

        return bestScore >= 2 ? { prod: best, score: bestScore } : null;
    }

    /**
     * 智能识别搜索框内容：支持单型号、一句话同时识别双端型号及尺寸（如“75寸Q70S对比E8S”）
     */
    function parseSearchInput() {
        const text = document.getElementById('pickerSearch').value.trim();
        if (!text) return;

        const sizeMatch = text.match(/(55|65|75|85|98|100|116)\s*(?:寸|英寸|["”])?/);
        if (sizeMatch) {
            state.selectedSize = sizeMatch[1] + '"';
        }

        const ourMatch = matchBestProduct(text, 'ours');
        const theirMatch = matchBestProduct(text, 'theirs');

        if (ourMatch && theirMatch) {
            applyProductSelection(ourMatch.prod);
            applyProductSelection(theirMatch.prod);
            resetFilters();
            closePicker();
            const szHint = state.selectedSize ? ` (${state.selectedSize})` : '';
            showToast(`已自动识别：${ourMatch.prod.name} vs ${theirMatch.prod.brand} ${theirMatch.prod.name}${szHint}`);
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
            showAlert('warning', '未在产品库中识别到对应型号。\n\n请尝试输入精确型号（或类似“75寸Q70S对比E8S”），也可以直接从下方列表点选。');
        }
    }

    /* ========== CATALOG MANAGER MODAL ========== */
    function renderCatalogModalContent() {
        if (!HXM.CatalogManager) return;
        const s = HXM.CatalogManager.getSummary();
        document.getElementById('catalogStats').innerHTML = `
            <div class="catalog-stat-box"><div class="catalog-stat-num">${s.brandCount}</div><div class="catalog-stat-lbl">覆盖品牌</div></div>
            <div class="catalog-stat-box"><div class="catalog-stat-num">${s.total}</div><div class="catalog-stat-lbl">总机型系列</div></div>
            <div class="catalog-stat-box"><div class="catalog-stat-num">${s.oursCount} / ${s.theirsCount}</div><div class="catalog-stat-lbl">我方 / 竞品</div></div>
        `;
        const modeDesc = s.mode === 'private'
            ? `当前已加载<strong>本地完整私有产品库</strong>（${s.brandCount} 大真实品牌共 ${s.total} 款主流在售系列）。`
            : `当前运行于<strong>通用脱敏演示库</strong>（${s.total} 款示例机型）。`;
        const customHint = s.customCount > 0 ? ` 含你通过表格导入的 ${s.customCount} 条自定义/更新记录。` : ' 你可以下载模板在 Excel 中批量改价或新增机型，再一键导入覆盖生效。';
        document.getElementById('catalogModeNote').innerHTML = modeDesc + customHint;
        document.getElementById('resetCatalogBtn').style.display = s.customCount > 0 ? '' : 'none';
    }

    function openCatalogModal() {
        renderCatalogModalContent();
        document.getElementById('catalogModal').classList.add('show');
        syncBodyScrollLock();
    }

    function closeCatalogModal() {
        document.getElementById('catalogModal').classList.remove('show');
        syncBodyScrollLock();
    }

    function handleCatalogCsvUpload(files) {
        if (!files || !files[0] || !HXM.CatalogManager) return;
        const reader = new FileReader();
        reader.onload = e => {
            const res = HXM.CatalogManager.importFromCsvText(e.target.result);
            document.getElementById('catalogCsvInput').value = '';
            if (!res.ok) {
                showAlert('warning', res.error);
                return;
            }
            updateCatalogPill();
            renderCatalogModalContent();
            renderSizeBar();
            showToast(`导入成功：新增 ${res.added} 款，更新 ${res.updated} 款`);
        };
        reader.readAsText(files[0], 'utf-8');
    }

    function downloadCatalogTemplate() {
        if (!HXM.CatalogManager) return;
        HXM.CatalogManager.downloadTemplateCsv();
        showToast('已下载导入模板（可用 Excel 直接编辑）');
    }

    function exportCurrentCatalog() {
        if (!HXM.CatalogManager) return;
        HXM.CatalogManager.exportCurrentCsv();
        showToast(`已导出当前 ${HXM.PRODUCTS.length} 款产品表`);
    }

    function resetCustomCatalog() {
        if (!HXM.CatalogManager) return;
        HXM.CatalogManager.resetCustomCatalog();
        updateCatalogPill();
        renderCatalogModalContent();
        renderSizeBar();
        showToast('已恢复默认内置产品库');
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
        if (isPhoneAuthenticated()) {
            loginBtn.style.display = 'none';
            avatarBtn.classList.add('show');
        } else {
            loginBtn.style.display = '';
            avatarBtn.classList.remove('show');
        }
    }

    function isPhoneAuthenticated() {
        return Boolean(state.user && /^1[3-9]\d{9}$/.test(state.user.phone || ''));
    }

    function trackUserActivity(action, extra = {}) {
        if (!isPhoneAuthenticated()) return;
        if (location.protocol === 'file:') return;
        const payload = {
            phone: state.user.phone,
            action,
            matchup: extra.matchup || '',
            detail: extra.detail || ''
        };
        try {
            fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
                keepalive: true
            }).catch(() => {});
        } catch (_) {}
    }

    function requirePhoneAuth(reasonText, onSuccess) {
        if (isPhoneAuthenticated()) {
            onSuccess();
            return true;
        }
        pendingAuthAction = typeof onSuccess === 'function' ? onSuccess : null;
        openLoginModal(reasonText);
        return false;
    }

    function openLoginModal(reasonText) {
        const sub = document.getElementById('loginSub');
        if (sub) {
            sub.textContent = (typeof reasonText === 'string' && reasonText)
                ? reasonText
                : '输入手机号获取本地随机验证码，首次验证自动注册';
        }
        document.getElementById('loginModal').classList.add('show');
        syncBodyScrollLock();
        setTimeout(() => {
            const p = document.getElementById('phoneInput');
            if (p && !p.value) p.focus();
        }, 120);
    }

    function closeLoginModal(keepPending = false) {
        document.getElementById('loginModal').classList.remove('show');
        if (!keepPending) pendingAuthAction = null;
        syncBodyScrollLock();
    }

    function openAccountModal() {
        if (!isPhoneAuthenticated()) {
            openLoginModal();
            return;
        }
        const meta = document.getElementById('accountMeta');
        meta.innerHTML = `
            <div class="account-row"><span>账号类型</span><span>手机号快捷验证</span></div>
            <div class="account-row"><span>当前账号</span><span>${HXM.escapeHtml(state.user.account)}</span></div>
            <div class="account-row"><span>已生成策略</span><span>${state.stats.generatedCount || 0} 次</span></div>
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
        localSmsChallenge = null;
        try { localStorage.removeItem(STORAGE_KEYS.USER); } catch (_) {}
        const banner = document.getElementById('localCodeBanner');
        if (banner) banner.classList.remove('show');
        syncAuthUI();
        closeAccountModal();
        showToast('已退出登录');
    }

    function switchLoginTab() {
        // 保留空函数兼容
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

    function generateRandomSixDigits() {
        if (global.crypto && typeof global.crypto.getRandomValues === 'function') {
            const arr = new Uint32Array(1);
            global.crypto.getRandomValues(arr);
            return String(100000 + (arr[0] % 900000));
        }
        return String(Math.floor(100000 + Math.random() * 900000));
    }

    function sendSms() {
        const btn = document.getElementById('smsBtn');
        if (btn.disabled || smsTimer) return;

        const phone = document.getElementById('phoneInput').value.trim();
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            showAlert('phone', '请输入正确的11位中国大陆手机号');
            return;
        }

        const code = generateRandomSixDigits();
        localSmsChallenge = {
            phone,
            code,
            expiresAt: Date.now() + 5 * 60 * 1000
        };

        const valEl = document.getElementById('localCodeVal');
        const banner = document.getElementById('localCodeBanner');
        if (valEl) valEl.textContent = code;
        if (banner) banner.classList.add('show');

        btn.disabled = true;
        btn.classList.add('disabled');
        let sec = 60;
        btn.textContent = sec + 's';
        showToast(`本地随机验证码已生成：${code}`);

        smsTimer = setInterval(() => {
            sec--;
            if (sec <= 0) {
                clearSmsTimer();
            } else {
                btn.textContent = sec + 's';
            }
        }, 1000);
    }

    function fillLocalCode() {
        if (!localSmsChallenge) {
            showToast('请先点击「获取验证码」');
            return;
        }
        const smsEl = document.getElementById('smsInput');
        if (smsEl) {
            smsEl.value = localSmsChallenge.code;
            smsEl.focus();
        }
    }

    function doLogin() {
        const phone = document.getElementById('phoneInput').value.trim();
        const sms = document.getElementById('smsInput').value.trim();
        if (!/^1[3-9]\d{9}$/.test(phone)) {
            showAlert('phone', '请输入正确的11位中国大陆手机号');
            return;
        }
        if (!localSmsChallenge || localSmsChallenge.phone !== phone) {
            showAlert('key', '请先为当前手机号点击「获取验证码」');
            return;
        }
        if (Date.now() > localSmsChallenge.expiresAt) {
            localSmsChallenge = null;
            showAlert('warning', '本地验证码已过期，请重新获取');
            return;
        }
        if (sms !== localSmsChallenge.code) {
            showAlert('key', '验证码不正确，请核对上方本地验证码（或点「一键填入」）');
            return;
        }

        clearSmsTimer();
        localSmsChallenge = null;
        const banner = document.getElementById('localCodeBanner');
        if (banner) banner.classList.remove('show');
        document.getElementById('smsInput').value = '';

        const masked = phone.slice(0, 3) + '****' + phone.slice(7);
        state.user = {
            type: 'phone',
            phone,
            account: masked,
            loggedInAt: new Date().toISOString()
        };

        saveJSON(STORAGE_KEYS.USER, state.user);
        syncAuthUI();
        trackUserActivity('register');

        const nextAction = pendingAuthAction;
        pendingAuthAction = null;
        closeLoginModal(false);

        if (typeof nextAction === 'function') {
            showToast(`验证成功（${masked}），正在为你继续...`);
            setTimeout(() => nextAction(), 160);
        } else {
            setTimeout(showWelcome, 180);
        }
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
        if (!requirePhoneAuth('填写手机号获取本地验证码，立即生成专属攻防策略', executeGenerate)) {
            return;
        }
    }

    function executeGenerate() {
        if (HXM.AI) HXM.AI.abortOngoing();
        // 规则底座 0.25s 秒出，零等待焦虑；开启大模型后在下方流式输出定制话术
        const ov = document.createElement('div');
        ov.className = 'loading-bg';
        ov.innerHTML = '<div class="loading-card"><div class="loading-spin"></div><div class="loading-txt">正在匹配优势策略...</div></div>';
        document.body.appendChild(ov);

        setTimeout(() => {
            ov.remove();
            renderResult(true);
            state.stats.generatedCount += 1;
            saveJSON(STORAGE_KEYS.STATS, state.stats);
            refreshBriefIfVisible();
            const rawOurs = HXM.getProductById(state.ourKey);
            const rawTheirs = HXM.getProductById(state.theirKey);
            if (rawOurs && rawTheirs) {
                const sz = state.selectedSize ? ` · ${state.selectedSize}` : '';
                trackUserActivity('strategy', {
                    matchup: `${rawOurs.brand} ${rawOurs.name} vs ${rawTheirs.brand} ${rawTheirs.name}${sz}`
                });
            }
        }, 260);
    }

    function renderResult(shouldScroll = true) {
        const rawOurs = HXM.getProductById(state.ourKey);
        const rawTheirs = HXM.getProductById(state.theirKey);
        if (!rawOurs || !rawTheirs) return;

        const ours = HXM.resolveProductForSize(rawOurs, state.selectedSize);
        const theirs = HXM.resolveProductForSize(rawTheirs, state.selectedSize);
        const data = HXM.generateBattleStrategy(ours, theirs, state.scene, state.kbItems);
        state.lastStrategyData = data;
        state.aiMessages = [];
        state.aiLatestText = '';
        const comp = data.comparison;
        const sizeBadge = state.selectedSize ? ` · ${state.selectedSize}` : '';
        const matchLabel = `${ours.name} vs ${theirs.brand} ${theirs.name}${sizeBadge}`;

        const kbPill = data.kbCount > 0
            ? `<span class="r-kb-pill">已融合 ${data.kbCount} 份知识库</span>`
            : '';

        let h = '<div class="fade-up">';

        // 1. Product overview（突出我方核心卖点，避免直接罗列弱项打击士气）
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--blue)"></div>
                <div class="r-title">产品概览 · ${HXM.SCENES[state.scene].label}${HXM.escapeHtml(sizeBadge)}</div>
                ${kbPill}
            </div>
            <div class="r-body">
                <div class="r-prods">
                    ${renderOverviewSide(ours, 'ours')}
                    ${renderOverviewSide(theirs, 'theirs')}
                </div>
            </div>
        </div></div>`;

        // 2. Strategic advantage comparison table（扬长避短：只对比我方占优/体验胜出维度）
        h += `
        <div class="r-card"><div class="glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--red)"></div>
                <div class="r-title">核心优势对比 · 主攻看点</div>
                <span class="r-win-pill">我方 ${comp.leadCount} 项领跑</span>
            </div>
            <div class="r-body">
                <table class="r-table">
                    <thead><tr><th>主攻维度</th><th>我方 ${HXM.escapeHtml(ours.name)}</th><th>${HXM.escapeHtml(theirs.brand)} ${HXM.escapeHtml(theirs.name)}</th></tr></thead>
                    <tbody>${comp.rows.map(row => `
                        <tr>
                            <td>${HXM.escapeHtml(row.label)}</td>
                            <td class="our-adv">
                                <div>${HXM.escapeHtml(row.ourVal)}</div>
                                <span class="adv-chip ${row.kind}">${HXM.escapeHtml(row.badge)}</span>
                            </td>
                            <td class="their-ref">${HXM.escapeHtml(row.theirVal)}</td>
                        </tr>`).join('')}
                    </tbody>
                </table>
                <div class="comp-tip">💡 <strong>策略导读：</strong>${HXM.escapeHtml(comp.strategyTip)}</div>
            </div>
        </div></div>`;

        // 2.5 AI Deep Strategy & Live Follow-up Slot（规则底座秒出后由 DeepSeek 流式增强）
        h += '<div class="r-card" id="aiDeepSlot"></div>';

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

        h += `<div class="reset-wrap"><div class="reset-actions">
            <button class="coach-jump-btn" type="button" onclick="jumpToCoach()">🎯 用这组机型模拟实战陪练</button>
            <button class="reset-btn" type="button" onclick="resetAll()">重新选择</button>
        </div></div>`;
        h += '</div>';

        const resultEl = document.getElementById('result');
        resultEl.innerHTML = h;
        if (shouldScroll) {
            resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        renderAiDeepCard(data);
    }

    function renderAiDeepCard(data) {
        const slot = document.getElementById('aiDeepSlot');
        if (!slot || !HXM.AI) return;

        if (!HXM.AI.isReady()) {
            slot.innerHTML = `
            <div class="glass ai-card-glass">
                <div class="r-head">
                    <div class="r-dot" style="background:var(--blue)"></div>
                    <div class="r-title">AI 金牌参谋 · 定制实战话术</div>
                    <span class="ai-badge-live">未开启</span>
                </div>
                <div class="r-body">
                    <div class="ai-cta-box">
                        <div class="ai-cta-text">接入 <strong>DeepSeek</strong> 等大模型后，将结合顾客现场实况与上传的门店政策，实时生成定制口语话术，并支持<strong>现场多轮追问</strong>。</div>
                        <button type="button" class="ai-cta-btn" onclick="openAiModal()">开启 AI 引擎</button>
                    </div>
                </div>
            </div>`;
            return;
        }

        const cfg = HXM.AI.loadConfig();
        slot.innerHTML = `
        <div class="glass ai-card-glass">
            <div class="r-head">
                <div class="r-dot" style="background:var(--blue)"></div>
                <div class="r-title">AI 金牌参谋 · 定制实战话术</div>
                <span class="ai-badge-live streaming" id="aiStreamBadge">${HXM.escapeHtml(cfg.model)} 思考中...</span>
            </div>
            <div class="r-body">
                <div class="ai-body-content" id="aiDeepBody"><span style="color:var(--label3)">正在结合产品优势、顾客实况与门店知识库生成定制话术...</span></div>
                <div class="ai-toolbar" id="aiDeepToolbar" style="display:none">
                    <span class="obj-method kb">🤖 ${HXM.escapeHtml(cfg.model)} · 实时定制</span>
                    <span class="script-actions">
                        <button type="button" class="act-btn" onclick="regenerateAiDeep()">换一版</button>
                        <button type="button" class="act-btn" onclick="copyAiLatest()">复制</button>
                        <button type="button" class="act-btn" id="aiFavBtn" onclick="favoriteAiLatest(this)">☆ 收藏</button>
                    </span>
                </div>
                <div class="ai-followup-list" id="aiFollowupList"></div>
                <div class="ctx-presets" style="margin-top:10px">
                    <button type="button" class="ctx-preset" onclick="sendQuickFollowup('顾客说先回去和家人商量两天，怎么体面留住今天锁单？')">+ 顾客说再商量</button>
                    <button type="button" class="ctx-preset" onclick="sendQuickFollowup('顾客嫌挂架或安装费贵，怎么顺势化解并促单？')">+ 嫌挂架/安装贵</button>
                    <button type="button" class="ctx-preset" onclick="sendQuickFollowup('把刚才的核心话术压缩成 3 句最接地气的大白话，方便我张口就来')">+ 精简成3句大白话</button>
                </div>
                <div class="ai-followup-bar">
                    <input type="text" class="ai-followup-input" id="aiFollowupInput" placeholder="继续追问：如“顾客又说竞品赠品多怎么回？”">
                    <button type="button" class="ai-followup-btn" id="aiFollowupBtn" onclick="sendAiFollowup()">追问</button>
                </div>
            </div>
        </div>`;

        const inp = document.getElementById('aiFollowupInput');
        if (inp) {
            inp.addEventListener('keydown', e => {
                if (e.key === 'Enter') { e.preventDefault(); sendAiFollowup(); }
            });
        }
        runAiDeepStrategy(data);
    }

    async function runAiDeepStrategy(data) {
        if (!HXM.AI || !HXM.AI.isReady()) return;
        const bodyEl = document.getElementById('aiDeepBody');
        const badgeEl = document.getElementById('aiStreamBadge');
        const toolbarEl = document.getElementById('aiDeepToolbar');
        const btnEl = document.getElementById('aiFollowupBtn');
        if (!bodyEl) return;

        const cfg = HXM.AI.loadConfig();
        const customerCtx = (document.getElementById('customerCtxInput')?.value || '').trim();
        const sysPrompt = HXM.AI.buildSystemPrompt(data, customerCtx, state.kbItems, cfg.style);
        const userPrompt = HXM.AI.buildInitialUserPrompt(customerCtx);
        state.aiMessages = [
            { role: 'system', content: sysPrompt },
            { role: 'user', content: userPrompt }
        ];

        state.aiStreaming = true;
        if (btnEl) btnEl.disabled = true;
        if (badgeEl) {
            badgeEl.classList.add('streaming');
            badgeEl.textContent = `${cfg.model} 生成中...`;
        }
        if (toolbarEl) toolbarEl.style.display = 'none';

        try {
            const finalText = await HXM.AI.streamChat(state.aiMessages, {
                onChunk: (_, full) => {
                    bodyEl.innerHTML = HXM.AI.renderMarkdownLite(full);
                }
            });
            if (finalText) {
                state.aiLatestText = finalText;
                state.aiMessages.push({ role: 'assistant', content: finalText });
                bodyEl.innerHTML = HXM.AI.renderMarkdownLite(finalText);
                if (toolbarEl) toolbarEl.style.display = 'flex';
                if (badgeEl) {
                    badgeEl.classList.remove('streaming');
                    badgeEl.textContent = `${cfg.model} 已生成`;
                }
            }
        } catch (err) {
            if (badgeEl) {
                badgeEl.classList.remove('streaming');
                badgeEl.textContent = '连接异常';
            }
            bodyEl.innerHTML = `<div style="color:var(--red);font-size:13px;line-height:1.6">AI 深度话术生成失败：${HXM.escapeHtml(err.message || '网络错误')}<br><span style="color:var(--label3)">下方本地规则引擎话术仍可正常使用，你也可点击右上角「AI 引擎」检查配置。</span></div>`;
        } finally {
            state.aiStreaming = false;
            if (btnEl) btnEl.disabled = false;
        }
    }

    function regenerateAiDeep() {
        if (!state.lastStrategyData || state.aiStreaming) return;
        const fl = document.getElementById('aiFollowupList');
        if (fl) fl.innerHTML = '';
        runAiDeepStrategy(state.lastStrategyData);
    }

    function copyAiLatest() {
        if (state.aiLatestText) copyText(state.aiLatestText);
    }

    function favoriteAiLatest(btn) {
        if (!state.aiLatestText || !state.lastStrategyData) return;
        const d = state.lastStrategyData;
        const matchLabel = `${d.ours.name} vs ${d.theirs.brand} ${d.theirs.name}`;
        const key = buildFavKey(matchLabel, 'AI定制话术', state.aiLatestText);
        if (isFavorited(key)) {
            showToast('该条 AI 话术已在收藏夹中');
            return;
        }
        state.favorites.unshift({
            key,
            matchLabel,
            question: '🤖 AI 金牌参谋定制实战话术',
            answer: state.aiLatestText,
            method: `${HXM.AI.loadConfig().model} · 实时定制`,
            savedAt: formatDate(new Date())
        });
        saveJSON(STORAGE_KEYS.FAVORITES, state.favorites);
        updateFavCountBadge();
        btn.classList.add('saved');
        btn.textContent = '★ 已收藏';
        showToast('已收藏至“收藏话术”');
        refreshBriefIfVisible();
    }

    function sendQuickFollowup(q) {
        const inp = document.getElementById('aiFollowupInput');
        if (inp) inp.value = q;
        sendAiFollowup();
    }

    async function sendAiFollowup() {
        if (!HXM.AI || !HXM.AI.isReady() || state.aiStreaming) return;
        const inp = document.getElementById('aiFollowupInput');
        const listEl = document.getElementById('aiFollowupList');
        const btnEl = document.getElementById('aiFollowupBtn');
        const q = (inp?.value || '').trim();
        if (!q || !listEl) return;

        inp.value = '';
        const userBubble = document.createElement('div');
        userBubble.className = 'ai-msg-user';
        userBubble.textContent = q;
        listEl.appendChild(userBubble);

        const botBubble = document.createElement('div');
        botBubble.className = 'ai-msg-bot';
        botBubble.innerHTML = '<span style="color:var(--label3)">正在思考应对话术...</span>';
        listEl.appendChild(botBubble);

        state.aiMessages.push({ role: 'user', content: q });
        state.aiStreaming = true;
        if (btnEl) btnEl.disabled = true;

        try {
            const reply = await HXM.AI.streamChat(state.aiMessages, {
                onChunk: (_, full) => {
                    botBubble.innerHTML = HXM.AI.renderMarkdownLite(full);
                }
            });
            if (reply) {
                state.aiMessages.push({ role: 'assistant', content: reply });
                botBubble.innerHTML = HXM.AI.renderMarkdownLite(reply) +
                    `<div style="margin-top:8px;text-align:right"><button type="button" class="act-btn" data-copy="${HXM.escapeHtml(reply)}" onclick="copyScriptFromBtn(this)">复制这条回复</button></div>`;
            }
        } catch (err) {
            botBubble.innerHTML = `<span style="color:var(--red)">追问失败：${HXM.escapeHtml(err.message || '网络异常')}</span>`;
        } finally {
            state.aiStreaming = false;
            if (btnEl) btnEl.disabled = false;
        }
    }

    function renderOverviewSide(p, side) {
        const isOurs = side === 'ours';
        const highlights = isOurs
            ? (p.hl || []).slice(0, 3)
            : [`定位：${p.series}`, `尺寸：${p.sizes.join(' / ')}`, `发布：${p.year}年款`];
        const priceSuffix = (p.activeSize && p.variants && p.variants[p.activeSize]) ? ` (${p.activeSize})` : ' 起';
        return `
            <div class="r-prod ${side}">
                <div class="r-prod-brand">${isOurs ? HXM.escapeHtml(p.brand) : HXM.escapeHtml(p.brand)}</div>
                <div class="r-prod-name">${HXM.escapeHtml(p.name)}</div>
                <div class="r-prod-sub">${HXM.escapeHtml(p.series)} · ${p.sizes.join('/')}</div>
                <div class="r-prod-price">${HXM.formatPrice(p.priceFrom)}${HXM.escapeHtml(priceSuffix)}</div>
                <div class="r-hl-list">
                    ${highlights.map(item => `<div class="r-hl-item"><span class="r-hl-dot ${isOurs ? '' : 'muted'}">${isOurs ? '✦' : '·'}</span><span>${HXM.escapeHtml(item)}</span></div>`).join('')}
                </div>
            </div>`;
    }

    /* ========== KNOWLEDGE BASE ========== */
    function handleKbFile(files) {
        if (!files || files.length === 0) return;
        const textExts = new Set(['txt', 'md', 'csv', 'json']);
        for (const f of files) {
            const ext = (f.name.split('.').pop() || '').toLowerCase();
            const icon = ext === 'pdf' ? '📄' : (ext === 'png' || ext === 'jpg' || ext === 'jpeg') ? '🖼️' : '📝';
            const item = {
                id: 'kb_' + Date.now() + '_' + (++state.kbSeq),
                name: f.name,
                type: 'file',
                icon,
                meta: Math.max(1, Math.round(f.size / 1024)) + 'KB',
                tag: textExts.has(ext) ? '已读正文' : '产品资料',
                content: ''
            };
            state.kbItems.push(item);

            // 对文本类资料真实读取正文，供大模型直接融合使用
            if (textExts.has(ext)) {
                const reader = new FileReader();
                reader.onload = e => {
                    item.content = String(e.target.result || '').slice(0, 3000);
                    item.meta = `${Math.max(1, Math.round(f.size / 1024))}KB · 已提取 ${item.content.length} 字`;
                    renderKbItems();
                };
                reader.readAsText(f, 'utf-8');
            }
        }
        renderKbItems();
        simulateKbProcess();
        document.getElementById('kbFileInput').value = '';
    }

    function handleKbLink() {
        const input = document.getElementById('kbLinkInput');
        const text = input.value.trim();
        if (!text) {
            showToast('请粘贴商品链接或输入门店优惠政策文本');
            return;
        }
        const isUrl = /^https?:\/\//i.test(text) || text.includes('.com') || text.includes('.cn');
        const isJd = text.includes('jd.com') || text.includes('京东');
        state.kbItems.push({
            id: 'kb_' + Date.now() + '_' + (++state.kbSeq),
            name: isUrl ? (isJd ? '电商商品参考链接' : '外部竞品参考链接') : text.slice(0, 26) + (text.length > 26 ? '…' : ''),
            type: isUrl ? 'link' : 'policy',
            icon: isUrl ? '🔗' : '🏷️',
            meta: text,
            tag: isUrl ? '商品链接' : '门店政策',
            content: text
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
        state.selectedSize = null;
        document.getElementById('ourName').textContent = '请选择';
        document.getElementById('ourSub').textContent = (HXM.BRAND_CONFIG && HXM.BRAND_CONFIG.ourPlaceholderSub) || '点击选择我方主推型号';
        document.getElementById('theirName').textContent = '请选择';
        document.getElementById('theirSub').textContent = '点击选择竞品型号';
        document.getElementById('ourCard').classList.remove('sel');
        document.getElementById('theirCard').classList.remove('sel');
        renderSizeBar();
        document.getElementById('result').innerHTML = '';
        state.scene = 'general';
        document.querySelectorAll('#chips .chip').forEach(c => c.classList.remove('active'));
        document.querySelector('#chips .chip[data-s="general"]').classList.add('active');
        state.kbItems = [];
        renderKbItems();
        const ctxEl = document.getElementById('customerCtxInput');
        if (ctxEl) ctxEl.value = '';
        state.lastStrategyData = null;
        state.aiMessages = [];
        state.aiLatestText = '';
        if (HXM.AI) HXM.AI.abortOngoing();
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
            if (state.reviewSubTab === 'coach') renderCoachSetup();
            else renderReviewList();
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

        const presets = (HXM.BRAND_CONFIG && HXM.BRAND_CONFIG.quickCardPresets) || [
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
                    <div class="qcard-vs">${HXM.escapeHtml(o.name)} vs ${HXM.escapeHtml(t.brand)} ${HXM.escapeHtml(t.name)}</div>
                </div>
                <div class="qcard-body">
                    ${card.rows.map(r => `
                        <div class="qcard-row">
                            <span class="qcard-label">${HXM.escapeHtml(r.label)}</span>
                            <span class="qcard-val win">${HXM.escapeHtml(r.ourVal)} <span class="adv-chip ${r.kind}" style="margin-top:0;margin-left:4px">${HXM.escapeHtml(r.badge)}</span></span>
                        </div>
                    `).join('')}
                </div>
                <div class="qcard-counter">
                    <strong>✅ 主攻记忆点：</strong>${HXM.escapeHtml(card.wins.join('；'))}<br>
                    <strong>🛡 防反问锦囊：</strong>${card.counters.map(c => HXM.escapeHtml(c)).join('<br>')}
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

        const cfg = HXM.BRAND_CONFIG || {};
        const matchups = cfg.briefMatchups || [];
        const quoteAuthor = cfg.briefQuoteAuthor || '资深门店顾问 · 实战经验分享';

        const h = `
            <div class="brief-date">${dateStr}</div>
            <div class="brief-section">
                <div class="brief-label">📊 今日市场速览</div>
                <div class="brief-value">${HXM.escapeHtml(season.title)}</div>
                <div class="brief-hint">${HXM.escapeHtml(season.hint)}</div>
            </div>
            <div class="brief-section">
                <div class="brief-label">🔥 今日主推对决（点击直达攻防）</div>
                ${matchups.map(m => `
                <div class="brief-compete" onclick="jumpToBattle('${HXM.escapeHtml(m.ourId)}','${HXM.escapeHtml(m.theirId)}')">
                    <span class="brief-vs">${HXM.escapeHtml(m.title)}</span>
                    <span class="brief-tip" style="color:${HXM.escapeHtml(m.color || 'var(--green)')}">${HXM.escapeHtml(m.tip)}</span>
                </div>`).join('')}
            </div>
            <div class="brief-section">
                <div class="brief-label">💡 今日金句（来自门店实战库）</div>
                <div class="brief-tip-text">
                    “顾客说再看看的时候，不是拒绝，是在等你给他一个立刻下单的理由。”<br>
                    <span style="font-size:11px;color:var(--label3)">—— ${HXM.escapeHtml(quoteAuthor)}</span>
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

    /* ========== AI CUSTOMER COACH (ROLEPLAY) ========== */
    function switchReviewSubTab(sub) {
        state.reviewSubTab = sub;
        document.getElementById('subTabReview').classList.toggle('active', sub === 'review');
        document.getElementById('subTabCoach').classList.toggle('active', sub === 'coach');
        document.getElementById('reviewPanel').style.display = sub === 'review' ? '' : 'none';
        document.getElementById('coachPanel').style.display = sub === 'coach' ? '' : 'none';
        if (sub === 'coach') renderCoachSetup();
        else renderReviewList();
    }

    function jumpToCoach() {
        state.reviewSubTab = 'coach';
        const reviewTab = document.querySelector('.tab-item[data-tab="Review"]');
        switchTab('Review', reviewTab);
        switchReviewSubTab('coach');
        resetCoachToSetup();
    }

    function resolveCoachMatchup() {
        const presets = (HXM.BRAND_CONFIG && HXM.BRAND_CONFIG.quickCardPresets) || [];
        let ourProd = state.ourKey ? HXM.getProductById(state.ourKey) : null;
        let theirProd = state.theirKey ? HXM.getProductById(state.theirKey) : null;

        if (!ourProd) {
            ourProd = (presets[0] && HXM.getProductById(presets[0].ourId))
                || HXM.PRODUCTS.find(p => p.side === 'ours');
        }
        if (!theirProd) {
            theirProd = (presets[0] && HXM.getProductById(presets[0].theirId))
                || HXM.PRODUCTS.find(p => p.side === 'theirs');
        }
        const commonSize = state.selectedSize
            || (ourProd && theirProd && ourProd.sizes.find(s => theirProd.sizes.includes(s)))
            || (ourProd && ourProd.sizes[0])
            || '75"';

        return {
            ours: HXM.resolveProductForSize(ourProd, commonSize),
            theirs: HXM.resolveProductForSize(theirProd, commonSize),
            size: commonSize
        };
    }

    function renderCoachSetup() {
        if (!HXM.Coach) return;
        const m = resolveCoachMatchup();
        const aiOn = HXM.AI && HXM.AI.isReady();
        const tagEl = document.getElementById('coachModeTag');
        if (tagEl) {
            tagEl.textContent = aiOn ? `${HXM.AI.loadConfig().model} 真人级陪练` : '离线剧本演练';
        }

        const barEl = document.getElementById('coachMatchBar');
        if (barEl && m.ours && m.theirs) {
            barEl.innerHTML = `
                <div>
                    <div class="coach-match-txt">${HXM.escapeHtml(m.ours.brand)} ${HXM.escapeHtml(m.ours.name)} vs ${HXM.escapeHtml(m.theirs.brand)} ${HXM.escapeHtml(m.theirs.name)}</div>
                    <div class="coach-match-sub">当前演练尺寸 ${HXM.escapeHtml(m.size)} · 我方 ${HXM.formatPrice(m.ours.priceFrom)} vs 竞品 ${HXM.formatPrice(m.theirs.priceFrom)}</div>
                </div>
                <button type="button" class="qcard-jump" onclick="switchTab('Home', document.querySelector('.tab-item[data-tab=Home]'))">换机型 ›</button>
            `;
        }

        const gridEl = document.getElementById('coachPersonaGrid');
        if (gridEl) {
            gridEl.innerHTML = HXM.COACH_PERSONAS.map(p => `
                <div class="persona-card ${state.coach.personaId === p.id ? 'active' : ''}" onclick="selectCoachPersona('${p.id}')">
                    <div class="persona-top">
                        <span class="persona-ico">${p.icon}</span>
                        <div>
                            <div class="persona-name">${HXM.escapeHtml(p.name)}</div>
                            <div class="persona-diff">${HXM.escapeHtml(p.difficulty)} · ${HXM.escapeHtml(p.tag)}</div>
                        </div>
                    </div>
                    <div class="persona-desc">${HXM.escapeHtml(p.summary)}</div>
                </div>
            `).join('');
        }
    }

    function selectCoachPersona(id) {
        state.coach.personaId = id;
        renderCoachSetup();
    }

    function resetCoachToSetup() {
        if (HXM.AI) HXM.AI.abortOngoing();
        state.coach.active = false;
        state.coach.busy = false;
        document.getElementById('coachSetup').style.display = '';
        document.getElementById('coachArena').style.display = 'none';
        document.getElementById('coachReport').style.display = 'none';
        document.getElementById('coachReport').innerHTML = '';
        renderCoachSetup();
    }

    function updateCoachHud() {
        const c = state.coach;
        const p = HXM.Coach.getPersonaById(c.personaId);
        document.getElementById('coachHudIcon').textContent = p.icon;
        document.getElementById('coachHudName').textContent = p.name;
        if (c.strategyData) {
            const o = c.strategyData.ours;
            const t = c.strategyData.theirs;
            document.getElementById('coachHudMatch').textContent = `${o.name} vs ${t.brand} ${t.name}`;
        }
        document.getElementById('coachMoodBadge').textContent = c.mood;
        document.getElementById('coachTurnBadge').textContent = `第 ${Math.min(c.turn + 1, c.maxTurns)}/${c.maxTurns} 轮`;
        document.getElementById('coachIntentFill').style.width = `${c.intent}%`;
        document.getElementById('coachIntentVal').textContent = `${c.intent}%`;
    }

    function appendCoachBubble(role, text, delta) {
        const log = document.getElementById('coachChatLog');
        if (!log) return null;
        const row = document.createElement('div');
        row.className = `chat-row ${role}`;
        const bubble = document.createElement('div');
        bubble.className = 'chat-bubble';
        bubble.textContent = text;
        row.appendChild(bubble);

        if (typeof delta === 'number' && delta !== 0) {
            const dEl = document.createElement('div');
            dEl.className = `chat-delta ${delta > 0 ? 'up' : 'down'}`;
            dEl.textContent = delta > 0 ? `购买意愿 +${delta}%` : `购买意愿 ${delta}%`;
            row.appendChild(dEl);
        }

        log.appendChild(row);
        log.scrollTop = log.scrollHeight;
        return bubble;
    }

    function startCoachSession() {
        if (!HXM.Coach) return;
        const m = resolveCoachMatchup();
        if (!m.ours || !m.theirs) {
            showAlert('warning', '请先在首页选择对比机型');
            return;
        }
        if (!requirePhoneAuth('填写手机号获取本地验证码，立即开启 AI 顾客陪练', executeStartCoachSession)) {
            return;
        }
    }

    function executeStartCoachSession() {
        if (!HXM.Coach) return;
        const m = resolveCoachMatchup();
        if (!m.ours || !m.theirs) return;
        const persona = HXM.Coach.getPersonaById(state.coach.personaId);
        const strategyData = HXM.generateBattleStrategy(m.ours, m.theirs, state.scene, state.kbItems);
        const openingText = persona.opening(m.ours, m.theirs);

        state.coach.strategyData = strategyData;
        state.coach.turn = 0;
        state.coach.intent = persona.initIntent;
        state.coach.mood = '提出质疑';
        state.coach.active = true;
        state.coach.busy = false;
        state.coach.lastReport = null;
        state.coach.transcript = [{ role: 'customer', text: openingText }];
        state.coach.messages = [
            { role: 'system', content: HXM.Coach.buildCustomerSystemPrompt(persona, strategyData, state.coach.maxTurns) },
            { role: 'assistant', content: `[[INTENT:+0|MOOD:提出质疑]]\n${openingText}` }
        ];

        document.getElementById('coachSetup').style.display = 'none';
        document.getElementById('coachArena').style.display = '';
        document.getElementById('coachReport').style.display = 'none';
        document.getElementById('coachReport').innerHTML = '';
        document.getElementById('coachChatLog').innerHTML = '';
        document.getElementById('coachSendBtn').disabled = false;
        document.getElementById('coachReplyInput').disabled = false;
        document.getElementById('coachReplyInput').value = '';

        updateCoachHud();
        appendCoachBubble('customer', openingText);
        trackUserActivity('coach', {
            matchup: `${m.ours.brand} ${m.ours.name} vs ${m.theirs.brand} ${m.theirs.name}`,
            detail: `人设：${persona.name}`
        });
        setTimeout(() => document.getElementById('coachReplyInput').focus(), 200);
    }

    async function sendCoachReply() {
        const c = state.coach;
        if (!c.active || c.busy) return;
        const inp = document.getElementById('coachReplyInput');
        const text = (inp?.value || '').trim();
        if (!text) return;

        inp.value = '';
        c.turn += 1;
        c.transcript.push({ role: 'sales', text });
        c.messages.push({ role: 'user', content: text });
        appendCoachBubble('sales', text);

        c.busy = true;
        document.getElementById('coachSendBtn').disabled = true;

        const persona = HXM.Coach.getPersonaById(c.personaId);
        const aiOn = HXM.AI && HXM.AI.isReady();
        const bubble = appendCoachBubble('customer', '顾客正在思考你的回应...');
        const log = document.getElementById('coachChatLog');

        let parsed = null;
        if (aiOn) {
            try {
                const rawReply = await HXM.AI.streamChat(c.messages, {
                    onChunk: (_, full) => {
                        const tmp = HXM.Coach.parseCustomerDirective(full);
                        bubble.textContent = tmp.cleanText || '顾客思考中...';
                        log.scrollTop = log.scrollHeight;
                    }
                });
                parsed = HXM.Coach.parseCustomerDirective(rawReply);
                if (parsed.delta === null) {
                    const fallback = HXM.Coach.generateOfflineCustomerReply(persona, c.strategyData, text, c.turn, c.maxTurns, c.intent);
                    parsed.delta = fallback.delta;
                    parsed.mood = parsed.mood || fallback.mood;
                }
                c.messages.push({ role: 'assistant', content: rawReply });
            } catch (_) {
                parsed = HXM.Coach.generateOfflineCustomerReply(persona, c.strategyData, text, c.turn, c.maxTurns, c.intent);
            }
        } else {
            await new Promise(r => setTimeout(r, 420));
            parsed = HXM.Coach.generateOfflineCustomerReply(persona, c.strategyData, text, c.turn, c.maxTurns, c.intent);
        }

        bubble.textContent = parsed.cleanText;
        c.intent = Math.max(5, Math.min(100, c.intent + (parsed.delta || 0)));
        if (parsed.mood) c.mood = parsed.mood;
        c.transcript.push({ role: 'customer', text: parsed.cleanText });

        if (parsed.delta && parsed.delta !== 0) {
            const dEl = document.createElement('div');
            dEl.className = `chat-delta ${parsed.delta > 0 ? 'up' : 'down'}`;
            dEl.textContent = parsed.delta > 0 ? `购买意愿 +${parsed.delta}%` : `购买意愿 ${parsed.delta}%`;
            bubble.parentElement.appendChild(dEl);
        }

        updateCoachHud();
        log.scrollTop = log.scrollHeight;
        c.busy = false;
        document.getElementById('coachSendBtn').disabled = false;

        if (c.turn >= c.maxTurns) {
            await finishCoachSession();
        }
    }

    async function requestCoachHint() {
        const c = state.coach;
        if (!c.active || c.busy) return;
        const btn = document.getElementById('coachHintBtn');
        const persona = HXM.Coach.getPersonaById(c.personaId);
        const aiOn = HXM.AI && HXM.AI.isReady();

        btn.disabled = true;
        btn.textContent = '💡 教练提词中...';
        const bubble = appendCoachBubble('hint', '💡 金牌教练正在为你生成破局提示...');

        try {
            if (aiOn) {
                const msgs = HXM.Coach.buildHintPrompt(persona, c.strategyData, c.transcript);
                const hint = await HXM.AI.streamChat(msgs, {
                    onChunk: (_, full) => {
                        bubble.textContent = '💡 教练提词：' + full;
                        document.getElementById('coachChatLog').scrollTop = document.getElementById('coachChatLog').scrollHeight;
                    }
                });
                if (hint) bubble.textContent = '💡 教练提词：' + hint;
            } else {
                await new Promise(r => setTimeout(r, 260));
                bubble.textContent = '💡 教练提词：' + HXM.Coach.generateOfflineHint(persona, c.strategyData);
            }
        } catch (_) {
            bubble.textContent = '💡 教练提词：' + HXM.Coach.generateOfflineHint(persona, c.strategyData);
        } finally {
            btn.disabled = false;
            btn.textContent = '💡 偷看教练提示';
            document.getElementById('coachChatLog').scrollTop = document.getElementById('coachChatLog').scrollHeight;
        }
    }

    async function finishCoachSession() {
        const c = state.coach;
        if (!c.active || c.busy) return;
        const salesCount = c.transcript.filter(m => m.role === 'sales').length;
        if (salesCount === 0) {
            showAlert('warning', '请至少先回复顾客 1 轮，教练才能为你生成四维点评战报。');
            return;
        }

        c.active = false;
        c.busy = true;
        document.getElementById('coachSendBtn').disabled = true;
        document.getElementById('coachReplyInput').disabled = true;

        const reportEl = document.getElementById('coachReport');
        reportEl.style.display = '';
        reportEl.innerHTML = `
            <div class="glass">
                <div class="r-head"><div class="r-dot" style="background:var(--blue)"></div><div class="r-title">金牌培训师四维点评战报</div></div>
                <div class="r-body" style="text-align:center;padding:24px 20px;color:var(--label3);font-size:13px">正在复盘本场对话，生成四维能力评分与示范话术...</div>
            </div>`;
        reportEl.scrollIntoView({ behavior: 'smooth', block: 'start' });

        const persona = HXM.Coach.getPersonaById(c.personaId);
        const fallbackArgs = [persona, c.strategyData, c.transcript, c.intent];
        let report;

        if (HXM.AI && HXM.AI.isReady()) {
            try {
                const evalMsgs = HXM.Coach.buildEvaluationPrompt(persona, c.strategyData, c.transcript, c.intent);
                const rawJson = await HXM.AI.streamChat(evalMsgs, {});
                report = HXM.Coach.parseEvaluationJson(rawJson, fallbackArgs);
            } catch (_) {
                report = HXM.Coach.generateOfflineEvaluation(...fallbackArgs);
            }
        } else {
            await new Promise(r => setTimeout(r, 450));
            report = HXM.Coach.generateOfflineEvaluation(...fallbackArgs);
        }

        c.lastReport = report;
        c.busy = false;

        const dims = [
            ['破冰共情力', report.dims.empathy || 70],
            ['扬长避短力', report.dims.advantage || 70],
            ['异议化解力', report.dims.objection || 70],
            ['临门促单力', report.dims.closing || 70]
        ];

        reportEl.innerHTML = `
        <div class="glass fade-up">
            <div class="r-head">
                <div class="r-dot" style="background:var(--red)"></div>
                <div class="r-title">金牌培训师 · 四维点评战报</div>
                <span class="r-win-pill">最终意愿 ${c.intent}%</span>
            </div>
            <div class="r-body">
                <div class="report-hero">
                    <div class="report-score-box">
                        <div class="report-score-num">${Math.round(report.totalScore)}</div>
                        <div class="report-score-unit">综合得分</div>
                    </div>
                    <div>
                        <div class="report-grade">${HXM.escapeHtml(report.grade)}</div>
                        <div class="report-summary">${HXM.escapeHtml(report.summary)}</div>
                    </div>
                </div>
                <div class="dim-list">
                    ${dims.map(([lbl, val]) => `
                        <div class="dim-row">
                            <span class="dim-lbl">${lbl}</span>
                            <div class="dim-track"><div class="dim-bar" style="width:${Math.max(0, Math.min(100, val))}%"></div></div>
                            <span class="dim-val">${Math.round(val)}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="report-block good"><strong>🌟 本场亮点：</strong>${HXM.escapeHtml(report.highlight)}</div>
                <div class="report-block warn"><strong>🎯 提分诊断：</strong>${HXM.escapeHtml(report.improve)}</div>
                <div class="report-block model">
                    <strong>📖 金牌示范原话：</strong>${HXM.escapeHtml(report.modelScript)}
                    <div style="margin-top:8px;text-align:right">
                        <button type="button" class="act-btn" data-copy="${HXM.escapeHtml(report.modelScript)}" onclick="copyScriptFromBtn(this)">复制示范话术</button>
                    </div>
                </div>
                <div class="catalog-actions" style="margin-top:14px">
                    <button type="button" class="catalog-act-btn primary" onclick="saveCoachReportToReview()">📝 一键沉淀到实战复盘</button>
                    <button type="button" class="catalog-act-btn" onclick="startCoachSession()">🔄 再练一次</button>
                    <button type="button" class="catalog-act-btn" onclick="resetCoachToSetup()">换个顾客</button>
                </div>
            </div>
        </div>`;
        reportEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function saveCoachReportToReview() {
        const c = state.coach;
        if (!c.lastReport || !c.strategyData) return;
        const persona = HXM.Coach.getPersonaById(c.personaId);
        const o = c.strategyData.ours;
        const t = c.strategyData.theirs;
        const r = c.lastReport;

        const text = `【AI陪练 ${r.totalScore}分 · ${persona.name}】${o.name} vs ${t.brand} ${t.name}。提分要点：${r.improve} 金牌示范：${r.modelScript}`;
        state.reviews.unshift({
            id: 'rev_coach_' + Date.now(),
            date: formatDate(new Date()),
            result: r.totalScore >= 75 ? 'win' : 'lose',
            script: text,
            tag: 'AI陪练复盘'
        });
        saveJSON(STORAGE_KEYS.REVIEWS, state.reviews);
        refreshBriefIfVisible();
        switchReviewSubTab('review');
        showToast('已沉淀到实战复盘列表');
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
        document.getElementById('catalogModal').addEventListener('click', e => {
            if (e.target === e.currentTarget) closeCatalogModal();
        });
        document.getElementById('aiModal').addEventListener('click', e => {
            if (e.target === e.currentTarget) closeAiModal();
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
            if (e.key === 'Enter') { e.preventDefault(); doLogin(); }
        });
        document.getElementById('phoneInput').addEventListener('input', () => {
            if (localSmsChallenge && document.getElementById('phoneInput').value.trim() !== localSmsChallenge.phone) {
                localSmsChallenge = null;
                clearSmsTimer();
                const banner = document.getElementById('localCodeBanner');
                if (banner) banner.classList.remove('show');
            }
        });
        document.getElementById('coachReplyInput').addEventListener('keydown', e => {
            if (e.key === 'Enter') { e.preventDefault(); sendCoachReply(); }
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
        openPicker, closePicker, togFilter, filterPicker, selectProd, parseSearchInput, pickCompareSize,
        openCatalogModal, closeCatalogModal, handleCatalogCsvUpload, downloadCatalogTemplate, exportCurrentCatalog, resetCustomCatalog,
        openAiModal, closeAiModal, applyAiPreset, pickAiStyle, saveAiSettings, testAiConnection,
        fillCustomerPreset, regenerateAiDeep, copyAiLatest, favoriteAiLatest, sendQuickFollowup, sendAiFollowup,
        pickChip,
        openLoginModal, closeLoginModal, openAccountModal, closeAccountModal,
        switchLoginTab, sendSms, fillLocalCode, doLogin, doLogout,
        showAlert, closeAlert, closeWelcome,
        generate, resetAll, jumpToBattle,
        handleKbFile, handleKbLink, delKbItem,
        switchTab, switchCardSubTab, regenerateQuickCards,
        toggleFavoriteByIndex, removeFavorite, copyScriptFromBtn,
        openReviewModal, closeReviewModal, pickReviewResult, pickReviewTag, submitReviewEntry, deleteReviewEntry,
        switchReviewSubTab, jumpToCoach, selectCoachPersona, startCoachSession, sendCoachReply,
        requestCoachHint, finishCoachSession, resetCoachToSetup, saveCoachReportToReview
    });

    /* ========== BOOTSTRAP ========== */
    initPersistedState();
    bindScrollBehavior();
    bindEvents();
})(window);
