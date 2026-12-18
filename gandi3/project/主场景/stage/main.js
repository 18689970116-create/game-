const dt = stage.variable("dt", 0.016);
const i = stage.variable("i", 0);
const 上次距离 = stage.variable("上次距离", 0);
const 临时 = stage.variable("临时", 0);
const 临时2 = stage.variable("临时2", 0);
const 临时3 = stage.variable("临时3", 0);
const 人计时 = stage.variable("人计时", 0.6);
const 伤害值 = stage.variable("伤害值", 1);
const 位移 = stage.variable("位移", 0);
const 信 = stage.variable("信", 0);
const 停靠中 = stage.variable("停靠中", 0);
const 停靠完成 = stage.list("停靠完成", [0,0,0,0,0]);
const 停靠序 = stage.variable("停靠序", 1);
const 停靠种类 = stage.list("停靠种类", ["shop","yard","shop","yard","shop"]);
const 停靠类型 = stage.variable("停靠类型", "");
const 停靠距离 = stage.list("停靠距离", [3100,7000,8600,15800,24200]);
const 减速 = stage.variable("减速", 1);
const 击退 = stage.variable("击退", 0);
const 剧情序 = stage.variable("剧情序", 1);
const 动作键 = stage.variable("动作键", 0);
const 升级项 = stage.variable("升级项", 0);
const 受伤序 = stage.variable("受伤序", 0);
const 右键 = stage.variable("右键", 0);
const 商品价格 = stage.list("商品价格", [45,35,35,55,40]);
const 埋伏序 = stage.variable("埋伏序", 1);
const 埋伏数量 = stage.list("埋伏数量", [2,2,3,2]);
const 埋伏距离 = stage.list("埋伏距离", [4500,12000,19600,25200]);
const 基础速度 = stage.variable("基础速度", 0);
const 左键 = stage.variable("左键", 0);
const 帮 = stage.variable("帮", "");
const 库存引灯签 = stage.variable("库存引灯签", 0);
const 库存护心符 = stage.variable("库存护心符", 0);
const 库存水波符 = stage.variable("库存水波符", 0);
const 库存玉盾符 = stage.variable("库存玉盾符", 0);
const 库存缓流佩 = stage.variable("库存缓流佩", 0);
const 引灯 = stage.variable("引灯", 0);
const 得分 = stage.variable("得分", 0);
const 心 = stage.variable("心", 3);
const 恢复 = stage.variable("恢复", 1);
const 抉择序 = stage.variable("抉择序", 1);
const 抉择记录 = stage.list("抉择记录", ["","","","","","",""]);
const 抉择距离 = stage.list("抉择距离", [1700,5600,9400,13200,17000,21400,27600]);
const 抉择选项 = stage.variable("抉择选项", 0);
const 抉择键 = stage.list("抉择键", ["help","tow","pass","hide","warn","hush","give","share","keep","mist","middle","safe","carry","read","refuse","talk","fight","slip","high","beside","quiet"]);
const 护盾 = stage.variable("护盾", 0);
const 携带引灯签 = stage.variable("携带引灯签", 0);
const 携带护心符 = stage.variable("携带护心符", 0);
const 携带数 = stage.variable("携带数", 0);
const 携带水波符 = stage.variable("携带水波符", 0);
const 携带玉盾符 = stage.variable("携带玉盾符", 0);
const 携带缓流佩 = stage.variable("携带缓流佩", 0);
const 攻击键 = stage.variable("攻击键", 0);
const 新动作 = stage.variable("新动作", 0);
const 新右 = stage.variable("新右", 0);
const 新左 = stage.variable("新左", 0);
const 新攻击 = stage.variable("新攻击", 0);
const 新暂停 = stage.variable("新暂停", 0);
const 新点击 = stage.variable("新点击", 0);
const 无敌 = stage.variable("无敌", 0);
const 时间 = stage.variable("时间", 0);
const 暂停键 = stage.variable("暂停键", 0);
const 最大心 = stage.variable("最大心", 3);
const 有存档 = stage.variable("有存档", 0);
const 槽位 = stage.variable("槽位", 1);
const 水波数 = stage.variable("水波数", 0);
const 河段 = stage.variable("河段", 1);
const 河段争流 = stage.list("河段争流", [0.16,0.26,0.18,0.22,0.28,0.38,0.2,0.22]);
const 河段单障 = stage.list("河段单障", [0.72,0.48,0.62,0.4,0.34,0.26,0.38,0.66]);
const 河段景 = stage.list("河段景", ["河面-reed","河面-willow","河面-village","河面-marsh","河面-hills","河面-rapids","河面-fog","河面-landing"]);
const 河段灯数 = stage.list("河段灯数", [2,2,4,2,2,2,2,4]);
const 河段起点 = stage.list("河段起点", [0,3750,7500,11250,15000,18750,22500,26250]);
const 河段间距 = stage.list("河段间距", [1.18,1.02,1.22,0.96,0.9,0.82,0.94,1.12]);
const 灯分 = stage.variable("灯分", 0);
const 灯数 = stage.variable("灯数", 0);
const 灯钱 = stage.variable("灯钱", 0);
const 点击 = stage.variable("点击", 0);
const 状态 = stage.variable("状态", "menu");
const 生成x = stage.variable("生成x", 0);
const 生成y = stage.variable("生成y", 0);
const 生成序号 = stage.variable("生成序号", 0);
const 生成种类 = stage.variable("生成种类", "");
const 生成航道 = stage.variable("生成航道", 1);
const 生成计时 = stage.variable("生成计时", 0.8);
const 结局 = stage.variable("结局", "");
const 结算灯钱 = stage.variable("结算灯钱", 0);
const 给 = stage.variable("给", "");
const 缓流 = stage.variable("缓流", 0);
const 航速 = stage.variable("航速", 0);
const 航道 = stage.variable("航道", 2);
const 船x = stage.variable("船x", 0);
const 船价 = stage.list("船价", [0,80,160,280,420]);
const 船级 = stage.variable("船级", 0);
const 船计时 = stage.variable("船计时", 1.2);
const 节点序 = stage.variable("节点序", 1);
const 节点计时 = stage.variable("节点计时", 0);
const 节点距离 = stage.list("节点距离", [80,420,980,1400,2500,4100,4900,6600,8000,10800,12400,14600,16200,18000,20400,23200,25650,26800,28800]);
const 购买项 = stage.variable("购买项", 0);
const 距离 = stage.variable("距离", 0);
const 路 = stage.variable("路", "");
const 路线争流 = stage.variable("路线争流", -1);
const 路线剩余 = stage.variable("路线剩余", 0);
const 路线速度 = stage.variable("路线速度", 1);
const 路线间距 = stage.variable("路线间距", 1);
const 车道x = stage.list("车道x", [-155,0,155]);
const 进度 = stage.variable("进度", 0);
const 连击 = stage.variable("连击", 0);
const 连击时间 = stage.variable("连击时间", 0);
const 选1 = stage.variable("选1", 0);
const 选2 = stage.variable("选2", 0);
const 选3 = stage.variable("选3", 0);
const 键1 = stage.variable("键1", 0);
const 键2 = stage.variable("键2", 0);
const 键3 = stage.variable("键3", 0);
const 难度 = stage.variable("难度", "normal");
const 难度倍率 = stage.variable("难度倍率", 1);
const 难度单障 = stage.variable("难度单障", 0.45);
const 难度心 = stage.variable("难度心", 3);
const 难度速度 = stage.variable("难度速度", 1);
const 难度间距 = stage.variable("难度间距", 1);
const 保存航程 = broadcast("保存航程");
const 做出抉择 = broadcast("做出抉择");
const 刷新界面 = broadcast("刷新界面");
const 升级船 = broadcast("升级船");
const 受伤 = broadcast("受伤");
const 开始游戏 = broadcast("开始游戏");
const 清空场面 = broadcast("清空场面");
const 离岸 = broadcast("离岸");
const 购买 = broadcast("购买");
const 靠岸 = broadcast("靠岸");

