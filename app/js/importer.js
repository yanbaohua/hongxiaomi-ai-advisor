/**
 * 虹小蜜 · AI 销售策略助手
 * 产品库导入导出模块：支持 Excel 兼容 CSV 模板下载、全量导出、批量合并导入与一键恢复
 */
(function (global) {
    'use strict';

    const HXM = (global.HXM = global.HXM || {});
    const CUSTOM_STORAGE_KEY = 'hxm_custom_products_v1';

    const CSV_HEADERS = [
        '阵营(我方/竞品)', '品牌', '型号', '系列', '年份', '面板', '分辨率',
        '刷新率Hz', '峰值亮度nit', '色域', '控光分区', 'HDMI2.1个数',
        '可选尺寸', '起售价', '亮点卖点', '标签', '分尺寸规格'
    ];

    /** 解析 RFC4180 CSV（兼容引号、逗号与换行） */
    function parseCsv(text) {
        const clean = String(text || '').replace(/^\uFEFF/, '');
        const rows = [];
        let row = [];
        let cell = '';
        let inQuotes = false;

        for (let i = 0; i < clean.length; i++) {
            const ch = clean[i];
            const next = clean[i + 1];
            if (inQuotes) {
                if (ch === '"' && next === '"') {
                    cell += '"';
                    i++;
                } else if (ch === '"') {
                    inQuotes = false;
                } else {
                    cell += ch;
                }
            } else if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                row.push(cell.trim());
                cell = '';
            } else if (ch === '\r' && next === '\n') {
                row.push(cell.trim());
                if (row.some(Boolean)) rows.push(row);
                row = [];
                cell = '';
                i++;
            } else if (ch === '\n' || ch === '\r') {
                row.push(cell.trim());
                if (row.some(Boolean)) rows.push(row);
                row = [];
                cell = '';
            } else {
                cell += ch;
            }
        }
        row.push(cell.trim());
        if (row.some(Boolean)) rows.push(row);
        return rows;
    }

    function escapeCsvCell(val) {
        const str = String(val == null ? '' : val);
        if (/[",\r\n]/.test(str)) {
            return '"' + str.replace(/"/g, '""') + '"';
        }
        return str;
    }

    /** 解析分尺寸规格字符串，格式如：65":3999/512/1600;75":5499/768/1800 */
    function parseVariantsString(str) {
        if (!str || !str.trim()) return null;
        const result = {};
        str.split(/[;；]/).forEach(seg => {
            const m = seg.trim().match(/^(\d+["”]?)\s*[:：]\s*(.+)$/);
            if (!m) return;
            const sizeKey = m[1].replace(/”/g, '"').endsWith('"') ? m[1].replace(/”/g, '"') : m[1] + '"';
            const parts = m[2].split('/').map(x => Number(x.trim()));
            const entry = {};
            if (!Number.isNaN(parts[0]) && parts[0] > 0) entry.price = parts[0];
            if (!Number.isNaN(parts[1]) && parts[1] >= 0) entry.zones = parts[1];
            if (!Number.isNaN(parts[2]) && parts[2] > 0) entry.nit = parts[2];
            if (Object.keys(entry).length > 0) result[sizeKey] = entry;
        });
        return Object.keys(result).length > 0 ? result : null;
    }

    function serializeVariants(variants) {
        if (!variants || typeof variants !== 'object') return '';
        return Object.entries(variants).map(([sz, v]) => {
            const p = v.price != null ? v.price : '';
            const z = v.zones != null ? v.zones : '';
            const n = v.nit != null ? v.nit : '';
            return `${sz}:${p}/${z}/${n}`;
        }).join(';');
    }

    function loadCustomProducts() {
        try {
            const raw = localStorage.getItem(CUSTOM_STORAGE_KEY);
            const list = raw ? JSON.parse(raw) : [];
            return Array.isArray(list) ? list : [];
        } catch (_) {
            return [];
        }
    }

    function saveCustomProducts(list) {
        try {
            localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(list));
        } catch (_) {}
    }

    function productMatchKey(p) {
        return `${String(p.brand || '').toLowerCase()}__${String(p.name || '').toLowerCase().replace(/\s+/g, '')}`;
    }

    /** 合并内置基线库与用户自定义导入机型 */
    function syncMergedCatalog() {
        const base = (HXM.BASE_PRODUCTS || HXM.PRODUCTS || []).map(HXM.normalizeProduct);
        const custom = loadCustomProducts().map(HXM.normalizeProduct);
        const map = new Map();
        const ordered = [];

        base.forEach(p => {
            const k = productMatchKey(p);
            map.set(k, ordered.length);
            ordered.push(p);
        });

        custom.forEach(p => {
            const k = productMatchKey(p);
            if (map.has(k)) {
                const idx = map.get(k);
                // 保留原 ID 避免已选中的卡片失效
                ordered[idx] = { ...p, id: ordered[idx].id };
            } else {
                map.set(k, ordered.length);
                ordered.push(p);
            }
        });

        HXM.PRODUCTS = ordered;
        return { total: ordered.length, customCount: custom.length };
    }

    function downloadTextFile(filename, content) {
        const blob = new Blob(['\uFEFF' + content], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function productToCsvRow(p) {
        return [
            p.side === 'ours' ? '我方' : '竞品',
            p.brand,
            p.name,
            p.series,
            p.year,
            p.panel,
            p.res,
            p.hz,
            p.nit,
            p.gamut,
            p.zones,
            p.hn,
            (p.sizes || []).join('/'),
            p.priceFrom,
            (p.hl || []).join('；'),
            (p.tags || []).join('、'),
            serializeVariants(p.variants)
        ].map(escapeCsvCell).join(',');
    }

    HXM.CatalogManager = {
        syncMergedCatalog,

        getSummary() {
            const custom = loadCustomProducts();
            const oursCount = HXM.PRODUCTS.filter(p => p.side === 'ours').length;
            const theirsCount = HXM.PRODUCTS.filter(p => p.side === 'theirs').length;
            const brands = [...new Set(HXM.PRODUCTS.map(p => p.brand))];
            return {
                total: HXM.PRODUCTS.length,
                oursCount,
                theirsCount,
                brandCount: brands.length,
                customCount: custom.length,
                mode: HXM.BRAND_CONFIG.mode || 'sample'
            };
        },

        importFromCsvText(text) {
            const rows = parseCsv(text);
            if (rows.length < 2) {
                return { ok: false, error: 'CSV 内容为空或缺少数据行，请先下载标准模板对照填写。' };
            }

            const existingKeys = new Set(HXM.PRODUCTS.map(productMatchKey));
            const customList = loadCustomProducts();
            const customMap = new Map(customList.map((p, idx) => [productMatchKey(p), idx]));

            let added = 0;
            let updated = 0;
            let skipped = 0;

            for (let i = 1; i < rows.length; i++) {
                const cols = rows[i];
                if (cols.length < 3 || !cols[1] || !cols[2]) {
                    skipped++;
                    continue;
                }
                const sideRaw = String(cols[0] || '').toLowerCase();
                const isOurs = sideRaw === 'ours' || sideRaw.includes('我方') || sideRaw.includes('主推');
                const sizesRaw = String(cols[12] || '65"/75"/85"').split(/[\/、,，|]/).map(s => s.trim()).filter(Boolean);
                const gamutStr = String(cols[9] || '95% DCI-P3').trim();
                const gvGuess = gamutStr.toUpperCase().includes('BT.2020')
                    ? Math.round((parseInt(gamutStr, 10) || 95) * 1.3)
                    : (parseInt(gamutStr, 10) || 95);
                const hn = Number(cols[11]) || 2;

                const prod = HXM.normalizeProduct({
                    id: 'imp_' + Date.now() + '_' + i,
                    side: isOurs ? 'ours' : 'theirs',
                    brand: cols[1],
                    brandEn: cols[1],
                    name: cols[2],
                    series: cols[3] || '主流系列',
                    year: Number(cols[4]) || new Date().getFullYear(),
                    panel: cols[5] || 'MiniLED',
                    res: cols[6] || '4K',
                    hz: Number(cols[7]) || 144,
                    nit: Number(cols[8]) || 1200,
                    gamut: gamutStr,
                    gv: gvGuess,
                    zones: Number(cols[10]) || 0,
                    hdmi: `HDMI 2.1 x${hn}`,
                    hn,
                    sizes: sizesRaw,
                    priceFrom: Number(String(cols[13] || '3999').replace(/[^\d.]/g, '')) || 3999,
                    hl: cols[14] || '',
                    tags: cols[15] || '',
                    variants: parseVariantsString(cols[16] || '')
                });

                const key = productMatchKey(prod);
                if (existingKeys.has(key)) updated++;
                else {
                    added++;
                    existingKeys.add(key);
                }

                if (customMap.has(key)) {
                    customList[customMap.get(key)] = prod;
                } else {
                    customMap.set(key, customList.length);
                    customList.push(prod);
                }
            }

            if (added === 0 && updated === 0) {
                return { ok: false, error: '未识别到有效产品行，请检查“品牌”和“型号”列是否填写完整。' };
            }

            saveCustomProducts(customList);
            syncMergedCatalog();
            return { ok: true, added, updated, skipped, total: HXM.PRODUCTS.length };
        },

        downloadTemplateCsv() {
            const sampleRows = [
                CSV_HEADERS.map(escapeCsvCell).join(','),
                productToCsvRow(HXM.PRODUCTS.find(p => p.side === 'ours') || HXM.PRODUCTS[0]),
                productToCsvRow(HXM.PRODUCTS.find(p => p.side === 'theirs') || HXM.PRODUCTS[1])
            ];
            downloadTextFile('虹小蜜_产品库导入模板.csv', sampleRows.join('\r\n'));
        },

        exportCurrentCsv() {
            const lines = [CSV_HEADERS.map(escapeCsvCell).join(',')];
            HXM.PRODUCTS.forEach(p => lines.push(productToCsvRow(p)));
            downloadTextFile('虹小蜜_当前产品库导出.csv', lines.join('\r\n'));
        },

        resetCustomCatalog() {
            try { localStorage.removeItem(CUSTOM_STORAGE_KEY); } catch (_) {}
            return syncMergedCatalog();
        }
    };
})(window);
