const i = stage.variable("i", 0);
const 心 = stage.variable("心", 3);
const 最大心 = stage.variable("最大心", 3);
const 状态 = stage.variable("状态", "menu");
const 心号 = sprite.variable("心号", 1);
const 我的号 = sprite.variable("我的号", 1);

@at(48, 64)
when.flagclicked(() => {
    looks.hide();
    for (let i = 1; i <= 5; i++) {
        心号 = i;
        control.create_clone_of("_myself_");
    }
});

@at(525, 64)
control.start_as_clone(() => {
    我的号 = 心号;
    while (true) {
        if ((状态 == "play" || 状态 == "pause") && 我的号 <= 最大心) {
            motion.gotoxy(-440 + (我的号 - 1) * 42, 290);
            if (我的号 <= 心) {
                looks.switchcostumeto("满");
            } else {
                looks.switchcostumeto("空");
            }
            looks.show();
            looks.gotofrontback("front");
        } else {
            looks.hide();
        }
        wait(0.05);
    }
});