@at(48, 64)
when.flagclicked(() => {
    状态 = "menu";
    有存档 = 0;
    event.broadcast(刷新界面);
    while (true) {
        call["读取按键"]();
        if (状态 == "play") {
            call["更新航行"]();
        } else if (状态 == "story") {
            if (新点击 == 1 || 新攻击 == 1 || 新动作 == 1) {
                剧情序 = 剧情序 + 1;
                if (剧情序 > 10) {
                    状态 = "play";
                    恢复 = 0;
                }
                event.broadcast(刷新界面);
            }
        } else if (状态 == "choice") {
            if (选1 == 1) {
                call["做出抉择 %n"](1);
            } else if (选2 == 1) {
                call["做出抉择 %n"](2);
            } else if (选3 == 1) {
                call["做出抉择 %n"](3);
            }
        } else if (状态 == "shop" || 状态 == "yard") {
            if (新动作 == 1) {
                状态 = "play";
                恢复 = 0;
                停靠序 = 停靠序 + 1;
                停靠中 = 0;
                event.broadcast(保存航程);
                event.broadcast(刷新界面);
            }
        } else if (状态 == "pause") {
            if (新暂停 == 1) {
                状态 = "play";
                event.broadcast(刷新界面);
            }
        }
        if (新暂停 == 1 && 状态 == "play") {
            状态 = "pause";
            event.broadcast(保存航程);
            event.broadcast(刷新界面);
        }
        if (状态 == "play" && sensing.timer() > 0) {}
    }
});

