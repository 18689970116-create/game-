const 状态 = stage.variable("状态", "menu");
const 难度 = stage.variable("难度", "normal");
const 刷新界面 = broadcast("刷新界面");
const 开始游戏 = broadcast("开始游戏");

@at(48, 64)
when.flagclicked(() => {
    if (状态 == "menu") {
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(48, 449)
when.thisspriteclicked(() => {
    if (状态 == "menu") {
        难度 = "normal";
        event.broadcastandwait(开始游戏);
        状态 = "story";
        event.broadcast(刷新界面);
    }
});

@at(588, 449)
when.broadcastreceived(刷新界面, () => {
    if (状态 == "menu") {
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});
