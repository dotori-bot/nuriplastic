// 규격 검사: 미리캔버스 디자인허브 공식 도움말(2026-12-22 확인)의 템플릿 규칙
const DOC = 'https://miricanvas-designhub.zendesk.com/hc/ko/articles/';
export const SOURCES = {
  design: ['템플릿 디자인 가이드', DOC + '24701872100633'], caution: ['템플릿 제작 시 주의사항', DOC + '24489247837081'],
  meta: ['템플릿 메타데이터 작성 가이드', DOC + '24707071882521'], upload: ['템플릿 업로드', DOC + '24707037304857'],
  faq: ['자주 묻는 질문', DOC + '24750212381977'], legal: ['법률상 이슈', DOC + '21080463714201'], tech: ['기술상 이슈', DOC + '21080484074137'],
  person: ['인물사진 사용 시 주의사항', 'https://miri-design.zendesk.com/hc/ko/articles/48245191021849'], print: ['인쇄영역 가이드', 'https://miri-design.zendesk.com/hc/ko/articles/49909012882457'],
};
export const NOTICE = '페이지 내 인물 사진은 샘플이미지 입니다.';

// 크기는 공식 표가 아니라, 유형별 최신 등록 템플릿 60개에서 확인한 값(px)이다
export const SPEC = {
  발표자료: { sizes: [[1920, 1080]], multi: true }, 카드뉴스: { sizes: [[1080, 1080], [1080, 1350]], multi: true },
  SNS: { sizes: [[1080, 1080], [4535, 4535]] }, 포스터: { sizes: [[891, 1260], [1123, 1587]] }, 안내문: { sizes: [[794, 1123]] },
};

// 공식 문서가 직접 금지한 말과, 유형 이름일 수 있어 확인만 권하는 말
const BANNED = ['템플릿', '프레젠테이션', '프리젠테이션', '카드 ?뉴스', '포스터', '소셜 ?미디어', '정사각형', 'PPT', '피피티'];
const MAYBE = ['배너', '현수막', '썸네일', '상세 ?페이지', '명함', '전단지?', '세로형', '가로형'];
const BRANDS = ['인스타그램', '인스타', '유튜브', '페이스북', '카카오톡', '네이버', '구글', '틱톡', '스타벅스', '디즈니', '포켓몬', '레고', '산리오', '나이키', '삼성전자', '아이폰', '갤럭시'];
const COLORS = '빨강|빨간|레드|주황|오렌지|노랑|노란|옐로|초록|녹색|그린|연두|카키|민트|라임|파랑|파란|블루|하늘|남색|네이비|보라|퍼플|라벤더|분홍|핑크|갈색|브라운|베이지|아이보리|회색|그레이|흑백|검정|검은|블랙|흰|하얀|화이트|네온|실버|골드|금색|은색|무지개|형광|버건디|크림|청록|파스텔';
const STYLES = '심플|모던|기본|단순|미니멀|전통|동양|한국적|레트로|복고|빈티지|사이버|개그|병맛|팝|키치|아기자기|고급|럭셔리|명품|판타지|클래식|중세|로판|르네상스|SF|기하학|자연|트로피칼|트렌드|귀여|귀엽|예쁜|강렬|강조|재밌|재미|웃긴|청량|산뜻|상큼|공포|어두운|감성|밝은|따뜻|몽환|편안|멋진|시원|깔끔|화려|알록달록|내추럴|우아|정갈|크롬|손그림|일러스트';
const find = (text, words) => words.filter((w) => new RegExp(w, 'i').test(text)).map((w) => text.match(new RegExp(w, 'i'))[0]);
const strip = (text) => text.replace(new RegExp(BANNED.join('|'), 'gi'), ' ').replace(/\s+/g, ' ').trim();

