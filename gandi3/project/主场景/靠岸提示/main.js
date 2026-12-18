const 停靠中 = stage.variable("停靠中", 0);
const 状态 = stage.variable("状态", "menu");
const 靠岸 = broadcast("靠岸");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(305, 64)
define("更新显示", () => {
    if (状态 == "play" && 停靠中 > 0) {
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(48, 546)
when.thisspriteclicked(() => {
    event.broadcast(靠岸);
});
