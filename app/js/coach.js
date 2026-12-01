/**
 * 虹小蜜 · AI 销售策略助手
 * AI 顾客陪练引擎：4 类卖场高难顾客人设、实时购买意愿评估、教练提示、四维战报评分与离线兜底剧本
 */
(function (global) {
    'use strict';

    const HXM = (global.HXM = global.HXM || {});

    /** 4 类高频棘手卖场顾客人设 */
    HXM.COACH_PERSONAS = [
        {
            id: 'bargainer',
            name: '精明比价哥',
            icon: '💰',
            difficulty: '难度 ★★★',
            tag: '价格敏感',
            initIntent: 32,
            summary: '手机存满电商截屏和竞品报价，开口就压价、拿补贴说事，动不动说“去网上买”。',
            personaPrompt: '你是一位35岁左右的精明男顾客，手机里存了竞品的电商促销价，对价格非常敏感。你说话直接、会算账，动不动拿差价和网购优惠施压，只有当导购用“长期价值分摊、实机体验差距、门店专属权益或省心售后”真正打动你时，你才会松口。',
            opening: (o, t) => `你好，我刚在旁边看了${t.brand} ${t.name}，线上算完补贴才${HXM.formatPrice(t.priceFrom)}左右。你们这款${o.name}看着不错，但价格没什么优势吧？要是不能便宜点，我干脆直接网上下单那款了。`
        },
        {
            id: 'spec_nerd',
            name: '参数硬核党',
            icon: '📊',
            difficulty: '难度 ★★★★',
            tag: '死磕参数',
            initIntent: 28,
            summary: '刚刷完测评视频，满口亮度、分区、刷新率，专挑竞品单项高参数质问我方。',
            personaPrompt: '你是一位28岁的数码发烧友男顾客，提前做足了功课，满口亮度尼特、控光分区、色域和刷新率。你会专门拿竞品的纸面优势质疑导购，测试导购是否懂行、会不会被参数带偏节奏。只有当导购不慌张、不贬低竞品、用通俗逻辑把话题拉回我方优势和“客厅实机观感”时，你才会认可专业度。',
            opening: (o, t) => `我提前查过评测表了，${t.brand} ${t.name}在纸面规格上挺猛的（${t.nit}尼特、${t.hz}Hz）。你们这台${o.name}单看参数好像没把对方甩开啊，你给我讲讲，我凭什么选你们不选那台？`
        },
        {
            id: 'couple',
            name: '犹豫夫妻档',
            icon: '👫',
            difficulty: '难度 ★★★',
            tag: '意见分歧',
            initIntent: 38,
            summary: '老公看重性能和大屏，老婆怕超预算、嫌机身厚不好看，动辄说“回去再商量”。',
            personaPrompt: '你同时扮演一对30多岁来看新房客厅电视的夫妻（在发言中自然体现老公和老婆两方的想法）。老公更看重画质、大屏和玩游戏流畅，老婆更看重挂墙颜值、护眼和预算控制，而且很容易说“我们先回去商量两天再说”。导购必须同时安抚两人诉求、化解“再商量”的拖延，才能让你愿意今天定下来。',
            opening: (o, t) => `（老公）我挺想看大屏高画质的，本来在纠结${t.brand} ${t.name}；（老婆插话）哎呀家里预算没那么多，而且我更想要挂墙好看、不反光护眼的，要不我们先拍个照，回家商量两天再定吧？`
        },
        {
            id: 'filial',
            name: '务实孝心客',
            icon: '👴',
            difficulty: '难度 ★★',
            tag: '怕复杂重售后',
            initIntent: 45,
            summary: '给父母换客厅电视，听不懂专业术语，最关心操作简单、不刺眼、耐用和售后保障。',
            personaPrompt: '你是一位40岁左右来给父母买电视的顾客，完全听不懂什么尼特、色域、DCI-P3等术语。导购如果堆专业名词你会反感；你最关心父母会不会操作、开机广告烦不烦、屏幕刺不刺眼、坏了有没有人快速上门修。只有导购用大白话讲清实用好处和售后省心，你才会爽快下单。',
            opening: (o, t) => `我是给爸妈新家挑电视的，刚才听别人推荐了${t.brand} ${t.name}，但我完全看不懂那些参数。你别给我念说明书，就实在告诉我，你们这款${o.name}老人用起来方不方便？售后靠不靠谱？`
        }
    ];

    function getPersonaById(id) {
        return HXM.COACH_PERSONAS.find(p => p.id === id) || HXM.COACH_PERSONAS[0];
    }

    /** 构造 AI 顾客角色扮演 System Prompt */
    function buildCustomerSystemPrompt(persona, strategyData, maxTurns) {
        const o = strategyData.ours;
        const t = strategyData.theirs;
        const advText = strategyData.comparison.rows
            .map(r => `${r.label}（我方：${r.ourVal}）`)
            .join('、');

        return [
            `现在你进入线下电视门店的角色扮演演练。${persona.personaPrompt}`,
            '',
            '【当前场景设定】',
            `- 导购正向你推荐：${o.brand} ${o.name}（${o.series}，${o.activeSize || o.sizes[0]}参考价 ${HXM.formatPrice(o.priceFrom)}，核心亮点：${(o.hl || []).join(' / ')}）`,
            `- 你心里正在对比的竞品：${t.brand} ${t.name}（${t.series}，${t.activeSize || t.sizes[0]}参考价 ${HXM.formatPrice(t.priceFrom)}）`,
            `- 我方合理优势参考：${advText}`,
            `- 本场共 ${maxTurns} 轮对话，请保持真实顾客口吻，不要跳出角色，也不要变成客服。`,
            '',
            '【输出格式要求（严格遵守）】',
            '1. 先输出 1 行状态标签，严格使用格式：`[[INTENT:+数字或-数字|MOOD:简短心理状态]]`',
            '   - 如果导购回复专业、共情、切中你的痛点或引导看实机，INTENT 给 +10 到 +22；',
            '   - 如果导购敷衍、硬怼你、只会干巴巴背参数或回避问题，INTENT 给 -10 到 +3；',
            '   - MOOD 控制在 6 字以内，如“略有动心”“仍有顾虑”“准备下单”“有点反感”。',
            '2. 换行后输出你作为顾客的自然口语回应（45–110字以内），提出下一层真实顾虑或表达被说服的信号。'
        ].join('\n');
    }

    /** 解析 AI 顾客回复头部 [[INTENT:+15|MOOD:略有动心]] */
    function parseCustomerDirective(rawText) {
        const text = String(rawText || '');
        const match = text.match(/\[\[\s*INTENT\s*:\s*([+-]?\d+)\s*\|\s*MOOD\s*:\s*([^\]|]+)\s*\]\]/i);
        if (!match) {
            return { delta: null, mood: null, cleanText: text.trim() };
        }
        const delta = Math.max(-20, Math.min(28, parseInt(match[1], 10) || 0));
        const mood = match[2].trim();
        const cleanText = text.replace(match[0], '').trim();
        return { delta, mood, cleanText };
    }

    /** 构造“偷看教练提示”Prompt */
    function buildHintPrompt(persona, strategyData, transcript) {
        const o = strategyData.ours;
        const t = strategyData.theirs;
        const advs = strategyData.comparison.rows.slice(0, 3).map(r => `${r.label}(${r.ourVal})`).join('、');
        const lastCustomerMsg = [...transcript].reverse().find(m => m.role === 'customer')?.text || '';

        return [
            {
                role: 'system',
                content: '你是线下门店金牌销售教练，正在耳机里给新手导购做 1 秒临场提词。回答必须极短（60字以内）：1句破局思路 + 1句直接可念的口语示范。严禁暴露我方劣势。'
            },
            {
                role: 'user',
                content: `顾客人设：${persona.name}（${persona.tag}）\n我方主推：${o.brand} ${o.name}（优势：${advs}），对比竞品：${t.brand} ${t.name}。\n顾客刚刚说：“${lastCustomerMsg}”\n请给我一句临场破局提词！`
            }
        ];
    }

    /** 构造演练结束后的四维战报点评 Prompt（强制 JSON 结构） */
    function buildEvaluationPrompt(persona, strategyData, transcript, finalIntent) {
        const o = strategyData.ours;
        const t = strategyData.theirs;
        const dialogText = transcript
            .map((m, idx) => `[${idx + 1}] ${m.role === 'customer' ? '顾客' : '导购'}：${m.text}`)
            .join('\n');

        return [
            {
                role: 'system',
                content: [
                    '你是资深零售销售培训总监，请对刚才导购与模拟顾客的实战对练做专业、具体、有鼓励感的复盘点评。',
                    '你必须只返回合法的 JSON 对象（不要用 markdown 代码块包裹，不要有多余前后缀），结构严格如下：',
                    '{',
                    '  "totalScore": 0到100整数,',
                    '  "grade": "S 金牌销冠" 或 "A 实战高手" 或 "B 稳健进步" 或 "C 仍需磨炼",',
                    '  "dims": {',
                    '    "empathy": 0到100整数,',
                    '    "advantage": 0到100整数,',
                    '    "objection": 0到100整数,',
                    '    "closing": 0到100整数',
                    '  },',
                    '  "summary": "一句总体评价（30字以内）",',
                    '  "highlight": "导购本场表现最亮眼的具体细节（50字以内）",',
                    '  "improve": "最值得优化的一个失分点或错失的切入机会（60字以内）",',
                    '  "modelScript": "如果换金牌销售接刚才最关键的一句，会直接怎么开口说（一段带引号的实战原话，80字以内）"',
                    '}'
                ].join('\n')
            },
            {
                role: 'user',
                content: `演练机型：${o.brand} ${o.name} vs ${t.brand} ${t.name}\n顾客人设：${persona.name}（最终购买意愿度 ${finalIntent}%）\n完整对话记录：\n${dialogText}`
            }
        ];
    }

    /* ========== 离线剧本兜底引擎（未配置 API Key 时也能流畅完整演练） ========== */
    function evaluateReplyOffline(salesText, persona) {
        const s = String(salesText || '');
        let score = 0;
        const hits = [];

        if (/理解|没错|确实|说得对|有道理|懂您|站在您/.test(s)) { score += 5; hits.push('共情认同'); }
        if (/实机|看看|现场|体验|站.*米|对比看|演示|画面|眼见/.test(s)) { score += 6; hits.push('引导看实机'); }
        if (/十年|每天|摊下来|几毛|几块|划算|性价比|省/.test(s)) { score += 6; hits.push('价值分摊'); }
        if (/售后|保修|安装|挂架|上门|服务|质保|放心|联保/.test(s)) { score += 5; hits.push('消除售后顾虑'); }
        if (/今天|现在|锁单|尺寸|75|85|65|帮您|申请|送|活动|库存/.test(s)) { score += 6; hits.push('主动促单'); }
        if (/老人|语音|大字|护眼|不刺眼|氛围|壁挂|超薄|高刷|游戏/.test(s)) { score += 5; hits.push('切中场景痛点'); }
        if (s.length >= 25) score += 3;
        if (s.length < 10) score -= 5;
        if (/不买拉倒|爱买不买|不懂|别问|没办法/.test(s)) score -= 12;

        // 孝心客若堆太多晦涩英文术语则扣分
        if (persona.id === 'filial' && /(nit|dci-p3|bt\.2020|vrr|allm)/i.test(s)) {
            score -= 4;
        }

        const delta = Math.max(-10, Math.min(22, score));
        const mood = delta >= 14 ? '明显动心' : delta >= 7 ? '认真倾听' : delta >= 1 ? '仍有犹豫' : '兴致不高';
        return { delta, mood, hits };
    }

    function generateOfflineCustomerReply(persona, strategyData, salesText, turnIndex, maxTurns, currentIntent) {
        const o = strategyData.ours;
        const t = strategyData.theirs;
        const evalRes = evaluateReplyOffline(salesText, persona);
        const nextIntent = Math.max(5, Math.min(100, currentIntent + evalRes.delta));

        if (turnIndex >= maxTurns) {
            if (nextIntent >= 75) {
                return {
                    delta: evalRes.delta,
                    mood: '准备下单',
                    cleanText: `行，你这么一讲我心里踏实多了！尤其是刚才说的体验和保障确实打动我。那你帮我看看${o.name}今天定下来最快什么时候能送货上门安装？`
                };
            }
            if (nextIntent >= 55) {
                return {
                    delta: evalRes.delta,
                    mood: '基本认可',
                    cleanText: `听起来确实有道理，比我刚才光看网上的参数清楚多了。这样吧，你把报价和活动权益写一张纸给我，我转一圈如果没更合适的就回来找你定。`
                };
            }
            return {
                delta: evalRes.delta,
                mood: '打算离开',
                cleanText: `感觉你还是没完全解决我最担心的点，我再去旁边看看${t.brand} ${t.name}对比一下吧，有需要再联系你。`
            };
        }

        const scripts = {
            bargainer: [
                `话是这么说，但${HXM.formatPrice(o.priceFrom)}毕竟是真金白银掏出去的。你能不能实在点告诉我，今天在门店买除了机器本身，还能给到什么网上没有的实惠或者保障？`,
                `那如果我今天定下来，挂架、安装和质保怎么算？我最怕买完之后上门安装又收一堆杂七杂八的费用。`,
                `听着还行，但我朋友说再等等大促可能还能便宜两三百，我现在买会不会买贵了？`
            ],
            spec_nerd: [
                `行，就算日常观感不能只看纸面参数，那你具体说说你们${o.name}在控光、暗场或者高刷体验上，现场看到底哪一点能真正超过${t.brand} ${t.name}？`,
                `接口和后期系统流畅度怎么样？我打算接主机和音响，最烦电视用两年就卡顿或者广告满天飞。`,
                `听起来你确实比一般导购懂行。那如果我真选这台，你建议我客厅放哪个尺寸最值？`
            ],
            couple: [
                `（老婆）听你这么说颜值和护眼确实还行，但还是有点超我们原来预算。（老公）要不咱们现场看一眼实际画面？如果真比${t.brand}强一大截，多花点我也愿意。`,
                `（老婆）那安装上墙会不会留很大一条缝呀？还有家里老人偶尔过来，遥控器复杂不复杂？`,
                `（老公）我基本看中了，就看今天有没有现成优惠让我媳妇也点头。`
            ],
            filial: [
                `听你这么大白话一说我就明白了。那我再问一句实在的，我爸妈眼神不好，这台电视白天拉不开窗帘反不反光？晚上看久了刺不刺眼？`,
                `平时他们俩连换台都容易按错，有没有直接说话就能搜戏曲、看新闻的功能？家里网络偶尔不太稳会不会卡？`,
                `如果以后电视出点小毛病，我们在老家或者市区打售后电话，师傅上门快不快、收费透不透明？`
            ]
        };

        const pool = scripts[persona.id] || scripts.bargainer;
        const replyText = pool[(turnIndex - 1) % pool.length];
        return {
            delta: evalRes.delta,
            mood: evalRes.mood,
            cleanText: replyText
        };
    }

    function generateOfflineHint(persona, strategyData) {
        const topAdv = strategyData.comparison.rows[0];
        const o = strategyData.ours;
        const map = {
            bargainer: `用“价值分摊+门店保障”破价差。示范：“您说得对，买大件都得精打细算——我方${topAdv ? topAdv.label + '占优(' + topAdv.ourVal + ')' : '画质更稳'}，一台看十年每天才多几毛钱，今天门店定我还帮您把安装售后全包办妥。”`,
            spec_nerd: `先认同懂行，再把战场拉回实机观感与我方王牌。示范：“您绝对是行家！纸面参数只是门槛，您站3米看下我们${o.name}的${topAdv ? topAdv.ourVal : '实机暗场和通透度'}，眼见为实最靠谱。”`,
            couple: `同时照顾男女双方诉求并给二选一锁单。示范：“先生看中的画质和太太看重的客厅颜值、护眼，这台${o.name}刚好一次满足！今天定还能锁当期权益，您二位更倾向75寸还是85寸？”`,
            filial: `全程大白话，主攻操作简单+护眼+本地售后。示范：“给爸妈买就图省心！这台说话就能找戏曲新闻、屏幕柔和不刺眼，而且本地售后网点直接上门，您完全不用操心。”`
        };
        return map[persona.id] || map.bargainer;
    }

    function generateOfflineEvaluation(persona, strategyData, transcript, finalIntent) {
        const salesMsgs = transcript.filter(m => m.role === 'sales').map(m => m.text);
        const joined = salesMsgs.join(' ');
        const clamp = v => Math.min(96, Math.max(42, Math.round(v)));
        const turnFactor = Math.min(1, salesMsgs.length / 3);
        const intentShift = (finalIntent - 50) * 0.25;

        const empathy = clamp((/理解|没错|确实|有道理|懂您|说得对/.test(joined) ? 82 : 64) + intentShift * 0.4);
        const advantage = clamp((/亮|分区|氛围|壁挂|高刷|画质|调校|实机|体验|护眼|语音/.test(joined) ? 84 : 62) + intentShift * 0.5);
        const objection = clamp((/十年|每天|售后|安装|省心|大白话|划算|保障/.test(joined) ? (74 + 10 * turnFactor) : (58 + 6 * turnFactor)) + intentShift * 0.6);
        const closing = clamp((/今天|定|尺寸|库存|申请|送|下单|锁单|看看/.test(joined) ? (70 + 14 * turnFactor) : (54 + 8 * turnFactor)) + intentShift * 0.8);
        const totalScore = Math.round((empathy + advantage + objection + closing) / 4);
        const grade = totalScore >= 88 ? 'S 金牌销冠' : totalScore >= 76 ? 'A 实战高手' : totalScore >= 64 ? 'B 稳健进步' : 'C 仍需磨炼';

        return {
            totalScore,
            grade,
            dims: { empathy, advantage, objection, closing },
            summary: totalScore >= 80
                ? '节奏把控稳健，能把话题拉回我方优势并有效安抚顾客顾虑。'
                : '基础沟通流畅，但在“引导实机体验”与“主动临门一脚促单”上还有明显提分空间。',
            highlight: advantage >= 80
                ? '能够紧扣我方机型核心亮点切入，没有被竞品纸面参数牵着鼻子走。'
                : '面对挑剔顾客保持了耐心礼貌，整体服务态度值得肯定。',
            improve: closing < 75
                ? '后半程偏重解释，缺少“二选一尺寸/锁定今天权益”的主动收单动作。'
                : empathy < 75
                    ? '回应异议前建议先加一句共情认同（“您考虑得特别细”），减少顾客防御心理。'
                    : '可以更果断地邀请顾客站到客厅观影距离看 30 秒实机对比，转化率会更高。',
            modelScript: generateOfflineHint(persona, strategyData).replace(/^.*示范：/, '')
        };
    }

    /** 解析大模型返回的 JSON 战报（容错去除 markdown 围栏） */
    function parseEvaluationJson(rawText, fallbackArgs) {
        try {
            const cleaned = String(rawText || '')
                .replace(/^```json\s*/i, '')
                .replace(/^```\s*/i, '')
                .replace(/```$/i, '')
                .trim();
            const start = cleaned.indexOf('{');
            const end = cleaned.lastIndexOf('}');
            if (start < 0 || end <= start) throw new Error('No JSON object');
            const obj = JSON.parse(cleaned.slice(start, end + 1));
            if (typeof obj.totalScore !== 'number' || !obj.dims) throw new Error('Invalid shape');
            return obj;
        } catch (_) {
            return generateOfflineEvaluation(...fallbackArgs);
        }
    }

    HXM.Coach = {
        getPersonaById,
        buildCustomerSystemPrompt,
        parseCustomerDirective,
        buildHintPrompt,
        buildEvaluationPrompt,
        generateOfflineCustomerReply,
        generateOfflineHint,
        generateOfflineEvaluation,
        parseEvaluationJson
    };
})(window);
