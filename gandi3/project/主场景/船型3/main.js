const 升级项 = stage.variable("升级项", 0);
const 状态 = stage.variable("状态", "menu");
const 刷新界面 = broadcast("刷新界面");
const 升级船 = broadcast("升级船");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(305, 64)
when.thisspriteclicked(() => {
    if (状态 == "yard") {
        升级项 = 3;
        event.broadcast(升级船);
    }
});

@at(809, 64)
define("更新显示", () => {
    if (状态 == "yard") {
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
