/**
 * 公开电视产品库（11 大主流品牌 · 115 款高频在售主销电视系列，含多尺寸精细参数 variants）
 * 覆盖：长虹、海信、TCL、雷鸟、创维、酷开、小米、三星、LG、索尼、海尔
 * 数据基于公开渠道在售规格整理，供零售销售策略对比与演示使用
 */
(function (global) {
    'use strict';

    if (!global.HXM || typeof global.HXM.registerCatalog !== 'function') return;

    const PRODUCTS = [
        /* ==================== 1. 长虹（我方主推，16款） ==================== */
        {
            id: 'ch_q70s', brand: '长虹', brandEn: 'CHANGHONG', name: 'Q70S 追光',
            series: 'RGB氛围光旗舰', year: 2026, panel: 'RGB MiniLED', res: '4K',
            hz: 144, nit: 8000, gamut: '98% DCI-P3', gv: 98, zones: 5000,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 11997,
            variants: {
                '75"': { price: 11997, zones: 4000, nit: 7500 },
                '85"': { price: 15997, zones: 5000, nit: 8000 },
                '100"': { price: 24997, zones: 6000, nit: 8000 }
            },
            tags: ['旗舰', '氛围光', '超高亮度', 'RGB MiniLED'],
            hl: ['XDR Pro 8000尼特峰值亮度', 'AI极光翼RGB氛围背光', 'BOE黑晶广角无影屏Pro'],
            side: 'ours'
        },
        {
            id: 'ch_t70s', brand: '长虹', brandEn: 'CHANGHONG', name: 'T70S 金标',
            series: '技术旗舰', year: 2026, panel: 'RGB MiniLED', res: '4K',
            hz: 165, nit: 6000, gamut: '98% DCI-P3', gv: 98, zones: 4000,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 19997,
            variants: {
                '75"': { price: 19997, zones: 3600, nit: 5800 },
                '85"': { price: 24997, zones: 4000, nit: 6000 },
                '100"': { price: 36997, zones: 5184, nit: 6500 }
            },
            tags: ['旗舰', '技术创新', '光色场同控'],
            hl: ['光色场同控（行业首创）', 'BOE黑钻无界屏Ultra', '165Hz原生高刷'],
            side: 'ours'
        },
        {
            id: 'ch_q10t', brand: '长虹', brandEn: 'CHANGHONG', name: 'Q10T MAX',
            series: '壁挂艺术旗舰', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 2400, gamut: '95% DCI-P3', gv: 95, zones: 1200,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 7997,
            variants: {
                '65"': { price: 7997, zones: 864, nit: 2200 },
                '75"': { price: 9997, zones: 1080, nit: 2400 },
                '85"': { price: 12997, zones: 1200, nit: 2400 },
                '100"': { price: 19997, zones: 1600, nit: 2600 }
            },
            tags: ['艺术电视', '壁挂', '288Hz高刷'],
            hl: ['六面纯平零缝隙壁挂', '288Hz超高刷观影电竞', 'Hi-WAVE交响声景音响'],
            side: 'ours'
        },
        {
            id: 'ch_q10t_pro', brand: '长虹', brandEn: 'CHANGHONG', name: 'Q10T Pro',
            series: '超薄壁画电视', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 1800, gamut: '95% DCI-P3', gv: 95, zones: 768,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 5997,
            variants: {
                '65"': { price: 5997, zones: 576, nit: 1600 },
                '75"': { price: 7497, zones: 768, nit: 1800 },
                '85"': { price: 9497, zones: 1024, nit: 2000 }
            },
            tags: ['壁画电视', '超薄', '288Hz'],
            hl: ['37mm超薄纯平壁挂', '288Hz超羽速高刷', '防眩光艺术画廊模式'],
            side: 'ours'
        },
        {
            id: 'ch_q10_air', brand: '长虹', brandEn: 'CHANGHONG', name: 'Q10 Air',
            series: '治愈系AI壁画', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1600, gamut: '96% DCI-P3', gv: 96, zones: 640,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 6497,
            variants: {
                '65"': { price: 6497, zones: 512, nit: 1500 },
                '75"': { price: 8297, zones: 640, nit: 1600 },
                '85"': { price: 10497, zones: 896, nit: 1800 }
            },
            tags: ['壁画电视', 'AI壁纸', '极简美学'],
            hl: ['40mm零距贴墙治愈美学', '沧海智能体AI艺术壁纸', '三面无边框广角低反屏'],
            side: 'ours'
        },
        {
            id: 'ch_u7h', brand: '长虹', brandEn: 'CHANGHONG', name: 'U7H Mini',
            series: '影院级MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 2000, gamut: '97% DCI-P3', gv: 97, zones: 1024,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 4999,
            variants: {
                '65"': { price: 4999, zones: 768, nit: 1800 },
                '75"': { price: 6499, zones: 1024, nit: 2000 },
                '85"': { price: 8499, zones: 1280, nit: 2200 },
                '98"': { price: 14999, zones: 1600, nit: 2400 }
            },
            tags: ['中高端', 'MiniLED', '影院'],
            hl: ['千级分区MiniLED精准控光', '288Hz满血高刷', '独立低音炮影院声场'],
            side: 'ours'
        },
        {
            id: 'ch_d7h', brand: '长虹', brandEn: 'CHANGHONG', name: 'D7H Mini',
            series: '主流高刷MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 1500, gamut: '95% DCI-P3', gv: 95, zones: 512,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 3599,
            variants: {
                '65"': { price: 3599, zones: 384, nit: 1400 },
                '75"': { price: 4599, zones: 512, nit: 1500 },
                '85"': { price: 5999, zones: 672, nit: 1600 }
            },
            tags: ['主流', 'MiniLED', '高刷'],
            hl: ['512分区MiniLED+288Hz高刷', '云帆AI大模型语音交互', '同档高质价比主力款'],
            side: 'ours'
        },
        {
            id: 'ch_d6h', brand: '长虹', brandEn: 'CHANGHONG', name: 'D6H Mini',
            series: '超值MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1100, gamut: '93% DCI-P3', gv: 93, zones: 220,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2352,
            variants: {
                '55"': { price: 2352, zones: 160, nit: 1000 },
                '65"': { price: 2999, zones: 220, nit: 1100 },
                '75"': { price: 3799, zones: 288, nit: 1100 },
                '85"': { price: 4999, zones: 384, nit: 1200 }
            },
            tags: ['超值', 'MiniLED', '高性价比'],
            hl: ['MiniLED下放2000元档', '内置回音壁立体音响', '144Hz高刷护眼屏'],
            side: 'ours'
        },
        {
            id: 'ch_x7s', brand: '长虹', brandEn: 'CHANGHONG', name: 'X7S',
            series: '中端MiniLED', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1600, gamut: '96% DCI-P3', gv: 96, zones: 672,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 3299,
            variants: {
                '55"': { price: 3299, zones: 512, nit: 1400 },
                '65"': { price: 3999, zones: 672, nit: 1600 },
                '75"': { price: 4999, zones: 864, nit: 1600 },
                '85"': { price: 6599, zones: 1024, nit: 1800 }
            },
            tags: ['中端', 'MiniLED', '光色场同控'],
            hl: ['672分区MiniLED精准控光', '1600尼特峰值亮度', '96% DCI-P3影院广色域'],
            side: 'ours'
        },
        {
            id: 'ch_r60p', brand: '长虹', brandEn: 'CHANGHONG', name: 'R60 Pro',
            series: '8K旗舰', year: 2026, panel: 'MiniLED', res: '8K',
            hz: 120, nit: 2000, gamut: '98% DCI-P3', gv: 98, zones: 1280,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 8999,
            variants: {
                '65"': { price: 8999, zones: 1024, nit: 1800 },
                '75"': { price: 11999, zones: 1280, nit: 2000 },
                '85"': { price: 15999, zones: 1600, nit: 2200 }
            },
            tags: ['8K', '旗舰', 'AI画质'],
            hl: ['真8K 7680×4320超高清', '1280分区MiniLED旗舰控光', 'AI 8K超分画质重构'],
            side: 'ours'
        },
        {
            id: 'ch_z9s', brand: '长虹', brandEn: 'CHANGHONG', name: 'Z9S',
            series: '电竞游戏电视', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 1200, gamut: '95% DCI-P3', gv: 95, zones: 512,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"'], priceFrom: 2999,
            variants: {
                '55"': { price: 2999, zones: 384, nit: 1200 },
                '65"': { price: 3799, zones: 512, nit: 1200 },
                '75"': { price: 4799, zones: 640, nit: 1400 }
            },
            tags: ['游戏', '288Hz', 'MiniLED'],
            hl: ['288Hz超高刷+VRR可变刷新', '双路HDMI 2.1满血输入', 'ALLM低延迟游戏模式'],
            side: 'ours'
        },
        {
            id: 'ch_z60p', brand: '长虹', brandEn: 'CHANGHONG', name: 'Z60 Pro',
            series: '百寸巨幕MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 2200, gamut: '96% DCI-P3', gv: 96, zones: 1152,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['85"', '98"', '100"'], priceFrom: 6999,
            variants: {
                '85"': { price: 6999, zones: 896, nit: 2000 },
                '98"': { price: 11999, zones: 1152, nit: 2200 },
                '100"': { price: 13999, zones: 1440, nit: 2400 }
            },
            tags: ['巨幕', '百寸', 'MiniLED'],
            hl: ['百寸私人巨幕影院', '288Hz高刷+千级控光', '免费上门勘测安装'],
            side: 'ours'
        },
        {
            id: 'ch_q8h', brand: '长虹', brandEn: 'CHANGHONG', name: 'Q8H',
            series: 'AI大模型智能电视', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1000, gamut: '94% DCI-P3', gv: 94, zones: 480,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 3499,
            variants: {
                '55"': { price: 3499, zones: 320, nit: 1000 },
                '65"': { price: 4299, zones: 480, nit: 1000 },
                '75"': { price: 5299, zones: 640, nit: 1200 },
                '85"': { price: 6999, zones: 768, nit: 1200 }
            },
            tags: ['AI智能', '云帆大模型', 'MiniLED'],
            hl: ['云帆AI大模型免遥控声控', '480分区MiniLED护眼背光', '老人小孩都能轻松语音操控'],
            side: 'ours'
        },
        {
            id: 'ch_jd1000', brand: '长虹', brandEn: 'CHANGHONG', name: 'JD1000 Pro',
            series: '线上爆款高刷', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 1400, gamut: '95% DCI-P3', gv: 95, zones: 384,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 3199,
            variants: {
                '65"': { price: 3199, zones: 288, nit: 1300 },
                '75"': { price: 4099, zones: 384, nit: 1400 },
                '85"': { price: 5399, zones: 512, nit: 1500 }
            },
            tags: ['高刷', '爆款', '高性价比'],
            hl: ['288Hz超高刷同价位领跑', '4+64GB大内存流畅不卡', 'UMAX影院级音画调校'],
            side: 'ours'
        },
        {
            id: 'ch_d5p', brand: '长虹', brandEn: 'CHANGHONG', name: 'D5P Pro',
            series: '高刷护眼电视', year: 2025, panel: 'LED', res: '4K',
            hz: 120, nit: 600, gamut: '93% DCI-P3', gv: 93, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 1999,
            variants: {
                '55"': { price: 1999, zones: 0, nit: 550 },
                '65"': { price: 2499, zones: 0, nit: 600 },
                '75"': { price: 3199, zones: 0, nit: 600 },
                '85"': { price: 4299, zones: 0, nit: 650 }
            },
            tags: ['护眼', '高性价比', '家用'],
            hl: ['120Hz防抖高刷', '双重硬件级低蓝光护眼', '无开机广告极速启动'],
            side: 'ours'
        },
        {
            id: 'ch_a6h', brand: '长虹', brandEn: 'CHANGHONG', name: 'A6H',
            series: '入门超值4K', year: 2025, panel: 'LED', res: '4K',
            hz: 120, nit: 500, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"'], priceFrom: 1799,
            variants: {
                '55"': { price: 1799, zones: 0, nit: 500 },
                '65"': { price: 2299, zones: 0, nit: 500 },
                '75"': { price: 2899, zones: 0, nit: 550 }
            },
            tags: ['入门', '高性价比', '4K'],
            hl: ['120Hz高刷流畅观影', '云帆AI画质引擎', '大厂品质全国联保'],
            side: 'ours'
        },

        /* ==================== 2. 海信（13款） ==================== */
        {
            id: 'hs_ux', brand: '海信', brandEn: 'HISENSE', name: 'UX 2026',
            series: '超旗舰', year: 2026, panel: 'RGB MiniLED 4芯', res: '4K',
            hz: 180, nit: 10000, gamut: '100% BT.2020+', gv: 135, zones: 43008,
            hdmi: 'HDMI 2.1 x3', hn: 3, sizes: ['85"', '100"', '116"'], priceFrom: 25999,
            variants: {
                '85"': { price: 25999, zones: 20000, nit: 8000 },
                '100"': { price: 49999, zones: 32000, nit: 9000 },
                '116"': { price: 79999, zones: 43008, nit: 10000 }
            },
            tags: ['超旗舰', '万级分区', '万元级'], hl: ['4芯玲珑架构', '10000尼特峰值'], side: 'theirs'
        },
        {
            id: 'hs_u8n_pro', brand: '海信', brandEn: 'HISENSE', name: 'U8N Pro',
            series: 'ULED X画质旗舰', year: 2025, panel: 'MiniLED (黑曜屏Pro)', res: '4K',
            hz: 144, nit: 5300, gamut: '98% DCI-P3', gv: 98, zones: 5376,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['75"', '85"', '100"'], priceFrom: 12999,
            variants: {
                '75"': { price: 12999, zones: 4000, nit: 4800 },
                '85"': { price: 16999, zones: 5376, nit: 5300 },
                '100"': { price: 29999, zones: 6000, nit: 5300 }
            },
            tags: ['旗舰', '黑曜屏', '信芯芯片'], hl: ['信芯AI画质芯片Pro', '黑曜屏Pro超低反'], side: 'theirs'
        },
        {
            id: 'hs_u8q', brand: '海信', brandEn: 'HISENSE', name: 'U8Q',
            series: 'ULED AI旗舰', year: 2026, panel: 'MiniLED (黑曜屏Ultra)', res: '4K',
            hz: 165, nit: 6000, gamut: '98% DCI-P3', gv: 98, zones: 6144,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['75"', '85"', '100"'], priceFrom: 14999,
            tags: ['旗舰', '高亮度', '黑曜屏'], hl: ['信芯H7画质芯片', '帝瓦雷联名声学'], side: 'theirs'
        },
        {
            id: 'hs_u7n', brand: '海信', brandEn: 'HISENSE', name: 'U7N',
            series: '线下主力次旗舰', year: 2025, panel: 'MiniLED (黑曜屏)', res: '4K',
            hz: 144, nit: 3000, gamut: '96% DCI-P3', gv: 96, zones: 2048,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 7499,
            variants: {
                '65"': { price: 7499, zones: 1280, nit: 2600 },
                '75"': { price: 9499, zones: 2048, nit: 3000 },
                '85"': { price: 11999, zones: 2560, nit: 3000 },
                '98"': { price: 19999, zones: 3000, nit: 3200 }
            },
            tags: ['次旗舰', '黑曜屏', 'ULED'], hl: ['黑曜屏抗反光', 'ULED X参考级影像'], side: 'theirs'
        },
        {
            id: 'hs_e8n_ultra', brand: '海信', brandEn: 'HISENSE', name: 'E8N Ultra',
            series: '线上超旗舰MiniLED', year: 2025, panel: 'MiniLED (黑曜屏Pro)', res: '4K',
            hz: 144, nit: 5800, gamut: '98% DCI-P3', gv: 98, zones: 5376,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 9999,
            variants: {
                '75"': { price: 9999, zones: 4000, nit: 5000 },
                '85"': { price: 12999, zones: 5376, nit: 5800 },
                '100"': { price: 22999, zones: 6480, nit: 6000 }
            },
            tags: ['旗舰', 'MiniLED', '高分区'], hl: ['5376分区+5800尼特', '信芯AI画质芯片Pro'], side: 'theirs'
        },
        {
            id: 'hs_e8n_pro', brand: '海信', brandEn: 'HISENSE', name: 'E8N Pro',
            series: '线上主力旗舰', year: 2025, panel: 'MiniLED (黑曜屏)', res: '4K',
            hz: 144, nit: 4200, gamut: '98% DCI-P3', gv: 98, zones: 2160,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 6799,
            variants: {
                '65"': { price: 6799, zones: 1600, nit: 3500 },
                '75"': { price: 8499, zones: 2160, nit: 4200 },
                '85"': { price: 10999, zones: 2376, nit: 4500 },
                '100"': { price: 19999, zones: 2592, nit: 4500 }
            },
            tags: ['旗舰', 'MiniLED', '黑曜屏'], hl: ['2160分区+4200尼特', '2.1.2声道音响'], side: 'theirs'
        },
        {
            id: 'hs_e8s', brand: '海信', brandEn: 'HISENSE', name: 'E8S',
            series: '中高端RGB旗舰', year: 2026, panel: 'RGB MiniLED (VA)', res: '4K',
            hz: 180, nit: 2500, gamut: '100% BT.2020', gv: 130, zones: 3120,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 9999,
            variants: {
                '75"': { price: 9999, zones: 2560, nit: 2500 },
                '85"': { price: 12999, zones: 3120, nit: 2500 },
                '100"': { price: 21999, zones: 4000, nit: 2800 }
            },
            tags: ['RGB MiniLED', '高色域', '高刷新'], hl: ['RGB三原色独立背光', '信芯H7 AI画质芯片'], side: 'theirs'
        },
        {
            id: 'hs_e7n', brand: '海信', brandEn: 'HISENSE', name: 'E7N',
            series: '中高端爆款MiniLED', year: 2025, panel: 'MiniLED (柔光防眩)', res: '4K',
            hz: 144, nit: 3800, gamut: '95% DCI-P3', gv: 95, zones: 2340,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 5499,
            variants: {
                '65"': { price: 5499, zones: 1800, nit: 3500 },
                '75"': { price: 6999, zones: 2340, nit: 3800 },
                '85"': { price: 8999, zones: 2940, nit: 4000 },
                '100"': { price: 16999, zones: 4224, nit: 4000 }
            },
            tags: ['中高端', 'MiniLED', '4路HDMI2.1'], hl: ['四路满血HDMI 2.1', '信芯AI画质芯片Pro'], side: 'theirs'
        },
        {
            id: 'hs_e5n_pro', brand: '海信', brandEn: 'HISENSE', name: 'E5N Pro',
            series: '中端走量MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 2000, gamut: '93% DCI-P3', gv: 93, zones: 512,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '100"'], priceFrom: 3299,
            variants: {
                '55"': { price: 3299, zones: 336, nit: 1600 },
                '65"': { price: 3999, zones: 512, nit: 1800 },
                '75"': { price: 4999, zones: 704, nit: 2000 },
                '85"': { price: 6499, zones: 1024, nit: 2200 },
                '100"': { price: 12999, zones: 1280, nit: 2400 }
            },
            tags: ['中端', 'MiniLED', '走量'], hl: ['千级亮度MiniLED', 'ULED画质引擎'], side: 'theirs'
        },
        {
            id: 'hs_e5s', brand: '海信', brandEn: 'HISENSE', name: 'E5S',
            series: '中端MiniLED', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 180, nit: 4200, gamut: '96% DCI-P3', gv: 96, zones: 1560,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '100"'], priceFrom: 3999,
            variants: {
                '55"': { price: 3999, zones: 896, nit: 3000 },
                '65"': { price: 4799, zones: 1200, nit: 3500 },
                '75"': { price: 5999, zones: 1560, nit: 4200 },
                '85"': { price: 7699, zones: 2048, nit: 4500 },
                '100"': { price: 14999, zones: 2560, nit: 4800 }
            },
            tags: ['中端', 'MiniLED', '墨晶屏'], hl: ['1560分区+4200尼特', '墨晶屏2.0抗反光'], side: 'theirs'
        },
        {
            id: 'hs_e5k', brand: '海信', brandEn: 'HISENSE', name: 'E5K',
            series: '经典性价比MiniLED', year: 2024, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1000, gamut: '93% DCI-P3', gv: 93, zones: 220,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2699,
            tags: ['经典', '高性价比', 'MiniLED'], hl: ['144Hz原生高刷', '独立低音炮'], side: 'theirs'
        },
        {
            id: 'hs_a7h', brand: '海信', brandEn: 'HISENSE', name: 'A7H',
            series: '入门MiniLED', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 800, gamut: '93% DCI-P3', gv: 93, zones: 384,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"'], priceFrom: 2599,
            tags: ['入门', 'MiniLED', '高性价比'], hl: ['MiniLED入门款', '144Hz高刷'], side: 'theirs'
        },
        {
            id: 'hs_vidda_x_ultra', brand: '海信', brandEn: 'HISENSE', name: 'Vidda 发现X Ultra',
            series: '年轻高刷MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 2000, gamut: '95% DCI-P3', gv: 95, zones: 1024,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 4299,
            tags: ['性价比', '游戏', '4路HDMI2.1'], hl: ['四路满血HDMI 2.1', '千级分区高性价比'], side: 'theirs'
        },

        /* ==================== 3. TCL（12款） ==================== */
        {
            id: 'tcl_x11h', brand: 'TCL', brandEn: 'TCL', name: 'X11H',
            series: 'QD-MiniLED超旗舰', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 6500, gamut: '157% BT.709', gv: 105, zones: 14112,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['85"', '98"'], priceFrom: 25999,
            variants: {
                '85"': { price: 25999, zones: 10368, nit: 6500 },
                '98"': { price: 42999, zones: 14112, nit: 6500 }
            },
            tags: ['超旗舰', 'QD-MiniLED', '万级分区'], hl: ['14112分区+6500尼特', '全域光晕控制技术'], side: 'theirs'
        },
        {
            id: 'tcl_x11g_max', brand: 'TCL', brandEn: 'TCL', name: 'X11G Max',
            series: '巨幕超旗舰', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 5000, gamut: '98% DCI-P3', gv: 98, zones: 20000,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['115"'], priceFrom: 69999,
            tags: ['巨幕', '超旗舰', 'QD-MiniLED'], hl: ['115英寸巨幕', '20000+控光分区'], side: 'theirs'
        },
        {
            id: 'tcl_q10k_pro', brand: 'TCL', brandEn: 'TCL', name: 'Q10K Pro',
            series: '量子点MiniLED旗舰', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 5500, gamut: '98% DCI-P3', gv: 98, zones: 5184,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 6999,
            variants: {
                '65"': { price: 6999, zones: 3024, nit: 5000 },
                '75"': { price: 8999, zones: 4032, nit: 5500 },
                '85"': { price: 11499, zones: 5184, nit: 5500 },
                '98"': { price: 20999, zones: 5184, nit: 5500 }
            },
            tags: ['量子点', '双5000', '旗舰'], hl: ['双5000（5000+分区+尼特）', '4路HDMI 2.1'], side: 'theirs'
        },
        {
            id: 'tcl_q10k', brand: 'TCL', brandEn: 'TCL', name: 'Q10K',
            series: '主力中高端旗舰', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 3800, gamut: '98% DCI-P3', gv: 98, zones: 2304,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 5799,
            variants: {
                '65"': { price: 5799, zones: 1512, nit: 3500 },
                '75"': { price: 7299, zones: 2160, nit: 3800 },
                '85"': { price: 9499, zones: 2304, nit: 3800 },
                '98"': { price: 17999, zones: 2592, nit: 3800 }
            },
            tags: ['中高端', 'QD-MiniLED', '无开机广告'], hl: ['全域光晕控制', 'HVA广角低反屏'], side: 'theirs'
        },
        {
            id: 'tcl_q10h', brand: 'TCL', brandEn: 'TCL', name: 'Q10H',
            series: '经典旗舰MiniLED', year: 2024, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 3000, gamut: '98% DCI-P3', gv: 98, zones: 2304,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 5299,
            tags: ['旗舰', 'MiniLED', '灵控桌面'], hl: ['3000尼特峰值亮度', '灵控桌面无广告'], side: 'theirs'
        },
        {
            id: 'tcl_q9k', brand: 'TCL', brandEn: 'TCL', name: 'Q9K',
            series: '爆款质价比MiniLED', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 2400, gamut: '98% DCI-P3', gv: 98, zones: 1248,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '75"', '85"', '98"'], priceFrom: 3999,
            variants: {
                '55"': { price: 3999, zones: 720, nit: 2400 },
                '65"': { price: 4799, zones: 1008, nit: 2400 },
                '75"': { price: 5999, zones: 1248, nit: 2400 },
                '85"': { price: 7999, zones: 1536, nit: 2400 },
                '98"': { price: 14999, zones: 1536, nit: 2400 }
            },
            tags: ['爆款', '中高端', 'MiniLED'], hl: ['千级分区+2400尼特', '2.1.2声道Hi-Fi音响'], side: 'theirs'
        },
        {
            id: 'tcl_t7k_pro', brand: 'TCL', brandEn: 'TCL', name: 'T7K Pro',
            series: '中端MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1600, gamut: '96% DCI-P3', gv: 96, zones: 640,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '98"'], priceFrom: 2999,
            variants: {
                '55"': { price: 2999, zones: 384, nit: 1600 },
                '65"': { price: 3699, zones: 512, nit: 1600 },
                '75"': { price: 4799, zones: 640, nit: 1600 },
                '85"': { price: 6299, zones: 800, nit: 1600 },
                '98"': { price: 11999, zones: 960, nit: 1600 }
            },
            tags: ['中端', 'MiniLED', '游戏'], hl: ['640分区MiniLED+1600尼特', '全通道144Hz'], side: 'theirs'
        },
        {
            id: 'tcl_t7k', brand: 'TCL', brandEn: 'TCL', name: 'T7K',
            series: '真XDR量子点MiniLED', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 1600, gamut: '98% DCI-P3', gv: 98, zones: 512,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '75"', '85"', '98"'], priceFrom: 3199,
            tags: ['中端', '量子点', 'MiniLED'], hl: ['量子点Pro 2024', '98% DCI-P3色域'], side: 'theirs'
        },
        {
            id: 'tcl_t7h', brand: 'TCL', brandEn: 'TCL', name: 'T7H',
            series: '高刷HDR爆款', year: 2024, panel: 'LED', res: '4K',
            hz: 144, nit: 1100, gamut: '96% DCI-P3', gv: 96, zones: 220,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '98"'], priceFrom: 2599,
            tags: ['中端', '高性价比', '高刷'], hl: ['百级背光分区', '1100尼特HDR'], side: 'theirs'
        },
        {
            id: 'tcl_t6k', brand: 'TCL', brandEn: 'TCL', name: 'T6K',
            series: '入门MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1000, gamut: '95% DCI-P3', gv: 95, zones: 240,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2399,
            tags: ['入门', 'MiniLED', '性价比'], hl: ['两千元档MiniLED', '灵控桌面'], side: 'theirs'
        },
        {
            id: 'tcl_a300_pro', brand: 'TCL', brandEn: 'TCL', name: 'A300 Pro',
            series: '第三代艺术电视', year: 2025, panel: 'QLED (哑光画布屏)', res: '4K',
            hz: 144, nit: 800, gamut: '95% DCI-P3', gv: 95, zones: 0,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 8999,
            tags: ['艺术电视', '壁画', '可移动落地支架'], hl: ['B&O联名音响', '磁吸画框+灵动落地架'], side: 'theirs'
        },
        {
            id: 'tcl_c12g', brand: 'TCL', brandEn: 'TCL', name: 'C12G',
            series: '线下高端MiniLED', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 2200, gamut: '98% DCI-P3', gv: 98, zones: 1008,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"'], priceFrom: 7999,
            tags: ['线下旗舰', 'QD-MiniLED', '安桥音响'], hl: ['安桥2.2.2音响', '蝶翼星曜屏'], side: 'theirs'
        },

        /* ==================== 4. 雷鸟（9款） ==================== */
        {
            id: 'ff_he7_25', brand: '雷鸟', brandEn: 'FFALCON', name: '鹤7 2025款',
            series: '高性价比旗舰MiniLED', year: 2025, panel: 'MiniLED (HVA)', res: '4K',
            hz: 144, nit: 2400, gamut: '95% DCI-P3', gv: 95, zones: 1248,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 4399,
            variants: {
                '65"': { price: 4399, zones: 960, nit: 2200 },
                '75"': { price: 5499, zones: 1248, nit: 2400 },
                '85"': { price: 7299, zones: 1536, nit: 2400 },
                '98"': { price: 12999, zones: 1536, nit: 2400 }
            },
            tags: ['性价比', '无开机广告', 'MiniLED'], hl: ['千级分区+无开机广告', '4路满血HDMI 2.1'], side: 'theirs'
        },
        {
            id: 'ff_he7_pro', brand: '雷鸟', brandEn: 'FFALCON', name: '鹤7 Pro',
            series: '性能旗舰MiniLED', year: 2025, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 3200, gamut: '98% DCI-P3', gv: 98, zones: 2048,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"'], priceFrom: 5499,
            tags: ['旗舰', '性价比', 'MiniLED'], hl: ['两千级分区+3200尼特', '灵控桌面无广告'], side: 'theirs'
        },
        {
            id: 'ff_he6_pro', brand: '雷鸟', brandEn: 'FFALCON', name: '鹤6 Pro 25款',
            series: '爆款中端MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1500, gamut: '95% DCI-P3', gv: 95, zones: 640,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2799,
            variants: {
                '55"': { price: 2799, zones: 384, nit: 1300 },
                '65"': { price: 3399, zones: 512, nit: 1500 },
                '75"': { price: 4299, zones: 640, nit: 1500 },
                '85"': { price: 5499, zones: 800, nit: 1600 }
            },
            tags: ['爆款', '性价比', 'MiniLED'], hl: ['640分区+1500尼特', '无开机广告'], side: 'theirs'
        },
        {
            id: 'ff_he6_ultra', brand: '雷鸟', brandEn: 'FFALCON', name: '鹤6 Ultra',
            series: '进阶MiniLED', year: 2026, panel: 'MiniLED (HVA)', res: '4K',
            hz: 144, nit: 2000, gamut: '96% DCI-P3', gv: 96, zones: 960,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"'], priceFrom: 3899,
            tags: ['中端', '高性价比', 'MiniLED'], hl: ['近千级分区', '低反HVA屏'], side: 'theirs'
        },
        {
            id: 'ff_he5_plus', brand: '雷鸟', brandEn: 'FFALCON', name: '鹤5 Plus',
            series: '入门MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1000, gamut: '93% DCI-P3', gv: 93, zones: 240,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"'], priceFrom: 2299,
            tags: ['入门', 'MiniLED', '性价比'], hl: ['百级分区MiniLED', '144Hz高刷'], side: 'theirs'
        },
        {
            id: 'ff_peng7_max', brand: '雷鸟', brandEn: 'FFALCON', name: '鹏7 Max',
            series: '高刷游戏LCD', year: 2025, panel: 'LED', res: '4K',
            hz: 144, nit: 800, gamut: '93% DCI-P3', gv: 93, zones: 0,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2199,
            tags: ['游戏', '性价比', '高刷'], hl: ['144Hz+VRR', '无开机广告'], side: 'theirs'
        },
        {
            id: 'ff_peng6_se', brand: '雷鸟', brandEn: 'FFALCON', name: '鹏6 SE',
            series: '家用走量4K', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 500, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 1699,
            tags: ['入门', '性价比', '无广告'], hl: ['无开机广告', '4K入门走量款'], side: 'theirs'
        },
        {
            id: 'ff_que5', brand: '雷鸟', brandEn: 'FFALCON', name: '雀5',
            series: '极致入门款', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 400, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.0 x2', hn: 0, sizes: ['55"', '65"', '75"'], priceFrom: 1499,
            tags: ['入门', '低价', '租房'], hl: ['千元级4K大屏', '无开机广告'], side: 'theirs'
        },
        {
            id: 'ff_que4', brand: '雷鸟', brandEn: 'FFALCON', name: '雀4',
            series: '小尺寸卧室款', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 350, gamut: '88% DCI-P3', gv: 88, zones: 0,
            hdmi: 'HDMI 2.0 x2', hn: 0, sizes: ['43"', '55"'], priceFrom: 1199,
            tags: ['入门', '卧室', '低价'], hl: ['高性价比卧室屏', '开机无广告'], side: 'theirs'
        },

        /* ==================== 5. 创维（11款） ==================== */
        {
            id: 'sw_a10h', brand: '创维', brandEn: 'SKYWORTH', name: 'A10H',
            series: '壁纸设计旗舰', year: 2026, panel: 'SQD-MiniLED', res: '4K',
            hz: 144, nit: 8000, gamut: '120% DCI-P3', gv: 120, zones: 5130,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 6999,
            variants: {
                '65"': { price: 6999, zones: 3200, nit: 6500 },
                '75"': { price: 8999, zones: 4200, nit: 7500 },
                '85"': { price: 11999, zones: 5130, nit: 8000 },
                '100"': { price: 19999, zones: 6000, nit: 8000 }
            },
            tags: ['壁纸电视', '超薄', '设计感'], hl: ['2.7cm超薄壁纸', 'OD6超短距背光'], side: 'theirs'
        },
        {
            id: 'sw_a7e_pro', brand: '创维', brandEn: 'SKYWORTH', name: 'A7E Pro',
            series: '哑光屏显壁纸电视', year: 2025, panel: 'MiniLED (哑光纸质屏)', res: '4K',
            hz: 144, nit: 2000, gamut: '96% DCI-P3', gv: 96, zones: 1152,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 6499,
            variants: {
                '65"': { price: 6499, zones: 864, nit: 1800 },
                '75"': { price: 8299, zones: 1152, nit: 2000 },
                '85"': { price: 10999, zones: 1440, nit: 2200 },
                '100"': { price: 18999, zones: 1920, nit: 2400 }
            },
            tags: ['壁纸电视', '哑光防眩', '哈曼音响'], hl: ['无缝贴墙壁纸形态', '类纸哑光防眩屏'], side: 'theirs'
        },
        {
            id: 'sw_a7d_pro', brand: '创维', brandEn: 'SKYWORTH', name: 'A7D Pro',
            series: '经典壁纸MiniLED', year: 2024, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1200, gamut: '95% DCI-P3', gv: 95, zones: 576,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 5499,
            tags: ['壁纸电视', '哈曼音响', '美学'], hl: ['超薄无缝贴墙', '哈曼卡顿调音'], side: 'theirs'
        },
        {
            id: 'sw_a6e', brand: '创维', brandEn: 'SKYWORTH', name: 'A6E',
            series: '中高端影院MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 2400, gamut: '97% DCI-P3', gv: 97, zones: 1344,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 4999,
            tags: ['中高端', 'MiniLED', '回音壁'], hl: ['内置哈曼回音壁', '千级分区控光'], side: 'theirs'
        },
        {
            id: 'sw_a5d_pro', brand: '创维', brandEn: 'SKYWORTH', name: 'A5D Pro',
            series: '回音壁MiniLED爆款', year: 2025, panel: 'MiniLED (S+高透屏)', res: '4K',
            hz: 144, nit: 1500, gamut: '97% DCI-P3', gv: 97, zones: 576,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '100"'], priceFrom: 3199,
            variants: {
                '55"': { price: 3199, zones: 392, nit: 1400 },
                '65"': { price: 3799, zones: 512, nit: 1500 },
                '75"': { price: 4799, zones: 576, nit: 1500 },
                '85"': { price: 6199, zones: 720, nit: 1600 },
                '100"': { price: 11999, zones: 1152, nit: 1800 }
            },
            tags: ['爆款', '回音壁', 'MiniLED'], hl: ['内置哈曼回音壁', '京东方定制类纸屏'], side: 'theirs'
        },
        {
            id: 'sw_a5f', brand: '创维', brandEn: 'SKYWORTH', name: 'A5F',
            series: '新一代中端MiniLED', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1800, gamut: '96% DCI-P3', gv: 96, zones: 720,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 3899,
            tags: ['中端', 'MiniLED', '新款'], hl: ['720分区+1800尼特', '酷开AI大模型'], side: 'theirs'
        },
        {
            id: 'sw_a4e', brand: '创维', brandEn: 'SKYWORTH', name: 'A4E',
            series: '护眼高刷走量款', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 600, gamut: '93% DCI-P3', gv: 93, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 1999,
            tags: ['护眼', '入门', '家用'], hl: ['120Hz防抖高刷', '硬件低蓝光护眼'], side: 'theirs'
        },
        {
            id: 'sw_g8e', brand: '创维', brandEn: 'SKYWORTH', name: 'G8E',
            series: '线下高端影院款', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 2800, gamut: '98% DCI-P3', gv: 98, zones: 1600,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 9499,
            tags: ['线下旗舰', 'MiniLED', '哈曼音响'], hl: ['线下专供高画质', '哈曼2.1.2声道'], side: 'theirs'
        },
        {
            id: 'sw_g7e', brand: '创维', brandEn: 'SKYWORTH', name: 'G7E',
            series: '线下中端主力款', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1500, gamut: '95% DCI-P3', gv: 95, zones: 512,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 5299,
            tags: ['线下', 'MiniLED', '均衡'], hl: ['类纸护眼屏', '独立重低音'], side: 'theirs'
        },
        {
            id: 'sw_q53_pro', brand: '创维', brandEn: 'SKYWORTH', name: 'Q53 Pro',
            series: '旗舰壁纸独立主机', year: 2024, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1600, gamut: '98% DCI-P3', gv: 98, zones: 768,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 10999,
            tags: ['壁纸电视', '独立主机', '哈曼'], hl: ['分体式独立主机设计', '哈曼14单元音响'], side: 'theirs'
        },
        {
            id: 'sw_a5d', brand: '创维', brandEn: 'SKYWORTH', name: '黑骑士 A5D',
            series: '百级分区性价比款', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 1000, gamut: '95% DCI-P3', gv: 95, zones: 128,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2499,
            tags: ['性价比', '百级分区', '哈曼'], hl: ['百级背光分区', '哈曼调音音响'], side: 'theirs'
        },

        /* ==================== 6. 酷开（8款） ==================== */
        {
            id: 'kk_k6', brand: '酷开', brandEn: 'COOCAA', name: 'K6 MiniLED',
            series: '高性价比MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1300, gamut: '95% DCI-P3', gv: 95, zones: 384,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2499,
            variants: {
                '55"': { price: 2499, zones: 256, nit: 1200 },
                '65"': { price: 3099, zones: 384, nit: 1300 },
                '75"': { price: 3899, zones: 480, nit: 1400 },
                '85"': { price: 5199, zones: 640, nit: 1500 }
            },
            tags: ['性价比', 'MiniLED', '互联网'], hl: ['两千档MiniLED分区', '创维代工售后体系'], side: 'theirs'
        },
        {
            id: 'kk_k3_pro', brand: '酷开', brandEn: 'COOCAA', name: 'K3 Pro',
            series: '高刷爆款电视', year: 2025, panel: 'LED', res: '4K',
            hz: 120, nit: 600, gamut: '93% DCI-P3', gv: 93, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 1799,
            tags: ['性价比', '互联网', '高刷'], hl: ['120Hz防抖高刷', '大存储流畅系统'], side: 'theirs'
        },
        {
            id: 'kk_p3d_max', brand: '酷开', brandEn: 'COOCAA', name: 'P3D Max',
            series: '超薄护眼大屏', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 550, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['65"', '75"', '85"'], priceFrom: 2199,
            tags: ['护眼', '互联网', '走量'], hl: ['五重护眼技术', '金属全面屏'], side: 'theirs'
        },
        {
            id: 'kk_p31_pro', brand: '酷开', brandEn: 'COOCAA', name: 'P31 Pro',
            series: '入门家用款', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 400, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.0 x2', hn: 0, sizes: ['55"', '65"', '75"'], priceFrom: 1599,
            tags: ['入门', '互联网', '低价'], hl: ['远场语音控制', '入门高性价比'], side: 'theirs'
        },
        {
            id: 'kk_max100', brand: '酷开', brandEn: 'COOCAA', name: 'Max 100',
            series: '百寸高性价比巨幕', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1400, gamut: '95% DCI-P3', gv: 95, zones: 512,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['100"'], priceFrom: 9999,
            tags: ['百寸', '巨幕', '性价比'], hl: ['万元内百寸MiniLED', '144Hz高刷'], side: 'theirs'
        },
        {
            id: 'kk_k60', brand: '酷开', brandEn: 'COOCAA', name: 'K60',
            series: 'AI语音护眼款', year: 2025, panel: 'LED', res: '4K',
            hz: 120, nit: 550, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"'], priceFrom: 1899,
            tags: ['AI语音', '互联网', '护眼'], hl: ['酷开AI智能体', '护眼防蓝光'], side: 'theirs'
        },
        {
            id: 'kk_c70', brand: '酷开', brandEn: 'COOCAA', name: 'C70',
            series: '长辈简易电视', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 400, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.0 x2', hn: 0, sizes: ['50"', '55"', '65"'], priceFrom: 1399,
            tags: ['入门', '长辈模式', '低价'], hl: ['极简大字长辈模式', '价格亲民'], side: 'theirs'
        },
        {
            id: 'kk_s3d_plus', brand: '酷开', brandEn: 'COOCAA', name: 'S3D Plus',
            series: '百元级卧室款', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 350, gamut: '88% DCI-P3', gv: 88, zones: 0,
            hdmi: 'HDMI 2.0 x2', hn: 0, sizes: ['43"', '55"'], priceFrom: 1099,
            tags: ['入门', '低价', '互联网'], hl: ['超低入门价', '小空间优选'], side: 'theirs'
        },

        /* ==================== 7. 小米 / Redmi（11款） ==================== */
        {
            id: 'xm_spro_26', brand: '小米', brandEn: 'XIAOMI', name: 'S Pro MiniLED 2026',
            series: '性价比旗舰', year: 2026, panel: 'MiniLED (WHVA)', res: '4K',
            hz: 165, nit: 5200, gamut: '95% DCI-P3', gv: 95, zones: 2880,
            hdmi: 'HDMI 2.1 x3', hn: 3, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 4599,
            variants: {
                '65"': { price: 4599, zones: 1792, nit: 3200 },
                '75"': { price: 5999, zones: 2304, nit: 4000 },
                '85"': { price: 7649, zones: 2880, nit: 5200 },
                '98"': { price: 13999, zones: 3864, nit: 5200 }
            },
            tags: ['性价比', '互联网', '生态'], hl: ['85寸高性价比旗舰', '澎湃OS智能生态'], side: 'theirs'
        },
        {
            id: 'xm_spro_25', brand: '小米', brandEn: 'XIAOMI', name: 'S Pro MiniLED 2025',
            series: '爆款中高端MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 3200, gamut: '95% DCI-P3', gv: 95, zones: 2304,
            hdmi: 'HDMI 2.1 x3', hn: 3, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 4299,
            variants: {
                '65"': { price: 4299, zones: 1792, nit: 3200 },
                '75"': { price: 5499, zones: 2304, nit: 3200 },
                '85"': { price: 7499, zones: 2880, nit: 3200 },
                '100"': { price: 12999, zones: 3864, nit: 3200 }
            },
            tags: ['爆款', '互联网', 'MiniLED'], hl: ['大师画质引擎2.0', 'XM9000独立芯片'], side: 'theirs'
        },
        {
            id: 'xm_s_mini', brand: '小米', brandEn: 'XIAOMI', name: 'S MiniLED',
            series: '中端走量MiniLED', year: 2024, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1200, gamut: '94% DCI-P3', gv: 94, zones: 512,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2799,
            variants: {
                '55"': { price: 2799, zones: 308, nit: 1200 },
                '65"': { price: 3499, zones: 392, nit: 1200 },
                '75"': { price: 4499, zones: 512, nit: 1200 },
                '85"': { price: 5799, zones: 640, nit: 1200 }
            },
            tags: ['性价比', '互联网', 'MiniLED'], hl: ['144Hz高刷MiniLED', '澎湃OS生态联动'], side: 'theirs'
        },
        {
            id: 'xm_espro', brand: '小米', brandEn: 'XIAOMI', name: 'ES Pro 2026',
            series: '中端性价比', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1200, gamut: '94% DCI-P3', gv: 94, zones: 576,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2699,
            variants: {
                '55"': { price: 2699, zones: 384, nit: 1100 },
                '65"': { price: 3399, zones: 576, nit: 1200 },
                '75"': { price: 4299, zones: 704, nit: 1300 },
                '85"': { price: 5599, zones: 896, nit: 1400 }
            },
            tags: ['性价比', '互联网', 'MiniLED'], hl: ['576分区MiniLED+1200尼特', '4K 144Hz高刷'], side: 'theirs'
        },
        {
            id: 'xm_a_pro', brand: '小米', brandEn: 'XIAOMI', name: 'A Pro 2025',
            series: '入门高刷4K', year: 2025, panel: 'LED', res: '4K',
            hz: 120, nit: 500, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 1799,
            tags: ['入门', '互联网', '性价比'], hl: ['金属全面屏', '120Hz竞技模式'], side: 'theirs'
        },
        {
            id: 'xm_master_86', brand: '小米', brandEn: 'XIAOMI', name: '大师 86 MiniLED',
            series: '高端旗舰', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 2000, gamut: '99% DCI-P3', gv: 99, zones: 1080,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['86"'], priceFrom: 12999,
            tags: ['旗舰', '互联网', '大屏'], hl: ['自研大师画质引擎', '3.1声道70W音响'], side: 'theirs'
        },
        {
            id: 'xm_rmax_100', brand: '小米', brandEn: 'XIAOMI', name: 'Redmi MAX 100 2025',
            series: '百寸性价比巨幕', year: 2025, panel: 'LED', res: '4K',
            hz: 144, nit: 700, gamut: '94% DCI-P3', gv: 94, zones: 0,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['100"'], priceFrom: 8499,
            tags: ['百寸', '巨幕', '互联网'], hl: ['八千元档百寸巨幕', '144Hz高刷'], side: 'theirs'
        },
        {
            id: 'xm_rmax_85', brand: '小米', brandEn: 'XIAOMI', name: 'Redmi MAX 85',
            series: '85寸高性价比', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 550, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['85"'], priceFrom: 4499,
            tags: ['大屏', '互联网', '性价比'], hl: ['85寸亲民大屏', '120Hz竞技模式'], side: 'theirs'
        },
        {
            id: 'xm_rx_pro', brand: '小米', brandEn: 'XIAOMI', name: 'Redmi X Pro 2025',
            series: '游戏高刷款', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1000, gamut: '94% DCI-P3', gv: 94, zones: 240,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2399,
            tags: ['游戏', '互联网', '性价比'], hl: ['游戏高刷+VRR', '百级分区控光'], side: 'theirs'
        },
        {
            id: 'xm_ra_pro', brand: '小米', brandEn: 'XIAOMI', name: 'Redmi A Pro 2025',
            series: '极致入门大屏', year: 2025, panel: 'LED', res: '4K',
            hz: 120, nit: 450, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.0 x2', hn: 0, sizes: ['55"', '65"', '75"'], priceFrom: 1499,
            tags: ['入门', '互联网', '低价'], hl: ['Wi-Fi 6+3GB内存', '入门走量机型'], side: 'theirs'
        },
        {
            id: 'xm_s85', brand: '小米', brandEn: 'XIAOMI', name: 'S85 竞技版',
            series: '85寸线上爆款', year: 2024, panel: 'LED', res: '4K',
            hz: 144, nit: 650, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['85"'], priceFrom: 4999,
            tags: ['大屏', '互联网', '游戏'], hl: ['4K 144Hz高刷', '双路HDMI 2.1'], side: 'theirs'
        },

        /* ==================== 8. 三星（9款） ==================== */
        {
            id: 'ss_qn900d', brand: '三星', brandEn: 'SAMSUNG', name: 'QN900D 8K',
            series: 'Neo QLED 8K超旗舰', year: 2024, panel: 'Neo QLED', res: '8K',
            hz: 240, nit: 2500, gamut: '98% DCI-P3', gv: 98, zones: 2000,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"'], priceFrom: 29999,
            tags: ['海外旗舰', '8K', '超薄'], hl: ['NQ8 AI Gen3处理器', '超感悬浮屏设计'], side: 'theirs'
        },
        {
            id: 'ss_qn90d', brand: '三星', brandEn: 'SAMSUNG', name: 'QN90D',
            series: 'Neo QLED 4K旗舰', year: 2024, panel: 'Neo QLED', res: '4K',
            hz: 144, nit: 2000, gamut: '96% DCI-P3', gv: 96, zones: 1000,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '75"', '85"', '98"'], priceFrom: 9999,
            variants: {
                '55"': { price: 9999, zones: 500, nit: 1800 },
                '65"': { price: 12999, zones: 720, nit: 2000 },
                '75"': { price: 16999, zones: 1000, nit: 2000 },
                '85"': { price: 21999, zones: 1344, nit: 2200 },
                '98"': { price: 39999, zones: 1600, nit: 2200 }
            },
            tags: ['海外旗舰', 'Neo QLED', '4路HDMI2.1'], hl: ['4路HDMI 2.1', '抗反光广视角'], side: 'theirs'
        },
        {
            id: 'ss_qn85d', brand: '三星', brandEn: 'SAMSUNG', name: 'QN85D',
            series: 'Neo QLED中高端', year: 2024, panel: 'Neo QLED', res: '4K',
            hz: 120, nit: 1500, gamut: '95% DCI-P3', gv: 95, zones: 720,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 7999,
            variants: {
                '55"': { price: 7999, zones: 480, nit: 1400 },
                '65"': { price: 9999, zones: 640, nit: 1500 },
                '75"': { price: 13499, zones: 720, nit: 1500 },
                '85"': { price: 17999, zones: 960, nit: 1600 }
            },
            tags: ['海外', 'Neo QLED', '量子点'], hl: ['Neo QLED量子点MiniLED', 'NQ4 AI芯片'], side: 'theirs'
        },
        {
            id: 'ss_s95d', brand: '三星', brandEn: 'SAMSUNG', name: 'S95D OLED',
            series: '防眩光QD-OLED旗舰', year: 2024, panel: 'QD-OLED', res: '4K',
            hz: 144, nit: 1600, gamut: '99% DCI-P3', gv: 115, zones: 8294400,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '77"'], priceFrom: 14999,
            tags: ['海外旗舰', 'OLED', '哑光防眩'], hl: ['像素级自发光QD-OLED', '防眩光哑光屏'], side: 'theirs'
        },
        {
            id: 'ss_s90d', brand: '三星', brandEn: 'SAMSUNG', name: 'S90D OLED',
            series: '主力OLED游戏电视', year: 2024, panel: 'OLED', res: '4K',
            hz: 144, nit: 1200, gamut: '99% DCI-P3', gv: 110, zones: 8294400,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '77"'], priceFrom: 10999,
            tags: ['海外', 'OLED', '游戏'], hl: ['OLED极速响应', '144Hz+4路HDMI 2.1'], side: 'theirs'
        },
        {
            id: 'ss_q80d', brand: '三星', brandEn: 'SAMSUNG', name: 'Q80D',
            series: '全阵列QLED中端', year: 2024, panel: 'QLED', res: '4K',
            hz: 120, nit: 1000, gamut: '95% DCI-P3', gv: 95, zones: 100,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 5999,
            tags: ['海外', 'QLED', '全阵列'], hl: ['全阵列直下式背光', '4路HDMI 2.1'], side: 'theirs'
        },
        {
            id: 'ss_q70d', brand: '三星', brandEn: 'SAMSUNG', name: 'Q70D',
            series: '轻薄QLED高刷', year: 2024, panel: 'QLED', res: '4K',
            hz: 120, nit: 600, gamut: '94% DCI-P3', gv: 94, zones: 0,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 4499,
            tags: ['海外', 'QLED', '轻薄'], hl: ['27mm超薄机身', '无开机广告'], side: 'theirs'
        },
        {
            id: 'ss_frame', brand: '三星', brandEn: 'SAMSUNG', name: 'The Frame 画壁',
            series: '艺术画壁电视', year: 2024, panel: 'QLED (哑光屏)', res: '4K',
            hz: 120, nit: 600, gamut: '95% DCI-P3', gv: 95, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 7999,
            tags: ['海外', '壁纸电视', '艺术电视'], hl: ['哑光画布显示效果', '可更换磁吸边框'], side: 'theirs'
        },
        {
            id: 'ss_du8000', brand: '三星', brandEn: 'SAMSUNG', name: 'DU8000',
            series: '海外入门晶彩UHD', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 400, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.0 x3', hn: 0, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 3299,
            tags: ['海外', '入门', '轻薄'], hl: ['超薄AirSlim机身', '无开机广告'], side: 'theirs'
        },

        /* ==================== 9. LG（8款） ==================== */
        {
            id: 'lg_g4', brand: 'LG', brandEn: 'LG', name: 'G4 OLED',
            series: '画廊壁挂OLED旗舰', year: 2024, panel: 'MLA OLED', res: '4K',
            hz: 144, nit: 1500, gamut: '99% DCI-P3', gv: 108, zones: 8294400,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '77"', '83"'], priceFrom: 15999,
            tags: ['海外旗舰', 'OLED', '壁纸电视'], hl: ['微透镜阵列高亮OLED', '零缝隙画廊壁挂'], side: 'theirs'
        },
        {
            id: 'lg_c4', brand: 'LG', brandEn: 'LG', name: 'C4 OLED',
            series: '电竞口碑OLED主力', year: 2024, panel: 'OLED evo', res: '4K',
            hz: 144, nit: 1000, gamut: '99% DCI-P3', gv: 106, zones: 8294400,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['42"', '48"', '55"', '65"', '77"', '83"'], priceFrom: 8999,
            variants: {
                '55"': { price: 8999, zones: 8294400, nit: 1000 },
                '65"': { price: 11999, zones: 8294400, nit: 1000 },
                '77"': { price: 18999, zones: 8294400, nit: 1000 },
                '83"': { price: 27999, zones: 8294400, nit: 1000 }
            },
            tags: ['海外', 'OLED', '游戏'], hl: ['α9 Gen7 AI芯片', 'G-Sync+4路HDMI 2.1'], side: 'theirs'
        },
        {
            id: 'lg_b4', brand: 'LG', brandEn: 'LG', name: 'B4 OLED',
            series: '入门OLED电视', year: 2024, panel: 'OLED', res: '4K',
            hz: 120, nit: 700, gamut: '98% DCI-P3', gv: 104, zones: 8294400,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '77"'], priceFrom: 7499,
            tags: ['海外', 'OLED', '性价比'], hl: ['万元内OLED体验', '4路HDMI 2.1'], side: 'theirs'
        },
        {
            id: 'lg_m4', brand: 'LG', brandEn: 'LG', name: 'M4 无线OLED',
            series: '无线分体超旗舰', year: 2024, panel: 'MLA OLED', res: '4K',
            hz: 144, nit: 1500, gamut: '99% DCI-P3', gv: 108, zones: 8294400,
            hdmi: 'HDMI 2.1 x3', hn: 3, sizes: ['65"', '77"', '83"', '97"'], priceFrom: 29999,
            tags: ['海外旗舰', 'OLED', '无线分体'], hl: ['Zero Connect无线传输盒', '旗舰OLED面板'], side: 'theirs'
        },
        {
            id: 'lg_qned90', brand: 'LG', brandEn: 'LG', name: 'QNED90',
            series: '海外MiniLED旗舰', year: 2024, panel: 'QNED MiniLED', res: '4K',
            hz: 120, nit: 1200, gamut: '95% DCI-P3', gv: 95, zones: 500,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '86"'], priceFrom: 8999,
            tags: ['海外', 'MiniLED', '4路HDMI2.1'], hl: ['量子点纳米细胞技术', 'webOS无广告'], side: 'theirs'
        },
        {
            id: 'lg_qned86', brand: 'LG', brandEn: 'LG', name: 'QNED86',
            series: '中高端高刷QNED', year: 2024, panel: 'QNED', res: '4K',
            hz: 120, nit: 700, gamut: '94% DCI-P3', gv: 94, zones: 0,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['55"', '65"', '75"', '86"'], priceFrom: 5999,
            tags: ['海外', '高刷', '大屏'], hl: ['α8 AI音画芯片', '4路HDMI 2.1'], side: 'theirs'
        },
        {
            id: 'lg_qned80', brand: 'LG', brandEn: 'LG', name: 'QNED80',
            series: '中端超薄QNED', year: 2024, panel: 'QNED', res: '4K',
            hz: 60, nit: 500, gamut: '93% DCI-P3', gv: 93, zones: 0,
            hdmi: 'HDMI 2.0 x3', hn: 0, sizes: ['55"', '65"', '75"', '86"'], priceFrom: 4299,
            tags: ['海外', '超薄', '家用'], hl: ['29.7mm超薄设计', '无开机广告'], side: 'theirs'
        },
        {
            id: 'lg_ut8000', brand: 'LG', brandEn: 'LG', name: 'UT8000',
            series: '海外入门4K', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 400, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.0 x3', hn: 0, sizes: ['55"', '65"', '75"'], priceFrom: 2999,
            tags: ['海外', '入门', 'webOS'], hl: ['动感遥控器', '无开机广告'], side: 'theirs'
        },

        /* ==================== 10. 索尼（9款） ==================== */
        {
            id: 'sn_bravia9', brand: '索尼', brandEn: 'SONY', name: 'BRAVIA 9 (XR90)',
            series: '影院级MiniLED超旗舰', year: 2024, panel: 'MiniLED (22bit控光)', res: '4K',
            hz: 120, nit: 3200, gamut: '97% DCI-P3', gv: 97, zones: 2808,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 18999,
            variants: {
                '65"': { price: 18999, zones: 1512, nit: 2800 },
                '75"': { price: 24999, zones: 2304, nit: 3000 },
                '85"': { price: 32999, zones: 2808, nit: 3200 }
            },
            tags: ['海外旗舰', 'MiniLED', 'XR芯片'], hl: ['22bit MiniLED精准控光', '多声道屏幕声场穹顶版'], side: 'theirs'
        },
        {
            id: 'sn_bravia8', brand: '索尼', brandEn: 'SONY', name: 'BRAVIA 8 (XR80)',
            series: '纤薄OLED次旗舰', year: 2024, panel: 'OLED', res: '4K',
            hz: 120, nit: 950, gamut: '98% DCI-P3', gv: 105, zones: 8294400,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '77"'], priceFrom: 12999,
            tags: ['海外旗舰', 'OLED', '银幕声场'], hl: ['银幕声场旗舰版', 'XR认知芯片调校'], side: 'theirs'
        },
        {
            id: 'sn_bravia7', brand: '索尼', brandEn: 'SONY', name: 'BRAVIA 7 (XR70)',
            series: '中高端MiniLED主力', year: 2024, panel: 'MiniLED', res: '4K',
            hz: 120, nit: 2000, gamut: '96% DCI-P3', gv: 96, zones: 792,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 8999,
            variants: {
                '55"': { price: 8999, zones: 400, nit: 1800 },
                '65"': { price: 10999, zones: 480, nit: 2000 },
                '75"': { price: 14999, zones: 640, nit: 2000 },
                '85"': { price: 19999, zones: 792, nit: 2200 }
            },
            tags: ['海外', 'MiniLED', 'XR芯片'], hl: ['XR动态背光大师版', 'PS5官方适配'], side: 'theirs'
        },
        {
            id: 'sn_a95l', brand: '索尼', brandEn: 'SONY', name: 'A95L QD-OLED',
            series: '画质标杆QD-OLED', year: 2024, panel: 'QD-OLED', res: '4K',
            hz: 120, nit: 1400, gamut: '99% DCI-P3', gv: 115, zones: 8294400,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '77"'], priceFrom: 19999,
            tags: ['海外旗舰', 'QD-OLED', '影院标杆'], hl: ['QD-OLED自发光巅峰', '银幕声场+XR芯片'], side: 'theirs'
        },
        {
            id: 'sn_x95el', brand: '索尼', brandEn: 'SONY', name: 'X95EL',
            series: '经典MiniLED旗舰', year: 2024, panel: 'MiniLED', res: '4K',
            hz: 120, nit: 2000, gamut: '96% DCI-P3', gv: 96, zones: 864,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 11999,
            tags: ['海外旗舰', 'MiniLED', 'XR芯片'], hl: ['广锐视角+低反光膜', 'XR认知芯片'], side: 'theirs'
        },
        {
            id: 'sn_x90l', brand: '索尼', brandEn: 'SONY', name: 'X90L',
            series: 'BRAVIA XR中高端', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 1000, gamut: '95% DCI-P3', gv: 95, zones: 384,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '98"'], priceFrom: 5499,
            variants: {
                '55"': { price: 5499, zones: 80, nit: 1000 },
                '65"': { price: 6999, zones: 100, nit: 1000 },
                '75"': { price: 8999, zones: 120, nit: 1100 },
                '85"': { price: 11999, zones: 160, nit: 1200 },
                '98"': { price: 29999, zones: 384, nit: 1300 }
            },
            tags: ['海外', 'PS5搭档', 'XR芯片'], hl: ['XR认知芯片AI画质调校', 'PS5官方推荐搭档'], side: 'theirs'
        },
        {
            id: 'sn_x85l', brand: '索尼', brandEn: 'SONY', name: 'X85L',
            series: '中端120Hz电视', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 700, gamut: '93% DCI-P3', gv: 93, zones: 48,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"'], priceFrom: 4999,
            tags: ['海外', '中端', '高刷'], hl: ['X1画质芯片', '无开机广告'], side: 'theirs'
        },
        {
            id: 'sn_x80l', brand: '索尼', brandEn: 'SONY', name: 'X80L',
            series: '海外入门大屏', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 500, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.0 x4', hn: 0, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 3999,
            tags: ['海外', '入门', '家用'], hl: ['特丽魅彩Pro色彩', '无开机广告'], side: 'theirs'
        },
        {
            id: 'sn_bravia3', brand: '索尼', brandEn: 'SONY', name: 'BRAVIA 3 (S30)',
            series: '2024新款入门4K', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 450, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.0 x4', hn: 0, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 4299,
            tags: ['海外', '入门', '无广告'], hl: ['4K HDR X1处理器', '杜比视界与全景声'], side: 'theirs'
        },

        /* ==================== 11. 海尔 / 卡萨帝（9款） ==================== */
        {
            id: 'hr_casarte_m70', brand: '海尔', brandEn: 'HAIER', name: '卡萨帝星闪 M70',
            series: '高端套系MiniLED', year: 2025, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 2200, gamut: '98% DCI-P3', gv: 98, zones: 1024,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 8999,
            tags: ['高端套系', 'MiniLED', '星闪指向遥控'], hl: ['星闪指向遥控交互', '卡萨帝全屋智慧套系'], side: 'theirs'
        },
        {
            id: 'hr_casarte_js', brand: '海尔', brandEn: 'HAIER', name: '卡萨帝鉴赏家',
            series: '艺术壁画旗舰', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1800, gamut: '96% DCI-P3', gv: 96, zones: 768,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 10999,
            tags: ['艺术电视', '高端套系', '壁画'], hl: ['艺术画廊超薄贴墙', '雅马哈声学调校'], side: 'theirs'
        },
        {
            id: 'hr_98m95', brand: '海尔', brandEn: 'HAIER', name: '98M95 巨幕',
            series: '98寸MiniLED巨幕', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 2000, gamut: '96% DCI-P3', gv: 96, zones: 1152,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['98"'], priceFrom: 13999,
            tags: ['巨幕', 'MiniLED', '大屏'], hl: ['98英寸巨幕影院', '海尔全屋智家联动'], side: 'theirs'
        },
        {
            id: 'hr_h6_pro', brand: '海尔', brandEn: 'HAIER', name: 'H6 Pro',
            series: '中端主力MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1600, gamut: '96% DCI-P3', gv: 96, zones: 640,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 3799,
            variants: {
                '65"': { price: 3799, zones: 512, nit: 1500 },
                '75"': { price: 4899, zones: 640, nit: 1600 },
                '85"': { price: 6399, zones: 864, nit: 1800 }
            },
            tags: ['中端', 'MiniLED', '智家联动'], hl: ['640分区MiniLED', '海尔智家全屋互联'], side: 'theirs'
        },
        {
            id: 'hr_r9_pro', brand: '海尔', brandEn: 'HAIER', name: 'R9 Pro',
            series: '中高端影院款', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 2000, gamut: '97% DCI-P3', gv: 97, zones: 960,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 4999,
            tags: ['中高端', 'MiniLED', '影院'], hl: ['近千级分区控光', 'KEF联合调音音响'], side: 'theirs'
        },
        {
            id: 'hr_s800', brand: '海尔', brandEn: 'HAIER', name: 'S800',
            series: '全场景AI高刷款', year: 2025, panel: 'LED', res: '4K',
            hz: 120, nit: 700, gamut: '94% DCI-P3', gv: 94, zones: 0,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2599,
            tags: ['家用', '高刷', '智家'], hl: ['120Hz高刷', '海尔服务网点覆盖'], side: 'theirs'
        },
        {
            id: 'hr_leishen', brand: '海尔', brandEn: 'HAIER', name: '雷神游戏电视',
            series: '电竞高刷款', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 240, nit: 1400, gamut: '95% DCI-P3', gv: 95, zones: 480,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 3599,
            tags: ['游戏', '高刷', 'MiniLED'], hl: ['240Hz疾速高刷', '游戏低延迟优化'], side: 'theirs'
        },
        {
            id: 'hr_k7', brand: '海尔', brandEn: 'HAIER', name: '劲爽 K7',
            series: '线上性价比款', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 550, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"'], priceFrom: 1899,
            tags: ['入门', '性价比', '家用'], hl: ['远场语音操控', '护眼防蓝光'], side: 'theirs'
        },
        {
            id: 'hr_mofang', brand: '海尔', brandEn: 'HAIER', name: '魔方系列',
            series: '超值实用大屏', year: 2024, panel: 'LED', res: '4K',
            hz: 60, nit: 450, gamut: '90% DCI-P3', gv: 90, zones: 0,
            hdmi: 'HDMI 2.0 x2', hn: 0, sizes: ['55"', '65"', '75"'], priceFrom: 1699,
            tags: ['入门', '低价', '实用'], hl: ['海尔全国售后', '大屏高性价比'], side: 'theirs'
        }
    ];

    global.HXM.registerCatalog({
        products: PRODUCTS,
        brandConfig: {
            mode: 'private',
            ourBrandName: '长虹',
            sloganPosition: '— 长虹AI销售策略助手 —',
            ourPlaceholderSub: '点击选择长虹型号',
            welcomeLine2: '虹小蜜帮你销售长虹',
            disclaimer: '本工具为本地私有完整版，内置 11 大品牌 115 款高频在售主销电视数据（支持通过 Excel/CSV 随时一键更新价格与新品）。',
            accountSub: '虹小蜜 · 长虹终端销售赋能',
            empLoginLabel: '员工号登录',
            empPlaceholder: '请输入公司员工号（演示任意输入）',
            searchPlaceholder: '搜索型号/品牌/尺寸，或输入“75寸Q70S对比海信E8S”...',
            quickCardPresets: [
                { ourId: 'ch_q70s', theirId: 'hs_e8s', scene: '旗舰主战' },
                { ourId: 'ch_d6h', theirId: 'xm_espro', scene: '性价比之战' },
                { ourId: 'ch_q10t', theirId: 'sw_a10h', scene: '壁挂美学' }
            ],
            briefMatchups: [
                { ourId: 'ch_q70s', theirId: 'hs_e8s', title: '长虹 Q70S 追光 vs 海信 E8S', tip: '亮度3倍领先 ›', color: 'var(--green)' },
                { ourId: 'ch_d6h', theirId: 'xm_espro', title: '长虹 D6H Mini vs 小米 ES Pro', tip: '价格更低+回音壁 ›', color: 'var(--green)' },
                { ourId: 'ch_x7s', theirId: 'tcl_t7k_pro', title: '长虹 X7S vs TCL T7K Pro', tip: '精准控光·主攻体验 ›', color: 'var(--orange)' },
                { ourId: 'ch_u7h', theirId: 'ff_he7_25', title: '长虹 U7H Mini vs 雷鸟 鹤7 2025', tip: '288Hz高刷+低音炮 ›', color: 'var(--green)' }
            ],
            briefQuoteAuthor: '一线金牌导购 · 门店实战分享'
        }
    });
})(window);