@at(1549, 64)
define("读取按键", () => {
    dt = sensing.deltatime();
    if (dt <= 0 || dt > 0.1) {
        dt = 1 / 60;
    }
    临时 = 0;
    if (sensing.keypressed("left arrow") || sensing.keypressed("a")) {
        临时 = 1;
    }
    新左 = 0;
    if (临时 == 1 && 左键 == 0) {
        新左 = 1;
    }
    左键 = 临时;
    临时 = 0;
    if (sensing.keypressed("right arrow") || sensing.keypressed("d")) {
        临时 = 1;
    }
    新右 = 0;
    if (临时 == 1 && 右键 == 0) {
        新右 = 1;
    }
    右键 = 临时;
    临时 = 0;
    if (sensing.keypressed("space") || sensing.keypressed("f")) {
        临时 = 1;
    }
    新攻击 = 0;
    if (临时 == 1 && 攻击键 == 0) {
        新攻击 = 1;
    }
    攻击键 = 临时;
    临时 = 0;
    if (sensing.keypressed("e") || sensing.keypressed("enter")) {
        临时 = 1;
    }
    新动作 = 0;
    if (临时 == 1 && 动作键 == 0) {
        新动作 = 1;
    }
    动作键 = 临时;
    临时 = 0;
    if (sensing.mousedown()) {
        临时 = 1;
    }
    新点击 = 0;
    if (临时 == 1 && 点击 == 0) {
        新点击 = 1;
    }
    点击 = 临时;
    临时 = 0;
    if (sensing.keypressed("p") || sensing.keypressed("escape")) {
        临时 = 1;
    }
    新暂停 = 0;
    if (临时 == 1 && 暂停键 == 0) {
        新暂停 = 1;
    }
    暂停键 = 临时;
    选1 = 0;
    选2 = 0;
    选3 = 0;
    临时 = 0;
    if (sensing.keypressed("1")) {
        临时 = 1;
    }
    if (临时 == 1 && 键1 == 0) {
        选1 = 1;
    }
    键1 = 临时;
    临时 = 0;
    if (sensing.keypressed("2")) {
        临时 = 1;
    }
    if (临时 == 1 && 键2 == 0) {
        选2 = 1;
    }
    键2 = 临时;
    临时 = 0;
    if (sensing.keypressed("3")) {
        临时 = 1;
    }
    if (临时 == 1 && 键3 == 0) {
        选3 = 1;
    }
    键3 = 临时;
});

@at(3264, 64)
define("按下了 %s", (k) => {
    return sensing.keypressed(k);
});

