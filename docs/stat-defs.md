# Stat Definitions

> English | [简体中文](zh-CN/stat-defs.md)

This document explains the **meaning, calculation, and usage** of each stat in Stats of the Storm. Field names are the raw identifiers from replays and the database (visible in exported JSON and in detailed stats table columns), so they can be cross-referenced with the code and the raw data.

## 1. Reading This Document

- **Display locations**: MD = Match Details → Detailed Stats; PD = Player Details → detailed hero stats table; TR = Collection Stats → Players (player ranking); HC = Collection Stats → Heroes → hero details; TD = Team Details / Teams ranking; BG = Battlegrounds.
- **Aggregation**: The detailed stats tables in PD, MD, and HC offer **average, minimum, maximum, median, and total** at the same time; tables show the average by default and the view can be switched. TD and TR use averages.
- **Team-level stats** (PPK, mercenary uptime, time to level 10/20, etc.) are computed per team by the parser and attached to every player record on that team, so they also show up in player-level tables.
- **Formatting**: percentage fields keep one decimal place with a `%` suffix; KDA keeps one decimal; durations are converted from seconds to `m:ss`; `passiveXPDiff` is shown as a signed percentage.

## 2. General Derived Stats

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| Win rate `Win %` | Win rate of the player / hero / team in the selected range | Wins / total games | Baseline for every comparison; first check on hero strength, player skill, and team results |
| Games `Games` | Number of games included in the stats | Game count | Judge whether the sample is trustworthy; read win rates from small samples with care |
| KDA | Ratio of takedowns to deaths | `Takedowns / max(Deaths, 1)` | Compare survival and participation across players; more meaningful within the same hero |
| Kill participation `KillParticipation` | Percentage of total takedowns the unit participated in | `Takedowns / team total Takedowns` (may exceed 100% for heroes like Murky, D.Va, or the Lost Vikings, due to some odd counting of fractional takedowns) | Measures how actively a player fights; naturally low for dedicated laners, so read it together with the hero's role |
| MVP rate `MVP %` | Share of games in which MVP was awarded | `MVP votes / games` | Rough measure of "highlight rate"; heavily influenced by teammates and role |
| Award rate `Award %` | Share of games with any end-of-match award | `Total awards / games` | Overall performance check; awards differ in value, so look at the specific awards as well |

## 3. Kills and Survival

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| Takedowns `Takedowns` | Kills plus assists | `SoloKill + Assists` | Base measure of team-fight contribution; numerator of KDA and kill participation |
| Kills `SoloKill` | Number of last hits on enemy heroes (shown as Kills in the UI) | Replay stat field | Judge finishing ability; strongly tied to hero kit (assassins, for example) |
| Assists `Assists` | Takedowns that were not the last hit | Replay stat field | Evaluate the contribution of supports and engage-oriented heroes |
| Deaths `Deaths` | Number of deaths | Replay stat field | Combined with damage and healing to compute output per death; a high death rate usually points at positioning problems |
| Highest kill streak `HighestKillStreak` | Longest run of consecutive kills without dying in a single game | Replay stat field | Identify snowball potential and consistency |
| Vengeances `VengeancesPerformed` | Number of times the hero killed an enemy that recently killed an allied hero | Internal stat (used for awards) | Judge the tendency to trade kills or take revenge; helps explain the Avenger award |
| Time spent dead `TimeSpentDead` | Total time spent dead, in seconds | Replay stat field | Measure tempo loss; deaths late in the game, with long respawn timers, cost more |
| Time dead % `timeDeadPct` | Share of the match spent dead | `TimeSpentDead / match length` | Compare survival quality across games without being skewed by match length |
| Deaths while outnumbered `OutnumberedDeaths` | Number of times the hero died while outnumbered | Replay stat field | Spot deaths from ganks or from losing heroes at the end of a team fight |
| Escapes `EscapesPerformed` | Number of times the hero escaped at low health or from an attempted kill | Internal stat | Measure survival play and escapability |
| Team fight escapes `TeamfightEscapesPerformed` | Number of successful escapes during team fights | Internal stat | Evaluate team-fight positioning and retreat timing |

**Display locations**: PD / MD / HC detailed stats tables; player summary table (Takedowns, Kills, Assists, Deaths, KDA).

