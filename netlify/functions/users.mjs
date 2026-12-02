import crypto from 'node:crypto';
import { getStore } from '@netlify/blobs';

const PHONE_RE = /^1[3-9]\d{9}$/;
const ALLOWED_ACTIONS = new Set(['register', 'strategy', 'coach']);
const STORE_NAME = 'hxm-users-v1';

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store'
        }
    });
}

function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const bufA = Buffer.from(a, 'utf8');
    const bufB = Buffer.from(b, 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
}

function getAdminToken() {
    if (typeof Netlify !== 'undefined' && Netlify.env && typeof Netlify.env.get === 'function') {
        return (Netlify.env.get('HXM_ADMIN_TOKEN') || '').trim();
    }
    return (process.env.HXM_ADMIN_TOKEN || '').trim();
}

function checkAdminAuth(req) {
    const expected = getAdminToken();
    if (!expected) {
        return { ok: false, status: 503, error: '服务端尚未配置管理员口令环境变量 (HXM_ADMIN_TOKEN)' };
    }
    const provided = (req.headers.get('x-admin-token') || '').trim();
    if (!provided || !safeEqual(provided, expected)) {
        return { ok: false, status: 401, error: '管理员口令不正确' };
    }
    return { ok: true };
}

function cleanText(val, maxLen = 80) {
    if (typeof val !== 'string') return '';
    return val.replace(/[\r\n\t]+/g, ' ').trim().slice(0, maxLen);
}

function detectDevice(ua) {
    const s = String(ua || '');
    if (/MicroMessenger/i.test(s)) {
        return /iPhone|iPad/i.test(s) ? '微信 (iOS)' : '微信 (Android)';
    }
    if (/iPhone|iPad/i.test(s)) return '手机 (iOS)';
    if (/Android/i.test(s)) return '手机 (Android)';
    if (/Mac OS X|Macintosh/i.test(s)) return '电脑 (macOS)';
    if (/Windows/i.test(s)) return '电脑 (Windows)';
    return '其他设备';
}

function formatGeo(geo) {
    if (!geo) return '未知地区';
    const parts = [geo.subdivision?.name, geo.city].filter(Boolean);
    if (parts.length) return parts.join(' · ');
    return geo.country?.name || '未知地区';
}

function toCnDateKey(isoStr) {
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    const cn = new Date(d.getTime() + 8 * 3600 * 1000);
    return cn.toISOString().slice(0, 10);
}

export default async (req, context) => {
    const store = getStore({ name: STORE_NAME, consistency: 'strong' });

    // POST /api/users —— 记录用户注册与核心使用行为
    if (req.method === 'POST') {
        let body;
        try {
            body = await req.json();
        } catch (_) {
            return json({ error: '请求体必须为合法 JSON' }, 400);
        }

        const phone = cleanText(body?.phone, 20);
        if (!PHONE_RE.test(phone)) {
            return json({ error: '请输入有效的11位中国大陆手机号' }, 400);
        }

        const action = ALLOWED_ACTIONS.has(body?.action) ? body.action : 'register';
        const matchup = cleanText(body?.matchup, 80);
        const detail = cleanText(body?.detail, 80);
        const now = new Date().toISOString();
        const key = `user/${phone}`;

        const existing = await store.get(key, { type: 'json' });
        const isNew = !existing;
        const device = cleanText(body?.device, 40) || detectDevice(req.headers.get('user-agent'));
        const city = formatGeo(context?.geo);

        const actionLabelMap = {
            register: '手机号登录/注册',
            strategy: '生成竞品策略',
            coach: 'AI 顾客陪练'
        };

        const eventItem = {
            at: now,
            action,
            label: actionLabelMap[action],
            detail: detail || matchup || ''
        };

        const prevEvents = Array.isArray(existing?.recentEvents) ? existing.recentEvents : [];
        const record = {
            phone,
            registeredAt: existing?.registeredAt || now,
            lastActiveAt: now,
            loginCount: (existing?.loginCount || 0) + (action === 'register' ? 1 : 0),
            strategyCount: (existing?.strategyCount || 0) + (action === 'strategy' ? 1 : 0),
            coachCount: (existing?.coachCount || 0) + (action === 'coach' ? 1 : 0),
            lastAction: actionLabelMap[action],
            lastMatchup: matchup || existing?.lastMatchup || '',
            device,
            city: city !== '未知地区' ? city : (existing?.city || '未知地区'),
            recentEvents: [eventItem, ...prevEvents].slice(0, 12)
        };

        await store.setJSON(key, record);

        return json({
            ok: true,
            isNew,
            user: {
                maskedPhone: `${phone.slice(0, 3)}****${phone.slice(7)}`,
                registeredAt: record.registeredAt,
                loginCount: record.loginCount
            }
        });
    }

    // GET /api/users —— 管理员看板读取全量用户与统计概览
    if (req.method === 'GET') {
        const auth = checkAdminAuth(req);
        if (!auth.ok) return json({ error: auth.error }, auth.status);

        const { blobs } = await store.list({ prefix: 'user/' });
        const records = (
            await Promise.all(
                blobs.map(async b => {
                    try {
                        return await store.get(b.key, { type: 'json' });
                    } catch (_) {
                        return null;
                    }
                })
            )
        ).filter(Boolean);

        records.sort((a, b) => String(b.lastActiveAt || '').localeCompare(String(a.lastActiveAt || '')));

        const todayKey = toCnDateKey(new Date().toISOString());
        const summary = {
            totalUsers: records.length,
            todayNewUsers: records.filter(r => toCnDateKey(r.registeredAt) === todayKey).length,
            todayActiveUsers: records.filter(r => toCnDateKey(r.lastActiveAt) === todayKey).length,
            totalLogins: records.reduce((s, r) => s + (r.loginCount || 0), 0),
            totalStrategies: records.reduce((s, r) => s + (r.strategyCount || 0), 0),
            totalCoaches: records.reduce((s, r) => s + (r.coachCount || 0), 0),
            generatedAt: new Date().toISOString()
        };

        return json({ ok: true, summary, users: records });
    }

    // DELETE /api/users?phone=13800138000 —— 管理员清理单条测试记录
    if (req.method === 'DELETE') {
        const auth = checkAdminAuth(req);
        if (!auth.ok) return json({ error: auth.error }, auth.status);

        const url = new URL(req.url);
        const phone = cleanText(url.searchParams.get('phone'), 20);
        if (!PHONE_RE.test(phone)) {
            return json({ error: '缺少有效手机号参数' }, 400);
        }

        await store.delete(`user/${phone}`);
        return json({ ok: true, deleted: phone });
    }

    return json({ error: 'Method Not Allowed' }, 405);
};

export const config = {
    path: '/api/users'
};
