const 位移 = stage.variable("位移", 0);
const 状态 = stage.variable("状态", "menu");
const 清空场面 = broadcast("清空场面");

@at(48, 64)
when.flagclicked(() => {
    looks.hide();
});

@at(413, 64)
control.start_as_clone(() => {
    looks.switchcostumeto(random(1, 3));
    if (random(1, 2) == 1) {
        motion.gotoxy(random(-450, -270), 350);
    } else {
        motion.gotoxy(random(270, 450), 350);
    }
    looks.show();
    while (true) {
        wait(0);
        if (状态 == "play") {
            motion.changeyby(-(位移 * 0.92));
        }
        if (状态 == "menu") {
            control.delete_this_clone();
        }
        if (motion.yposition() < -370) {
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