export const splitKeywords = (text) => text.split(/[,\n#]/).map((k) => k.trim()).filter(Boolean);
/** 금지어와 중복을 빼고 25개로 줄인 키워드 */
export const cleanKeywords = (list) => [...new Set(list.map(strip).filter(Boolean))].slice(0, 25);
/** 금지어를 뺀 이름. 남는 말이 어색할 수 있어 사람이 한 번 봐야 한다 */
export const cleanName = strip;

const PURPOSE = '안내|홍보|모집|초대|인사|축하|광고|소개|공고|캠페인|예방|수칙|계획|보고|교육|공지|기념|신청|감사|돕기|시간표|정보|추모|응원|편지|규칙|소개서|계획서|보고서';
const STYLE_OF = { 할인: '강렬한', 공지: '깔끔한', 시즌: '따뜻한', 정보: '심플한' }, PURPOSE_OF = { 할인: '홍보', 공지: '안내', 시즌: '인사', 정보: '안내' };
/** 시안 색에서 이름에 쓸 색상 말을 고른다. 배경이 흰색에 가까우면 강조색을 본다 */
export function colorWord({ name = '', bg, accent }) {
  if (name === '와인 레드') return '버건디';
  const said = name.match(new RegExp(COLORS))?.[0];
  if (said) return said === '하늘' ? '하늘색' : said;
  const hsl = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2;
    return { l, s: d && d / (1 - Math.abs(2 * l - 1)), h: d && 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4) };
  };
  const base = hsl(bg), { h, s, l } = base.l > .85 ? hsl(accent) : base;
  if (s < .12) return l < .25 ? '검정' : l > .85 ? '흰색' : '회색';
  if (h >= 15 && h < 45 && l < .4) return '갈색';
  return [[15, '빨강'], [42, '주황'], [68, '노랑'], [165, '초록'], [195, '청록'], [225, '파랑'], [255, '남색'], [290, '보라'], [345, '분홍'], [361, '빨강']].find(([end]) => h < end)[1];
}
/** 공식 순서(색상 + 느낌 + 주제 + 용도)로 이름 초안을 만든다. 유형 이름은 넣지 않는다 */
export function suggestName({ subject, topic, palette }) {
  // 초대장·안내문은 용도만 남기고, 유형으로 읽힐 수 있는 끝말은 뺀다
  let what = strip(subject.replace(/\s+/g, ' ')).replace(/초대장/g, '초대').replace(/안내문/g, '안내').replace(/메뉴판/g, '메뉴').replace(new RegExp(MAYBE.join('|'), 'g'), ' ').replace(/ 카드(?= |$)/g, ' ').replace(/\s+/g, ' ').trim();
  if (!new RegExp(`(${PURPOSE})$`).test(what)) what = `${what} ${/(축제|행사|파티|대회|이벤트)$/.test(what) ? '홍보' : /메뉴$/.test(what) ? '안내' : PURPOSE_OF[topic] ?? '안내'}`.trim();
  const plain = what.replace(/화이트데이|블랙프라이데이/g, ''), has = (re) => new RegExp(re, 'i').test(plain); // 색이 아닌 행사 이름
  return [has(COLORS) ? '' : colorWord(palette), has(STYLES) ? '' : /추모|기념/.test(what) ? '정갈한' : STYLE_OF[topic] ?? '심플한', what].filter(Boolean).join(' ');
}

const near = (a, b) => Math.abs(a / b - 1) < .015;
export function checkSize(type, w, h) {
  const spec = SPEC[type];
  if (!spec || !w || !h) return null;
  if (w <= 600 && h <= 600) { w = w * 96 / 25.4; h = h * 96 / 25.4; } // mm로 적은 값
  if (spec.sizes.some(([a, b]) => Math.abs(a - w) <= 2 && Math.abs(b - h) <= 2)) return 'ok';
  return spec.sizes.some(([a, b]) => near(a / b, w / h)) ? 'scale' : 'ratio';
}

/**
 * v: { type, w, h, pages, variants, url, name, keywords:[], text, person, print, images:[{name,w,h,code}] }
 * 반환: [{ level: 'fix'|'look'|'ok', title, how, src }]
 */
