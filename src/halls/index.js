import { buildHallTimeRiver } from './hall00_timeriver.js';
import { buildHallQingming } from './hall01_qingming.js';
import { buildHallDaming } from './hall02_daming.js';
import { buildHallQin } from './hall03_qin.js';
import { buildHallHan } from './hall04_han.js';
import { buildHallDunhuang } from './hall05_dunhuang.js';
import { buildHallWestLake } from './hall06_westlake.js';
import { buildHallForbiddenCity } from './hall07_forbidden.js';
import { buildHallShipyard } from './hall08_shipyard.js';
import { buildHallYuanmingyuan } from './hall09_yuanmingyuan.js';
import { buildHallMapleBridge } from './hall10_maple.js';

export const HALL_BUILDERS = {
  timeriver: buildHallTimeRiver,
  qingming: buildHallQingming,
  daming: buildHallDaming,
  qin: buildHallQin,
  han: buildHallHan,
  dunhuang: buildHallDunhuang,
  westlake: buildHallWestLake,
  forbidden: buildHallForbiddenCity,
  shipyard: buildHallShipyard,
  yuanming: buildHallYuanmingyuan,
  yuanmingyuan: buildHallYuanmingyuan,
  maple: buildHallMapleBridge
};
