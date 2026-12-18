const 剧情序 = stage.variable("剧情序", 1);
const 受伤序 = stage.variable("受伤序", 0);
const 无敌 = stage.variable("无敌", 0);
const 状态 = stage.variable("状态", "menu");
const 节点序 = stage.variable("节点序", 1);
const 节点计时 = stage.variable("节点计时", 0);
const 刷新界面 = broadcast("刷新界面");

@at(48, 64)
when.flagclicked(() => {
    while (true) {
        call["更新显示"]();
        wait(0.1);
    }
});

@at(429, 64)
define("更新显示", () => {
    if (状态 == "story") {
        looks.switchcostumeto(`STORY_OPEN-${剧情序}`);
        looks.show();
        looks.gotofrontback("front");
    } else if (状态 == "play" && 节点计时 > 0) {
        if (受伤序 > 0 && 无敌 > 1.2) {
            looks.switchcostumeto(`STORY_HIT-${受伤序}`);
        } else {
            looks.switchcostumeto(`STORY_NODES-${节点序 - 1}`);
        }
        looks.show();
        looks.gotofrontback("front");
    } else {
        looks.hide();
    }
});

@at(48, 366)
when.broadcastreceived(刷新界面, () => {
    call["更新显示"]();
});
