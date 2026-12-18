const 有存档 = stage.variable("有存档", 0);
const 状态 = stage.variable("状态", "menu");
const 刷新界面 = broadcast("刷新界面");
const 读取航程 = broadcast("读取航程");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(305, 64)
define("更新显示", () => {
    if (状态 == "menu" && 有存档 == 1) {
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(885, 64)
when.thisspriteclicked(() => {
    event.broadcastandwait(读取航程);
    event.broadcast(刷新界面);
});
