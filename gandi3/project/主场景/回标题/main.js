const 状态 = stage.variable("状态", "menu");
const 刷新界面 = broadcast("刷新界面");
const 清空场面 = broadcast("清空场面");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(428, 64)
define("更新显示", () => {
    if (状态 == "end" || 状态 == "fail") {
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(48, 366)
when.thisspriteclicked(() => {
    状态 = "menu";
    event.broadcastandwait(清空场面);
    event.broadcast(刷新界面);
});
