// 道历纪年、农历岁次干支与古法月令自动推算器
// 道历以黄帝即位（公元前2697年）为元年：道历年份 = 农历对应公历年 + 2697

const STEMS = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const BRANCHES = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const CN_DIGITS = ["〇", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

const SEASONAL_MONTHS = {
  1: "孟春",
  2: "仲春",
  3: "季春",
  4: "孟夏",
  5: "仲夏",
  6: "季夏",
  7: "孟秋",
  8: "仲秋",
  9: "季秋",
  10: "孟冬",
  11: "仲冬",
  12: "季冬",
};

const LUNAR_DAYS = [
  "",
  "初一", "初二", "初三", "初四", "初五", "初六", "初七", "初八", "初九", "初十",
  "十一", "十二", "十三", "十四", "十五", "十六", "十七", "十八", "十九", "二十",
  "廿一", "廿二", "廿三", "廿四", "廿五", "廿六", "廿七", "廿八", "廿九", "三十",
];

function toCnYearDigits(num) {
  return String(num)
    .split("")
    .map((d) => CN_DIGITS[Number(d)] ?? d)
    .join("");
}

export function getDaoistCalendarInfo(date = new Date()) {
  let lunarYear = date.getFullYear();
  let lunarMonth = date.getMonth() + 1;
  let lunarDay = date.getDate();
  let isLeapMonth = false;

  try {
    // 使用 en-u-ca-chinese 确保 month / day 始终返回标准阿拉伯数字（如 "10", "29" 或闰月 "6bis"），避免中文汉字数字解析丢失
    const fmt = new Intl.DateTimeFormat("en-u-ca-chinese", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
    const parts = fmt.formatToParts(date);
    for (const p of parts) {
      if (p.type === "relatedYear") {
        lunarYear = parseInt(p.value, 10) || lunarYear;
      } else if (p.type === "month") {
        const raw = p.value || "";
        if (raw.includes("bis") || raw.includes("閏") || raw.includes("闰")) {
          isLeapMonth = true;
        }
        const mNum = parseInt(raw.replace(/\D/g, ""), 10);
        if (mNum >= 1 && mNum <= 12) lunarMonth = mNum;
      } else if (p.type === "day") {
        const dNum = parseInt(p.value.replace(/\D/g, ""), 10);
        if (dNum >= 1 && dNum <= 30) lunarDay = dNum;
      }
    }
  } catch {
    // 极端环境降级为公历年月推算
  }

  const stem = STEMS[((lunarYear - 4) % 10 + 10) % 10];
  const branch = BRANCHES[((lunarYear - 4) % 12 + 12) % 12];
  const ganzhiYear = `${stem}${branch}`;

  const daoistYear = lunarYear + 2697;
  const daoistYearCn = toCnYearDigits(daoistYear);

  const monthSeason = SEASONAL_MONTHS[lunarMonth] || "仲冬";
  const monthLabel = isLeapMonth ? `閏${monthSeason}` : monthSeason;
  const dayLabel = LUNAR_DAYS[lunarDay] || "吉日";

  // 经典宫观朱丝栏年款（精炼15字，最宜蝇头小楷边栏竖题）
  const classicColophon = `道歷${daoistYearCn}年歲次${ganzhiYear}${monthLabel}吉旦`;
  // 含具体朔望日期的详款
  const detailedColophon = `道歷${daoistYearCn}年${ganzhiYear}${monthLabel}${dayLabel}吉時`;

  return {
    daoistYear,
    daoistYearCn,
    ganzhiYear,
    monthLabel,
    dayLabel,
    classicColophon,
    detailedColophon,
  };
}

export function buildDevoteeInscription(honorific, devoteeName, suffix) {
  const cleanName = (devoteeName || "").trim();
  if (!cleanName) {
    return "太上玄壇淨侶齋沐謹書";
  }
  return `${honorific || "信士"}${cleanName}${suffix || "齋沐奉請"}`;
}
