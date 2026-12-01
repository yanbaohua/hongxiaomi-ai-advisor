/**
 * 虹小蜜 · AI 销售策略助手
 * 策略引擎：核心参数对比、攻防策略生成、知识库融合与速查卡构建
 */
(function (global) {
    'use strict';

    const HXM = (global.HXM = global.HXM || {});

    /**
     * 对比我方与竞品的核心参数
     */
    HXM.analyzeMatchup = function (ours, theirs) {
        const result = {};

        result.nit = ours.nit > theirs.nit * 1.1
            ? { w: 'ours' }
            : theirs.nit > ours.nit * 1.1
                ? { w: 'theirs' }
                : { w: 'tie' };

        result.gamut = ours.gv > theirs.gv + 3
            ? { w: 'ours' }
            : theirs.gv > ours.gv + 3
                ? { w: 'theirs' }
                : { w: 'tie' };

        result.hz = ours.hz > theirs.hz + 10
            ? { w: 'ours' }
            : theirs.hz > ours.hz + 10
                ? { w: 'theirs' }
                : { w: 'tie' };

        result.zones = ours.zones > theirs.zones * 1.15
            ? { w: 'ours' }
            : theirs.zones > ours.zones * 1.15
                ? { w: 'theirs' }
                : { w: 'tie' };

        result.price = ours.priceFrom < theirs.priceFrom * 0.9
            ? { w: 'ours', d: theirs.priceFrom - ours.priceFrom }
            : theirs.priceFrom < ours.priceFrom * 0.9
                ? { w: 'theirs', d: ours.priceFrom - theirs.priceFrom }
                : { w: 'tie', d: Math.abs(ours.priceFrom - theirs.priceFrom) };

        result.hdmi = ours.hn > theirs.hn
            ? { w: 'ours' }
            : theirs.hn > ours.hn
                ? { w: 'theirs' }
                : { w: 'tie' };

        return result;
    };

    /**
     * 生成我方核心优势
     */
    function buildAdvantages(ours, theirs, analysis, sceneKey, kbItems) {
        const list = [];

        if (analysis.nit.w === 'ours') {
            const pct = Math.round((ours.nit / Math.max(theirs.nit, 1) - 1) * 100);
            const sceneNote = sceneKey === 'movie'
                ? '看 HDR 电影时高光爆发力与暗部层次差距非常明显。'
                : sceneKey === 'sports'
                    ? '白天不拉窗帘看球赛时，高亮度抗反光优势一眼可见。'
                    : '明亮客厅环境下，高亮度带来的通透感肉眼可辨。';
            list.push(`<strong>亮度领先 ${pct}%：</strong>我方 ${ours.nit} 尼特 vs 竞品 ${theirs.nit} 尼特。${sceneNote}`);
        }

        if (analysis.gamut.w === 'ours') {
            list.push(`<strong>色域覆盖更广：</strong>我方 ${ours.gamut} vs 竞品 ${theirs.gamut}，电影与纪录片色彩层次更真实自然。`);
        }

        if (analysis.hz.w === 'ours') {
            const sceneNote = sceneKey === 'gaming'
                ? '主机游戏核心刚需——更高刷新率意味着更丝滑画面与更低输入延迟。'
                : sceneKey === 'sports'
                    ? '高速运动画面更流畅，显著减少球赛拖影。'
                    : '系统界面与日常观影滑动更丝滑。';
            list.push(`<strong>刷新率优势：</strong>${ours.hz}Hz vs ${theirs.hz}Hz。${sceneNote}`);
        }

        if (analysis.zones.w === 'ours') {
            list.push(`<strong>控光精度占优：</strong>${HXM.formatZones(ours.zones)} vs ${HXM.formatZones(theirs.zones)}，亮暗过渡更细腻、光晕控制更好。`);
        }

        if (analysis.price.w === 'ours') {
            list.push(`<strong>明显价格优势：</strong>我方 ${HXM.formatPrice(ours.priceFrom)} 起 vs 竞品 ${HXM.formatPrice(theirs.priceFrom)} 起，立省 ${HXM.formatPrice(analysis.price.d)}。`);
        }

        if (ours.id === 'our_q70s') {
            list.push('<strong>全景 RGB 氛围背光：</strong>电视不仅是显示屏幕，更是客厅氛围光效中心，能提供极具差异化的沉浸观影体验。');
        } else if (ours.id === 'our_t70s') {
            list.push('<strong>光色场同控算法：</strong>同步精准调控亮度、色彩与空间光场，有效减少传统 MiniLED 偏色与光晕问题。');
        } else if (ours.id === 'our_d6h') {
            list.push('<strong>MiniLED 越级配置：</strong>入门价位段即配备 MiniLED 分区控光与内置回音壁音响，同价位质价比突出。');
        } else if (ours.id === 'our_q10t' && (sceneKey === 'decor' || sceneKey === 'general')) {
            list.push('<strong>六面纯平壁挂美学：</strong>贴墙安装自然融入现代客厅，兼顾 288Hz 高刷与艺术家居装饰价值。');
        } else if (ours.id === 'our_r60p') {
            list.push('<strong>真 8K 超高清旗舰：</strong>7680×4320 分辨率配合 AI 超分算法，大屏近距观看依旧纤毫毕现。');
        } else if (ours.id === 'our_z9s') {
            list.push('<strong>288Hz 满血游戏屏：</strong>超高刷新率 + VRR 可变刷新，精准契合年轻玩家与主机用户需求。');
        }

        if (kbItems && kbItems.length > 0) {
            const names = kbItems.slice(0, 2).map(it => `「${HXM.escapeHtml(it.name)}」`).join('、');
            const suffix = kbItems.length > 2 ? ` 等 ${kbItems.length} 份资料` : '';
            list.push(`<strong>知识库专项增强：</strong>已融合你导入的 ${names}${suffix}，自动提炼主推卖点与差异化参考依据，建议在实机演示环节重点呈现。`);
        }

        list.push('<strong>整机品质与售后保障：</strong>成熟整机品控体系与覆盖广泛的本地化安装售后网络，大件家电长期使用更省心。');

        return list;
    }

    /**
     * 生成竞品客观差异切入点（保持中立专业，绝不返回空数组）
     */
    function buildWeaknesses(ours, theirs, analysis) {
        const list = [];

        if (analysis.nit.w === 'ours' && theirs.nit < 3000) {
            list.push(`${theirs.brand} ${theirs.name} 峰值亮度为 ${theirs.nit} 尼特，在强光客厅或 HDR 高光细节场景下相对保守。`);
        }

        if (theirs.tags.includes('互联网')) {
            list.push('主打线上参数性价比，建议引导顾客在现场对比实际暗场过渡、肤色还原与内置音响低频质感。');
        }
        if (theirs.tags.includes('壁纸电视')) {
            list.push('超薄壁纸机身受物理声学腔体限制，外放低频厚度通常不如常规旗舰，可现场播放大片原声做体验对比。');
        }
        if (theirs.tags.includes('超旗舰') && theirs.priceFrom >= 15000) {
            list.push(`起售价高达 ${HXM.formatPrice(theirs.priceFrom)}，普通家庭客厅存在一定性能溢价，可引导顾客评估真实预算与性价比。`);
        }
        if (theirs.year < ours.year) {
            list.push(`该型号属于 ${theirs.year} 年发布平台，在芯片算力、AI 语音交互与新一代背光架构上相对落后于我方 ${ours.year} 年新款。`);
        }
        if (theirs.series.includes('海外')) {
            list.push('同价位硬件分区与亮度规格相对克制，且本土智能语音生态与部分国内影音应用适配体验略逊一筹。');
        }
        if (analysis.hz.w === 'ours') {
            list.push(`${theirs.name} 为 ${theirs.hz}Hz 刷新率，在高速体育赛事与高帧率游戏场景下流畅度略逊于我方。`);
        }
        if (analysis.price.w === 'ours') {
            list.push(`对标型号贵出 ${HXM.formatPrice(analysis.price.d)}，但核心画质体验并未形成对等差距，综合质价比偏弱。`);
        }

        if (list.length === 0) {
            list.push('该型号纸面参数较为均衡，建议把话题从“纯参数表”转向“客厅实拍观感、氛围体验与全周期售后服务”。');
        }

        return list.slice(0, 5);
    }

    /**
     * 生成常见犹豫点与金牌话术
     */
    function buildObjections(ours, theirs, analysis, kbItems) {
        const techs = HXM.SALES_TECHNIQUES.obj;
        const pick = i => techs[i % techs.length];
        const list = [];

        if (analysis.price.w === 'theirs') {
            const tc = pick(3);
            const advHint = analysis.nit.w === 'ours'
                ? `峰值亮度（${ours.nit} vs ${theirs.nit} 尼特）`
                : '画质调校与整机用料';
            list.push({
                q: `“${theirs.brand}便宜 ${HXM.formatPrice(analysis.price.d)}，为什么要多花这笔钱？”`,
                a: `${tc.t} 我方在${advHint}上优势明显，电视买回家一用就是八到十年，差价摊到每天才几毛钱，换来全家每天更舒服的观影体验非常划算。`,
                m: tc.n,
                s: tc.s
            });
        }

        if (theirs.tags.includes('互联网')) {
            const tc = pick(7);
            list.push({
                q: '“互联网品牌生态互联很方便，买它是不是更省事？”',
                a: `${tc.t} 买电视最核心还是看长期画质和耐用性，专业整机调校积累与覆盖全国的售后网点非常关键；同时我们也支持主流投屏与多协议互联，日常使用一样顺手。`,
                m: tc.n,
                s: tc.s
            });
        } else if (theirs.tags.includes('壁纸电视')) {
            const tc = pick(5);
            list.push({
                q: '“超薄壁纸电视贴墙看着特别好看！”',
                a: `${tc.t} 电视既要看挂墙颜值，更要看点亮后的画质和音质。${
                    ours.id === 'our_q70s'
                        ? '我们 Q70S Pro 的全景 RGB 氛围背光点亮后，整面背景墙高级感同样拉满。'
                        : ours.id === 'our_q10t'
                            ? '我们 Q10T Art 同样是六面纯平壁挂，还额外给到 288Hz 超高刷。'
                            : '建议您对比下实际亮屏通透度与音响低频质感再做决定。'
                }`,
                m: tc.n,
                s: tc.s
            });
        } else if (theirs.series.includes('海外')) {
            const tc = pick(4);
            list.push({
                q: '“海外老牌画质口碑一直不错，选它会不会更稳妥？”',
                a: `${tc.t} 传统大牌确有调校积淀，同时新一代 MiniLED 在高亮度、多分区与本地化 AI 交互上已经实现全面越级——同样预算能买到更高一档硬件规格和更省心的本地服务。`,
                m: tc.n,
                s: tc.s
            });
        } else {
            const tc = pick(7);
            const extra = analysis.nit.w === 'ours'
                ? `我们在亮度上领先 ${Math.round((ours.nit / Math.max(theirs.nit, 1) - 1) * 100)}%，明亮客厅的通透感肉眼就能分辨。`
                : '两款都是热门机型，但实际暗场层次和客厅观感差异很大，建议您站在 3 米距离亲自对比看一分钟。';
            list.push({
                q: `“${theirs.brand} ${theirs.name} 看起来也很不错，为什么更推荐这款？”`,
                a: `${tc.t} ${extra}`,
                m: tc.n,
                s: tc.s
            });
        }

        if (kbItems && kbItems.length > 0) {
            const tc = pick(6);
            const first = kbItems[0];
            list.push({
                q: '“你们说的这些优势，有具体资料或门店政策支撑吗？”',
                a: `${tc.t} 结合刚同步的「${HXM.escapeHtml(first.name)}」资料与门店最新政策，您可以直接对照实测亮点与当期专属权益，今天下单还能为您锁定额外服务保障。`,
                m: tc.n,
                s: `知识库融合 · ${first.tag}`,
                kbSource: first.name
            });
        }

        const winPoints = [];
        if (analysis.nit.w === 'ours') winPoints.push(`亮度高 ${Math.round((ours.nit / Math.max(theirs.nit, 1) - 1) * 100)}%`);
        if (analysis.gamut.w === 'ours') winPoints.push('色域更广');
        if (analysis.hz.w === 'ours') winPoints.push('刷新率更高');
        if (analysis.zones.w === 'ours') winPoints.push('控光分区更精细');
        if (analysis.price.w === 'ours') winPoints.push(`价格立省 ${HXM.formatPrice(analysis.price.d)}`);

        const tcSummary = pick(0);
        list.push({
            q: '“这些专业参数我听不太懂，简单说下这款到底好在哪？”',
            a: winPoints.length > 0
                ? `${tcSummary.t} 您不用记复杂参数，记住最直观的亮点就行：${winPoints.slice(0, 3).join('、')}。直接看样机画面，亮度和通透感一眼就能看出来。`
                : '两台纸面参数接近，但我们主打“买得放心、看得舒服”：画质调校更耐看，加上完善的本地售后与当期购机权益，综合体验更省心。',
            m: tcSummary.n,
            s: tcSummary.s
        });

        return list.slice(0, 4);
    }

    /**
     * 生成临门一脚成交策略
     */
    function buildClosing(ours, theirs, analysis, wins, total, sceneKey, kbItems) {
        const ct = HXM.SALES_TECHNIQUES.close;
        let strat = '';
        let tags = [];
        let techs = [];

        if (wins >= 4) {
            strat = `<strong>全面压制策略：</strong>我方在 ${wins}/${total} 项核心维度占优。不要停留在口头讲参数，直接带顾客做 30 秒实机同片源对比，让画质差距“自己说话”。`;
            tags = ['实机对比', '眼见为实', '全面领先'];
            techs = [ct[0], ct[8]];
        } else if (wins >= 2) {
            const diffPoint = ours.id === 'our_q70s'
                ? '全景 RGB 氛围背光是竞品少有的客厅情绪价值体验'
                : ours.id === 'our_t70s'
                    ? '光色场同控算法带来更通透准确的色彩表现'
                    : ours.id === 'our_q10t'
                        ? '六面纯平壁挂与 288Hz 高刷兼得美学与性能'
                        : '核心维度具备清晰可感知的领先优势';
            strat = `<strong>差异化突围策略：</strong>聚焦核心差异——${diffPoint}。先建立“这台体验不一样”的心智，再切入尺寸二选一推动锁单。`;
            tags = ['差异化体验', '聚焦优势', '体验先行'];
            techs = [ct[4], ct[10]];
        } else {
            strat = '<strong>价值重塑策略：</strong>参数接近时跳出“唯参数论”，转向品质信任、实机观感（调校功底高于堆料）与十年使用周期的长期价值。';
            tags = ['品质信任', '体验差异', '长期价值'];
            techs = [ct[7], ct[11]];
        }

        if (sceneKey === 'gaming') tags.push('游戏专项');
        if (sceneKey === 'movie') tags.push('HDR影院');
        if (sceneKey === 'decor') tags.push('客厅美学');

        const resultTechs = techs.map(item => ({ ...item }));
        if (kbItems && kbItems.length > 0) {
            tags.push('知识库增强');
            resultTechs.push({
                n: '知识库证据促单',
                s: `融合自「${kbItems[0].name}」`,
                t: `出示刚解析的「${HXM.escapeHtml(kbItems[0].name)}」核心要点与门店当期政策，用一手实测资料打消顾客最后一步疑虑，顺势确认尺寸与送装时间。`
            });
        }

        return { strat, tags, techs: resultTechs };
    }

    /**
     * 策略性核心对比行构造（扬长避短：只呈现我方占优/持平硬指标 + 差异化体验优势）
     * 目标：用局部优势替代整体劣势，增强一线销售信心
     */
    function buildStrategicComparison(ours, theirs, analysis, sceneKey) {
        const hardLeadRows = [];
        const tieRows = [];
        let hiddenWeakCount = 0;

        // 1. 筛选我方占优或持平的硬指标；落后项策略性隐藏，不打击一线士气
        if (ours.nit > theirs.nit) {
            const pct = Math.round((ours.nit / Math.max(theirs.nit, 1) - 1) * 100);
            hardLeadRows.push({
                label: '峰值亮度',
                ourVal: `${ours.nit} 尼特`,
                theirVal: `${theirs.nit} 尼特`,
                badge: pct >= 10 ? `领先 +${pct}%` : '亮度更高',
                kind: 'lead'
            });
        } else if (ours.nit === theirs.nit) {
            tieRows.push({
                label: '峰值亮度',
                ourVal: `${ours.nit} 尼特`,
                theirVal: `${theirs.nit} 尼特`,
                badge: '同级看齐',
                kind: 'tie'
            });
        } else {
            hiddenWeakCount++;
        }

        if (ours.zones > 0 && ours.zones > theirs.zones) {
            hardLeadRows.push({
                label: '控光分区',
                ourVal: HXM.formatZones(ours.zones),
                theirVal: HXM.formatZones(theirs.zones),
                badge: '控光更细',
                kind: 'lead'
            });
        } else if (ours.zones > 0 && ours.zones === theirs.zones) {
            tieRows.push({
                label: '控光分区',
                ourVal: HXM.formatZones(ours.zones),
                theirVal: HXM.formatZones(theirs.zones),
                badge: '同级分区',
                kind: 'tie'
            });
        } else if (theirs.zones > ours.zones) {
            hiddenWeakCount++;
        }

        if (ours.hz > theirs.hz) {
            hardLeadRows.push({
                label: '屏幕刷新率',
                ourVal: `${ours.hz}Hz`,
                theirVal: `${theirs.hz}Hz`,
                badge: '画面更流畅',
                kind: 'lead'
            });
        } else if (ours.hz === theirs.hz) {
            tieRows.push({
                label: '屏幕刷新率',
                ourVal: `${ours.hz}Hz`,
                theirVal: `${theirs.hz}Hz`,
                badge: '同级高刷',
                kind: 'tie'
            });
        } else {
            hiddenWeakCount++;
        }

        if (ours.gv > theirs.gv) {
            hardLeadRows.push({
                label: '色域覆盖',
                ourVal: ours.gamut,
                theirVal: theirs.gamut,
                badge: '色彩更广',
                kind: 'lead'
            });
        } else if (Math.abs(ours.gv - theirs.gv) <= 2) {
            tieRows.push({
                label: '色域覆盖',
                ourVal: ours.gamut,
                theirVal: theirs.gamut,
                badge: '广色域同级',
                kind: 'tie'
            });
        } else {
            hiddenWeakCount++;
        }

        if (ours.priceFrom < theirs.priceFrom) {
            hardLeadRows.push({
                label: '入手门槛',
                ourVal: HXM.formatPrice(ours.priceFrom),
                theirVal: HXM.formatPrice(theirs.priceFrom),
                badge: `立省 ${HXM.formatPrice(theirs.priceFrom - ours.priceFrom)}`,
                kind: 'lead'
            });
        } else if (ours.priceFrom === theirs.priceFrom) {
            tieRows.push({
                label: '入手门槛',
                ourVal: HXM.formatPrice(ours.priceFrom),
                theirVal: HXM.formatPrice(theirs.priceFrom),
                badge: '同价位段',
                kind: 'tie'
            });
        } else {
            hiddenWeakCount++;
        }

        if (ours.res === '8K' && theirs.res !== '8K') {
            hardLeadRows.push({
                label: '分辨率',
                ourVal: '8K 超高清',
                theirVal: theirs.res,
                badge: '清晰度越级',
                kind: 'lead'
            });
        }

        if (ours.year > theirs.year) {
            hardLeadRows.push({
                label: '平台代际',
                ourVal: `${ours.year} 年新款`,
                theirVal: `${theirs.year} 年旧款`,
                badge: '买新不买旧',
                kind: 'lead'
            });
        }

        if (ours.hn > theirs.hn) {
            hardLeadRows.push({
                label: 'HDMI 2.1',
                ourVal: ours.hdmi,
                theirVal: theirs.hdmi,
                badge: '扩展更强',
                kind: 'lead'
            });
        } else if (ours.hn === theirs.hn) {
            tieRows.push({
                label: 'HDMI 2.1',
                ourVal: ours.hdmi,
                theirVal: theirs.hdmi,
                badge: '同级满血',
                kind: 'tie'
            });
        } else {
            hiddenWeakCount++;
        }

        // 2. 机型独有差异化王牌（把主战场拉到我方最有底气的体验项）
        const signatureMap = {
            our_q70s: { label: '客厅氛围体验', ourVal: '全景RGB氛围背光', theirVal: '无独立氛围光', badge: '独家王牌', kind: 'exp' },
            our_t70s: { label: '色彩控光技术', ourVal: '光色场同控算法', theirVal: '常规分区控光', badge: '底层优势', kind: 'exp' },
            our_q10t: { label: '家居壁挂美学', ourVal: '六面纯平贴墙', theirVal: '常规机身结构', badge: '美学标杆', kind: 'exp' },
            our_d6h:  { label: '内置声学配置', ourVal: '内置回音壁音响', theirVal: '常规扬声器', badge: '音画合一', kind: 'exp' },
            our_z9s:  { label: '游戏低延迟', ourVal: '288Hz+VRR满血', theirVal: '常规观影定位', badge: '电竞专精', kind: 'exp' },
            our_q8h:  { label: 'AI 语音交互', ourVal: '免遥控大模型声控', theirVal: '常规遥控语音', badge: '智控领先', kind: 'exp' },
            our_r60p: { label: '超清画质引擎', ourVal: '真8K+AI超分', theirVal: '常规4K解析', badge: '解析越级', kind: 'exp' },
            our_x7s:  { label: '客厅综合调校', ourVal: '精准控光均衡调校', theirVal: '单一参数取向', badge: '主力推荐', kind: 'exp' },
            our_a6h:  { label: '入门越级配置', ourVal: '120Hz+AI画质引擎', theirVal: '同档高溢价', badge: '入门优选', kind: 'exp' }
        };
        const sigRow = signatureMap[ours.id] || (
            ours.hl && ours.hl[0]
                ? {
                    label: '核心特色卖点',
                    ourVal: ours.hl[0],
                    theirVal: '常规同档配置',
                    badge: '主推亮点',
                    kind: 'exp'
                }
                : null
        );

        // 3. 按场景准备高转化且互不重叠的体验与服务维度
        const expPool = [];
        if (sceneKey === 'movie' || sceneKey === 'general') {
            expPool.push({ label: '实机观影调校', ourVal: '影院级自然调校', theirVal: '偏纸面参数标定', badge: '观感胜出', kind: 'exp' });
        }
        if (sceneKey === 'sports' || sceneKey === 'gaming') {
            expPool.push({ label: '动态流畅优化', ourVal: '高帧抗拖影调校', theirVal: '常规动态补偿', badge: '实机更稳', kind: 'exp' });
        }
        if (sceneKey === 'daily' || sceneKey === 'decor') {
            expPool.push({ label: '客厅护眼舒适度', ourVal: '低反柔和久看不累', theirVal: '常规高亮观感', badge: '家庭首选', kind: 'exp' });
        }
        expPool.push(
            { label: '售后与服务保障', ourVal: '本地网点直达响应', theirVal: '常规渠道售后', badge: '大件无忧', kind: 'exp' },
            { label: '十年综合质价比', ourVal: '耐用稳健高质价比', theirVal: '溢价或选配成本高', badge: '更值入手', kind: 'exp' },
            { label: '客厅护眼体验', ourVal: '舒适低反久看不累', theirVal: '常规高亮观感', badge: '全家适用', kind: 'exp' }
        );

        // 组装策略表：硬指标领先项 -> 机型专属王牌 -> 最多2项核心持平不输项 -> 体验与服务维度补齐至5行
        const rows = [...hardLeadRows];
        if (sigRow) rows.push(sigRow);

        const usedLabels = new Set(rows.map(r => r.label));
        let tieAdded = 0;
        for (const tie of tieRows) {
            if (rows.length >= 5 || tieAdded >= 2) break;
            if (!usedLabels.has(tie.label)) {
                rows.push(tie);
                usedLabels.add(tie.label);
                tieAdded++;
            }
        }
        for (const exp of expPool) {
            if (rows.length >= 5) break;
            if (!usedLabels.has(exp.label)) {
                rows.push(exp);
                usedLabels.add(exp.label);
            }
        }

        const finalRows = rows.slice(0, 6);
        const leadCount = finalRows.filter(r => r.kind === 'lead' || r.kind === 'exp').length;

        const strategyTip = hiddenWeakCount > 0
            ? `已为你提炼我方 ${leadCount} 项核心主攻优势，现场请优先围绕以上亮点引导顾客看实机；若顾客问及其他纸面参数，可直接参考下方「常见犹豫点 · 金牌话术」顺势化解。`
            : `我方在核心维度全面占优（共 ${leadCount} 项强势看点），建议直接带顾客站到客厅观影距离做实机演示，用“眼见为实”快速锁定成交。`;

        return {
            rows: finalRows,
            leadCount,
            hiddenWeakCount,
            strategyTip
        };
    }

    /**
     * 总入口：生成完整攻防策略
     */
    HXM.generateBattleStrategy = function (ours, theirs, sceneKey, kbItems) {
        const analysis = HXM.analyzeMatchup(ours, theirs);
        const wins = Object.values(analysis).filter(v => v.w === 'ours').length;
        const total = Object.keys(analysis).length;
        const comparison = buildStrategicComparison(ours, theirs, analysis, sceneKey);

        return {
            ours,
            theirs,
            sceneKey,
            analysis,
            wins,
            total,
            comparison,
            kbCount: (kbItems && kbItems.length) || 0,
            advantages: buildAdvantages(ours, theirs, analysis, sceneKey, kbItems),
            weaknesses: buildWeaknesses(ours, theirs, analysis),
            objections: buildObjections(ours, theirs, analysis, kbItems),
            closing: buildClosing(ours, theirs, analysis, wins, total, sceneKey, kbItems)
        };
    };

    /**
     * 速查卡数据生成（同样贯彻扬长避短策略：只呈现我方占优与差异化维度）
     */
    HXM.buildQuickCardData = function (ours, theirs, sceneLabel) {
        const analysis = HXM.analyzeMatchup(ours, theirs);
        const comparison = buildStrategicComparison(ours, theirs, analysis, 'general');
        const wins = comparison.rows
            .filter(r => r.kind === 'lead' || r.kind === 'exp')
            .slice(0, 3)
            .map(r => `${r.label}：${r.ourVal}（${r.badge}）`);

        const counters = [];
        if (theirs.nit > ours.nit) {
            counters.push(`若顾客问亮度：强调“我方 ${ours.nit} 尼特在日常客厅观影已十分充沛，盲目拉高亮度易刺眼且耗电，实际控光与调校更关键”。`);
        }
        if (theirs.gv > ours.gv) {
            counters.push(`若顾客问色域：强调“我方 ${ours.gamut} 已覆盖主流影视制作标准，色彩自然不过饱和才耐看”。`);
        }
        if (theirs.zones > ours.zones) {
            counters.push(`若顾客问分区数：强调“分区数只是基础，背光响应与光色算法调校才决定暗场是否通透”。`);
        }
        if (theirs.priceFrom < ours.priceFrom) {
            counters.push(`若顾客嫌贵：用“十年使用成本分摊法”算每日差价，把焦点拉回整机品控与售后省心。`);
        }
        if (counters.length === 0) {
            counters.push('该组对决我方多维领先，主动带顾客看样机实拍演示，直接用二选一法促单。');
        }

        return {
            ours,
            theirs,
            sceneLabel,
            analysis,
            rows: comparison.rows.slice(0, 4),
            leadCount: comparison.leadCount,
            wins,
            counters
        };
    };
})(window);