@at(6156, 64)
define("当前河段", () => {
    河段 = 1;
    for (let i = 1; i <= 8; i++) {
        if (距离 >= 河段起点[i]) {
            河段 = i;
        }
    }
});

@at(11136, 64)
define("应用难度", () => {
    if (难度 == "easy") {
        难度速度 = 0.85;
        难度间距 = 1.25;
        难度单障 = 0.7;
        难度心 = 4;
        难度倍率 = 0.8;
    } else if (难度 == "hard") {
        难度速度 = 1.2;
        难度间距 = 0.82;
        难度单障 = 0.25;
        难度心 = 2;
        难度倍率 = 1.5;
    } else {
        难度速度 = 1;
        难度间距 = 1;
        难度单障 = 0.45;
        难度心 = 3;
        难度倍率 = 1;
    }
});

@at(13010, 64)
define("槽位数", () => {
    槽位 = 船级 + 1;
});

@at(14834, 64)
define("新开一局", () => {
    call["应用难度"]();
    call["槽位数"]();
    距离 = 0;
    上次距离 = 0;
    时间 = 0;
    航速 = 161;
    位移 = 0;
    心 = 难度心 + 携带护心符;
    最大心 = 心;
    得分 = 0;
    灯分 = 0;
    灯数 = 0;
    连击 = 0;
    连击时间 = 0;
    航道 = 2;
    船x = 0;
    无敌 = 0;
    护盾 = 0;
    if (携带玉盾符 > 0) {
        护盾 = 1;
    }
    缓流 = 0;
    if (携带缓流佩 > 0) {
        缓流 = 5 * 携带缓流佩;
    }
    引灯 = 0;
    if (携带引灯签 > 0) {
        引灯 = 6 * 携带引灯签;
    }
    水波数 = 3 + 携带水波符 * 2;
    生成计时 = 0.8;
    船计时 = 1.2;
    人计时 = 0.6;
    剧情序 = 1;
    节点序 = 1;
    节点计时 = 0;
    受伤序 = 0;
    抉择序 = 1;
    停靠序 = 1;
    埋伏序 = 1;
    河段 = 1;
    路线剩余 = 0;
    路线速度 = 1;
    路线间距 = 1;
    路线争流 = -1;
    恢复 = 0;
    信 = 0;
    结局 = "";
    击退 = 0;
    停靠中 = 0;
    抉择记录.clear();
    repeat(7, () => {
        抉择记录.push("");
    });
    停靠完成.clear();
    repeat(5, () => {
        停靠完成.push(0);
    });
    event.broadcastandwait(清空场面);
    looks.switchbackdropto("河面-reed");
});

@at(15836, 64)
when.broadcastreceived(受伤, () => {
    call["受伤 %n"](伤害值);
});

@at(16338, 64)
when.broadcastreceived(离岸, () => {
    if (状态 == "shop" || 状态 == "yard") {
        状态 = "play";
        恢复 = 0;
        停靠序 = 停靠序 + 1;
        停靠中 = 0;
        event.broadcast(刷新界面);
    }
});

@at(15836, 233)
when.broadcastreceived(开始游戏, () => {
    call["新开一局"]();
});

@at(11136, 258) @reporter
define("在抉择附近", () => {
    临时2 = 0;
    for (let i = 1; i <= 7; i++) {
        if (抉择记录[i] == "" && Math.abs(距离 - 抉择距离[i]) < 120) {
            临时2 = 1;
        }
    }
    return 临时2;
});

@at(15836, 402)
when.broadcastreceived(做出抉择, () => {
    if (状态 == "choice") {
        call["做出抉择 %n"](抉择选项);
    }
});

