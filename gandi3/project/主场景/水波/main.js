const dt = stage.variable("dt", 0.016);
const 状态 = stage.variable("状态", "menu");
const 生成序号 = stage.variable("生成序号", 0);
const 生成种类 = stage.variable("生成种类", "");
const 生成航道 = stage.variable("生成航道", 1);
const 船x = stage.variable("船x", 0);
const 车道x = stage.list("车道x", [-155,0,155]);
const 寿命 = sprite.variable("寿命", 1.5);
const 序 = sprite.variable("序", 1);
const 我的航道 = sprite.variable("我的航道", 1);
const 种类 = sprite.variable("种类", "水波");
const 清空场面 = broadcast("清空场面");

@at(48, 64)
when.flagclicked(() => {
    looks.hide();
});

@at(413, 64)
control.start_as_clone(() => {
    种类 = 生成种类;
    序 = 生成序号;
    我的航道 = 生成航道;
    寿命 = 1.6;
    looks.switchcostumeto(种类);
    motion.gotoxy(船x + (序 - 2) * 18, -160);
    if (种类 == "火花") {
        motion.gotoxy(船x, -170 - (序 - 4) * 16);
    }
    motion.pointindirection(0);
    looks.show();
    while (true) {
        wait(0);
        if (状态 == "play") {
            寿命 = 寿命 - dt;
            motion.changeyby(500 * dt);
            motion.setx(motion.xposition() + (车道x[我的航道] - motion.xposition()) * 8 * dt);
            if (sensing.touchingobject("争流船")) {
                寿命 = 0;
            }
        }
        if (寿命 <= 0 || motion.yposition() > 380 || 状态 == "menu") {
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
