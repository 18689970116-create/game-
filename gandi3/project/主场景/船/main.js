const dt = stage.variable("dt", 0.016);
const 无敌 = stage.variable("无敌", 0);
const 时间 = stage.variable("时间", 0);
const 状态 = stage.variable("状态", "menu");
const 航道 = stage.variable("航道", 2);
const 船x = stage.variable("船x", 0);
const 船名 = stage.list("船名", ["一叶扁舟","双桨乌篷","三舱灯舫","画舫珍舟","团圆宝舟"]);
const 船级 = stage.variable("船级", 0);
const 车道x = stage.list("车道x", [-155,0,155]);
const 闪 = sprite.variable("闪", 0);

@at(48, 64)
when.flagclicked(() => {
    looks.switchcostumeto("一叶扁舟");
    motion.gotoxy(0, -200);
    looks.show();
    while (true) {
        wait(0);
        if (状态 == "menu" || 状态 == "story") {
            looks.hide();
        } else {
            looks.show();
            looks.switchcostumeto(船名[船级 + 1]);
            船x = 船x + (车道x[航道] - 船x) * (1 - 2.71828 ** (-14 * dt));
            motion.gotoxy(船x, -200 + sin(时间 * 180) * 3);
            motion.pointindirection(90 + (车道x[航道] - 船x) * 0.15);
            if (无敌 > 0) {
                闪 = 闪 + 1;
                if (闪 % 6 < 3) {
                    looks.seteffectto("ghost", 60);
                } else {
                    looks.seteffectto("ghost", 0);
                }
            } else {
                looks.seteffectto("ghost", 0);
            }
        }
    }
});