@at(6156, 474)
define("生成一排", () => {
    进度 = 距离 / 30000;
    临时 = 河段单障[河段] * (难度单障 / 0.45);
    if (临时 < 0.12) {
        临时 = 0.12;
    }
    if (临时 > 0.86) {
        临时 = 0.86;
    }
    临时2 = 2;
    if (random(1, 1000) / 1000 < 临时) {
        临时2 = 1;
    }
    生成航道 = random(1, 3);
    repeat(临时2, () => {
        生成种类 = "礁石";
        临时 = random(1, 3);
        if (河段 == 2 || 河段 == 5 || 河段 == 6) {
            if (临时 == 2) {
                生成种类 = "浮木";
            }
        }
        if (河段 == 4 || 河段 == 7) {
            生成种类 = "浮木";
            if (临时 == 2) {
                生成种类 = "漩涡";
            }
        }
        if (生成种类 == "礁石" && 进度 > 0.12 && random(1, 3) == 1) {
            生成种类 = "浮木";
        }
        if (生成种类 != "漩涡" && 进度 > 0.28 && random(1, 4) == 1) {
            生成种类 = "漩涡";
        }
        call["生成一个障碍 %s 在航道 %n"](生成种类, 生成航道);
        生成航道 = 生成航道 % 3 + 1;
    });
    临时 = random(1, 100);
    生成航道 = random(1, 3);
    if (临时 < 8 && 进度 > 0.04) {
        call["生成一个河灯 %s 在航道 %n 偏移 %n"]("月华珠", 生成航道, 0);
    } else if (临时 < 15) {
        call["生成一个河灯 %s 在航道 %n 偏移 %n"]("莲心", 生成航道, 0);
    } else if (临时 < 20 && 进度 > 0.08) {
        call["生成一个河灯 %s 在航道 %n 偏移 %n"]("玉盾", 生成航道, 0);
    }
    repeat(河段灯数[河段], () => {
        生成种类 = "河灯";
        if (random(1, 100) <= 12) {
            生成种类 = "金灯笼";
        }
        call["生成一个河灯 %s 在航道 %n 偏移 %n"](生成种类, random(1, 3), random(-12, 12));
    });
});

@at(7725, 474)
define("生成一个障碍 %s 在航道 %n", (kind, lane) => {
    生成种类 = kind;
    生成航道 = lane;
    control.create_clone_of("障碍");
});

@at(16338, 516)
when.broadcastreceived(靠岸, () => {
    if (状态 == "play" && 停靠中 > 0) {
        停靠完成[停靠中] = 1;
        停靠类型 = 停靠种类[停靠中];
        if (停靠类型 == "shop") {
            状态 = "shop";
        } else {
            状态 = "yard";
        }
        event.broadcastandwait(清空场面);
        event.broadcast(刷新界面);
    }
});

@at(15836, 654)
when.broadcastreceived(购买, () => {
    if (状态 == "shop") {
        call["购买 %n"](购买项);
        event.broadcast(刷新界面);
    }
});

@at(7725, 768)
define("生成一个河灯 %s 在航道 %n 偏移 %n", (kind, lane, off) => {
    生成种类 = kind;
    生成航道 = lane;
    生成x = 车道x[lane] + off;
    生成序号 = 生成序号 + 1;
    control.create_clone_of("河灯");
});

@at(15836, 956)
when.broadcastreceived(升级船, () => {
    if (状态 == "yard") {
        call["升级船 %n"](升级项);
        event.broadcast(刷新界面);
    }
});

@at(14834, 1190)
define("生成河上的船", () => {
    临时 = 河段争流[河段];
    if (路线剩余 > 0 && 路线争流 >= 0) {
        临时 = 路线争流;
    }
    生成航道 = random(1, 3);
    生成y = 340;
    if (random(1, 1000) / 1000 < 临时) {
        control.create_clone_of("争流船");
    } else {
        control.create_clone_of("同路船");
    }
});

@at(48, 2804)
define("受伤 %n", (dmg) => {
    if (无敌 > 0) {
        stop("this script");
    }
    if (护盾 == 1) {
        护盾 = 0;
        无敌 = 1.4;
        gandiParticles.playAt(船x, -200, "impact");
        stop("this script");
    }
    临时 = 连击;
    心 = 心 - dmg;
    if (心 < 0) {
        心 = 0;
    }
    无敌 = 1.8;
    连击 = 0;
    临时2 = 6 + Math.floor(临时 * 0.5);
    if (灯钱 < 临时2) {
        临时2 = 灯钱;
    }
    灯钱 = 灯钱 - 临时2;
    gandiParticles.playAt(船x, -200, "impact");
    gandiLighting.flashScreen("#dfe8ff");
    if (心 <= 0) {
        call["结束游戏 %n"](0);
        stop("this script");
    }
    受伤序 = 受伤序 % 3 + 1;
    节点计时 = 3;
    event.broadcast(刷新界面);
});

