const 状态 = stage.variable("状态", "menu");
const 结局 = stage.variable("结局", "");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(305, 64)
define("更新显示", () => {
    if (状态 == "end" || 状态 == "fail") {
        looks.switchcostumeto(结局);
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});
