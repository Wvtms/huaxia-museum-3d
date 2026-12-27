/**
 * V30.0 「十朝名士知音谱」— 10 Historically Grounded Sages & First-Person Lantern Walk Zones
 * Each sage stands on verified solid terrace/street/bank coordinates across the 10 Dynasty Halls.
 */
export const HALL_WALK_ZONES = {
  qingming: { spawn: [-18.2, 1.85, 24.2, -0.22], bounds: [-20.5, 20.5, -48, 42], label: '汴京虹桥西岸长街' },
  daming: { spawn: [0.0, 0.12, 31.0, 0.0], bounds: [-32, 32, 4, 52], label: '大明宫龙尾道御前广场' },
  qin: { spawn: [0.0, 0.0, 21.5, 0.0], bounds: [-22, 22, -6, 30], label: '秦俑一号坑前锋军道' },
  han: { spawn: [0.0, 0.16, 19.5, 0.0], bounds: [-22, 22, -10, 32], label: '未央宫前丝路御道' },
  dunhuang: { spawn: [0.0, 0.14, 17.5, 0.0], bounds: [-22, 22, -2, 28], label: '莫高窟九层楼礼佛庭院' },
  westlake: { spawn: [-14.2, 1.25, 21.0, 0.0], bounds: [-18, -10, -24, 28], label: '西湖苏堤春晓烟柳长堤' },
  forbidden: { spawn: [0.0, 0.04, 34.5, 0.0], bounds: [-30, 30, 12, 46], label: '紫禁城太和殿瑞雪御道' },
  shipyard: { spawn: [-14.2, 2.76, 21.5, -0.1], bounds: [-22, 22, -12, 30], label: '南京龙江宝船厂石砌码头' },
  yuanming: { spawn: [0.0, 1.62, 18.5, 0.0], bounds: [-24, 24, 4, 28], label: '圆明园海晏堂十二水法前' },
  maple: { spawn: [-13.5, 1.82, 18.0, 0.05], bounds: [-19, 19, -4, 24], label: '姑苏枫桥古运河青石驳岸' }
};

