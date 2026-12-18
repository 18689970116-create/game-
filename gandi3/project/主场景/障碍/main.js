const dt = stage.variable("dt", 0.016);
const 伤害值 = stage.variable("伤害值", 1);
const 位移 = stage.variable("位移", 0);
const 无敌 = stage.variable("无敌", 0);
const 状态 = stage.variable("状态", "menu");
const 生成种类 = stage.variable("生成种类", "");
const 生成航道 = stage.variable("生成航道", 1);
const 船x = stage.variable("船x", 0);
const 车道x = stage.list("车道x", [-155,0,155]);
const 已撞 = sprite.variable("已撞", 0);
const 漂移 = sprite.variable("漂移", 0);
const 种类 = sprite.variable("种类", "礁石");
const 受伤 = broadcast("受伤");
const 清空场面 = broadcast("清空场面");

@at(48, 64)
when.flagclicked(() => {
    looks.hide();
});

@at(413, 64)
control.start_as_clone(() => {
    种类 = 生成种类;
    已撞 = 0;
    漂移 = 1;
    if (random(1, 2) == 1) {
        漂移 = -1;
    }
    looks.switchcostumeto(种类);
    motion.gotoxy(车道x[生成航道], 380);
    looks.show();
    while (true) {
        wait(0);
        if (状态 == "play") {
            motion.changeyby(-位移);
            if (种类 == "浮木") {
                motion.changexby(漂移 * 40 * dt);
                if (motion.xposition() < -190 || motion.xposition() > 190) {
                    漂移 = -漂移;
                }
            }
            if (种类 == "漩涡") {
                motion.turnright(60 * dt);
            }
            if (已撞 == 0 && 无敌 <= 0 && Math.abs(motion.xposition() - 船x) < 46 && Math.abs(motion.yposition() + 200) < 52) {
                已撞 = 1;
                伤害值 = 1;
                event.broadcast(受伤);
                gandiParticles.playAt(motion.xposition(), motion.yposition(), "impact");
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
