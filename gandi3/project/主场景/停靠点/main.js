const 位移 = stage.variable("位移", 0);
const 停靠序 = stage.variable("停靠序", 1);
const 停靠种类 = stage.list("停靠种类", ["shop","yard","shop","yard","shop"]);
const 状态 = stage.variable("状态", "menu");
const 我的序 = sprite.variable("我的序", 1);
const 清空场面 = broadcast("清空场面");

@at(48, 64)
when.flagclicked(() => {
    looks.hide();
});

@at(413, 64)
control.start_as_clone(() => {
    我的序 = 停靠序;
    if (停靠种类[我的序] == "shop") {
        looks.switchcostumeto("灯市");
    } else {
        looks.switchcostumeto("船厂");
    }
    if (我的序 % 2 == 1) {
        motion.gotoxy(-150, 380);
    } else {
        motion.gotoxy(150, 380);
    }
    looks.show();
    while (true) {
        wait(0);
        if (状态 == "play") {
            motion.changeyby(-位移);
        }
        if (状态 == "menu" || motion.yposition() < -400) {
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
