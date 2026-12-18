const 停靠序 = stage.variable("停靠序", 1);
const 状态 = stage.variable("状态", "menu");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(305, 64)
define("更新显示", () => {
    if (状态 == "shop" || 状态 == "yard") {
        looks.switchcostumeto(停靠序);
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});
