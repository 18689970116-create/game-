const 状态 = stage.variable("状态", "menu");
const 刷新界面 = broadcast("刷新界面");

@at(48, 64)
when.flagclicked(() => {
    call["更新显示"]();
});

@at(429, 64)
define("更新显示", () => {
    if (状态 == "menu") {
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(48, 233)
when.broadcastreceived(刷新界面, () => {
    call["更新显示"]();
});