## 4. Damage Dealt

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| Hero damage `HeroDamage` | Damage dealt to enemy heroes | Replay stat field | Core damage stat; read it together with match length and hero role |
| Damage per minute `DPM` | Hero damage per unit of time | `HeroDamage / (match length in minutes)` | Compare damage output after removing differences in match length |
| Physical damage `PhysicalDamage` | Physical damage dealt to all units | Replay stat field | Understand the damage mix; pair it with enemy armor and damage reduction |
| Ability damage `SpellDamage` | Ability damage dealt to all units (shown as Ability Damage in the UI) | Replay stat field | Main damage measure for spell-based heroes |
| Damage per death `damageDonePerDeath` | Hero damage bought by each life | `HeroDamage / max(Deaths, 1)` | Measure the trade ratio; useful for spotting deaths that cost too much |
| Team fight hero damage `TeamfightHeroDamage` | Damage dealt to heroes during team fights | Replay stat field | Separate "lane poke" damage from effective team-fight damage |
| Siege damage `SiegeDamage` | Total damage dealt to non-hero units | `StructureDamage + MinionDamage + SummonDamage` | Evaluate push and wave-clear contribution |
| Structure damage `StructureDamage` | Damage dealt to structures | Replay stat field | Judge push efficiency and conversion into objectives |
| Minion damage `MinionDamage` | Damage dealt to lane minions | Replay stat field | Wave clear and defensive pressure |
| Summon damage `SummonDamage` | Damage dealt to summons (from Zagara, Nazeebo, etc.) | Replay stat field | Ability to handle summon-heavy compositions |
| Creep damage `CreepDamage` | Damage dealt to mercenary camps. Once captured, damage to mercs counts as Minion Damage | Replay stat field | Participation in camps and camp contests |

**Display locations**: PD / MD / HC detailed stats tables; damage comparison columns in TD.

## 5. Healing and Protection

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| Healing `Healing` | Healing provided to allies | Replay stat field | Core support stat; some heroes (Brightwing, for example) include self-healing figures |
| Healing per minute `HPM` | Healing per unit of time | `Healing / (match length in minutes)` | Compare healing efficiency across different match lengths |
| Healing per death `healingDonePerDeath` | Healing provided by each life | `Healing / max(Deaths, 1)` | Evaluate the survival value of a support |
| Team fight healing `TeamfightHealingDone` | Healing done during team fights | Replay stat field | Judge actual sustain contribution in key team fights |
| Self healing `SelfHealing` | Healing done to yourself | Replay stat field (targeted healing abilities may not be counted) | Analyze where sustain-heavy heroes get their survivability |
| Shields `ProtectionGivenToAllies` | Shields granted to allies (shown as Allied Shields in the UI) | Replay stat field | Evaluate the mitigation contributed by protective supports |
| Clutch heals `ClutchHealsPerformed` | Number of times an ally was saved at the brink of death | Replay stat field | High-value action stat; corresponds to the Clutch Healer award |

**Display locations**: PD / MD / HC detailed stats tables; healing columns in TD.

## 6. Damage Taken

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| Damage taken `DamageTaken` | Total damage received | Replay stat field | Frontline pressure absorption; read it together with mitigation and healing |
| Damage soaked `DamageSoaked` | Effective damage actually absorbed | `Damage Taken − the sum of HP at time of death` | Reflects "effective toughness" better than raw damage taken |
| Damage taken per death `damageTakenPerDeath` | Damage taken per life | `DamageTaken / max(Deaths, 1)` | Tell apart pointless deaths from being worn down over time |
| Team fight damage taken `TeamfightDamageTaken` | Damage taken during team fights | Replay stat field | Evaluate engage and damage-soaking value |

**Display locations**: PD / MD / HC detailed stats tables; damage-taken comparisons in TD.

## 7. Crowd Control

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| CC time `TimeCCdEnemyHeroes` | Total time crowd control was applied to enemy heroes (slows included; roots, silences, and stuns excluded) | Replay stat field | Measures the team-fight value of control-oriented heroes |
| Root time `TimeRootingEnemyHeroes` | Total root time | Replay stat field | Break down the hard CC mix |
| Silence time `TimeSilencingEnemyHeroes` | Total silence time | Replay stat field | Suppression against spell-based and mobile heroes |
| Stun time `TimeStunningEnemyHeroes` | Total stun time (counts sleep as a stun) | Replay stat field | Hard CC strength and engage quality |
| Soft CC % `SoftCCPct` | Slow-type control time as a share of match length | `TimeCCdEnemyHeroes / match length` | Compare control density across games |
| Hard CC % `HardCCPct` | Root + silence + stun time as a share of match length | `(Root + Silence + Stun) / match length` | Evaluate coverage of key control |