@at(13010, 3120)
define("购买 %n", (n) => {
    if (灯钱 < 商品价格[n]) {
        stop("this script");
    }
    call["槽位数"]();
    携带数 = 携带护心符 + 携带引灯签 + 携带缓流佩 + 携带玉盾符 + 携带水波符;
    if (携带数 >= 槽位) {
        stop("this script");
    }
    灯钱 = 灯钱 - 商品价格[n];
    if (n == 1) {
        库存护心符 += 1;
        携带护心符 += 1;
    } else if (n == 2) {
        库存引灯签 += 1;
        携带引灯签 += 1;
    } else if (n == 3) {
        库存缓流佩 += 1;
        携带缓流佩 += 1;
    } else if (n == 4) {
        库存玉盾符 += 1;
        携带玉盾符 += 1;
    } else {
        库存水波符 += 1;
        携带水波符 += 1;
    }
    gandiParticles.playAt(0, 0, "sparks");
});

@at(6156, 3131)
define("更新航行", () => {
    时间 += dt;
    进度 = 距离 / 30000;
    if (无敌 > 0) {
        无敌 = 无敌 - dt;
    }
    if (缓流 > 0) {
        缓流 = 缓流 - dt;
    }
    if (引灯 > 0) {
        引灯 = 引灯 - dt;
    }
    if (连击时间 > 0) {
        连击时间 = 连击时间 - dt;
        if (连击时间 <= 0) {
            连击 = 0;
        }
    }
    if (节点计时 > 0) {
        节点计时 = 节点计时 - dt;
    }
    if (恢复 < 1) {
        恢复 = 恢复 + dt / 1.8;
        if (恢复 > 1) {
            恢复 = 1;
        }
    }
    call["当前河段"]();
    looks.switchbackdropto(河段景[河段]);
    基础速度 = (230 + 进度 * 190 + (时间 * 1.2 < 60 ? 时间 * 1.2 : 60)) * 难度速度 * 0.7;
    临时 = 1;
    if (缓流 > 0) {
        临时 = 0.55;
    }
    临时2 = 1;
    if (路线剩余 > 0) {
        临时2 = 路线速度;
        路线剩余 = 路线剩余 - 位移 / 10;
    } else {
        路线速度 = 1;
        路线间距 = 1;
        路线争流 = -1;
    }
    减速 = 1;
    if (抉择序 <= 7) {
        临时3 = 抉择距离[抉择序] - 距离;
        if (临时3 < 28 && 临时3 >= 0) {
            减速 = Math.sqrt(临时3 / 28);
        }
    }
    航速 = 基础速度 * 临时 * (恢复 * 恢复 * (3 - 2 * 恢复)) * 临时2 * 减速;
    if (停靠中 > 0) {
        航速 = 航速 * 0.35;
    }
    上次距离 = 距离;
    位移 = 航速 * dt;
    距离 = 距离 + 位移 / 10;
    得分 = Math.round((Math.floor(距离) + 灯分) * 难度倍率);
    if (新左 == 1 && 航道 > 1) {
        航道 = 航道 - 1;
    }
    if (新右 == 1 && 航道 < 3) {
        航道 = 航道 + 1;
    }
    if (新攻击 == 1 && 水波数 > 0) {
        水波数 = 水波数 - 1;
        生成序号 = 0;
        repeat(3, () => {
            生成序号 = 生成序号 + 1;
            生成航道 = 航道 + 生成序号 - 2;
            if (生成航道 < 1) {
                生成航道 = 1;
            }
            if (生成航道 > 3) {
                生成航道 = 3;
            }
            生成种类 = "水波";
            control.create_clone_of("水波");
        });
        repeat(2, () => {
            生成序号 = 生成序号 + 1;
            生成航道 = 航道;
            生成种类 = "火花";
            control.create_clone_of("水波");
        });
        gandiParticles.playAt(船x, -160, "sparks");
    }
    生成计时 = 生成计时 - dt;
    if (生成计时 <= 0 && call["在抉择附近"]() == 0) {
        call["生成一排"]();
        生成计时 = 河段间距[河段] * (300 + random(0, 90) - 进度 * 50) * 难度间距 * 路线间距 / 160;
    }
    船计时 = 船计时 - dt;
    if (船计时 <= 0) {
        if (call["在抉择附近"]() == 0 && 停靠中 == 0) {
            call["生成河上的船"]();
        }
        船计时 = 2.2 + random(0, 22) / 10;
    }
    人计时 = 人计时 - dt;
    if (人计时 <= 0) {
        control.create_clone_of("岸上人");
        人计时 = 0.9 + random(0, 14) / 10;
    }
    if (节点序 <= 19 && 距离 >= 节点距离[节点序]) {
        节点序 = 节点序 + 1;
        节点计时 = 4.2;
        event.broadcast(刷新界面);
    }
    if (埋伏序 <= 4 && 距离 >= 埋伏距离[埋伏序]) {
        生成序号 = 0;
        repeat(埋伏数量[埋伏序], () => {
            生成序号 = 生成序号 + 1;
            生成航道 = (生成序号 - 1) % 3 + 1;
            生成y = 340 + 生成序号 * 40;
            control.create_clone_of("争流船");
        });
        埋伏序 = 埋伏序 + 1;
    }
    停靠中 = 0;
    if (停靠序 <= 5) {
        if (上次距离 < 停靠距离[停靠序] - 420 && 距离 >= 停靠距离[停靠序] - 420) {
            control.create_clone_of("停靠点");
        }
        if (距离 >= 停靠距离[停靠序] - 90 && 距离 <= 停靠距离[停靠序] + 60 && 停靠完成[停靠序] == 0) {
            停靠中 = 停靠序;
        }
        if (距离 > 停靠距离[停靠序] + 60) {
            停靠序 = 停靠序 + 1;
        }
    }
    if (停靠中 > 0 && 新动作 == 1) {
        停靠完成[停靠中] = 1;
        停靠类型 = 停靠种类[停靠中];
        if (停靠类型 == "shop") {
            状态 = "shop";
        } else {
            状态 = "yard";
        }
        event.broadcastandwait(清空场面);
        event.broadcast(刷新界面);
        stop("this script");
    }
    if (抉择序 <= 7 && 距离 >= 抉择距离[抉择序]) {
        距离 = 抉择距离[抉择序];
        航速 = 0;
        状态 = "choice";
        event.broadcastandwait(清空场面);
        event.broadcast(刷新界面);
        stop("this script");
    }
    if (距离 >= 30000 && 抉择序 > 7) {
        call["结束游戏 %n"](1);
    }
    if (距离 >= 30000 && 抉择序 <= 7) {
        距离 = 29999;
    }
});

