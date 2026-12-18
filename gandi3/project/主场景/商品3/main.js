const 状态 = stage.variable("状态", "menu");
const 购买项 = stage.variable("购买项", 0);
const 刷新界面 = broadcast("刷新界面");
const 购买 = broadcast("购买");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(305, 64)
when.thisspriteclicked(() => {
    if (状态 == "shop") {
        购买项 = 3;
        event.broadcast(购买);
    }
});

@at(809, 64)
define("更新显示", () => {
    if (状态 == "shop") {
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(305, 366)
when.broadcastreceived(刷新界面, () => {
    call["更新显示"]();
});