**Display locations**: PD / MD / HC detailed stats tables; CC Time column in TD.

## 8. Experience and Tempo

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| Experience contribution `ExperienceContribution` | Experience provided to the team by the player | Replay stat field | Measure soak and lane efficiency |
| Experience per minute `XPM` | Experience contribution per unit of time | `ExperienceContribution / (match length in minutes)` | Compare growth efficiency across match lengths |
| Passive XP rate `passiveXPRate` | Team passive (trickle) XP rate | `TrickleXP / match length in seconds` | Judge whether the team was suppressed for a long stretch |
| Passive XP differential `passiveXPDiff` | Deviation from the 20 XP/second baseline | `TrickleXP / (20 × match length)`, displayed as a signed percentage | See at a glance how far a team was suppressed or how hard it suppressed the opponent |
| Passive XP gain `passiveXPGain` | Experience gained or lost relative to the baseline | `TrickleXP − 20 × match length` | Quantify tempo advantage |
| Time on fire `OnFireTimeOnFire` | Time spent in the "on fire" state (flames around the portrait). Only relevant for matchmade games | Replay stat field | Judge the pressure window after a kill streak |
| Level advantage time % `levelAdvPct` | Share of the match the team led in level | `Time with level lead / match length` | Evaluate overall tempo control |
| Hero advantage time % `pctWithHeroAdv` | Share of the match the team led in hero count | `Time with hero advantage / match length` | Evaluate how persistent the team-fight and pick advantage was |
| Aces `aces` | Number of times the team killed every enemy hero in a game | Team stat | Judge how dominant team fights were |
| Wipes `wipes` | Number of times the team was fully killed in a game | Team stat | Identify team-fight collapse points |

**Display locations**: PD / MD detailed stats tables; XP chart and timeline in MD.

## 9. Team-Level Stats

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| People per kill `PPK` | Average number of heroes involved in a takedown | Team stat | Measure coordination and focus fire |
| Mercenary captures `MercCampCaptures` | Number of mercenary camps captured | Replay stat field | Judge control of map resources |
| Mercenary uptime `mercUptime` | Total time captured mercenaries were active | Sum of the merged lifetimes of each unit | Evaluate the real payoff of mercenaries (sappers blow themselves up, so their uptime is naturally low) |
| Mercenary uptime % `mercUptimePercent` | Mercenary uptime as a share of match length | `mercUptime / match length` | Compare camp utilization across games |
| Time to level 10 `timeTo10` | Time the team needed to reach level 10 | Averaged over games in which level 10 was reached | Judge early growth and experience control |
| Time to level 20 `timeTo20` | Time the team needed to reach level 20 | Averaged over games in which level 20 was reached | Judge mid and late game tempo |
| Average time spent dead `avgTimeSpentDead` | Average time dead across team members | Team stat | Evaluate team-fight error tolerance and respawn losses |
| Time per talent tier `T1`–`T6` | Time spent at levels 1/4/7/10/13/16 | Team stat | Analyze level tempo and when key talents came online |
| Average heroes alive `avgHeroesAlive` | Average number of heroes alive for the team | Team stat | Measure overall team survivability |
| Heroes alive % `pctWithNHeroesAlive` | Share of the match with N heroes alive (0–5) | Team stat | Judge the distribution of strong and weak periods |

**Display locations**: TD overview and roster pages; PPK, % Time Dead, and Time w/ Level Adv. in the team ranking.

## 10. Comparative Stats (Derived Ratios)

These stats use the own team as the denominator and answer "how much of the team's load did I carry".

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| Damage to damage-taken ratio `DDRatio` | Ratio of output to damage taken | `HeroDamage / max(DamageTaken, 1)` | Tell "efficient damage" from "unfavorable trades" |
| Team damage % `DPct` | Share of the team's hero damage | `HeroDamage / team total HeroDamage` | Identify the team's damage core |
| Team damage-taken % `DTPct` | Share of the team's damage taken | `DamageTaken / team total DamageTaken` | Identify frontliners and focus targets |
| Team healing % `HPct` | Healing plus shields relative to the team's damage taken | `(Healing + ProtectionGivenToAllies) / team total DamageTaken` | Evaluate how much of the team's damage a support absorbs |