@at(6156, 3774)
define("结束游戏 %n", (win) => {
    event.broadcastandwait(清空场面);
    有存档 = 0;
    if (win == 1) {
        call["判定结局"]();
        结算灯钱 = Math.floor(得分 / 40);
        if (难度 == "hard") {
            结算灯钱 = Math.floor(结算灯钱 * 1.5);
        }
        灯钱 = 灯钱 + 结算灯钱;
        状态 = "end";
        gandiParticles.playAt(0, 100, "example-firework");
    } else {
        状态 = "fail";
        结局 = "失败";
    }
    event.broadcast(刷新界面);
});

@at(7725, 3774)
define("判定结局", () => {
    帮 = 抉择记录[1];
    if (帮 == "tow") {
        帮 = "help";
    }
    给 = 抉择记录[3];
    if (给 == "share") {
        给 = "give";
    }
    路 = 抉择记录[4];
    if (路 == "middle") {
        路 = "safe";
    }
    结局 = "";
    if (抉择记录[6] == "talk" && 信 == 1 && 帮 == "help" && 抉择记录[7] == "high") {
        结局 = "oldfriend";
    } else if (抉择记录[4] == "mist" && 抉择记录[6] == "slip" && 抉择记录[7] == "quiet" && 抉择记录[1] == "pass") {
        结局 = "nightrun";
    } else if (抉择记录[3] == "give" && 抉择记录[7] == "beside" && (抉择记录[2] == "hide" || 抉择记录[2] == "warn")) {
        结局 = "splitlight";
    } else if (帮 == "help" && 给 == "give" && 路 == "safe") {
        结局 = "reunion";
    } else if (帮 == "help" && 给 == "give" && 路 == "mist") {
        结局 = "starfire";
    } else if (帮 == "help" && 给 == "keep" && 路 == "safe") {
        结局 = "fellow";
    } else if (帮 == "help" && 给 == "keep" && 路 == "mist") {
        结局 = "hard";
    } else if (帮 == "pass" && 给 == "give" && 路 == "safe") {
        结局 = "banklight";
    } else if (帮 == "pass" && 给 == "give" && 路 == "mist") {
        结局 = "lastlight";
    } else if (帮 == "pass" && 给 == "keep" && 路 == "safe") {
        结局 = "quietlamp";
    } else if (帮 == "pass" && 给 == "keep" && 路 == "mist") {
        结局 = "secret";
    }
    if (结局 == "") {
        临时 = 0;
        if (抉择记录[1] == "help") {
            临时 = 临时 + 2;
        } else if (抉择记录[1] == "tow") {
            临时 = 临时 + 1;
        }
        if (抉择记录[3] == "give") {
            临时 = 临时 + 2;
        } else if (抉择记录[3] == "share") {
            临时 = 临时 + 1;
        }
        if (抉择记录[4] == "safe") {
            临时 = 临时 + 2;
        } else if (抉择记录[4] == "middle") {
            临时 = 临时 + 1;
        }
        if (临时 >= 5) {
            结局 = "reunion";
        } else if (临时 >= 4) {
            结局 = "fellow";
        } else if (临时 >= 3) {
            结局 = "banklight";
        } else if (临时 <= 1) {
            结局 = "secret";
        } else {
            结局 = "quietlamp";
        }
    }
});

