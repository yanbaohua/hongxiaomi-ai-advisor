/**
 * 虹小蜜 · AI 销售策略助手
 * 大模型接入引擎：支持 DeepSeek / OpenAI 兼容协议流式生成、本地代理转发、多轮现场追问与严控 Prompt 纪律
 */
(function (global) {
    'use strict';

    const HXM = (global.HXM = global.HXM || {});
    const AI_CONFIG_KEY = 'hxm_ai_config_v1';

    const DEFAULT_CONFIG = {
        enabled: true,
        mode: 'auto', // 'auto' (优先本地代理 /api/chat，否则直连) | 'proxy' | 'direct'
        baseUrl: 'https://api.deepseek.com',
        model: 'deepseek-chat',
        apiKey: '',
        style: 'consultant' // 'consultant' | 'punchy' | 'experience'
    };

    const STYLE_PROMPTS = {
        consultant: '温和专业顾问风格：先共情认同顾客，再自然切入我方优势，逻辑清晰、可信度高。',
        punchy: '干脆利落成交风格：短句为主、节奏明快、直击核心亮点与当下优惠，适合客流高峰快速促单。',
        experience: '体验引导型风格：重点引导顾客站到客厅距离看实机画面、听音质、感受外观，用“眼见为实”打动顾客。'
    };

    let serverProxyReady = false;
    let activeAbortController = null;

    function loadConfig() {
        try {
            const raw = localStorage.getItem(AI_CONFIG_KEY);
            if (!raw) return { ...DEFAULT_CONFIG };
            return { ...DEFAULT_CONFIG, ...JSON.parse(raw) };
        } catch (_) {
            return { ...DEFAULT_CONFIG };
        }
    }

    function saveConfig(patch) {
        const next = { ...loadConfig(), ...patch };
        try {
            localStorage.setItem(AI_CONFIG_KEY, JSON.stringify(next));
        } catch (_) {}
        return next;
    }

    /** 探测本地 server.py 代理是否运行且已配置服务端 Key */
    async function probeLocalProxy() {
        if (location.protocol === 'file:') {
            serverProxyReady = false;
            return { available: false, proxyReady: false };
        }
        try {
            const resp = await fetch('/api/health', { cache: 'no-store' });
            if (!resp.ok) {
                serverProxyReady = false;
                return { available: false, proxyReady: false };
            }
            const data = await resp.json();
            serverProxyReady = Boolean(data && data.proxyReady);
            return { available: true, proxyReady: serverProxyReady, info: data };
        } catch (_) {
            serverProxyReady = false;
            return { available: false, proxyReady: false };
        }
    }

    function isReady() {
        const cfg = loadConfig();
        if (!cfg.enabled) return false;
        return Boolean((cfg.apiKey && cfg.apiKey.trim()) || serverProxyReady);
    }

    function isServerProxyReady() {
        return serverProxyReady;
    }

    /**
     * 构造强纪律系统提示词：
     * 1. 严守扬长避短原则，绝不主动暴露我方弱势或打击导购士气
     * 2. 严禁编造任何未提供的产品参数、价格或优惠政策
     * 3. 口语化、实战化，一线导购拿到就能照着念
     */
    function buildSystemPrompt(strategyData, customerContext, kbItems, styleKey) {
        const o = strategyData.ours;
        const t = strategyData.theirs;
        const comp = strategyData.comparison;
        const sceneLabel = (HXM.SCENES[strategyData.sceneKey] || HXM.SCENES.general).label;
        const styleDesc = STYLE_PROMPTS[styleKey] || STYLE_PROMPTS.consultant;

        const advLines = comp.rows
            .map(r => `- ${r.label}：我方「${r.ourVal}」（${r.badge}） vs 对标「${r.theirVal}」`)
            .join('\n');

        const kbBlocks = (kbItems || []).map((it, idx) => {
            const contentSnippet = it.content
                ? `\n  内容摘要：${String(it.content).slice(0, 1200)}`
                : (it.meta ? `\n  补充说明：${it.meta}` : '');
            return `${idx + 1}. [${it.tag}] ${it.name}${contentSnippet}`;
        }).join('\n');

        return [
            '你是一位拥有 15 年消费电子线下卖场实战经验的金牌销售培训总监与 AI 作战参谋。',
            '你的任务是帮助门店一线销售人员，在面对具体顾客与竞品对比时，增强信心并给出立刻能开口照念的高转化实战话术。',
            '',
            '【绝对纪律（必须严格遵守）】',
            '1. 扬长避短：围绕我方领先或独有的亮点建立攻防主线，绝不主动列举我方劣势，也绝不打击销售人员信心。',
            '2. 零幻觉：严格基于下方提供的产品规格与知识库内容作答，绝不编造未给出的具体参数数值或虚假促销承诺。',
            '3. 实战口语化：少讲干巴巴的教科书套话，多给带引号的“现场原话”，简短有力、符合中国线下门店沟通习惯。',
            `4. 话术风格要求：${styleDesc}`,
            '',
            '【当前对决上下文】',
            `- 我方主推机型：${o.brand} ${o.name}（${o.series}，${o.year}年，${o.panel}，${o.activeSize || o.sizes[0]}参考价 ${HXM.formatPrice(o.priceFrom)}，核心亮点：${(o.hl || []).join(' / ')}）`,
            `- 顾客对比竞品：${t.brand} ${t.name}（${t.series}，${t.year}年，${t.panel}，${t.activeSize || t.sizes[0]}参考价 ${HXM.formatPrice(t.priceFrom)}）`,
            `- 顾客选购场景：${sceneLabel}`,
            customerContext ? `- 顾客现场实况补充：${customerContext}` : '- 顾客现场实况补充：（导购未额外补充，请按典型门店接待场景作答）',
            '',
            '【已锁定的我方核心优势维度（主攻依据）】',
            advLines,
            '',
            kbBlocks
                ? `【导购上传/粘贴的门店知识库与政策资料（请优先自然融入话术并注明引用）】\n${kbBlocks}`
                : '【门店知识库】暂无额外上传资料。'
        ].join('\n');
    }

    function buildInitialUserPrompt(customerContext) {
        return [
            '请基于以上对决信息，为我生成一份简洁、立刻能上手用的现场攻防实战方案（总字数控制在 450 字以内，结构清晰）：',
            '1. **破局切入点**（2句话说清这单怎么打、怎么把话题拉回我方优势）；',
            customerContext
                ? '2. **针对这位顾客的定制回应原话**（直接结合顾客实况，给出 2 段带引号的现场口语话术，并简注运用的销售技巧）；'
                : '2. **高频异议现场回应原话**（给出 2 段带引号的口语破局话术，应对顾客最可能提的纠结点）；',
            '3. **临门一脚收单动作**（给出 1 句自然促单原话 + 1 个现场实机演示动作）。'
        ].join('\n');
    }

    function resolveTransport(cfg) {
        const hasClientKey = Boolean(cfg.apiKey && cfg.apiKey.trim());
        const canUseProxy = location.protocol !== 'file:';

        if (cfg.mode === 'direct') {
            return { viaProxy: false, apiKey: cfg.apiKey.trim(), baseUrl: (cfg.baseUrl || DEFAULT_CONFIG.baseUrl).trim().replace(/\/+$/, '') };
        }
        if (cfg.mode === 'proxy') {
            return { viaProxy: true, apiKey: cfg.apiKey.trim(), baseUrl: (cfg.baseUrl || DEFAULT_CONFIG.baseUrl).trim().replace(/\/+$/, '') };
        }
        // auto: 只要运行在本地 server.py 且服务端有 Key（或可转发避开 CORS），优先走 /api/chat；否则直连
        if (canUseProxy && serverProxyReady) {
            return { viaProxy: true, apiKey: hasClientKey ? cfg.apiKey.trim() : '', baseUrl: (cfg.baseUrl || DEFAULT_CONFIG.baseUrl).trim().replace(/\/+$/, '') };
        }
        return { viaProxy: false, apiKey: cfg.apiKey.trim(), baseUrl: (cfg.baseUrl || DEFAULT_CONFIG.baseUrl).trim().replace(/\/+$/, '') };
    }

    function abortOngoing() {
        if (activeAbortController) {
            try { activeAbortController.abort(); } catch (_) {}
            activeAbortController = null;
        }
    }

    /**
     * 流式调用大模型（SSE）
     */
    async function streamChat(messages, callbacks = {}) {
        const cfg = loadConfig();
        const transport = resolveTransport(cfg);

        if (!transport.viaProxy && !transport.apiKey) {
            throw new Error('未配置 API Key，请先点击右上角「AI 引擎」填入 DeepSeek API Key。');
        }

        abortOngoing();
        const controller = new AbortController();
        activeAbortController = controller;

        const bodyObj = {
            model: (cfg.model || 'deepseek-chat').trim(),
            messages,
            temperature: 0.7,
            max_tokens: 900,
            stream: true
        };

        let url;
        let headers = { 'Content-Type': 'application/json' };
        if (transport.viaProxy) {
            url = '/api/chat';
            if (transport.apiKey) bodyObj._apiKey = transport.apiKey;
            if (transport.baseUrl) bodyObj._baseUrl = transport.baseUrl;
        } else {
            url = transport.baseUrl.endsWith('/chat/completions')
                ? transport.baseUrl
                : `${transport.baseUrl}/chat/completions`;
            headers.Authorization = `Bearer ${transport.apiKey}`;
        }

        let resp;
        try {
            resp = await fetch(url, {
                method: 'POST',
                headers,
                body: JSON.stringify(bodyObj),
                signal: controller.signal
            });
        } catch (err) {
            if (err.name === 'AbortError') return '';
            // 如果直连遇到网络/CORS 问题且本地 server.py 代理在线，自动降级重试本地代理
            if (!transport.viaProxy && serverProxyReady && location.protocol !== 'file:') {
                const retryBody = { ...bodyObj, _apiKey: transport.apiKey, _baseUrl: transport.baseUrl };
                resp = await fetch('/api/chat', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(retryBody),
                    signal: controller.signal
                });
            } else {
                throw new Error('网络连接失败，请检查网络或 API 地址配置。');
            }
        }

        if (!resp.ok) {
            let errText = `请求失败 (${resp.status})`;
            try {
                const j = await resp.json();
                errText = j.error?.message || j.error || errText;
            } catch (_) {}
            throw new Error(errText);
        }

        const reader = resp.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let buffer = '';
        let fullText = '';

        try {
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const rawLine of lines) {
                    const line = rawLine.trim();
                    if (!line || !line.startsWith('data:')) continue;
                    const dataStr = line.slice(5).trim();
                    if (dataStr === '[DONE]') continue;
                    try {
                        const parsed = JSON.parse(dataStr);
                        const delta = parsed.choices?.[0]?.delta?.content || '';
                        if (delta) {
                            fullText += delta;
                            if (callbacks.onChunk) callbacks.onChunk(delta, fullText);
                        }
                    } catch (_) {
                        // 忽略不完整分片
                    }
                }
            }
        } finally {
            if (activeAbortController === controller) activeAbortController = null;
        }

        if (callbacks.onDone) callbacks.onDone(fullText);
        return fullText;
    }

    /** 轻量 Markdown 渲染为安全 HTML（防 XSS） */
    function renderMarkdownLite(md) {
        const escaped = HXM.escapeHtml(md || '');
        const lines = escaped.split('\n');
        let html = '';
        let inList = false;

        for (const raw of lines) {
            const line = raw.trim();
            if (!line) {
                if (inList) { html += '</ul>'; inList = false; }
                continue;
            }
            const formatted = line
                .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                .replace(/`([^`]+)`/g, '<code>$1</code>');

            if (/^#{1,3}\s+/.test(line)) {
                if (inList) { html += '</ul>'; inList = false; }
                html += `<div class="ai-md-h">${formatted.replace(/^#{1,3}\s+/, '')}</div>`;
            } else if (/^[-*•]\s+/.test(line)) {
                if (!inList) { html += '<ul class="ai-md-ul">'; inList = true; }
                html += `<li>${formatted.replace(/^[-*•]\s+/, '')}</li>`;
            } else {
                if (inList) { html += '</ul>'; inList = false; }
                html += `<p class="ai-md-p">${formatted}</p>`;
            }
        }
        if (inList) html += '</ul>';
        return html;
    }

    /** 测试当前配置连通性 */
    async function testConnection() {
        const start = Date.now();
        let reply = '';
        await streamChat(
            [
                { role: 'system', content: '你是助手，请简短回复。' },
                { role: 'user', content: '请只回复“连接正常”四个字。' }
            ],
            { onChunk: (_, full) => { reply = full; } }
        );
        return { ok: true, latencyMs: Date.now() - start, reply: reply.trim() || '连接正常' };
    }

    HXM.AI = {
        loadConfig,
        saveConfig,
        probeLocalProxy,
        isReady,
        isServerProxyReady,
        buildSystemPrompt,
        buildInitialUserPrompt,
        streamChat,
        abortOngoing,
        renderMarkdownLite,
        testConnection
    };
})(window);
