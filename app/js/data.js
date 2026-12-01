/**
 * 虹小蜜 · AI 销售策略助手
 * 数据层：示例产品库、销售方法论、顾客场景与通用格式化工具
 */
(function (global) {
    'use strict';

    const HXM = (global.HXM = global.HXM || {});

    /** 示例产品数据库（我方主推机型 + 行业对标竞品） */
    HXM.PRODUCTS = [
        {
            id: 'our_q70s', brand: '主推', brandEn: 'FEATURED', name: 'Q70S Pro',
            series: 'RGB氛围光旗舰', year: 2026, panel: 'RGB MiniLED', res: '4K',
            hz: 144, nit: 8000, gamut: '98% DCI-P3', gv: 98, zones: 5000,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 11997,
            tags: ['旗舰', '氛围光', '超高亮度', 'RGB MiniLED'],
            hl: ['XDR 8000尼特峰值亮度', '全景RGB氛围背光系统', '黑晶广角低反屏'],
            side: 'ours'
        },
        {
            id: 'our_t70s', brand: '主推', brandEn: 'FEATURED', name: 'T70S Ultra',
            series: '技术旗舰', year: 2026, panel: 'RGB MiniLED', res: '4K',
            hz: 165, nit: 6000, gamut: '98% DCI-P3', gv: 98, zones: 4000,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 19997,
            tags: ['旗舰', '技术创新', '光色同控'],
            hl: ['光色场同控算法', '高对比广视角无界屏'],
            side: 'ours'
        },
        {
            id: 'our_d6h', brand: '主推', brandEn: 'FEATURED', name: 'D6H Mini',
            series: '超值MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1100, gamut: '93% DCI-P3', gv: 93, zones: 220,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2352,
            tags: ['超值', 'MiniLED', '高性价比'],
            hl: ['MiniLED下放2000元档', '内置回音壁音响'],
            side: 'ours'
        },
        {
            id: 'our_q10t', brand: '主推', brandEn: 'FEATURED', name: 'Q10T Art',
            series: '壁挂艺术电视', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 2400, gamut: '95% DCI-P3', gv: 95, zones: 1200,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 7997,
            tags: ['艺术电视', '壁挂', '高刷新'],
            hl: ['六面纯平贴墙壁挂设计', '288Hz超高刷'],
            side: 'ours'
        },
        {
            id: 'our_a6h', brand: '主推', brandEn: 'FEATURED', name: 'A6H',
            series: '入门4K', year: 2025, panel: 'LED', res: '4K',
            hz: 120, nit: 500, gamut: '92% DCI-P3', gv: 92, zones: 0,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"'], priceFrom: 1799,
            tags: ['入门', '高性价比', '4K'],
            hl: ['120Hz高刷流畅观影', 'AI智能画质引擎'],
            side: 'ours'
        },
        {
            id: 'our_x7s', brand: '主推', brandEn: 'FEATURED', name: 'X7S',
            series: '中端MiniLED', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1600, gamut: '96% DCI-P3', gv: 96, zones: 672,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 3299,
            tags: ['中端', 'MiniLED', '均衡画质'],
            hl: ['672分区MiniLED精准控光', '1600尼特峰值亮度'],
            side: 'ours'
        },
        {
            id: 'our_r60p', brand: '主推', brandEn: 'FEATURED', name: 'R60 Pro',
            series: '8K旗舰', year: 2026, panel: 'MiniLED', res: '8K',
            hz: 120, nit: 2000, gamut: '98% DCI-P3', gv: 98, zones: 1280,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"'], priceFrom: 8999,
            tags: ['8K', '旗舰', 'AI画质'],
            hl: ['8K超高清7680×4320分辨率', '1280分区MiniLED控光'],
            side: 'ours'
        },
        {
            id: 'our_z9s', brand: '主推', brandEn: 'FEATURED', name: 'Z9S',
            series: '游戏电视', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 288, nit: 1200, gamut: '95% DCI-P3', gv: 95, zones: 512,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"'], priceFrom: 2999,
            tags: ['游戏', '288Hz', 'MiniLED'],
            hl: ['288Hz超高刷+VRR可变刷新', '双路HDMI 2.1满血输入'],
            side: 'ours'
        },
        {
            id: 'our_q8h', brand: '主推', brandEn: 'FEATURED', name: 'Q8H',
            series: 'AI智能电视', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1000, gamut: '94% DCI-P3', gv: 94, zones: 480,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 3499,
            tags: ['AI智能', '语音大模型', 'MiniLED'],
            hl: ['远场免遥控AI语音大模型', '480分区MiniLED护眼背光'],
            side: 'ours'
        },
        {
            id: 'comp_a_e8s', brand: '品牌A', brandEn: 'BRAND A', name: 'E8S',
            series: '中高端旗舰', year: 2026, panel: 'RGB MiniLED (VA)', res: '4K',
            hz: 180, nit: 2500, gamut: '100% BT.2020', gv: 130, zones: 3120,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['75"', '85"', '100"'], priceFrom: 9999,
            tags: ['RGB MiniLED', '高色域', '高刷新'],
            hl: ['三原色独立背光', '独立AI画质芯片'],
            side: 'theirs'
        },
        {
            id: 'comp_a_ux', brand: '品牌A', brandEn: 'BRAND A', name: 'UX 2026',
            series: '超旗舰', year: 2026, panel: 'RGB MiniLED', res: '4K',
            hz: 180, nit: 10000, gamut: '100% BT.2020+', gv: 135, zones: 43008,
            hdmi: 'HDMI 2.1 x3', hn: 3, sizes: ['85"', '100"', '116"'], priceFrom: 25999,
            tags: ['超旗舰', '万级分区', '万元级'],
            hl: ['旗舰级背光架构', '10000尼特峰值'],
            side: 'theirs'
        },
        {
            id: 'comp_a_e5s', brand: '品牌A', brandEn: 'BRAND A', name: 'E5S',
            series: '中端MiniLED', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 180, nit: 4200, gamut: '96% DCI-P3', gv: 96, zones: 1560,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '100"'], priceFrom: 3999,
            tags: ['中端', 'MiniLED', '抗反光屏'],
            hl: ['1560分区+4200尼特亮度', '抗反光屏+180Hz高刷'],
            side: 'theirs'
        },
        {
            id: 'comp_a_a7h', brand: '品牌A', brandEn: 'BRAND A', name: 'A7H',
            series: '入门MiniLED', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 800, gamut: '93% DCI-P3', gv: 93, zones: 384,
            hdmi: 'HDMI 2.1 x1', hn: 1, sizes: ['55"', '65"', '75"'], priceFrom: 2599,
            tags: ['入门', 'MiniLED', '高性价比'],
            hl: ['入门级MiniLED', '144Hz高刷+运动补偿'],
            side: 'theirs'
        },
        {
            id: 'comp_b_q10k', brand: '品牌B', brandEn: 'BRAND B', name: 'Q10K Pro',
            series: '量子点MiniLED旗舰', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 5500, gamut: '98% DCI-P3', gv: 98, zones: 5184,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 6999,
            tags: ['量子点', '双5000', '游戏'],
            hl: ['5000+分区与峰值亮度', '4路HDMI 2.1接口'],
            side: 'theirs'
        },
        {
            id: 'comp_b_t7k', brand: '品牌B', brandEn: 'BRAND B', name: 'T7K Pro',
            series: '中端MiniLED', year: 2025, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1600, gamut: '96% DCI-P3', gv: 96, zones: 640,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '98"'], priceFrom: 2999,
            tags: ['中端', 'MiniLED', '游戏'],
            hl: ['640分区MiniLED+1600尼特', '全通道144Hz+双路HDMI 2.1'],
            side: 'theirs'
        },
        {
            id: 'comp_b_x11h', brand: '品牌B', brandEn: 'BRAND B', name: 'X11H',
            series: 'QD-MiniLED超旗舰', year: 2024, panel: 'QD-MiniLED', res: '4K',
            hz: 144, nit: 6500, gamut: '157% BT.709', gv: 105, zones: 14112,
            hdmi: 'HDMI 2.1 x4', hn: 4, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 17999,
            tags: ['超旗舰', 'QD-MiniLED', '高分区'],
            hl: ['14112分区+6500尼特高规格', '量子点广色域'],
            side: 'theirs'
        },
        {
            id: 'comp_c_spro', brand: '品牌C', brandEn: 'BRAND C', name: 'S Pro 2026',
            series: '互联网性价比旗舰', year: 2026, panel: 'MiniLED (WHVA)', res: '4K',
            hz: 165, nit: 5200, gamut: '95% DCI-P3', gv: 95, zones: 2880,
            hdmi: 'HDMI 2.1 x3', hn: 3, sizes: ['65"', '75"', '85"', '98"'], priceFrom: 4599,
            tags: ['性价比', '互联网', '智能生态'],
            hl: ['主打线上价格竞争力', '高刷游戏模式'],
            side: 'theirs'
        },
        {
            id: 'comp_c_espro', brand: '品牌C', brandEn: 'BRAND C', name: 'ES Pro 2026',
            series: '中端性价比', year: 2026, panel: 'MiniLED', res: '4K',
            hz: 144, nit: 1200, gamut: '94% DCI-P3', gv: 94, zones: 576,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 2699,
            tags: ['性价比', 'MiniLED', '中端'],
            hl: ['576分区MiniLED+1200尼特峰值', '4K 144Hz高刷+低反护眼屏'],
            side: 'theirs'
        },
        {
            id: 'comp_d_a10h', brand: '品牌D', brandEn: 'BRAND D', name: 'A10H',
            series: '壁纸设计旗舰', year: 2026, panel: 'SQD-MiniLED', res: '4K',
            hz: 144, nit: 8000, gamut: '120% DCI-P3', gv: 120, zones: 5130,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['65"', '75"', '85"', '100"'], priceFrom: 6999,
            tags: ['壁纸电视', '超薄', '设计感'],
            hl: ['2.7cm超薄壁纸机身', '超短距背光结构'],
            side: 'theirs'
        },
        {
            id: 'comp_e_x90l', brand: '品牌E', brandEn: 'BRAND E', name: 'X90L',
            series: '海外影音中高端', year: 2024, panel: 'LED', res: '4K',
            hz: 120, nit: 1000, gamut: '95% DCI-P3', gv: 95, zones: 384,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"', '98"'], priceFrom: 4399,
            tags: ['中高端', '主机搭档', '画质芯片'],
            hl: ['专业级画质调校芯片', '全阵列背光+120Hz高刷'],
            side: 'theirs'
        },
        {
            id: 'comp_f_qn85d', brand: '品牌F', brandEn: 'BRAND F', name: 'QN85D',
            series: '海外QLED旗舰', year: 2024, panel: 'Neo QLED', res: '4K',
            hz: 120, nit: 1500, gamut: '95% DCI-P3', gv: 95, zones: 720,
            hdmi: 'HDMI 2.1 x2', hn: 2, sizes: ['55"', '65"', '75"', '85"'], priceFrom: 7999,
            tags: ['Neo QLED', '量子点', '旗舰'],
            hl: ['量子点MiniLED背光', '轻薄外观设计'],
            side: 'theirs'
        }
    ];

    /** 通用销售方法论库 */
    HXM.SALES_TECHNIQUES = {
        obj: [
            { n: '感受-认同-发现', s: '经典异议处理', t: '先共情再转化。“我理解您的感受，很多顾客一开始也这样想，但后来发现……”' },
            { n: '隔离法', s: '销售心理学', t: '把大异议拆成小问题。“除了价格之外，还有其他让您犹豫的地方吗？”' },
            { n: '回旋镖法', s: '高级销售技巧', t: '把异议转化为优势。“您说的没错，价格确实高一些——正是因为画质和用料更扎实。”' },
            { n: '价值分解法', s: '顾问式销售', t: '把价差摊到使用年限。“差价摊到十年每天不到几毛钱，换来全家每天更好的观影体验。”' },
            { n: '认同转向法', s: 'NLP销售术', t: '用“是的……同时……”替代“但是”。“竞品确实不错，同时我们在核心画质和亮度上领先明显。”' },
            { n: '提问挖掘法', s: 'SPIN Selling', t: '追问真正顾虑。“您说想再看看——主要是预算考量，还是想对比下实际画面效果？”' },
            { n: '证据链法', s: 'Challenger Sale', t: '用第三方实测增强说服力。“您可以看下实拍对比和专业评测数据，差距非常直观。”' },
            { n: '体验优先法', s: '体验式销售', t: '让产品自己说话。“两台样机都在这儿，您亲自站客厅距离看一眼，画质差距一目了然。”' },
            { n: '社会认同法', s: '影响力心理学', t: '利用从众心理。“这款是我们门店这个月的销冠，上周刚补了一批货。”' },
            { n: '损失规避法', s: '行为经济学', t: '强调当期权益。“这档活动价和免费安装名额仅限本周期，过后再买要多花几百。”' }
        ],
        close: [
            { n: '假定成交法', s: '经典成交术', t: '默认顾客已决定。“您看客厅更适合75寸还是85寸？我帮您查一下现仓库存。”' },
            { n: '二选一法', s: '选择式成交', t: '给两个正向选项而非买或不买。“75寸放客厅刚好，85寸影院感更强，您更倾向哪个？”' },
            { n: '清单总结法', s: '本杰明·富兰克林法', t: '把核心优势和价格账列清楚，让顾客一目了然地看到我方机型的综合胜出项。' },
            { n: '紧迫感法', s: '稀缺性原则', t: '制造合理紧迫感。“这批活动政策库存不多了，今天锁单可以优先安排师傅上门。”' },
            { n: '体验拥有法', s: '小狗成交法', t: '让顾客先产生拥有感。“您坐到3米距离感受一下，想象晚上全家窝在沙发看大片的感觉。”' },
            { n: '条件交换法', s: 'Sharp Angle Close', t: '用附加权益推动成交。“如果今天定下来，我帮您申请免挂架费或免费安装。”' },
            { n: '策略收回法', s: 'Takeaway Close', t: '适度收回稀缺权益。“配套赠品是限量的，我只能尽量帮您预留到今天闭店前。”' },
            { n: '成本分摊法', s: '心理账户', t: '大数化小。“一台好电视看八到十年，算下来每天不到两三块钱，比一杯奶茶还便宜。”' },
            { n: '从众引导法', s: '社会认同原理', t: '利用口碑背书。“很多顾客对比了三四家品牌，最后都选了我们这款。”' },
            { n: '故事成交法', s: 'Storyselling', t: '用真实成交案例促单。“上周有位业主也纠结很久，装完发朋友圈说后悔没早点换大屏。”' },
            { n: '未来描绘法', s: 'Future Pacing', t: '描绘拥有后的美好画面。“装上这台电视，周末全家看电影、追球赛，客厅氛围立刻升级。”' },
            { n: '沉默成交法', s: '高级谈判术', t: '给出清晰方案后适当留白，给顾客3–5秒思考空间——过度催促反而会让人退缩。' }
        ]
    };

    /** 顾客场景配置 */
    HXM.SCENES = {
        general: { label: '综合对比', focus: '综合场景下，顾客关注画质、价格、品牌信任与售后的综合平衡。' },
        movie: { label: '家庭影院', focus: '家庭影院场景：峰值亮度（HDR高光冲击力）、控光分区（暗场纯净度）和色域覆盖是核心指标。' },
        sports: { label: '体育赛事', focus: '体育赛事场景：高刷新率与动态补偿决定高速球赛画面的流畅度与抗拖影能力。' },
        gaming: { label: '主机游戏', focus: '主机游戏场景：HDMI 2.1满血接口数量、超高刷新率与VRR低延迟直接决定主机游戏体验。' },
        daily: { label: '日常家用', focus: '日常家用场景：高性价比、护眼观感、操作便捷与完善售后保障是首要考量。' },
        decor: { label: '壁画装饰', focus: '壁画装饰场景：超薄纯平壁挂设计、氛围光体验与客厅装修美学融合度是核心卖点。' }
    };

    /** 默认实战复盘示例 */
    HXM.DEFAULT_REVIEWS = [
        {
            id: 'rev_init_1',
            date: '2026-11-28',
            result: 'win',
            script: '用“价值分解法”成功化解了顾客对 Q70S Pro 价格的异议，把差价摊到10年每天才多几毛钱，叠加实机氛围光演示，顾客当场下单85寸。',
            tag: '临门一脚'
        },
        {
            id: 'rev_init_2',
            date: '2026-11-25',
            result: 'lose',
            script: '顾客拿竞品超旗舰 10000 尼特参数说事，没有第一时间切到“日常观感+客厅实用性价比”维度，被纯参数带了节奏。下次先认同再引导实拍对比。',
            tag: '异议处理'
        },
        {
            id: 'rev_init_3',
            date: '2026-11-21',
            result: 'win',
            script: '288Hz 高刷现场演示主机游戏画面，直接让 Z9S 和同尺寸对标款做 AB 对比，顾客肉眼看出流畅度差距后直接定单。',
            tag: '演示技巧'
        }
    ];

    /** 根据当前月份动态生成市场速览 */
    HXM.getSeasonMarketNote = function (date) {
        const m = (date || new Date()).getMonth() + 1;
        if (m === 1 || m === 2) {
            return {
                title: '年货节 / 新春焕新季，大屏换机需求旺盛',
                hint: '重点主推 75"/85" 旗舰与以旧换新政策，强化“全家观影”场景话术'
            };
        }
        if (m === 3 || m === 4) {
            return {
                title: '春季家装焕新季，新品密集上市竞争加剧',
                hint: '市场主打春季新品参数营销，建议主攻 2026 款 RGB MiniLED 与壁挂美学差异化'
            };
        }
        if (m === 5 || m === 6) {
            return {
                title: '618 年中大促窗口，竞品价格战力度加大',
                hint: '中高端与主流 MiniLED 机型促销活跃，主推高亮度与高质价比防线'
            };
        }
        if (m === 7 || m === 8) {
            return {
                title: '暑期赛事与宅家观影高峰，高刷游戏机型走俏',
                hint: '聚焦体育赛事流畅度与主机游戏低延迟卖点，重点推动高刷机型体验成交'
            };
        }
        if (m === 9 || m === 10) {
            return {
                title: '金九银十家装旺季，高端大屏成单率提升',
                hint: '婚房与新居用户占比高，优先切入壁挂颜值、氛围光与整机质保服务'
            };
        }
        return {
            title: '年终大促与家电焕新冲刺期，终端促销频繁',
            hint: '中高端机型让利明显，善用“实机体验+十年价值分摊”守住溢价'
        };
    };

    /** 默认品牌与界面文案配置（可由本地私有数据包无感覆盖，公开仓库保持中性） */
    HXM.BRAND_CONFIG = {
        mode: 'sample',
        ourBrandName: '主推',
        sloganPosition: '— 智能终端 AI 销售策略助手 —',
        ourPlaceholderSub: '点击选择我方主推型号',
        welcomeLine2: '虹小蜜助你高效成单',
        disclaimer: '本工具为 AI 销售策略助手可交互前端原型，内置产品参数与销售方法论均为示例数据，仅供功能演示参考。',
        accountSub: '虹小蜜 · AI 销售策略助手',
        empLoginLabel: '工号登录',
        empPlaceholder: '请输入演示工号（任意输入）',
        searchPlaceholder: '搜索型号/尺寸/价格，或输入“Q70S对比E8S”...',
        quickCardPresets: [
            { ourId: 'our_q70s', theirId: 'comp_a_e8s', scene: '旗舰主战' },
            { ourId: 'our_d6h', theirId: 'comp_c_espro', scene: '性价比之战' },
            { ourId: 'our_q10t', theirId: 'comp_d_a10h', scene: '壁挂美学' }
        ],
        briefMatchups: [
            { ourId: 'our_q70s', theirId: 'comp_a_e8s', title: 'Q70S Pro vs 品牌A E8S', tip: '亮度3倍领先 ›', color: 'var(--green)' },
            { ourId: 'our_d6h', theirId: 'comp_c_espro', title: 'D6H Mini vs 品牌C ES Pro', tip: '价格更低+回音壁 ›', color: 'var(--green)' },
            { ourId: 'our_x7s', theirId: 'comp_b_t7k', title: 'X7S vs 品牌B T7K Pro', tip: '势均力敌·主攻体验 ›', color: 'var(--orange)' }
        ],
        briefQuoteAuthor: '资深门店顾问 · 实战经验分享'
    };

    /** 工具函数 */
    HXM.escapeHtml = function (str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };

    HXM.getProductById = function (id) {
        return HXM.PRODUCTS.find(p => p.id === id) || null;
    };

    /**
     * 按选定尺寸解析精准规格（若该型号配置了 variants，则返回对应尺寸的价格/分区/亮度）
     */
    HXM.resolveProductForSize = function (prod, size) {
        if (!prod) return null;
        const chosenSize = (size && prod.sizes && prod.sizes.includes(size)) ? size : null;
        const variant = chosenSize && prod.variants ? prod.variants[chosenSize] : null;
        if (!variant) {
            return { ...prod, activeSize: chosenSize || (prod.sizes && prod.sizes[0]) || '' };
        }
        return {
            ...prod,
            activeSize: chosenSize,
            priceFrom: variant.price != null ? variant.price : prod.priceFrom,
            zones: variant.zones != null ? variant.zones : prod.zones,
            nit: variant.nit != null ? variant.nit : prod.nit,
            hz: variant.hz != null ? variant.hz : prod.hz
        };
    };

    /**
     * 规范化外部注入的产品对象，确保缺省字段不会导致渲染异常
     */
    HXM.normalizeProduct = function (raw) {
        const sizes = Array.isArray(raw.sizes) && raw.sizes.length > 0
            ? raw.sizes.map(s => String(s).trim().endsWith('"') ? String(s).trim() : String(s).trim() + '"')
            : ['65"', '75"', '85"'];
        const nit = Number(raw.nit) || 800;
        const hz = Number(raw.hz) || 120;
        const zones = Number(raw.zones) || 0;
        const priceFrom = Number(raw.priceFrom) || 2999;
        const gv = Number(raw.gv) || (parseInt(String(raw.gamut || '93'), 10) || 93);
        const hn = Number(raw.hn) || 2;
        return {
            id: String(raw.id || ('p_' + Math.random().toString(36).slice(2, 9))),
            brand: String(raw.brand || '其他').trim(),
            brandEn: String(raw.brandEn || raw.brand || 'TV').trim().toUpperCase(),
            name: String(raw.name || '未命名型号').trim(),
            series: String(raw.series || '主流系列').trim(),
            year: Number(raw.year) || 2025,
            panel: String(raw.panel || 'MiniLED').trim(),
            res: String(raw.res || '4K').trim(),
            hz,
            nit,
            gamut: String(raw.gamut || '95% DCI-P3').trim(),
            gv,
            zones,
            hdmi: String(raw.hdmi || (`HDMI 2.1 x${hn}`)).trim(),
            hn,
            sizes,
            priceFrom,
            variants: raw.variants && typeof raw.variants === 'object' ? raw.variants : null,
            tags: Array.isArray(raw.tags) ? raw.tags : String(raw.tags || '').split(/[、,，|/]/).map(s => s.trim()).filter(Boolean),
            hl: Array.isArray(raw.hl) ? raw.hl : String(raw.hl || '').split(/[、;；|]/).map(s => s.trim()).filter(Boolean),
            side: raw.side === 'ours' ? 'ours' : 'theirs'
        };
    };

    /**
     * 供本地私有数据包（app/js/catalog.local.js）注册覆盖默认示例数据
     */
    HXM.registerCatalog = function (catalog) {
        if (!catalog) return;
        if (Array.isArray(catalog.products) && catalog.products.length > 0) {
            HXM.BASE_PRODUCTS = catalog.products.map(HXM.normalizeProduct);
            HXM.PRODUCTS = HXM.BASE_PRODUCTS.slice();
        }
        if (catalog.brandConfig && typeof catalog.brandConfig === 'object') {
            Object.assign(HXM.BRAND_CONFIG, catalog.brandConfig);
        }
        if (Array.isArray(catalog.defaultReviews) && catalog.defaultReviews.length > 0) {
            HXM.DEFAULT_REVIEWS = catalog.defaultReviews.slice();
        }
    };

    // 保留默认基线副本，支持用户导入后随时恢复内置库
    HXM.BASE_PRODUCTS = HXM.PRODUCTS.slice();

    HXM.formatPrice = function (n) {
        return '¥' + Number(n || 0).toLocaleString('zh-CN');
    };

    HXM.formatZones = function (zones) {
        if (!zones || zones <= 0) return '直下式背光';
        return zones.toLocaleString('zh-CN') + '+分区';
    };
})(window);
