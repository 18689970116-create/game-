const 抉择序 = stage.variable("抉择序", 1);
const 抉择选项 = stage.variable("抉择选项", 0);
const 状态 = stage.variable("状态", "menu");
const 做出抉择 = broadcast("做出抉择");
const 刷新界面 = broadcast("刷新界面");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(566, 64)
define("更新显示", () => {
    if (状态 == "choice") {
        looks.switchcostumeto(`抉择${抉择序}`);
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(48, 366)
when.thisspriteclicked(() => {
    if (状态 == "choice") {
        抉择选项 = 3;
        event.broadcast(做出抉择);
    }
});

@at(48, 668)
when.broadcastreceived(刷新界面, () => {
    call["更新显示"]();
});