@at(1549, 4135)
define("做出抉择 %n", (n) => {
    抉择记录[抉择序] = 抉择键[(抉择序 - 1) * 3 + n];
    if (抉择序 == 4) {
        路线剩余 = 2200;
        if (n == 1) {
            路线速度 = 1.14;
            路线间距 = 0.88;
            路线争流 = 0.26;
        } else if (n == 2) {
            路线速度 = 0.9;
            路线间距 = 1.22;
            路线争流 = 0.16;
        } else {
            路线速度 = 1;
            路线间距 = 1.1;
            路线争流 = 0.1;
        }
    }
    if (抉择序 == 5 && n != 3) {
        信 = 1;
    }
    if (抉择序 == 3 && n == 1) {
        灯数 = 灯数 - 1;
        if (灯数 < 0) {
            灯数 = 0;
        }
    }
    if (抉择序 == 6 && n == 2) {
        生成序号 = 0;
        repeat(2, () => {
            生成航道 = random(1, 3);
            生成y = 300;
            control.create_clone_of("争流船");
        });
    }
    抉择序 = 抉择序 + 1;
    恢复 = 0;
    if (无敌 < 1.2) {
        无敌 = 1.2;
    }
    if (抉择记录[7] != "" && 距离 >= 27600) {
        call["结束游戏 %n"](1);
        stop("this script");
    }
    状态 = "play";
    event.broadcast(刷新界面);
});

@at(13010, 4703)
define("升级船 %n", (n) => {
    临时 = n + 1;
    if (船级 >= 临时) {
        stop("this script");
    }
    if (船级 != n) {
        stop("this script");
    }
    if (灯钱 < 船价[临时]) {
        stop("this script");
    }
    灯钱 = 灯钱 - 船价[临时];
    船级 = 临时;
    call["槽位数"]();
    gandiParticles.playAt(0, 0, "sparks");
});
