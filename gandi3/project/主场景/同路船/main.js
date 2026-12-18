const dt = stage.variable("dt", 0.016);
const 位移 = stage.variable("位移", 0);
const 状态 = stage.variable("状态", "menu");
const 生成航道 = stage.variable("生成航道", 1);
const 船x = stage.variable("船x", 0);
const 车道x = stage.list("车道x", [-155,0,155]);
const 我的航道 = sprite.variable("我的航道", 1);
const 清空场面 = broadcast("清空场面");

@at(48, 64)
when.flagclicked(() => {
    looks.hide();
});

@at(413, 64)
control.start_as_clone(() => {
    我的航道 = 生成航道;
    motion.gotoxy(车道x[我的航道], 350);
    motion.pointindirection(180);
    looks.show();
    while (true) {
        wait(0);
        if (状态 == "play") {
            motion.changeyby(-(位移 * 0.55));
            if (Math.sqrt((motion.xposition() - 船x) ** 2 + (motion.yposition() + 200) ** 2) < 70) {
                if (motion.xposition() >= 船x) {
                    motion.changexby(140 * dt);
                } else {
                    motion.changexby(-140 * dt);
                }
                motion.changeyby(80 * dt);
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
