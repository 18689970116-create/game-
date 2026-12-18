const 伤害值 = stage.variable("伤害值", 1);
const 位移 = stage.variable("位移", 0);
const 击退 = stage.variable("击退", 0);
const 护盾 = stage.variable("护盾", 0);
const 无敌 = stage.variable("无敌", 0);
const 河段 = stage.variable("河段", 1);
const 灯钱 = stage.variable("灯钱", 0);
const 状态 = stage.variable("状态", "menu");
const 生成y = stage.variable("生成y", 0);
const 生成航道 = stage.variable("生成航道", 1);
const 船x = stage.variable("船x", 0);
const 车道x = stage.list("车道x", [-155,0,155]);
const 难度 = stage.variable("难度", "normal");
const 我的航道 = sprite.variable("我的航道", 1);
const 接触 = sprite.variable("接触", 0);
const 撞过 = sprite.variable("撞过", 0);
const 血 = sprite.variable("血", 2);
const 距 = sprite.variable("距", 0);
const 受伤 = broadcast("受伤");
const 清空场面 = broadcast("清空场面");

@at(48, 64)
when.flagclicked(() => {
    looks.hide();
});

@at(413, 64)
control.start_as_clone(() => {
    血 = 2;
    撞过 = 0;
    我的航道 = 生成航道;
    motion.gotoxy(车道x[我的航道], 生成y);
    motion.pointindirection(180);
    looks.show();
    while (true) {
        wait(0);
        if (状态 == "play") {
            motion.changeyby(-(位移 * 0.72));
            motion.setx(motion.xposition() + (车道x[我的航道] - motion.xposition()) * 0.1);
            距 = Math.sqrt((motion.xposition() - 船x) ** 2 + (motion.yposition() + 200) ** 2);
            if (撞过 == 1 && 无敌 <= 0 && 距 > 95) {
                撞过 = 0;
            }
            if (sensing.touchingobject("水波") && 接触 == 0) {
                接触 = 1;
                血 = 血 - 1;
                灯钱 = 灯钱 + 2;
                gandiParticles.playAt(motion.xposition(), motion.yposition(), "sparks");
                if (血 <= 0) {
                    击退 = 击退 + 1;
                    gandiParticles.playAt(motion.xposition(), motion.yposition(), "explosion");
                    control.delete_this_clone();
                }
            }
            if (!sensing.touchingobject("水波")) {
                接触 = 0;
            }
            if (距 < 70 && 撞过 == 0 && 无敌 <= 0) {
                撞过 = 1;
                if (护盾 == 1) {
                    护盾 = 0;
                    无敌 = 1;
                    gandiParticles.playAt(船x, -200, "impact");
                } else {
                    伤害值 = 1;
                    if (难度 == "hard" && 河段 >= 6) {
                        伤害值 = 2;
                    }
                    event.broadcast(受伤);
                }
                motion.changeyby(90);
            }
        }
        if (状态 == "menu") {
            control.delete_this_clone();
        }
        if (motion.yposition() < -400) {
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