export function inspect(v) {
  const out = [], add = (level, title, how, src) => out.push({ level, title, how, src });
  const spec = SPEC[v.type], sizes = spec?.sizes.map((s) => s.join('×')).join(' 또는 ');

  const size = checkSize(v.type, v.w, v.h);
  if (size === 'ok') add('ok', '크기가 유형과 맞음', '', 'upload');
  else if (size === 'scale') add('look', `비율은 맞지만 흔한 크기가 아님 (${v.w}×${v.h})`, `등록된 ${v.type} 템플릿은 보통 ${sizes}px입니다. 업로드 때 '동일한 사이즈의 템플릿 타입이 없습니다'가 나오면 에디터 왼쪽 위에서 크기를 바꾸세요.`, 'faq');
  else if (size === 'ratio') add('fix', `${v.type} 크기가 아님 (${v.w}×${v.h})`, `에디터 왼쪽 위에서 ${sizes}px로 바꾸세요. 실제로 다른 유형이면 위에서 유형을 다시 고르세요.`, 'design');
  else add('look', '크기를 적지 않아 검사하지 못함', '에디터 왼쪽 위에 보이는 가로·세로 값을 적어 주세요.', 'design');
  if (v.type === '카드뉴스' && v.w && near(v.w / v.h, 1080 / 1350)) add('look', '세로형 카드뉴스', '정사각형과 다른 유형일 수 있습니다. 업로드 때 유형이 세로형으로 골라졌는지 보세요.', 'upload');
  const bad = spec ? (v.images ?? []).filter((i) => !spec.sizes.some(([a, b]) => near(a / b, i.w / i.h))) : [];
  if (bad.length) add('fix', `${v.type} 비율이 아닌 이미지 ${bad.length}장`, `${bad.slice(0, 5).map((i) => `${i.name} (${i.w}×${i.h})`).join(', ')}. 해당 페이지의 크기를 맞추세요.`, 'design');
  const codes = (v.images ?? []).filter((i) => i.code);
  if (codes.length) add('fix', `QR·바코드 발견: ${codes.map((i) => i.name).join(', ')}`, 'QR·바코드가 있으면 제출할 수 없습니다. 지우고 안내 문구나 그림으로 바꾸세요.', 'caution');

  if (v.pages > 1 && v.variants > 1) add('fix', '여러 장짜리 템플릿의 변형 디자인', '변형은 한 장짜리만 낼 수 있습니다. 변형본을 빼고 원본 하나만 제출하세요.', 'design');
  else if (v.variants > 3) add('fix', `변형 디자인이 너무 많음 (${v.variants}개)`, '원본을 포함해 3개까지만 낼 수 있습니다.', 'design');
  if (v.pages > 1 && spec && !spec.multi) add('look', `${v.type}인데 ${v.pages}장`, '한 주소에는 템플릿 하나만 낼 수 있습니다. 서로 다른 디자인이면 문서를 나누세요. 조사한 실제 템플릿은 대부분 한 장이었습니다.', 'faq');

  if (v.url) {
    if (/\/(v|p)\/[\w-]+/.test(v.url)) add('fix', '공유 링크를 넣음', '공유하기로 만든 주소는 쓸 수 없습니다. 편집 중인 에디터의 주소창 주소를 복사하세요.', 'faq');
    else if (!/^https:\/\/www\.miricanvas\.com\/.*design/.test(v.url)) add('look', '에디터 주소가 맞는지 확인', '미리캔버스에서 문서를 편집할 때 주소창에 보이는 주소여야 합니다.', 'upload');
    else add('ok', '제출 주소 형식', '', 'upload');
  }

  const name = v.name.trim();
  if (!name) add('look', '이름을 적지 않아 검사하지 못함', "'색상 + 느낌 + 주제 + 용도' 순서로 적으세요. 예: 빨강 모던 겨울 세일 홍보", 'meta');
  else {
    const no = find(name, BANNED), maybe = find(name, MAYBE);
    if (no.length) add('fix', `이름에 유형 이름이 있음: ${no.join(', ')}`, `유형 이름을 빼세요. 예: ${strip(name) || '빨강 모던 겨울 세일 홍보'}`, 'meta');
    else add('ok', '이름에 금지된 유형 이름 없음', '', 'meta');
    if (maybe.length) add('look', `유형 이름일 수 있는 말: ${maybe.join(', ')}`, '미리캔버스 유형 이름이라면 빼세요.', 'meta');
    const miss = [[COLORS, '색상'], [STYLES, '느낌']].filter(([re]) => !new RegExp(re, 'i').test(name)).map(([, t]) => t);
    if (miss.length) add('look', `이름에 ${miss.join('·')}이 안 보임`, "가이드 형식은 '색상 + 느낌 + 주제 + 용도'입니다. 예: 빨강 모던 겨울 세일 홍보", 'meta');
    if (name.split(/\s+/).length < 3) add('look', '이름이 짧음', '주제를 구체적으로 적으세요. 예: 페어 → 베이커리 페어', 'meta');
  }

  const keys = v.keywords;
  if (!keys.length) add('look', '키워드를 적지 않아 검사하지 못함', '디자인과 관련된 말만 25개까지 적으세요.', 'meta');
  else {
    if (keys.length > 25) add('fix', `키워드가 ${keys.length}개`, `25개까지만 됩니다. ${keys.length - 25}개를 빼세요.`, 'meta');
    else add('ok', `키워드 개수 ${keys.length}개`, '', 'meta');
    const no = keys.filter((k) => find(k, BANNED).length), dup = [...new Set(keys.filter((k, i) => keys.indexOf(k) !== i))];
    if (no.length) add('fix', `키워드에 유형 이름이 있음: ${no.join(', ')}`, '유형이나 형식을 가리키는 말은 빼세요.', 'faq');
    if (dup.length) add('look', `겹치는 키워드: ${dup.join(', ')}`, '하나만 남기고 다른 말로 바꾸세요.', 'meta');
  }
  const brand = [...new Set(find([name, ...keys, v.text].join('\n'), BRANDS))];
  if (brand.length) add('look', `상표일 수 있는 말: ${brand.join(', ')}`, '브랜드·상호·제품 이름은 상표권 문제가 될 수 있습니다. 일반적인 말로 바꾸세요.', 'legal');

  const text = v.text.trim();
  if (v.person && !v.print) {
    if (/인물\s*(사진|영상)[은는]?\s*샘플\s*(이미지|동영상|영상)/.test(text)) add('ok', '인물 안내 문구 있음', '', 'caution');
    else add('fix', '인물 안내 문구가 없음', `인물이 나온 페이지에 이 문구를 넣으세요: ${NOTICE}`, 'person');
  }
  if (!text) add('look', '템플릿 문구를 넣지 않아 검사하지 못함', '템플릿에 쓴 글을 붙여넣으면 링크·연락처·상표를 함께 찾습니다.', 'tech');
  else {
    const link = text.match(/(https?:\/\/|www\.)\S+|[\w-]+\.(com|net|kr|io)\b\S*/i), phone = text.match(/01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/);
    if (link) add('look', `링크가 있음: ${link[0].slice(0, 40)}`, '다른 페이지로 이어지는 링크는 거부될 수 있습니다. 지우거나 "주소를 입력하세요"처럼 바꾸세요.', 'tech');
    if (phone && /[1-9]/.test(phone[0].slice(3))) add('look', `실제 번호처럼 보임: ${phone[0]}`, '개인정보로 보일 수 있습니다. 010-0000-0000처럼 바꾸세요.', 'legal');
    if (!link && !(phone && /[1-9]/.test(phone[0].slice(3)))) add('ok', '문구에 링크·실제 전화번호 없음', '', 'tech');
  }
  return out;
}

