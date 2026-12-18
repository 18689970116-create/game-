const dt = stage.variable("dt", 0.016);
const 临时 = stage.variable("临时", 0);
const 位移 = stage.variable("位移", 0);
const 引灯 = stage.variable("引灯", 0);
const 护盾 = stage.variable("护盾", 0);
const 灯分 = stage.variable("灯分", 0);
const 灯数 = stage.variable("灯数", 0);
const 灯钱 = stage.variable("灯钱", 0);
const 状态 = stage.variable("状态", "menu");
const 生成x = stage.variable("生成x", 0);
const 生成序号 = stage.variable("生成序号", 0);
const 生成种类 = stage.variable("生成种类", "");
const 缓流 = stage.variable("缓流", 0);
const 船x = stage.variable("船x", 0);
const 连击 = stage.variable("连击", 0);
const 连击时间 = stage.variable("连击时间", 0);
const 已收 = sprite.variable("已收", 0);
const 种类 = sprite.variable("种类", "河灯");
const 编号 = sprite.variable("编号", 0);
const 起点y = sprite.variable("起点y", 300);
const 清空场面 = broadcast("清空场面");

@at(48, 64)
when.flagclicked(() => {
    looks.hide();
});

@at(413, 64)
control.start_as_clone(() => {
    种类 = 生成种类;
    已收 = 0;
    编号 = 生成序号;
    looks.switchcostumeto(种类);
    起点y = 330;
    if (种类 == "河灯" || 种类 == "金灯笼") {
        起点y = 330 + 编号 % 4 * 55;
    }
    motion.gotoxy(生成x, 起点y);
    looks.show();
    while (true) {
        wait(0);
        if (状态 == "play") {
            motion.changeyby(-位移);
            if (引灯 > 0 && (种类 == "河灯" || 种类 == "金灯笼")) {
                临时 = Math.sqrt((船x - motion.xposition()) ** 2 + (-200 - motion.yposition()) ** 2);
                if (临时 < 230 && 临时 > 1) {
                    motion.changexby((船x - motion.xposition()) / 临时 * 420 * dt);
                    motion.changeyby((-200 - motion.yposition()) / 临时 * 420 * dt);
                }
            }
            if (已收 == 0 && Math.sqrt((船x - motion.xposition()) ** 2 + (-216 - motion.yposition()) ** 2) < 42) {
                已收 = 1;
                if (种类 == "河灯") {
                    连击 = 连击 + 1;
                    连击时间 = 2.5;
                    灯数 = 灯数 + 1;
                    灯分 = 灯分 + 10 * (连击 < 10 ? 连击 : 10);
                } else if (种类 == "金灯笼") {
                    连击 = 连击 + 1;
                    连击时间 = 2.5;
                    灯数 = 灯数 + 1;
                    灯分 = 灯分 + 50 * (连击 < 10 ? 连击 : 10);
                    if (random(1, 100) <= 35) {
                        灯钱 = 灯钱 + 1;
                    }
                } else if (种类 == "月华珠") {
                    if (缓流 < 5) {
                        缓流 = 5;
                    }
                } else if (种类 == "莲心") {
                    if (引灯 < 7) {
                        引灯 = 7;
                    }
                } else if (种类 == "玉盾") {
                    if (护盾 == 1) {
                        灯分 = 灯分 + 30;
                    } else {
                        护盾 = 1;
                    }
                }
                gandiParticles.playAt(motion.xposition(), motion.yposition(), "sparks");
                control.delete_this_clone();
            }
        }
        if (状态 == "menu") {
            control.delete_this_clone();
        }
        if (motion.yposition() < -380) {
            control.delete_this_clone();
        }
    }
});

@at(48, 233)
when.broadcastreceived(清空场面, () => {
    if (control.isclone()) {
        control.delete_this_clone();
    }
});
