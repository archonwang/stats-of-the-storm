# 风暴英雄回放数据参考
> 简体中文 | [English](../hots-replay-data.md)

本文档尽我所能详细记录了《风暴英雄》（Heroes of the Storm）回放文件中每一处有用数据的位置与类型。若你发现任何错误，请告知我。— Falindrith

## 通用元素
在本文档中，末尾带 `[]` 的字段表示该元素是一个数组，而任何写在 `[]` 之后的字段名（例如 `m_playerList[].m_toon`）都假定存在于数组的所有元素上。

### 容器（Containers）
大多数位置都会先引用一个容器对象（例如 `header`）。这些对象是解析器（parser）提供的可用对象。无论你选择哪种解析器，都应该能够指定提取这些容器。本文档假定你使用的是 [heroprotocol.js](https://github.com/nydus/heroprotocol) 解析器。

### 从游戏循环换算游戏时间
游戏中几乎所有事件时间都是以游戏循环（game loop）为单位存储的。
游戏循环每秒运行 16 次，可以用 `loops / 16` 换算为秒。
注意，由于游戏内时钟正好有 610 帧的负时间偏移，这样算出的值并不会与游戏内显示的已进行时间一致。要得到任一事件的实际游戏内时间，可使用类似下面的函数：
```javascript
function loopsToGameSeconds(loops) {
    return (loops - 610) / 16;
}
```

### fixedData
存放在 `m_fixedData` 字段中的数据是定点数（fixed precision）整数。除以 4096 即可得到实际值。

### 保留的 Tracker PlayerID
`trackerevents` 中的事件通常都与一个 PlayerID 关联。这些通常就是游戏中由人类控制的玩家，但系统把 PlayerID 11 和 12 保留作内部使用。
PlayerID 11 是蓝色方的 AI 玩家，负责管理小兵、建筑以及与蓝色方关联的任何非玩家控制的单位。同样，PlayerID 12 是红色方的 AI 玩家。

人类玩家绝不应该被分配到这些 ID。如果你的对局中有观战者，他们可能会拥有 13 及以上的 ID，但不会与保留 ID 冲突。

### 那么任务（Quest）层数在哪里？
肯定不在回放里。不知为何，任务的状态与任务完成情况都没有存储在回放中。某些单位可能会有与之关联的 `Upgrade` Tracker 事件，但使用得非常不一致。所以在暴雪把这些事件加入回放之前，重建任务层数的唯一方法就是根据 GameEvents 中的输入事件模拟整场游戏并跟踪结果。

### 追踪单位位置
有些事件带有位置数据。你可以借此追踪事件发生时某个单位所在的位置。更多细节请参考 [barrett777 的解析器](https://github.com/barrett777/Heroes.ReplayParser/blob/1c7815245c9e7691ed30ef8f15d856e803f2788c/Heroes.ReplayParser/Unit.cs#L599)。

## 对局基础信息

### 版本
位置：`header.m_version`

值：对象
```
{
    "m_baseBuild": [int],
    "m_minor": [int],
    "m_revision": [int],
    "m_flags": [int],
    "m_major": [int],
    "m_build": [int]
}
```

重建游戏版本：`m_major.m_minor.m_revision`

### 已进行时间
位置：`header.m_elapsedGameLoops`

值：以已进行的游戏循环数表示的总时间。**这不是实际的对局时长。**
要正确判断对局时长，你需要追踪某一方的核心何时被摧毁。

### 地图
位置：`details.m_title`

值：_本地化_ 后的地图名称。

### 日期
位置：`details.m_timeUTC`

值：以 _Windows File Time 格式_ 表示的日期。这由于多种原因非常不可思议，但简而言之（tl;dr）
可以用下面的 javascript 函数进行转换：
```javascript
function winFileTimeToDate(filetime) {
  return new Date(filetime / 10000 - 11644473600000);
}
```

### 模式
位置：`initdata.m_syncLobbyState.m_gameDescription.m_gameOptions.m_ammId`

值：一个整数。
```json
{
  "50021": "Versus AI",
  "50041": "Practice",
  "50001": "Quick Match",
  "50031": "Brawl",
  "50051": "Unranked Draft",
  "50061": "Hero League",
  "50071": "Team League",
  "-1": "Custom"
}
```

## 玩家
玩家数据散落在回放文件的各处，并且有各种不同的 ID 用于标明谁在何时做了什么。

### 玩家 ID
回放文件使用了多种玩家 ID，而且它们往往彼此并不匹配。

#### Toon
位置：`details.m_playerList[].m_toon`

值：对象
```
{
    "m_id": [int],
    "m_realm": [typically the number 1],
    "m_region": [one of: 1 (NA), 2 (EU), 3 (Asia?), 98 (PTR or Tournament Realm)],
    "m_programId": "Hero"
}
```

构建 ToonHandle：`m_region + '-' + m_programId + '-' + m_realm + '-' + m_id`

Toon 对象可用于生成玩家的 ToonHandle。
ToonHandle 是按玩家、按区域分配的唯一标识符。这意味着同一名玩家在不同区域（realm）上会有不同的 toon ID。ToonHandle 应当作为你在内部追踪玩家的方式，
因为它对每名玩家都是不可变的。ToonHandle **不能**用于在 `trackerevents` 或回放文件中的几乎任何其他地方识别玩家。
你需要使用 Tracker ID 或其他 ID，详见下文。

#### Tracker PlayerID
位置：`trackerevents` 中事件 ID 为 `10`（stat）且事件名为 `PlayerInit` 的事件

解析 `trackerevents` 时，任何引用 `PlayerID` 的事件使用的都是
`PlayerInit` 事件中包含的值。这些事件的相关数据：

* ToonHandle：`event.m_stringData[1].m_value`
* Tracker PlayerID：`event.m_intData[0].m_value`
* 队伍：`event.m_intData[1].m_value` - 重要：这不是从零开始索引的。队伍会是 1（蓝）或 2（红）
* 控制者：`event.m_stringData[0].m_value` - 如果值为 "Computer"，则是 AI

#### Working Set Slot ID
位置：`details.m_playerList[].m_workingSetSlotId`

值：Int

据我所知，这只在 `trackerevents` 中用于确定选人顺序。在其他任何地方使用
此 ID 都会导致错误，玩家无法被映射回正确的 ToonHandle。
详见选人（Draft）一节。

#### Lobby ID
位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_userId`

值：int

`gameevents` 和 `messageevents` 用它来判断玩家执行的操作与发送的消息。
ToonHandle 可通过 `initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_toonHandle` 在此数组中访问。

### 名称
位置：`details.m_playerList[].m_name`

值：字符串

### 英雄
位置：`details.m_playerList[].m_hero`

值：_本地化_ 后的英雄名称。

注意：对于卢西奥（Lucio），名称中实际上包含 u 上的重音符，所以请确保你的英雄键设置正确，否则识别这一个英雄时会出问题。

### 禁言惩罚
位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_hasSilencePenalty`

值：bool

### 语音禁言惩罚
位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_hasVoiceSilencePenalty`

值：bool。

在 62424 版本之前可能不存在。

### 外观（Cosmetics）
包含在 lobby state 的槽位中。

#### 皮肤
位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_skin`

值：字符串。内部皮肤 ID。

#### 播报员
位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_announcerPack`

值：字符串。内部播报员 ID。

#### 坐骑
位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_mount`

值：字符串。内部坐骑 ID。

#### 喷漆
位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_spray`

值：bool

#### 是否为暴雪员工

位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_isBlizzardStaff`

值：bool

#### 是否有生效的经验加成

位置：`initdata.m_syncLobbyState.m_lobbyState.m_slots[].m_hasActiveBoost`

值：bool
自 2.40 起

### 天赋
见 `EndOfGameTalentChoices` Tracker 事件。

## 选人（Draft）
从《风暴英雄》2.0 起，选人数据是一致的，但 2.0 之前有些不可靠

### 禁用（Bans）
位置：`attributeevents.scopes["16"]`

值：包含若干含义隐晦的键的对象。

相关数据：

* `attributeevents.scopes["16"]["4023"][0].value` - 蓝色方 Ban 1
* `attributeevents.scopes["16"]["4025"][0].value` - 蓝色方 Ban 2
* `attributeevents.scopes["16"]["4028"][0].value` - 红色方 Ban 1
* `attributeevents.scopes["16"]["4030"][0].value` - 红色方 Ban 2
* `attributeevents.scopes["16"]["4043"][0].value` - 蓝色方 Ban 3
* `attributeevents.scopes["16"]["4045"][0].value` - 红色方 Ban 3

这些对象各自返回一个英雄 Attribute 值（通常是英雄内部名称的前 4 个字母，它一般
与显示名称并不对应）。建议使用 heroes-talents 来解析这些名称。
注意，在 attribute 事件中，`scopes` 是一个对象，但其中的数字键是一个长度为 1、内含一个对象的数组。

备用位置：`trackerevents` 中 `_event` 值为 `NNet.Replay.Tracker.SHeroBannedEvent` 的事件。该事件
在 `event._m_hero` 中包含被禁用的英雄，在 `event.m_controllingTeam` 中包含禁用它的队伍。蓝色方为 1，红色方为 2。
`m_hero` 包含英雄的 _内部_ 名称（例如 `Brightwing` 对应 `FaerieDragon`）。

### 选择（Picks）
位置：`trackerevents` 中 `_event` 值为 `NNet.Replay.Tracker.SHeroPickedEvent` 的事件

值：对象。

相关数据：

* `event.m_controllingPlayer` - 这映射到玩家的 Working Set Slot ID。使用其他任何 ID 都可能导致选人数据不正确。
* `event.m_hero` - 内部英雄名称。如果你已把 Working Set Slot ID 映射到 ToonHandle，就能轻松解析出显示的英雄名称。

### 属性英雄名（Atrribute Hero Name）
回放中的许多地方会使用本地化英雄名与内部英雄 ID。为解决由此带来的问题，
可使用位于 `attributeevents` 中的 attribute ID。

位置：`attributeevents.scopes[{Player Tracker ID}]["4002"][0].value`

使用 heroes-talents 仓库的数据把 attribute id 解析为英雄名称。

### 英雄等级
位置：`attributeevents.scopes[]["4008"][0].value`

《风暴英雄》2.0 之后暴雪从未更新过这个字段，所以我们目前只能卡在英雄等级 20。

### 其他属性
更多属性值列表见 [barrett777/Heroes.ReplayParser](https://github.com/barrett777/Heroes.ReplayParser/blob/master/Heroes.ReplayParser/MPQFiles/ReplayAttributeEvents.cs#L313)。

## Tracker 事件
Tracker 事件存储在 `trackerevents` 数组中。这是一个很长的、由单个事件对象组成的数组。
每个 tracker 对象都必须包含以下字段：
```
{
    "_event": [string],
    "_eventid": [int],
    "_gameloop": [int]
}
```
事件还会有额外字段，具体取决于 `_eventid` 字段的值。`_event` 字符串
是 `_eventid` 的文本版本，所以直接用 `_eventid` 来对事件做 case 判断可能更快。
本节中，事件对象将被称为 `event`。

许多地图都有 Tracker 事件来记录哪一方赢了机制，但也有一些值得注意的例外。
缺少机制检测方式、或检测方式复杂的地图：

* 黑心湾（Blackheart's Bay） - 其他解析器引用了一个 `GhostShipCaptured` 事件，但我在自己的文件里从未见过该
  事件。所以目前我不知道如何判断某支队伍何时上交了足够数量的金币。
* 布莱克西斯禁区（Braxis Holdout） - 没有虫群波次生成时的 Tracker 事件，但有办法确定
  它何时生成，以及双方各自的强度。这是一种复杂的方法，详见[单独的一节](#braxisWaveDetection)。
* 弹头枢纽站（Warhead Junction） - 据我所知，核弹的生成时间没有被追踪。不过可以追踪
  核弹何时被投放，以及施法是否被打断。详见[这一节](#warheadNukes)。
* 沃斯卡娅铸造厂（Volskaya Foundry） - 我认为控制点的分数没有被保存。不过你可以检测特里格拉夫（Triglav）何时生成
  以及哪支队伍控制它。详见[这一节](#volskayaTriglav)。
* 花村（Hanamura Version 1） - 我没能找到这张地图的任何机制数据，但它也已经
  不在游戏里了，所以我没有太深入地去查。

**Tracker 事件列表**

感兴趣的事件都链接到了对应的章节

| _eventID | 名称 | 备注 |
| -- | ---- | ----- |
| 1 | [单位出生](#tracker1) | |
| 2 | [单位死亡](#tracker2) | |
| 3 | [单位归属变更](#tracker3) | 
| 4 | Unit Type Change | |
| 5 | Upgrade | 我猜某些英雄在完成任务时会收到此事件？在我看来，它应该在任务的一部分或整个任务完成时都触发，但实际并没有。暴雪求你了。 |
| 6 | Unit Init | |
| 7 | Unit Done | |
| 8 | Unit Positions | [heroprotocol](https://github.com/Blizzard/heroprotocol) 仓库中有关于此事件的更多信息。 |
| 9 | Player Setup | 这与 `Stat` 的 `PlayerInit` 事件不同，我的解析器没有使用它 |
| 10 | [Stat](#tracker10) | 大多数有意思的数据都存储在这些事件中 |
| 11 | [Score](#tracker11) | |
| 12 | Unit Revived | |
| 13 | [英雄禁用](#tracker13) | |
| 14 | [英雄选择](#tracker14) | |
| 15 | Hero Swapped | 表示发生了一次交换。其实不太需要，因为无论是否交换，`HeroPicked` 都带有正确的关联英雄 |


### <a name="tracker1"></a> 单位出生（Unit Born） (Nnet.Replay.Tracker.SUnitBornEvent), _eventid = 1
单位生成时出现。这些事件的基本信息都相同。

内容：

* 生成时的游戏循环：`event._gameloop`
* 单位类型名：`event.m_unitTypeName`
* 单位 Tag 索引：`event.m_unitTagIndex`
* 单位回收 Tag：`event.m_unitTagRecycle` - 回收 tag 与单位 tag 一起可用于
唯一标识一个单位。可以用像 `m_unitTagIndex-m_unitTagRecycle` 这样简单的东西来标识单位。
这些 tag 是唯一用于判断哪些单位已经死亡的信息，所以如果需要后续使用，请在本事件中保存它们。
* 维护玩家 ID：`event.m_upkeepPlayerId` - 这也是一个 tracker ID。如果它是 `11`，则该单位
属于蓝色方。如果它是 `12`，则属于红色方。如果是其他值，它应当对应
某个玩家的 tracker ID。
* X 坐标：`event.m_x`
* Y 坐标：`event.m_y`

#### 有用的单位类型名
下面的列表并不穷尽，但应该包含了大多数我们关心的单位。

**通用单位**

| 单位类型 ID | 备注 |
| ------------ | ----- |
| `KingsCore` | 核心 |
| `VanndarStormpike` | 奥特兰克山隘的蓝色方核心 |
| `DrekThar` | 奥特兰克山隘的红色方核心 |
| `FootmanMinion` | 近战小兵 |
| `RangedMinion` | |
| `WizardMinion` | 会掉落恢复之球的那一种 |
| `RegenGlobe` | |
| `RegenGlobeNeutral` | 这些是紫色的那些。 |
| `UnderworldSummonedBoss` | 鬼矿的魔像。这不是圣坛里的那个单独 Boss，而是为每支队伍生成的魔像。 |
| `RavenLordTribute` | 诅咒谷的贡品 |
| `DragonShireShrineSun` | 太阳圣坛。可追踪由哪支队伍控制。见[圣坛控制](#beacons)。 |
| `DragonShireShrineMoon` | 月亮圣坛。可追踪由哪支队伍控制。见[圣坛控制](#beacons) |
| `VehiclePlantHorror` | 恐魔（Garden Terror） |
| `VehicleDragon` | 龙骑士 |
| `SoulEater` | 织网者 |
| `VolskayaVehicle` | 特里格拉夫保护者 |
| `NukeTargetMinimapIconUnit` | 这似乎是在引导核弹时出现的瞄准圈。详见[弹头枢纽站](#warheadNukes) |
| `ZergHiveControlBeacon` | 布莱克西斯的一个控制点。可追踪由哪支队伍控制。见[圣坛控制](#beacons)。 |
| `ZergPathDummy` | 虫群波次生成时，该单位会出现在单位出生事件中 |
| `BossDuelLanerHeaven` | 天堂不朽者 |
| `BossDuelLanerHell` | 地狱不朽者 |
| `WarheadSingle` | 标准弹头生成 |
| `WarheadDropped` | 玩家死亡后掉落的弹头。 |
| `HealingPulsePickup` | 部分较新地图上的治疗脉冲道具 |
| `TurretPickup` | 部分较新地图上的炮塔道具 |
| `Payload_Neutral` | 中立运载目标单位（花村寺）。可追踪单位归属来判断谁在运载目标上。 |

**雇佣兵**

此处列出的单位是在兵线上生成的单位。在营地生成的中立单位类型则是
不同的单位。请保存 tag ID，以便与死亡事件匹配，从而找出它们存活了多久。

| 单位类型 ID | 备注 |
| ------------ | ----- |
| `TerranHellbat` | 地狱蝠雇佣兵营地（也是奥特兰克山隘的攻城营地） |
| `TerranArchangelLaner` | 布莱克西斯 Boss |
| `TerranGoliath` | 歌利亚雇佣兵营地
| `SlimeBossLaner` | 弹头枢纽站 Boss |
| `JungleGraveGolemLaner` | 诅咒谷/天空殿/蜘蛛墓/奥特兰克 Boss |
| `MercLanerSiegeGiant` | 攻城营地 |
| `MercGoblicSapperLaner` | 地精爆破手 |
| `MercSiegeTrooperLaner` | 斗士营地，在部分地图上 |
| `MercSummonerLaner` | 召唤营地 |
| `MercSummonerLanerMinionDummy` | 召唤营地的召唤物，数量很多 |
| `MercLanerRangedOgre` | 斗士营地单位（我想是吧？） |
| `MercLanerMeleeOgre` | 斗士营地单位 |
| `MercLanerMeleeKnight` | 骑士营地单位 |
| `MercLanerRangedMage` | 骑士营地法师单位 |
| `MercLanerSentinel` | 哨兵（花村寺攻城营地） |

**建筑**

| 单位类型 ID | 备注 |
| ------------ | ----- |
| `TownTownHallL2` | 堡垒（L2） |
| `TownMoonwellL2` | 堡垒之井（L2） |
| `TownCannonTowerL2` | 堡垒塔（L2） |
| `TownTownHallL3` | 要塞（L3） |
| `TownMoonwellL3` | 要塞之井（L3） |
| `TownCannonTowerL3` | 要塞塔（L3） |

**布莱克西斯单位**

| 单位类型 ID | 备注 |
| ------------ | ----- |
| `ZergZergling` | 跳虫 | 
| `ZergBaneling` | 爆虫 |
| `ZergHydralisk` | 刺蛇 |
| `ZergGuardian` | 守护者 | 
| `ZergUltralisk` | 雷兽 |

#### 小兵经验表
就直接把代码里的小兵经验数组抄过来。
蜘蛛女王的墓穴除了投石车之外，其他所有单位显然都有不同的经验表。
在 30 分钟时达到上限。
小兵在单位出生时（而不是死亡时）被赋予经验值，所以你不能把小兵攒起来拿额外经验。

```javascript
const MinionXP = {
  FootmanMinion:  [70, 71, 72, 73, 74, 76, 77, 78, 79, 80, 82, 83, 84, 85, 86, 88, 89, 90, 91, 92, 94, 95, 96, 97, 98, 100, 101, 102, 103, 104, 106],
  WizardMinion:   [62, 64, 66, 67, 69, 71, 73, 75, 76, 78, 80, 82, 84, 85, 87, 89, 91, 93, 94, 96, 98, 100, 102, 103, 105, 107, 109, 111, 112, 114, 116],
  RangedMinion:   [60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88, 90, 92, 94, 96, 98, 100, 102, 104, 106, 108, 110, 112, 114, 116, 118, 120],
  CatapultMinion: [1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 29, 30, 31, 32, 33, 35, 36, 37]
};

const TombMinionXP = {
  FootmanMinion: [55, 56, 57, 58, 59, 61, 62, 63, 64, 65, 67, 68, 69, 70, 71, 73, 74, 75, 76, 77 ,79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 90, 92],
  WizardMinion:  [51, 53, 55, 56, 58, 60, 62, 64, 65, 67, 69, 71, 73, 74, 76, 78, 80, 82, 83, 85, 87, 89, 91, 92, 94, 96, 98, 100, 101, 103, 105],
  RangedMinion:  [51, 53, 55, 57, 59, 61, 63, 65, 67, 69, 71, 73, 75, 77, 79, 81, 83, 85, 87, 89, 91, 93, 95, 97, 99, 101, 103, 105, 107, 109, 111],
  CatapultMinion: [1, 2, 3, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 29, 30, 31, 32, 33, 35, 36, 37]
};
```

### <a name="tracker2"></a> 单位死亡（Unit Died） (NNet.Replay.Tracker.SUnitDiedEvent), _eventid = 2
单位死亡时触发。这包括建筑，建筑不过就是不会移动的单位。

内容：

* 死亡时的游戏循环：`event._gameloop`
* 单位 Tag 索引：`event.m_unitTagIndex`
* 单位回收 Tag：`event.m_unitTagRecycle` - 回收 tag 与单位 tag 一起可用于
唯一标识一个单位。可以用像 `m_unitTagIndex-m_unitTagRecycle` 这样简单的东西来标识单位。
这些 tag 是死亡事件中唯一出现的信息，所以希望你之前已经保存过它们了。
* 击杀者 Tracker ID：`event.m_killerPlayerId` - 击杀该单位的玩家的 Tracker ID。
它可能是 `null`，这种情况会在布莱克西斯非常特定的情形下出现。

### <a name="tracker3"></a> 单位归属变更（Unit Owner Change） (NNet.Replay.Tracker.SUnitOwnerChangeEvent), _eventid = 3
当某个单位被另一个玩家控制时触发。通常用于
载具（龙骑士、恐魔、保护者等）。

内容：

* 事件游戏循环：`event._gameloop`
* 控制玩家：`even.m_controlPlayerId` - 如果该值为 0，表示没有玩家控制
该单位。玩家 11 是蓝色方，玩家 12 是红色方。否则它就是 Tracker Player ID。
* 单位 Tag 索引：`event.m_unitTagIndex`
* 单位回收 Tag：`event.m_unitTagRecycle` - 回收 tag 与单位 tag 一起可用于
唯一标识一个单位。可以用像 `m_unitTagIndex-m_unitTagRecycle` 这样简单的东西来标识单位。
这些 tag 是死亡事件中唯一出现的信息，所以希望你之前已经保存过它们了。

此事件可用于判断谁控制着某个载具（恐魔、龙骑士），或者布莱克西斯/巨龙镇上的
圣坛/信标。更多细节见[圣坛控制](#beacon)。

### <a name="tracker10"></a> Stat 事件（Stat Events） (NNet.Replay.Tracker.SStatGameEvent), _eventid 10
Stat 事件都带有一个额外的 `m_eventName` 参数，用于决定它们包含什么数据。
下面列出相关的游戏事件。对于所有这些对象，`_eventid = 10`。

#### 玩家初始化（Player Init）
事件名：`PlayerInit`

游戏中每个控制英雄的玩家都在这里被初始化。观战者不会出现。
此处引用的 ID 值会用于后续的 Stat 事件，并且可以与 ToonHandle 关联起来，
以唯一标识玩家。

内容：

* Tracker PlayerID：`event.m_intData[0].m_value`
* ToonHandle：`event.m_intData[1].m_value`

#### 大门开启（Gates Open）
事件名：`GatesOpen`

此事件标记对局时间 0:00。到目前为止，每一场对局都是在加载后 610 个循环时开始的，
但如果这个值发生变化，可以用此事件来判断哪个循环对应 0:00。

没有相关内容。使用 `_gameloop` 获取对局开始时的循环。

#### 对局结束时的天赋选择（End of Game Talent Choices）
事件名：`EndOfGameTalentChoices`

内容：

* Tracker PlayerID：`event.m_intData[0].m_value`
* 等级：`event.m_intData[1].m_value`
* 天赋：存储在 `event.m_stringData[]` 中，其 `m_key = Tier [1/2/3/4/5/6/7] Choice`。也就是索引 `3-9`。天赋 ID 位于 `m_value`。
建议使用 heroes-talents 来解析内部天赋名。
* 胜/负：`event.m_stringData[1].m_value` - 玩家获胜则为 `Win`，失败则为 `Loss`。
* 英雄：`event.m_stringData[0].m_value` - 似乎是带 `Hero` 前缀的内部英雄名
* 地图：`event.m_stringData[2].m_value` - 内部地图名

#### 周期性经验明细（Periodic XP Breakdown）
事件名：`PeriodicXPBreakdown`

内容（经验值以定点数存储，除以 `4096` 得到正确数值）：

* 小兵经验：`event.m_fixedData[2].m_value`
* 非兵线单位经验（Creep XP）：`event.m_fixedData[3].m_value`
* 建筑经验：`event.m_fixedData[4].m_value`
* 英雄经验：`event.m_fixedData[5].m_value`
* Trickle 经验：`event.m_fixedData[6].m_value`
* 队伍：`event.m_intData[0].m_value` - 蓝色方为 1，红色方为 2
* 队伍等级：`event.m_intData[1].m_value` - 当前队伍等级

这些事件在回放文件中每分钟出现一次。

#### 对局结束时的经验明细（End of Game XP Breakdown）
事件名：`EndOfGameXPBreakdown`

内容：

* 小兵经验：`event.m_fixedData[0].m_value`
* 非兵线单位经验（Creep XP）：`event.m_fixedData[1].m_value`
* 建筑经验：`event.m_fixedData[2].m_value`
* 英雄经验：`event.m_fixedData[3].m_value`
* Trickle 经验：`event.m_fixedData[4].m_value`
* Tracker PlayerID：`event.m_intData[0].m_value`

不知为何，这个不是按队伍记录，而是按玩家写入的。据我所知，每个玩家的这个值都一样。

#### 玩家死亡（Player Death）
事件名：`PlayerDeath`

内容：

* 被击杀的 Tracker Player ID：`event.m_intData[0].m_value` - 死亡的玩家总是在索引 0。
* 击杀者 Tracker ID：`event.m_intData[1+].m_value` - 这是一个长度可变的数组。如果想确认
拿到的是正确的数据，击杀玩家的 `m_key` 值是 `KillingPlayer`。
* X 坐标：`event.m_fixedData[0].m_value` - 定点数，除以 4096
* Y 坐标：`event.m_fixedData[1].m_value` - 定点数，除以 4096

#### 拾取恢复之球（Regen Globe Picked Up）
事件名：`RegenGlobePickedUp`

内容：

* Tracker PlayerID：`event.m_intData[0].m_value`

#### 升级（Level Up）
事件名：`LevelUp`

每个玩家各触发一次。所以每当一支队伍升级，你都会收到大约 5 个这样的事件。

内容：

* 等级：`event.m_intData[1].m_value`
* Tracker PlayerID：`event.m_intData[0].m_value`

#### 雇佣兵营地被占领（Mercenary Camp Captured）
事件名：`JungleCampCapture`

某支队伍占领任何雇佣兵营地时触发。

内容：

* 队伍：`event.m_fixedData[0].m_value` - **定点整数**格式的队伍。换算后 1：蓝色，2：红色。
* 营地类型：`event.m_stringData[0].m_value` - 营地类型。通常没什么特别的用处（会写成 `siege` 或 `bruiser` 之类）。

关于末日塔（Towers of Doom）的特殊说明：如果在该地图上营地类型是 `Boss Camp`，那就是那个向核心发射 4 发
炮弹的 Boss。

#### 对局结束点赞（End of Game Upvote）
事件名：`EndOfGameUpVotesCollected`

它持续记录每个玩家获得的点赞数。
你可以用它来同时识别谁获得了赞以及谁给出了赞。

内容：

* 被点赞的 Tracker PlayerID：`event.m_intData[0].m_value`
* 点赞者的 Tracker PlayerID：`event.m_intData[1].m_value`
* 当前票数：`event.m_intData[2].m_value`

#### 使用喷漆（Spray Used）
事件名：`LootSprayUsed`

内容：

* ToonHandle：`event.m_stringData[1].m_value`
* 类型：`event.m_stringData[2].m_value` - 喷漆内部 ID
* X 坐标：`event.m_fixedData[0].m_value`
* Y 坐标：`event.m_fixedData[1].m_value`

#### 使用语音台词（Voice Line Used）
事件名：`LootVoiceLineUsed`

内容：

* ToonHandle：`event.m_stringData[1].m_value`
* 类型：`event.m_stringData[2].m_value` - 语音台词内部 ID
* X 坐标：`event.m_fixedData[0].m_value`
* Y 坐标：`event.m_fixedData[1].m_value`

#### 天空殿：发射炮弹（Sky Temple: Shot Fired）
事件名：`SkyTempleShotsFired`

事件名说的是 shots（复数），但据我所知其实只有 1 发。

内容：

* 队伍：`event.m_intData[2].m_value` - 1：蓝色，2：红色
* 伤害：`event.m_fixedData[0].m_value`

#### 天空殿：神殿被占领（Sky Temple: Temple Captured）
事件名：`SkyTempleCaptured`

我实际上没用过这个事件，所以忘了里面有什么。

#### 末日塔：祭坛被占领（Towers of Doom: Altar Captured）
事件名：`Altar Captured`

是的，事件名里有一个空格。是的，它和大多数
其他事件名不一致。这个事件表示末日塔地图上某座塔被占领。

内容：

* 队伍：`event.m_intData[0].m_value` - 1：蓝色，2：红色
* 已拥有：`event.m_intData[1].m_value` - 这是占领方控制的堡垒数量。
造成的伤害量为此值 +1，因为每支队伍至少会造成 1 点基础伤害。

#### 末日塔：六城事件开始（Towers of Doom: Six Town Event Start）
事件名：`Six Town Event Start`

此事件表示某一方拥有地图上全部六座堡垒。
它标记此类事件的开始。
注意，tracker 不会追踪六城事件期间发射的核心炮弹。

内容：

* 队伍：`event.m_intData[0].m_value` - 1：蓝色，2：红色

#### 末日塔：六城事件结束（Towers of Doom: Six Town Event End）
事件名：`Six Town Event End`

这是与 Six Town Event Start 配对的事件。
它有时可能并不会真的出现在回放中。这可能是因为
游戏在另一方重新夺回堡垒之前就结束了。

内容：

* 队伍：`event.m_intData[0].m_value` - 1：蓝色，2：红色

#### 末日塔：堡垒被占领（Towers of Doom: Fort Captured）
事件名：`Town Captured`

某支队伍占领堡垒时触发。

内容：

* ownedBy：`event.m_intData[0].m_value` - 现在控制该建筑的一方 AI 玩家。减去 10 即可得到 1（蓝色）
或 2（红色），与通常一样。

#### 永恒战场：不朽者被击败（Battlefield of Eternity: Immortal Defeated）
事件名：`Immortal Defeated`

这个标题有点误导，因为它表示的是不朽者战斗结束，
而不是某支队伍召唤的不朽者死亡。

内容：

* winner：`event.m_intData[1].m_value` - 队伍 ID。1：蓝色，2：红色
* duration：`event.m_intData[2].m_value` - 不朽者存在了多久
* power：`event.m_fixedData[0].m_value` - 不朽者生成时拥有的护盾量

#### 诅咒谷：贡品被收集（Cursed Hollow: Tribute Collected）
事件名：`TributeCollected`

这里不言自明。不知为何队伍是以定点精度整数存储的，
所以要做那个除以 4096 的操作来换算。
我记得位置信息也在里面，但我没用到，所以忘了这是不是真的。

内容：

* team：`event.m_fixedData[0].m_value` - **定点整数**格式的队伍。换算后 1：蓝色，2：红色。

#### 巨龙镇：龙骑士被激活（Dragon Shire: Dragon Knight Activated）
事件名：`DragonKnightActivated`

可以识别谁控制过龙骑士和恐魔，
但该信息并不存储在此事件中。参见关于[判断载具控制权](#vehicles)的章节。

内容：

* 队伍：`event.m_fixedData[0].m_value` - **定点整数**格式的队伍。换算后 1：蓝色，2：红色。

#### 恐魔园：恐魔被激活（Garden of Terror: Garden Terror Activated）
事件名：`GardenTerrorActivated`

可以识别谁控制过龙骑士和恐魔，
但该信息并不存储在此事件中。参见关于[判断载具控制权](#vehicles)的章节。

* 队伍：`event.m_fixedData[0].m_value` - **定点整数**格式的队伍。换算后 1：蓝色，2：红色。

#### 炼狱圣坛：圣坛被占领（Infernal Shrines: Shrine Captured）
事件名：`Infernal Shrine Captured`

内容：

* 获胜队伍：`event.m_intData[1].m_value`，1：蓝色，2：红色
* 获胜队伍得分：`event.m_intData[2].m_value`
* 落败队伍得分：`event.m_intData[3].m_value`

#### 炼狱圣坛：惩罚者被击败（Infernal Shrines: Punisher Defeated）
事件名：`Punisher Killed`

内容：

* 惩罚者所属队伍：`event.m_intData[1].m_value` - 1：蓝色，2：红色
* 惩罚者类型：`event.m_stringData[0].m_value` - 如果我没记错，是 `Arcane`、`Frozen`、`Mortar` 之一。
* 持续时间：`event.m_intData[2].m_value` - 惩罚者存活了多少秒。
* 攻城伤害：`event.m_fixedData[0].m_value` - 以定点整数格式表示的攻城伤害。这个值可疑，似乎一直偏低。
* 英雄伤害：`event.m_fixedData[1].m_value` - 以定点整数格式表示的对英雄伤害。这个同样可疑。

#### 蜘蛛女王的墓穴：织网者生成（Tomb of the Spider Queen: Webweaver Spawn）
事件名：`SpidersSpawned`

内容：

* 队伍：`event.m_fixedData[0].m_value` - **定点整数**格式的队伍。换算后 1：蓝色，2：红色。
* 分数：`event.m_intData[1].m_value` - 本次生成所需的宝石数量。

#### 布莱克西斯禁区：波次结束（Braxis Holdout: Wave Complete）
事件名：`BraxisHoldoutMapEventComplete`

内容：
* 蓝色方进度：`event.m_fixedData[0].m_value`
* 红色方进度：`event.m_fixedData[1].m_value`

### <a name="tracker11"></a>得分（Score） (NNet.Replay.Tracker.SScoreResultEvent), _eventid = 11
此事件包含对局结束时的统计数据（英雄伤害、经验贡献等）。

内容：

* 得分数组：`event.m_instanceList` - 一个很长的数组，为每个独立的得分成分子项包含一个对象。
每个得分数组对象包含以下元素
  * 字段名：`event.m_instanceList[].m_name` - 得分元素的 ID
  * 字段值：`event.m_instanceList[].m_values` - 每个统计项的值对象组成的数组。
此数组中的统计项按 Player Tracker ID 索引（即 TrackerID 1 的统计项位于索引 1）。
用 `event.m_instanceList[].m_values[][0].m_value` 获取统计项的值。（`m_values[]` 的类型是
内含一个对象的数组，因此多了一次 `[0]` 访问）。

#### 有用的 Score ID
这是一个非穷尽的列表。有很多以 `Wins` 开头的事件
我跳过了，因为它似乎主要用于日常任务追踪。它们未列在
下表中。

| Score ID | 格式化名称 |  备注 |
| -------- | -------------- | ------ |
| `Takedowns` | 参与击杀 | `SoloKill` + `Assists` |
| `Deaths` | 死亡 | |
| `TownKills` | 城镇击杀（Town Kills） | 不清楚 "Town Kill" 指什么 |
| `SoloKill` | 单人击杀（Solo Kills） | 这是游戏内统计数据中 "Kills" 一栏显示的值。它并不是"无他人助攻的击杀"列表。 |
| `Assists` | 助攻 | |
| `MetaExperience` | 团队经验 | 队伍总经验 |
| `Level` | 等级 | |
| `TeamTakedowns` | 团队参与击杀 | 团队参与击杀总数 |
| `ExperienceContribution` | 经验贡献 | |
| `Healing` | 治疗量 | 除非显示在计分板上，否则通常为 0。布雷泽（Blaze）是个例外。 |
| `SiegeDamage` | 攻城伤害 | |
| `StructureDamage` | 建筑伤害 | 专门对建筑造成的伤害 |
| `MinionDamage` | 小兵伤害 | 对兵线小兵造成的伤害 |
| `HeroDamage` | 英雄伤害 | |
| `MercCampCaptures` | 雇佣兵营地占领数 | |
| `WatchTowerCaptures` | 瞭望塔占领数 | 那些"眼睛" |
| `SelfHealing` | 自我治疗 | 这个有点奇怪，因为如果你对自己使用指向性治疗技能（比如玛法里奥的 Q），它不会被计入。 |
| `TimeSpentDead` | 死亡时间 | 以秒为单位 |
| `TimeCCdEnemyHeroes` | 控制时间 | 以秒为单位 |
| `CreepDamage` | 非兵线单位伤害（Creep Damage） | 对雇佣兵营地/非兵线小兵造成的伤害 |
| `SummonDamage` | 召唤物伤害 | 我认为这是对召唤单位（比如阿努巴拉克的甲虫）造成的伤害，而不是召唤单位造成的伤害 |
| `Tier1Talent` | 1 级天赋 | 第 1 层内部天赋 ID（int） |
| `Tier2Talent` | 4 级天赋 | 第 2 层内部天赋 ID（int） |
| `Tier3Talent` | 7 级天赋 | 第 3 层内部天赋 ID（int） |  
| `Tier4Talent` | 终极天赋（Heroic Talent） | 第 4 层内部天赋 ID（int） |
| `Tier5Talent` | 13 级天赋 | 第 5 层内部天赋 ID（int） |
| `Tier6Talent` | 16 级天赋 | 第 6 层内部天赋 ID（int） |
| `Tier7Talent` | 风暴天赋（Storm Talent） | 第 7 层内部天赋 ID（int） |
| `DamageTaken` | 承受伤害 | 只有当暴雪决定把该英雄归类为坦克并存储该统计项时才非零。 |
| `Role` | 定位 | 定位统计项，目前似乎没被使用？ |
| `KilledTreasureGoblin` | 击杀宝藏哥布林 | 还记得宝藏哥布林活动吗 |
| `GameScore` | 游戏得分 | 我其实忘了这是什么 |
| `HighestKillStreak` | 最高连杀 | |
| `TeamLevel` | 队伍等级 | 这应该与 Level 相同 |
| `ProtectionGivenToAllies` | 护盾量 | |
| `TimeSilencingEnemyHeroes` | 沉默时间 | 以秒为单位 |
| `TimeRootingEnemyHeroes` | 定身时间 | 以秒为单位 |
| `TimeStunningEnemyHeroes` | 昏迷时间 | 以秒为单位 |
| `ClutchHealsPerformed` | 关键治疗 | |
| `EscapesPerformed` | 逃生次数 | 不知道它怎么定义这个 |
| `VengeancesPerformed` | 复仇击杀 | |
| `TeamfightEscapesPerformed` | 团战逃生次数 | |
| `OutnumberedDeaths` | 以少打多时的死亡 | 就是那个"你是不是经常被包夹然后死掉"的统计项。 |
| `TeamfightHealingDone` | 团战治疗量 | |
| `TeamfightDamageTaken` | 团战承受伤害 | 这个统计项的团战版本对所有人都会显示 |
| `TeamfightHeroDamage` | 团战英雄伤害 | |
| `OnFireTimeOnFire` | 着火时间 | |
| `LunarNewYearSuccesfulArtifactTurnIns` | 农历新年活动上交次数 | |
| `TimeOnPoint` | 占点时间 | |
| `TimeInTemple` | 神殿内时间 | |
| `TimeOnPayload` | 运载目标上的时间 | |
| `CageUnlocksInterrupted` | 打断牢笼解锁次数 | 奥特兰克山隘 |

#### 奖项（Awards）
奖项相关的布尔值（即以 `Boolean` 结尾的统计项）在玩家获得对应奖项时为 `true`，
否则为 `false`。在自定义游戏中，这些全部为 false。

| Score ID | 说明 |  游戏内奖项名称 |
| -------- | -------------- | ------ |
| `EndOfMatchAwardMVPBoolean` | MVP | MVP |
| `EndOfMatchAwardHighestKillStreakBoolean` | 最高连杀奖 | Dominator |
| `EndOfMatchAwardMostVengeancesPerformedBoolean` | 复仇击杀奖 | Avenger |
| `EndOfMatchAwardMostDaredevilEscapesBoolean` | 最多次极限逃生奖 | Daredevil |
| `EndOfMatchAwardMostEscapesBoolean` | 逃生大师（Escape Artist） | Escape Artist |
| `EndOfMatchAwardMostXPContributionBoolean` | 经验贡献奖 | Experienced |
| `EndOfMatchAwardMostHeroDamageDoneBoolean` | 最高英雄伤害奖 | Painbringer |
| `EndOfMatchAwardMostKillsBoolean` | 最多击杀奖 | Finisher |
| `EndOfMatchAwardHatTrickBoolean` | 帽子戏法（对局前 3 次击杀） | Hat Trick |
| `EndOfMatchAwardClutchHealerBoolean` | 关键治疗者（Clutch Healer） | Clutch Healer |
| `EndOfMatchAwardMostProtectionBoolean` | 最高护盾奖 | Protector |
| `EndOfMatchAward0DeathsBoolean` | 零死亡奖 | Sole Survivor |
| `EndOfMatchAwardMostSiegeDamageDoneBoolean` | 最高攻城伤害奖 | Siege Master |
| `EndOfMatchAwardMostDamageTakenBoolean` | 最高承受伤害奖 | Bulwark |
| `EndOfMatchAward0OutnumberedDeathsBoolean` | 无被包夹死亡奖 | Team Player |
| `EndOfMatchAwardMostHealingBoolean` | 最高治疗量奖 | Main Healer |
| `EndOfMatchAwardMostStunsBoolean` | 最多昏迷次数奖 | Stunner |
| `EndOfMatchAwardMostRootsBoolean` | 最多定身次数奖 | Trapper |
| `EndOfMatchAwardMostSilencesBoolean` | 最多沉默次数奖 | Silencer |
| `EndOfMatchAwardMostMercCampsCapturedBoolean` | 最多雇佣兵营地奖 | Headhunter |
| `EndOfMatchAwardMapSpecificBoolean` | 机制奖，目前似乎未被使用 | Map Objective |
| `EndOfMatchAwardMostDragonShrinesCapturedBoolean` | 最多巨龙镇圣坛占领奖 | Shriner |
| `EndOfMatchAwardMostCurseDamageDoneBoolean` | 最高诅咒伤害奖 | Master of the Curse |
| `EndOfMatchAwardMostCoinsPaidBoolean` | 最多上交金币奖 | Moneybags |
| `EndOfMatchAwardMostImmortalDamageBoolean` | 最高不朽者伤害奖 | Immortal Slayer |
| `EndOfMatchAwardMostDamageDoneToZergBoolean` | 对虫群造成的最高伤害奖 | Zerg Crusher |
| `EndOfMatchAwardMostDamageToPlantsBoolean` | 对植物造成的最高伤害奖 | Garden Terror |
| `EndOfMatchAwardMostDamageToMinionsBoolean` | 对圣坛小兵（炼狱圣坛）造成的最高伤害 | Guardian Slayer |
| `EndOfMatchAwardMostTimeInTempleBoolean` | 神殿内最长时间奖 | Temple Master |
| `EndOfMatchAwardMostGemsTurnedInBoolean` | 最多上交宝石奖 | Jeweler |
| `EndOfMatchAwardMostSkullsCollectedBoolean` | 最多收集颅骨奖 | Skull Collector |
| `EndOfMatchAwardMostAltarDamageDone` | 最高祭坛伤害奖（末日塔） | Cannoneer |
| `EndOfMatchAwardMostNukeDamageDoneBoolean` | 最高核弹伤害奖 | Da Bomb |
| `EndOfMatchAwardMostTeamfightDamageTakenBoolean` | 最高团战承受伤害奖 | Guardian |
| `EndOfMatchAwardMostTeamfightHealingDoneBoolean` | 最高团战治疗量奖 | Combat Medic |
| `EndOfMatchAwardMostTeamfightHeroDamageDoneBoolean` | 最高团战英雄伤害奖 | Scrapper |
| `EndOfMatchAwardGivenToNonwinner` | 对局结束奖项颁发给非获胜方，内部使用 | |
| `EndOfMatchAwardMostTimePushingBoolean` | 最长推线时间奖 | Pusher |
| `EndOfMatchAwardMostTimeOnPointBoolean` | 最长占点时间奖 | Point Guard |
| `EndOfMatchAwardMostInterruptedCageUnlocksBoolean` | 最多打断牢笼解锁 |  | 

### <a name="tracker13"></a> 英雄禁用（Hero Banned） (NNet.Replay.Tracker.SHeroBannedEvent), _eventID = 13
我实际上没有使用此事件，因为直接从 `attributeevents` 数据中提取更简单，
它的位置是固定的。
但它确实存在。我忘了具体内容，不过英雄名称的格式不太好用。它似乎是
内部英雄名称，除非你想手动构建那张索引表，否则它并不是
能轻易转换成实际英雄名的东西。

### <a name="tracker14"></a> 英雄选择（Hero Picked） (NNet.Replay.Tracker.SHeroPickedEvent), _eventID = 14
表示某个玩家选择了某个英雄。这些事件会按选人顺序排列，所以你在 `trackerevents` 中
看到的第一个就是第一个选人。我只用此事件来确定选人顺序。

内容：

* 控制玩家 ID：`event.m_controllingPlayer` - 注意这是**唯一**一个**不是** tracker ID 的 ID！
它是玩家一节中描述的 Working Set Slot ID。
* 英雄名：`event.m_hero` - 内部英雄名，如果不手动构建那张表，就很难映射回
英雄。我没有用它，而是从 `attributeevents` 数据中获取英雄属性名，再通过
[heroes-talents](https://github.com/heroespatchnotes/heroes-talents) 仓库的数据映射回显示的英雄名。

## Message 事件
这些包括通过游戏界面发送的标记（ping）和文本消息。
队伍聊天会被记录（所以是的，你无法在回放中看到另一支队伍的聊天）。
如果你当时在队伍中，队伍聊天（party chat）不会被包含在内。

通用内容：
```
{
  _eventid: [int],
  _event: [string],
  _gameloop: [int],
  _userid: {
    m_userId: [int]
  }
}
```
所有 message 事件都有上述内容。用户 ID 就是玩家一节中描述的 Lobby ID。
`_eventid` 会是下列值之一，用于标识事件是哪种消息。`_event` 包含
该事件的字符串表示。

| `_eventid` | 名称 | 备注 |
| ---------- | ---- | ----- |
| 0 | [聊天](#chat) | 聊天消息 |
| 1 | [标记](#ping) | 标记（Ping） | 
| 2 | Loading Progress | 你大概可以用它来找出谁加载最慢。 |
| 3 | Server Ping | 不太确定这到底是做什么的。 |
| 4 | Reconnect Notify | 可用于判断谁掉线了 |
| 5 | [玩家播报](#playerAnnounce) | 一种播报类标记（生命值、法力值等） |

### <a name="chat"></a> 聊天（Chat）, _eventid = 0
发送到游戏内某个频道的文本消息。

内容：

* 消息内容：`m_string`
* 消息范围：`m_recipient` - 整数。相关取值为 0（所有人）、1（盟友/队伍）、4（观战者）

### <a name="ping"></a> 标记（Ping）, _eventid = 1
地图上的标记。

内容：

* 位置：`m_point` - 包含 `x` 和 `y` 字段，似乎是定点整数格式
* 消息范围：`m_recipient` - 整数。相关取值为 0（所有人）、1（盟友/队伍）、4（观战者）

### <a name="playerAnnounce"></a> 玩家播报（Player Announce）, _eventid = 5
玩家的播报（生命值、法力值等）

内容：

* 类型：`m_announcement` - 播报类型。一个包含播报类型与目标的对象。
这方面我没有深入探索太多。该字段的已知取值详见下表。
* 链接：`m_announceLink` - 不确定这个字段是什么。
* 单位 Tag？：`m_unitTag` 和 `m_otherUnitTag` - 似乎也是某种定点整数格式。据推测
与 tracker 事件中的 unit tag 对应，但尚未验证。

#### 播报类型（Announcement Types）
键是对象的字符串键。

| 键 | 值 | 备注 |
| --- | ----- | ----- |
| `"None"` | | 不太确定这是做什么的 |
| `"Ability"` | ? | 这表示所选技能的冷却时间。我认为内容是技能 ID，但最近没有查证 |
| `"Behavior"` | ? | 未知 |
| `"Vitals"` | 整数 | 0 = 生命值，2 = 法力值，1 = ？？？ |

## Game 事件
对局中所有玩家执行的每一个操作。这些操作的结果，只有用与回放版本相同的游戏客户端
运行游戏才能完全解析出来（这也是为什么查看旧回放时，风暴英雄会下载所需文件并启动另一个客户端）。

我目前只用它来检测 b-step、嘲讽（taunt）和跳舞（dance）。
游戏事件 ID 可能随版本变化，所以以下内容是以我所知为准。
用玩家的 Lobby ID 把 `event._userid.m_userId` 解析为具体玩家。

通用元素：
```
{
  _userid: [Player Lobby ID (int)],
  _eventid: int,
}
```

这里面还有更多事件，但它们大多非常隐晦。你可以随意解压这些事件并手动查看，
但请注意那将是一个约 100MB 的 json 文件。

### 玩家后撤（b）
b-step 只是一连串重复的 b 指令。我的解析器会跟踪这些事件，只要按键足够快
（在 16 帧之内），它就把这一连串按键标记为一次 b-step。
`m_abil` 可能为 null，访问前请先检查。

| `_eventid` | `m_abil.m_abilLink` | 适用版本 |
| ---------- | ------------------- | --------- |
| 27 | 200 | <61872，这是我第一次注意到它出问题的版本，所以这个区间不太确定 |
| 27 | 119 | >= 61872，我猜；如果不是这个版本号，那也肯定 >= 63070、< 68740 |
| 27 | 116 | >= 68740，< 70682 |
| 27 | 112 | >= 70682，< 77525 |
| 27 | 114 | 当前 |

### 玩家嘲讽
`m_abil` 可能为 null，访问前请先检查。

| `_eventid` | `m_abil.m_abilLink` | `m_abilCmdIndex` | 适用版本 |
| ---------- | ------------------- | ---------------- | --------- |
| 27 | 19 | 4 | < 68740 |
| 27 | 22 | 4 | 当前 |

### 玩家跳舞
`m_abil` 可能为 null，访问前请先检查。
我怀疑 `m_abilCmdIndex` 与表情轮盘有关，索引 1-2 可能对应
喷漆和语音台词。这尚未确认，而且也没必要，因为这些事件都存储在
tracker 事件中。

| `_eventid` | `m_abil.m_abilLink` | `m_abilCmdIndex` | 适用版本 |
| ---------- | ------------------- | ---------------- | --------- |
| 27 | 19 | 3 | < 68740 |
| 27 | 22 | 3 | 当前 |

## 地图机制的特殊情况
有时 tracker 里没有数据，但其他地方有。

### <a name="braxisWaveDetection"></a>布莱克西斯禁区（Braxis Holdout）
暴雪在回放文件的任何位置都没有告诉我们虫群波次的实际强度。
但根据波次中的单位，我们可以同时确定哪一方获胜（100%）以及波次的
实际百分比。存在一些临界点，那里差一两个百分点并不影响结果，因为并不会因此额外生成一个新单位。
各单位对应的波次百分比数值取自 [Heroes of the Storm Gamepedia Wiki](https://heroesofthestorm.gamepedia.com/Zerg_Wave)。

#### 判断圣坛何时激活
游戏开始后，一旦有布莱克西斯专属单位出现在 `UnitBorn` 中，圣坛就处于激活状态。通常这
应该是双方各有两个雷兽单位。敏锐的游戏观察者会注意到，这是因为在圣坛阶段雷兽被实体关在笼子里。我们稍后还会回到这些单位。当第一波生成的
所有单位都死亡后，这一过程可以重复进行。

#### 判断波次强度
当圣坛激活时，
跟踪布莱克西斯禁区单位类型的 `UnitBorn` 事件（列在 `UnitBorn` 下的表格中）。
控制玩家应当是 11（蓝色）或 12（红色）。这是该队伍的 AI 玩家。
在圣坛激活期间的任意时刻，各队伍的波次强度按以下伪代码计算：

```javascript
function braxisWaveStrength(units) {
  score = 0.1 * types[ReplayTypes.BraxisUnitType.ZergBaneling];
  score = Math.max(
    score,
    0.25 * (types[ReplayTypes.BraxisUnitType.ZergHydralisk] - 2)
  );
  score = Math.max(
    score,
    0.35 * (types[ReplayTypes.BraxisUnitType.ZergGuardian] - 1)
  );
}
```
参考实现见解析器中的 [braxisWaveStrength 函数](https://github.com/ebshimizu/stats-of-the-storm/blob/master/parser/parser.js#L1565)。
严格来说雷兽各值 50%，但双方在圣坛阶段的各个时刻都各有一对雷兽，
所以它们对判断波次强度没有用处。

#### 判断波次开始
我找到的最可靠的判断虫群波次开始的方式，是观察某一方的雷兽何时
死亡。当波次开始时雷兽被击杀，`UnitDied` 事件会有一个非常特定的格式。
如果雷兽被击杀，且 `m_killerPlayerId = null`，那么控制该雷兽的队伍
就输掉了这一波。一只或两只雷兽可能都被击杀，但每方绝不会出现两只以上的雷兽，
因为那将是 100-100 的波次。一旦此事件发生，波次就开始了。当双方所有虫群单位
都死亡时，波次结束。此时你可以通过监控虫群单位的
生成情况，重新开始观察新的圣坛阶段。

### <a name="warheadNukes"></a> 弹头枢纽站（Warhead Junction）
感谢 [barret777](https://github.com/barrett777/Heroes.ReplayParser/blob/1c7815245c9e7691ed30ef8f15d856e803f2788c/Heroes.ReplayParser/Statistics.cs#L100) 弄明白了这一点。

我们可以通过追踪某个单位的存活时长，来区分核弹投放成功还是失败。
当核弹即将落下时，`NukeTargetMinimapIconUnit` 会被生成，并在 `UnitBorn` 中记录。如果该单位存活
超过 1.5 秒，则投放成功。否则，投放被打断。该单位的生成位置
指示了地图上核弹落点位置。

### <a name="volskayaTriglav"></a> 沃斯卡娅铸造厂（Volskaya Foundry）
当特里格拉夫保护者单位生成时，机制就完成了。该单位的
类型为 `VolskayaVehicle`，当它死亡后，下一个机制就可以生成。

追踪谁在这台载具里有点困难。当有人进入/离开载具时，会触发 `UnitOwnerChange` 事件。由于它有两个部分（严格说是两个单位），
且玩家可以离开载具，你必须识别哪个单位是驾驶员、哪个是炮手，
并追踪这些数据。我没有追踪这个，因为数据量很大且用途存疑。

### <a name="vehicles"></a> 判断载具控制权
当单人载具生成时，可以通过观察载具生成后的 `UnitOwnerChange` 事件来判断控制权。
该事件的玩家 ID 就是驾驶该载具的玩家的 Tracker Player ID。

### <a name="mines"></a> 鬼矿的魔像生成
我没能找到这些的颅骨数量数据，但当 `UnderworldSummonedBoss` 单位生成时，
魔像阶段就开始了。双方各会生成一个，可通过 ID 11 和 12 识别。

### <a name="beacon"></a> 圣坛控制（巨龙镇、布莱克西斯禁区）
在游戏开始时记录圣坛单位的 tag 与 recycle tag，然后在整场游戏中跟踪 `UnitOwnerChange` 事件。
当不属于任何一方时，ID 可能为 0。如果你用 0 表示蓝色方、用 1 表示红色方，
那么就需要第三个值来表示此事件中的"无队伍"状态。