/** 파일이나 글만으로는 알 수 없어 에디터에서 눈으로 확인할 항목 */
export const EYE = [
  { id: 'bg', title: '단색 배경은 배경색으로 넣었다', how: '큰 사각형을 깔았다면 지우고 배경 > 배경색에서 고르세요. 사진·그림 배경은 우클릭 > 배경으로 만들기를 쓰세요.', src: 'design' },
  { id: 'frame', title: '사진은 모두 프레임 안에 있다', how: '요소 > 프레임을 불러와 사진을 끌어다 넣으세요. 사진만 따로 놓을 수 없습니다.', src: 'design' },
  { id: 'top', title: '글자가 맨 위 레이어에 있다', how: '레이어 창(Ctrl+Shift+Y)에서 글자를 맨 위로 옮기세요.', src: 'design' },
  { id: 'group', title: '글자끼리 그룹으로 묶지 않았다', how: '묶인 글자를 골라 그룹을 푸세요.', src: 'design' },
  { id: 'crop', title: '요소의 선택 상자가 그림에 딱 맞는다', how: '사진·PNG는 더블클릭해 빈 영역을 줄이고, 줄일 수 없는 요소는 다른 것으로 바꾸세요.', src: 'design' },
  { id: 'align', title: '간격과 정렬이 고르다', how: '왼쪽에 있는 글은 왼쪽 정렬처럼 위치와 정렬을 맞추세요.', src: 'design' },
  { id: 'copy', title: '다른 템플릿과 색·배치·스타일이 같지 않다', how: '참고한 템플릿과 나란히 놓고 보세요. 같다면 배치와 색을 바꾸세요. 저작권 침해로 봅니다.', src: 'caution' },
  { id: 'radial', title: '방사형 배경을 쓰지 않았다', how: '가운데서 빛살이 퍼지는 배경은 다른 배경으로 바꾸세요.', src: 'caution' },
  { id: 'code', title: 'QR·바코드가 없다', how: '모두 지우세요. 미리캔버스 QR/바코드 기능도 쓰지 않습니다.', src: 'caution' },
  { id: 'rights', title: '로고·캐릭터·유명인·혐오 표현이 없고 내 권리로 낼 수 있다', how: '문제가 되는 그림과 문구를 빼세요. 다른 곳과 독점 계약했거나 저작권을 판 디자인은 낼 수 없습니다.', src: 'legal' },
  { id: 'argo', title: "'아고' 캐릭터를 변형하지 않았다", how: '썼다면 제공된 모양 그대로 두세요.', src: 'caution' },
  { id: 'print', title: '인쇄 안전영역을 지켰다', how: '인쇄영역 가이드로 확인하고, 확인 뒤 문서 크기가 바뀌었다면 되돌리세요.', src: 'print', print: true },
  { id: 'wait', title: '심사가 끝날 때까지 문서를 고치거나 지우지 않는다', how: '심사 중에 고치면 오류가 나거나 비공개될 수 있습니다. 새 디자인은 새 문서로 만드세요.', src: 'upload' },
];