**Display locations**: PD / MD / HC detailed stats tables (placed after the regular stats).

## 11. Battleground-Specific Stats

These only appear when the match took place on the corresponding battleground, in the same column positions as the regular detailed stats.

| Battleground | Stat (field) | Meaning and where to use it |
| --- | --- | --- |
| Towers of Doom | `AltarDamageDone` | Damage dealt to altars; evaluate core damage efficiency |
| Battlefield of Eternity | `DamageDoneToImmortal` | Damage dealt to the Immortal; judge contribution to the objective contest |
| Dragon Shire | `DragonNumberOfDragonCaptures` / `DragonShrinesCaptured` | Times turned into the Dragon / shrines captured; measures objective control |
| Blackheart's Bay | `BlackheartDoubloonsCollected` / `BlackheartDoubloonsTurnedIn` | Doubloons held at the end / doubloons turned in; evaluate turn-ins and tempo |
| Haunted Mines | `MinesSkullsCollected` | Skulls collected; judge participation in the underground phase |
| Infernal Shrines | `DamageDoneToShrineMinions` | Damage dealt to shrine minions; measures objective progress |
| Garden of Terror | `GardensPlantDamage` / `GardensSeedsCollected` / `GardenSeedsCollectedByPlayer` | Damage dealt to plants / seeds collected / seeds credited to the player; judge contribution during the night phase |
| Tomb of the Spider Queen | `GemsTurnedIn` | Gems turned in; evaluate objective participation |
| Warhead Junction | `NukeDamageDone` | Damage dealt by nukes; judge the quality of nuke usage |
| Cursed Hollow | `CurseDamageDone` | Damage dealt during the curse; evaluate converting the objective |
| Sky Temple | `TimeInTemple` | Time spent inside a temple; judge capture contribution |
| Braxis Holdout | `DamageDoneToZerg` | Damage dealt to the zerg; measure defensive efficiency |
| Alterac Pass | `CageUnlocksInterrupted` | Number of interrupted cage unlocks; evaluate objective disruption |

## 12. Draft and BP Stats

| Stat (field) | Meaning | Calculation | Where to use it |
| --- | --- | --- | --- |
| Pick rate / ban rate / popularity | How often the hero is picked and banned in the collection | Games picked / games banned / games involved ÷ total games | Meta strength and tactical tendencies |
| Round [x] % `Round [x] %` | Share of picks where the hero was picked in round [x] | Picks in round [x] / total picks | Tell a "first pick" hero from a "late answer" |
| First pick win rate | Share of games won by the team that picked first | Statistic at battleground / collection level | Judge whether picking first is an advantage on a given battleground |
| First Objective Win `First Objective Win` | Share of games won by the team that got the first objective | Determined per battleground (see below) | Judge how strongly the objective correlates with winning |
| Contested Hero `Contested Hero` | A hero both teams value highly | Both teams' pick rates within 10% and both at least 25%, or one team's ban rate and the other team's pick rate both at least 30% | Identify priority heroes during draft preparation |
| Composition win rate | Win rate of specific hero-role combinations | Grouped by role set, then aggregated | Identify strong compositions in the current meta |

**Battleground differences**: For Sky Temple, the first objective is determined by the number of shots each team got; for Warhead Junction, by the team that launched the most of the first 4 nukes; for Towers of Doom, by the team that was first to take 2/3 towers.

## 13. Notes on Thresholds and Interpretation

- Data below 5 games fluctuates heavily; widen the sample with the filters or ignore it.
- Share-based stats such as kill participation and team damage % are strongly tied to teammates; compare across teams with care.
- Damage taken, healing, and control stats are heavily shaped by hero role; prefer comparisons within the **same hero or same role**.
- All stats are based on deterministic data available from replays; escapes, vengeances, and team-fight definitions are judged internally by the game, so their exact definition may vary between versions.

[Back](https://ebshimizu.github.io/stats-of-the-storm/)
