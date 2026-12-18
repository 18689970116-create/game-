const 状态 = stage.variable("状态", "menu");
const 节点计时 = stage.variable("节点计时", 0);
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
    if (状态 == "story" || 状态 == "play" && 节点计时 > 0) {
        looks.show();
    } else {
        looks.hide();
    }
});

@at(48, 416)
when.broadcastreceived(刷新界面, () => {
    call["更新显示"]();
});
