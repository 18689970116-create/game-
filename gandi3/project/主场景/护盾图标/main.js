const 护盾 = stage.variable("护盾", 0);
const 状态 = stage.variable("状态", "menu");
const 刷新界面 = broadcast("刷新界面");

@at(48, 64)
when.flagclicked(() => {
    call["更新显示"]();
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(429, 64)
define("更新显示", () => {
    if (护盾 == 1 && (状态 == "play" || 状态 == "pause")) {
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(48, 416)
when.broadcastreceived(刷新界面, () => {
    call["更新显示"]();
});
