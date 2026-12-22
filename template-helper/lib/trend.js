import { EVENTS as SEASON } from './season-data.js';
import { ELEMENTS, TERMS } from './term-data.js';

export const EVENTS = [...SEASON, ...TERMS];
const TERM_NAMES = new Set(TERMS.map((e) => e[0]));
// 디자인허브 심사 20~30일(공식 FAQ) + 사용자가 찾아 쓸 14일
export const REVIEW = 30, LEAD = REVIEW + 14;

const DAY = 86400000;
const day = (y, m, d) => Date.UTC(y, m - 1, d) / DAY;
export const isoDay = (n) => new Date(n * DAY).toISOString().slice(0, 10);

/** 한국시간 오전 9시에 날짜가 바뀌는 기준일. KST 09:00 = UTC 00:00 */
export const chartDay = (now = Date.now()) => Math.floor(now / DAY);

const lunarFmt = new Intl.DateTimeFormat('en-u-ca-dangi', { timeZone: 'UTC', month: 'numeric', day: 'numeric' });
const cache = new Map();

/** 한국시간으로 n일 0시의 태양 황경(도). 오차 약 0.01도 */
function sunAt(n) {
  const d = n - 9 / 24 - 10957.5, rad = Math.PI / 180, g = (357.528 + 0.9856003 * d) * rad;
  return (((280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) % 360) + 360) % 360;
}

function dateIn(year, rule) {
  const key = year + rule.join();
  if (cache.has(key)) return cache.get(key);
  const [kind, a, b, c] = rule;
  let out = null;
  if (kind === 'fixed') out = day(year, a, b);
  if (kind === 'nth') {
    const first = day(year, a, 1);
    const wd = new Date(first * DAY).getUTCDay();
    out = first + ((c - wd + 7) % 7) + (b - 1) * 7;
  }
  if (kind === 'lunar') {
    const start = day(year, 1, 1);
    for (let i = 0; i < 366 && out === null; i++) {
      if (lunarFmt.format((start + i) * DAY) === `${a}/${b}`) out = start + i;
    }
  }
  if (kind === 'term') {
    // 황경이 a도를 지나는 날
    for (let n = day(year, 1, 1); out === null; n++) if ((sunAt(n) - a + 540) % 360 - 180 < 0 && (sunAt(n + 1) - a + 540) % 360 - 180 >= 0) out = n;
  }
  if (kind === 'bok') {
    // 초복: 하지부터 세 번째 경일(1970-01-01은 신일)
    out = dateIn(year, ['term', 90]);
    while (out % 10 !== 9) out++;
    out += 20;
  }
  if (kind === 'easter') {
    const g = year % 19, k = Math.floor(year / 100), h = (k - Math.floor(k / 4) - Math.floor((8 * k + 13) / 25) + 19 * g + 15) % 30;
    const i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    const j = (year + Math.floor(year / 4) + i + 2 - k + Math.floor(k / 4)) % 7;
    const l = i - j, m = 3 + Math.floor((l + 40) / 44);
    out = day(year, m, l + 28 - 31 * Math.floor(m / 4));
  }
  cache.set(key, out);
  return out;
}

export function nextDate(rule, today) {
  if (rule[0] === 'always') return null;
  const y = new Date(today * DAY).getUTCFullYear();
  return [y, y + 1].map((n) => dateIn(n, rule)).find((d) => d !== null && d >= today) ?? null;
}

/** 행사까지 남은 날 → 제작 시기 점수. 심사 기간을 빼고도 여유가 있는 44~74일 전이 100점 */
export function timing(left) {
  if (left === null) return { score: 50, label: '상시', tone: 'always' };
  const line = (x0, y0, x1, y1) => y0 + ((left - x0) / (x1 - x0)) * (y1 - y0);
  if (left < REVIEW) return { score: line(0, 5, REVIEW, 30), label: '늦음', tone: 'late' };
  if (left < LEAD) return { score: line(REVIEW, 70, LEAD, 100), label: '서두르기', tone: 'soon' };
  if (left <= 74) return { score: 100, label: '지금 제작', tone: 'gold' };
  if (left <= 110) return { score: line(74, 98, 110, 45), label: '준비 시작', tone: 'prep' };
  return { score: Math.max(0, line(110, 45, 220, 0)), label: '여유', tone: 'far' };
}

/** 언제까지 올려야 하는지 한 줄로 */
export function deadlineText(left, date) {
  if (left === null) return '마감 없음. 언제 올려도 됩니다.';
  const at = (n) => { const [, m, d] = isoDay(date - n).split('-'); return `${+m}월 ${+d}일`; };
  if (left < REVIEW) return '지금 올리면 심사 중에 행사가 지날 수 있어요. 내년용으로 준비하세요.';
  if (left < LEAD) return `권장 마감이 지났어요. 늦어도 ${at(REVIEW)}까지 올리세요.`;
  return `${at(LEAD)}까지 올리세요 (${left === LEAD ? '오늘 마감' : left - LEAD + '일 남음'})`;
}

const grade = (s) => (s >= 90 ? 'S' : s >= 75 ? 'A' : s >= 55 ? 'B' : 'C');

export function rankOn(today) {
  const all = [];
  for (const [event, rule, weight, items] of EVENTS) {
    const date = nextDate(rule, today);
    const left = date === null ? null : date - today;
    const t = timing(left);
    items.forEach(([keyword, type, title, sub, tags, tip], i) => {
      const score = t.score * 0.7 + weight * 0.3 - i * 1.5;
      all.push({ keyword, type, title, sub, tip, tags: tags.split(','), event, left, term: TERM_NAMES.has(event),
        elements: (ELEMENTS[event] ?? ELEMENTS[keyword] ?? '').split(',').filter(Boolean), deadline: date === null ? null : date - LEAD, due: deadlineText(left, date),
        date: date === null ? null : isoDay(date), label: t.label, tone: t.tone, score, grade: grade(score) });
    });
  }
  all.sort((a, b) => b.score - a.score || a.keyword.localeCompare(b.keyword, 'ko'));
  all.forEach((x, i) => { x.rank = i + 1; });
  return all;
}

export function chart(today = chartDay(), days = 30, top = 20) {
  const past = [];
  for (let i = days - 1; i >= 0; i--) past.push(new Map(rankOn(today - i).map((x) => [x.keyword, x.rank])));
  return rankOn(today).map((x) => {
    const history = past.map((m) => m.get(x.keyword));
    const before = history.at(-2);
    let streak = 0;
    for (let i = history.length - 1; i >= 0 && history[i] <= top; i--) streak++;
    return { ...x, history, streak, isNew: before > top && x.rank <= top, delta: before - x.rank };
  });
}