export const HALL_SAGES = [
  {
    id: 'sage_qingming', hallId: 'qingming', name: '张择端', title: '北宋翰林图画院待诏', seal: '端',
    pos: [-17.0, 1.85, 20.4], facingYaw: -0.30, robeHex: 0x3b5870, spriteStyle: 'song_scholar',
    greeting: '客官夜游汴梁辛苦！我正立于孙羊正店彩楼外描摹虹桥落桅急景——你看这五米二八长卷，装下的可不只是商铺车马，更是咱宋人通宵不夜的烟火人间。',
    question: '若由你为这卷《清明上河图》增补一笔“画眼”，你愿着重描绘什么？',
    choices: [
      { label: '虹桥无柱编木拱与船夫齐力落桅的惊险一瞬', reply: '知音也！繁华易画，唯“力学与市井交汇”的戏剧张力最见功力，正合孟元老《东京梦华录》所记“宛如飞虹”。' },
      { label: '夜市灯笼下交子兑换与百姓品茶赏景的安然笑颜', reply: '善哉！盛世不在金碧宫室，而在寻常巷陌万家灯火不宵禁的松弛与富足。' }
    ],
    giftNote: '赠「汴京写意」知音印：散点透视之间，尽藏千年宋韵温情。'
  },
  {
    id: 'sage_daming', hallId: 'daming', name: '王维', title: '盛唐尚书右丞 · 诗佛', seal: '维',
    pos: [4.5, 0.12, 23.0], facingYaw: -0.25, robeHex: 0x6e2a22, spriteStyle: 'tang_official',
    greeting: '“九天阊阖开宫殿，万国衣冠拜冕旒。” 今夕含元殿华灯初上，羽林仪仗列于龙尾道旁，远方西域使节正踏暮色登台。',
    question: '立身龙首原高台之下，你觉得盛唐气象最令人心折处何在？',
    choices: [
      { label: '兼收并蓄，令胡服乐舞与中原礼乐共耀长安', reply: '正是如此！大唐之所以为大唐，在于城门常开、海纳百川的气度。' },
      { label: '反宇飞檐与龙尾道高台筑出的雄浑空间秩序', reply: '慧眼独具！建筑乃凝固的诗，唐代大木作舒展挺拔，正与盛唐诗魂相表里。' }
    ],
    giftNote: '赠「长安朝辉」知音印：诗中有画，画中见盛唐风骨。'
  },
  {
    id: 'sage_qin', hallId: 'qin', name: '蒙恬', title: '大秦内史 · 虎狼军统帅', seal: '恬',
    pos: [-4.2, 0.0, 13.5], facingYaw: 0.35, robeHex: 0x262932, spriteStyle: 'qin_general',
    greeting: '将军驻足！身后军阵以千人千面之陶塑列成锋矢，每一具弩机皆刻“物勒工名”，零件互换无差——这便是大秦横扫六合的筋骨。',
    question: '兵马俑当年本皆施以朱红石青与“中国紫”彩绘，今日土色苍茫反显肃穆，你更倾心何者？',
    choices: [
      { label: '昔年鲜丽彩绘，还原帝国锐士的炽烈生命力', reply: '豪气干云！秦人尚水德黑旗，却以五彩描绘甲胄面庞，正是刚柔并济的大一统雄姿。' },
      { label: '今日素陶沧桑，更能直击千年历史的厚重筋骨', reply: '亦见胸怀！洗尽铅华而骨相凛然，这正是秦汉雕塑超越岁月的力量。' }
    ],
    giftNote: '赠「物勒工名」知音印：以法度铸就精度，令华夏千载一统。'
  },
  {
    id: 'sage_han', hallId: 'han', name: '张骞', title: '西汉博望侯 · 凿空使者', seal: '骞',
    pos: [4.2, 0.16, 11.5], facingYaw: -0.32, robeHex: 0x7c3b20, spriteStyle: 'han_scholar',
    greeting: '吾持汉节西行十三载，百余随从归来仅余二人，却为长安带回了汗血天马、葡萄苜蓿，更打通了亚欧大陆万里丝路！',
    question: '倘若今宵随我再出玉门关，行囊只能多带一件大汉物产，你选哪一件？',
    choices: [
      { label: '“五星出东方利中国”重经提花织锦', reply: '好眼光！一寸锦缎胜过百两黄金，丝绸背后更凝聚着大汉机械提花的绝顶巧思。' },
      { label: '可拆洗滤烟的长信宫鎏金青铜灯', reply: '妙极！以器载道，令西域诸邦一睹我大汉格物环保的造物之智。' }
    ],
    giftNote: '赠「凿空万里」知音印：凡行路者，终将山海化通途。'
  },
  {
    id: 'sage_dunhuang', hallId: 'dunhuang', name: '都料画师', title: '莫高窟第96窟营造匠师', seal: '敦',
    pos: [4.8, 0.14, 9.5], facingYaw: -0.30, robeHex: 0x9b6432, spriteStyle: 'tang_envoy',
    greeting: '鸣沙山夕照如金，这九层楼内 35.5 米北大像静坐千余载。我们一代代匠人不留姓名，只把青金石与朱砂化作满壁飞天。',
    question: '为何敦煌千佛洞跨越十朝历经战火风沙，仍能令无数行者万里奔赴？',
    choices: [
      { label: '以岩石为宣纸，把丝路十几个民族的美梦凝于一崖', reply: '合十相谢！莫高窟从非孤立佛国，而是欧亚文明彼此凝望、互赠光明的灯塔。' },
      { label: '依崖木构与石胎泥塑的匠人恒心超越了朝代更迭', reply: '深知我心！功业会随朝代消散，唯双手凿进岩壁的真诚与技艺长存。' }
    ],
    giftNote: '赠「飞天守心」知音印：大漠孤烟处，总有不灭丹青光。'
  },
  {
    id: 'sage_westlake', hallId: 'westlake', name: '苏轼', title: '北宋杭州知州 · 东坡居士', seal: '轼',
    pos: [-14.2, 1.25, 9.5], facingYaw: 0.08, robeHex: 0x2e5e56, spriteStyle: 'song_scholar',
    greeting: '莫笑老夫筑堤沾了一身湖泥！淤泥填成这六桥烟柳长堤，既救了杭州水脉，又换得“欲把西湖比西子”的万古绝色，划算得很！',
    question: '今夜月照雷峰塔、荷风吹过苏堤，你最愿与东坡对坐做什么？',
    choices: [
      { label: '乘一叶画舫赏官窑粉青瓶插荷，听琴品龙井', reply: '哈哈！竹杖芒鞋之外，有清风明月与故人同赏，此心安处便是吾乡！' },
      { label: '共论水工清淤与六桥换水之法，惠及后世百姓', reply: '更得我意！文章诗酒固然风雅，然“使民无饥寒、湖山常清澈”方是读书人本分。' }
    ],
    giftNote: '赠「湖山知己」知音印：一蓑烟雨任平生，万里清风入画来。'
  },
  {
    id: 'sage_forbidden', hallId: 'forbidden', name: '蒯祥', title: '明永乐紫禁城营造大匠首', seal: '蒯',
    pos: [4.6, 0.04, 27.5], facingYaw: -0.24, robeHex: 0x3b3556, spriteStyle: 'song_scholar',
    greeting: '世人誉我“蒯鲁班”，其实哪是我一人之功？这太和殿七十二根金丝楠木柱、无一铁钉的万千榫卯，全靠十万工匠心中装有同一套《营造法式》！',
    question: '刚才若你试过「营造拆解」与「鲁班榫卯」，可知太和殿历经六百年强震不倒的最大秘密？',
    choices: [
      { label: '柱脚浮搁于覆盆柱础之上，辅以斗拱层层摩擦消能', reply: '高明！刚者易折，柔者长存。东方大木作不与大地硬碰，而以榫卯借力化劲。' },
      { label: '三台汉白玉须弥座与“千龙吐水”绝妙防潮排水', reply: '亦是根本！木构最怕朽湿，若无千余螭首畅泄雨雪，再精巧的梁架也难延寿数百年。' }
    ],
    giftNote: '赠「匠心永固」知音印：千榫咬合不借一钉，万年宫阙长留瑞雪。'
  },
  {
    id: 'sage_shipyard', hallId: 'shipyard', name: '郑和', title: '大明钦差总兵正使', seal: '郑',
    pos: [-13.5, 2.76, 13.2], facingYaw: 0.58, robeHex: 0x8f241c, spriteStyle: 'tang_official',
    greeting: '龙江作塘船坞灯火通明！这艘九桅宝船早于西方大航海八十七年——咱带出去的是青花丝绸与和平盟书，带回的是四海友谊。',
    question: '茫茫黑夜航行印度洋，若水罗盘与牵星板只能择一相护，你当如何抉择？',
    choices: [
      { label: '牵星板观北极星定纬度，绝不迷失归乡南北', reply: '老练之见！不过真正的水手以“针路、更数、牵星”三位一体，缺一不可。' },
      { label: '宁信船底十二道水密隔舱，哪怕触礁亦护二万将士周全', reply: '仁心济世！航海者最大底气，从非征服狂澜的刀炮，而是造船匠托底的性命相依。' }
    ],
    giftNote: '赠「云帆沧海」知音印：涉彼狂澜若履通衢，四海同风照耀古今。'
  },
  {
    id: 'sage_yuanming', hallId: 'yuanming', name: '郎世宁', title: '清宫如意馆奉宸苑画师', seal: '郎',
    pos: [9.5, 1.62, 10.5], facingYaw: -0.62, robeHex: 0x2f4b6e, spriteStyle: 'han_scholar',
    greeting: '你好，远方朋友！我在海晏堂将意大利巴洛克焦点透视与石雕拱券，献给中国工匠的孔雀蓝琉璃顶与十二生肖水法，竟浑然天成！',
    question: '你觉得东西方美学在此交融时，最令人惊艳的火花是什么？',
    choices: [
      { label: '西洋重力水力喷泉与中华十二时辰历法完美合一', reply: 'Bravissimo! 机械不再只是冰冷齿轮，而化作每天十二次叩问光阴的诗意喷泉。' },
      { label: '铜版画焦点透视为后世数字复原留存精准蓝图', reply: '令人感佩！1860年后唯有这些精密铜版画，让我们还能在此重见万园之园盛景。' }
    ],
    giftNote: '赠「中西合璧」知音印：美无国界，两种文明彼此点亮。'
  },
  {
    id: 'sage_maple', hallId: 'maple', name: '张继', title: '唐天宝诗人 · 姑苏夜泊客', seal: '继',
    pos: [-12.6, 1.82, 10.8], facingYaw: 0.42, robeHex: 0x45505e, spriteStyle: 'song_scholar',
    greeting: '“月落乌啼霜满天，江枫渔火对愁眠。” 此刻运河细雨蒙蒙，寒山寺的半夜“分夜钟”余韵正顺水面远远传到客船耳边。',
    question: '宋人曾疑“三更不是打钟时”，若你站在枫桥畔，可愿为这二十八字写下注脚？',
    choices: [
      { label: '江南佛寺本有半夜子时鸣“分夜钟”之古俗', reply: '多谢知音辨讹！范成大《吴郡志》亦证其真，诗史互印方不负寒山寺千年钟声。' },
      { label: '清冷愁思化作千年暖火，慰藉天下所有夜行旅人', reply: '一语中的！正因那点摇曳的渔火与钟声，孤寂的秋夜反成了东方最温暖的乡愁。' }
    ],
    giftNote: '赠「江枫渔火」知音印：霜天虽冷，终有一灯为你长明。'
  }
];

export function getSageByHall(hallId) {
  return HALL_SAGES.find((s) => s.hallId === hallId) || null;
}
