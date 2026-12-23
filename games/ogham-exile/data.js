export const CLASSES = [
 {id:'warrior',name:'战士',en:'WARRIOR',attr:'力量',weapon:'双手重锤',color:'#cb9561',tag:'以身为盾，以力破阵',desc:'在最危险的距离迎接敌人。重击积累晕眩，震波撕裂地面，战吼为下一次攻势铺路。',hp:165,mana:70,str:22,dex:8,int:8,skills:['mace','earthquake','rolling','infernal'],sigil:'⚒'},
 {id:'ranger',name:'游侠',en:'RANGER',attr:'敏捷',weapon:'长弓',color:'#a6b981',tag:'风声止息，箭已离弦',desc:'保持距离，以灵巧步法穿越包围。闪电箭贯穿敌群，毒雾与冰霜为你争取喘息。',hp:125,mana:100,str:8,dex:22,int:8,skills:['lightningArrow','poison','escape','rain'],sigil:'⌁'},
 {id:'witch',name:'女巫',en:'WITCH',attr:'智慧',weapon:'法杖',color:'#b59bd6',tag:'死亡从来不是终点',desc:'以混沌侵蚀生者，以骸骨唤醒亡者。让仆从牵制敌人，再以传染扩散腐化。',hp:115,mana:135,str:8,dex:8,int:22,skills:['chaos','contagion','unearth','bonestorm'],sigil:'☽'},
 {id:'sorceress',name:'女术士',en:'SORCERESS',attr:'智慧',weapon:'长杖',color:'#91c5d3',tag:'万物皆可化为风暴',desc:'驾驭火焰、寒冰与雷电。火墙强化投射物，冰霜新星冻结逼近者，电光穿过迷雾。',hp:110,mana:150,str:8,dex:8,int:22,skills:['spark','firewall','frostnova','flame'],sigil:'✧'},
 {id:'mercenary',name:'佣兵',en:'MERCENARY',attr:'力量 / 敏捷',weapon:'十字弩',color:'#c4ac80',tag:'每一发，都有它的价码',desc:'用弩箭控制射线，用手雷终结包围。切换霰弹与冰霜弹药，把战场变成你的猎场。',hp:145,mana:95,str:15,dex:15,int:8,skills:['crossbow','fragment','grenade','permafrost'],sigil:'⨳'},
 {id:'monk',name:'武僧',en:'MONK',attr:'敏捷 / 智慧',weapon:'长棍',color:'#adc6b5',tag:'静如止水，动若雷霆',desc:'在近战之间穿梭，将元素之力注入长棍。以杀戮掌获取暴击球，再让雷霆坠落。',hp:135,mana:115,str:8,dex:15,int:15,skills:['quarterstaff','killing','falling','glacial'],sigil:'❖'}
];
const sk=(name,en,type,damage,mana,cooldown,color,extra={})=>({name,en,type,damage,mana,cooldown,color,...extra});
export const SKILLS={
 mace:sk('重锤打击','Mace Strike','melee',28,0,.55,'#d6b088',{range:3.6}), earthquake:sk('震地','Earthquake','aoe',62,18,3.6,'#d49b56',{range:5.2,delay:.7}), rolling:sk('翻滚猛击','Rolling Slam','dash',44,16,2.5,'#e2bb83',{range:6}),infernal:sk('炼狱战吼','Infernal Cry','aoe',20,20,6,'#ff6938',{range:7,buff:true}),
 lightningArrow:sk('闪电箭','Lightning Arrow','projectile',23,5,.5,'#91cfee',{chain:2,range:20}),poison:sk('毒爆箭','Poisonburst Arrow','projectile',18,12,2.5,'#abd16c',{aoe:4,dot:true,range:20}),escape:sk('逃脱射击','Escape Shot','escape',32,14,3,'#a3dfe9',{range:6,freeze:true}),rain:sk('箭雨','Rain of Arrows','target',60,25,5,'#c8bc83',{range:6}),
 chaos:sk('混沌弩箭','Chaos Bolt','projectile',27,0,.65,'#b19bdf',{range:19}),contagion:sk('传染','Contagion','target',32,15,3,'#b48ec8',{range:5,dot:true}),unearth:sk('尸术矢','Unearth','summon',28,16,4,'#cdd4b5',{range:6}),bonestorm:sk('骨暴','Bonestorm','projectile',52,20,2.5,'#e1d7b4',{count:5,range:20}),
 spark:sk('电球','Spark','projectile',21,5,.5,'#9edbff',{count:3,range:19}),firewall:sk('烈焰之墙','Flame Wall','wall',16,16,4,'#ff9c47',{range:5,dot:true}),frostnova:sk('冰霜新星','Ice Nova','aoe',40,18,3,'#aae2f0',{range:6,freeze:true}),flame:sk('烈焰爆破','Flameblast','target',90,32,5,'#fba274',{range:5.8,delay:.8}),
 crossbow:sk('十字弩射击','Crossbow Shot','projectile',30,0,.7,'#e1cca5',{range:21}),fragment:sk('破片弹药','Fragmentation Rounds','projectile',21,9,1.1,'#e6c28b',{count:5,range:12}),grenade:sk('爆炸手雷','Explosive Grenade','target',75,22,4,'#ffad65',{range:5,delay:.75}),permafrost:sk('永冻弹药','Permafrost Bolts','projectile',28,12,1.4,'#b2e9ed',{count:3,freeze:true,range:20}),
 quarterstaff:sk('长棍打击','Quarterstaff Strike','melee',26,0,.45,'#b3d6cc',{range:3.8}),killing:sk('杀戮掌','Killing Palm','dash',42,12,2,'#b9e2c3',{range:6,power:true}),falling:sk('落雷','Falling Thunder','aoe',68,22,4,'#9be3f2',{range:7,power:true}),glacial:sk('冰川之刺','Glacial Cascade','projectile',38,16,2.4,'#b5ecf6',{count:4,range:14,freeze:true})
};
export const CURRENCY=[
 {id:'transmute',name:'蜕变石',en:'Orb of Transmutation',icon:'◈',color:'#93b0c8',desc:'将普通物品升级为拥有 1 条词缀的魔法物品。'},
 {id:'augment',name:'增幅石',en:'Orb of Augmentation',icon:'◇',color:'#8fb4cc',desc:'为魔法物品新增 1 条词缀，最多 2 条。'},
 {id:'regal',name:'富豪石',en:'Regal Orb',icon:'♜',color:'#d5b979',desc:'将魔法物品升级为稀有物品，并新增 1 条词缀。'},
 {id:'exalt',name:'崇高石',en:'Exalted Orb',icon:'✺',color:'#e0bf77',desc:'为稀有物品新增 1 条词缀，最多 6 条。'},
 {id:'chaos',name:'混沌石',en:'Chaos Orb',icon:'☷',color:'#ccad85',desc:'随机移除稀有物品的 1 条词缀，再新增 1 条。'},
 {id:'alchemy',name:'点金石',en:'Orb of Alchemy',icon:'❂',color:'#cab070',desc:'将普通物品升级为拥有 4 条词缀的稀有物品。'}
];
const z=(id,name,en,biome,level,quest,goal,boss,story,extra={})=>({id,name,en,biome,level,quest,goal,boss,story,...extra});
export const ZONES=[
 z('river','河岸','THE RIVERBANK','coast',1,'抵达皆伐','击败肿胀磨坊主，抵达营地','肿胀磨坊主','你挣脱绞索，跌入冰冷的河流。岸上，一位伤员指向远处的营地。前路被腐化的磨坊主阻断。',{next:'camp'}),
 z('camp','皆伐营地','CLEARFELL ENCAMPMENT','town',1,'黑暗中的秘密','与乌娜交谈，再穿过皆伐地',null,'伦利与乌娜在火光旁接纳了你。伯爵曾率人进入韧木森林，此后腐化便从林中蔓延。',{next:'clearfell',npc:'乌娜',safe:true}),
 z('clearfell','皆伐地','CLEARFELL','forest',2,'黑暗中的秘密','消灭阻路的腐化生物','腐群之贝拉','营地之外，猎犬已变成怪物。寒冷笼罩着贝拉的营地，森林深处传来陌生的呼唤。',{next:'grelwood',reward:'cold'}),
 z('mud','泥沼地穴','MUD BURROW','cave',3,'危险的地面 · 支线','消灭吞噬者','吞噬者','吞噬者在地下游走。躲开泥土翻涌的区域，等待它露出脆弱的躯体。',{next:'clearfell',optional:true}),
 z('grelwood','韧木森林','THE GRELWOOD','forest',4,'黑暗中的秘密','找到灵魂之树，与乌娜交谈',null,'一个神秘人被钉在灵魂之树上。乌娜认出了古老封印；要解开它，需要红谷中的符文。',{next:'redvale',npc:'乌娜'}),
 z('redvale','红谷','THE RED VALE','ruins',5,'黑暗中的秘密','净化 3 座方尖碑，击败锈王','锈王','三座生锈方尖碑沉睡在废墟间。收集符文束带，将它们交给伦利锻成符文尖刺。',{next:'tree',rituals:3}),
 z('tree','灵魂之树','THE TREE OF SOULS','forest',5,'黑暗中的秘密','使用符文尖刺，释放神秘人',null,'伦利完成了符文尖刺。你与乌娜返回森林，逐一解除树上的封印，将罩袍人带回营地。',{next:'tangle',npc:'乌娜'}),
 z('tangle','纠缠密林','THE GRIM TANGLE','forest',6,'神秘的阴影','穿过枯根，前往永恒墓园','腐朽德鲁伊','神秘人的生命仍在流逝。乌娜让你寻找拉克兰家族的力量；古老墓园就在枯根之后。',{next:'cemetery'}),
 z('cemetery','永恒墓园','CEMETERY OF THE ETERNALS','cemetery',7,'石中悲情','与拉克兰交谈，寻找两块钥匙',null,'拉克兰等待着家人归来。纪念之门被锁住，他请求你前往执政官与夫人的陵墓寻找钥匙。',{next:'mausoleum',npc:'拉克兰'}),
 z('mausoleum','执政官陵墓','MAUSOLEUM OF THE PRAETOR','crypt',8,'石中悲情','击败德莱文，获得纪念钥匙','永恒执政官德莱文','死去的执政官仍在守卫自己的陵墓。躲过幽灵军势，取回第一块纪念钥匙。',{next:'consort'}),
 z('consort','夫人之墓','TOMB OF THE CONSORT','crypt',9,'石中悲情','击败艾希妮亚，获得另一块钥匙','执政官夫人艾希妮亚','艾希妮亚唤醒墓室中的亡灵。取回第二块钥匙，便能为拉克兰打开纪念之门。',{next:'lament'}),
 z('lament','纪念之门','THE MEMORIAL GATE','cemetery',9,'神秘的阴影','终结拉克兰的悲恸','无尽悲恸的拉克兰','门后没有等待重逢的家人，只有坟墓。悲恸吞噬了拉克兰。击败他，带走能挽救罩袍人的戒指。',{next:'awaken'}),
 z('awaken','罩袍人的苏醒','CLEARFELL ENCAMPMENT','town',9,'神秘的阴影','将戒指交给乌娜，唤醒罩袍人',null,'戒指的力量使罩袍人苏醒。他揭开腐化的线索：吉恩诺伯爵夺走了一枚种子，而奥格姆正在为此付出代价。',{next:'hunting',npc:'罩袍人',safe:true}),
 z('hunting','狩猎场','HUNTING GROUNDS','forest',10,'腐化之迹','穿过猎场，寻找村庄入口','鸦铃','伯爵的追随者在猎场游荡。远处的钟声与兽吼交织，你继续向奥格姆村庄前行。',{next:'farmland',reward:'passive'}),
 z('freythorn','弗雷荆棘','FREYTHORN','forest',11,'不祥祭坛 · 支线','完成 3 场仪式，挑战迷雾之王','迷雾之王','木道通向被遗忘的祭坛。净化三处仪式，揭开迷雾中的存在。',{next:'hunting',rituals:3,optional:true,reward:'spirit'}),
 z('farmland','奥格姆农田','OGHAM FARMLANDS','village',12,'遗失的鲁特琴','寻回乌娜的鲁特琴，穿过农田',null,'乌娜的旧屋淹没在荒草中。带回她遗失的鲁特琴，再沿着焦黑的田野接近村庄。',{next:'village',object:'乌娜的鲁特琴',reward:'passive'}),
 z('village','奥格姆村庄','OGHAM VILLAGE','village',13,'腐化之迹','拯救莱蒂斯，击败刽子手','刽子手','广场上，刽子手举起屠刀。莱蒂斯被囚于高台；击败守卫，才能通向庄园城墙。',{next:'ramparts'}),
 z('ramparts','庄园城墙','THE MANOR RAMPARTS','ruins',14,'奥格姆的疯狼','击溃守卫，进入庄园',null,'雨水洗过城墙。伯爵的卫兵已经失去理智，庄园的大门就在高处。',{next:'manor'}),
 z('manor','奥格姆庄园','OGHAM MANOR','manor',15,'奥格姆的疯狼','击败烛祭，深入庄园','活体仪式烛祭','烛火照亮空荡的厅堂。伊恩奥拉与腐化之种的真相逐渐显现；伯爵在最深处等待你。',{next:'geonor',reward:'life'}),
 z('geonor','伯爵之厅','THE COUNT’S CHAMBER','boss',16,'奥格姆的疯狼','击败吉恩诺伯爵','吉恩诺伯爵','吉恩诺拔剑迎战，腐化最终将他化为疯狼。穿过寒雾、避开血色剑痕，终结奥格姆的噩梦。',{next:'epilogue'}),
 z('epilogue','追寻腐化之种','ACT I · EPILOGUE','town',16,'第一章 · 尾声','与罩袍人交谈，完成第一章',null,'伯爵倒下了，伊恩奥拉却带着腐化之种离去。你与罩袍人汇合，决定乘上阿杜拉商队，追向瓦斯蒂里沙漠。',{safe:true,npc:'罩袍人'})
];
export const DEFAULT_CONFIG={version:1,difficulty:1,enemyCount:10,dropRate:.65,masterVolume:.25,shadows:true,particles:true,playerSpeed:6.5,skills:structuredClone(SKILLS),maps:{}};
export const AFFIXES=[{id:'damage',name:'伤害提高',unit:'%',min:8,max:20},{id:'life',name:'最大生命',unit:'',min:12,max:35},{id:'mana',name:'最大魔力',unit:'',min:12,max:30},{id:'speed',name:'移动速度提高',unit:'%',min:3,max:8},{id:'cold',name:'冰冷抗性',unit:'%',min:8,max:18},{id:'crit',name:'暴击几率提高',unit:'%',min:3,max:9}];
export const PASSIVES=[{id:'life1',name:'坚韧',desc:'+20 最大生命',type:'life',value:20,x:250,y:270,requires:null},{id:'dmg1',name:'磨砺',desc:'+12% 伤害',type:'damage',value:12,x:390,y:270,requires:null},{id:'mana1',name:'清晰',desc:'+25 最大魔力',type:'mana',value:25,x:320,y:390,requires:null},{id:'life2',name:'顽强',desc:'+35 最大生命',type:'life',value:35,x:165,y:180,requires:'life1'},{id:'resist',name:'冬之庇护',desc:'+20% 冰冷抗性',type:'cold',value:20,x:125,y:340,requires:'life1'},{id:'dmg2',name:'锋芒',desc:'+20% 伤害',type:'damage',value:20,x:470,y:175,requires:'dmg1'},{id:'crit',name:'精准',desc:'+8% 暴击几率',type:'crit',value:8,x:515,y:335,requires:'dmg1'},{id:'speed',name:'轻盈',desc:'+10% 移动速度',type:'speed',value:10,x:390,y:480,requires:'mana1'},{id:'mana2',name:'奥术储备',desc:'+40 最大魔力',type:'mana',value:40,x:250,y:480,requires:'mana1'}];
export const SOURCES=[{name:'Path of Exile 2 官方',url:'https://pathofexile2.com/'},{name:'第一章区域与任务 · PoE2DB',url:'https://poe2db.tw/us/Act_1'},{name:'技能数据 · PoE2DB',url:'https://poe2db.tw/us/Skill_Gems'},{name:'通货规则 · PoE2DB',url:'https://poe2db.tw/us/Currency'}];
