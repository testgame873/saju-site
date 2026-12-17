// 상품 목록 (가격은 기획서 임시안)
export const TOPICS = [
  { id: 'me', han: '命', name: '나의 흐름', sub: '평생 사주 · 대운 전체', price: 19900, preview: 'me' },
  { id: 'newyear', han: '新', name: '2027 신년운세', sub: '분야별 + 1~12월', price: 14900, preview: 'me', hot: true },
  { id: 'love', han: '戀', name: '연애·궁합', sub: '반복되는 연애 패턴', price: 6900, preview: 'love' },
  { id: 'reunion', han: '再', name: '재회', sub: '다시 이어질 구조인지', price: 7900, preview: 'love' },
  { id: 'money', han: '財', name: '재물', sub: '버는 길, 새는 구멍', price: 6900, preview: 'money' },
  { id: 'work', han: '業', name: '일·이직·사업', sub: '조직형인지 독립형인지', price: 6900, preview: 'me' },
  { id: 'study', han: '學', name: '학업·시험', sub: '집중력과 합격 시기', price: 6900, preview: 'me' },
  { id: 'fandom', han: '星', name: '최애 궁합', sub: '최애·캐릭터와 나', price: 4900, preview: 'love' },
  { id: 'monthly', han: '月', name: '월별 운세', sub: '이번 달 흐름', price: 4900, preview: 'me' },
  { id: 'choice', han: '擇', name: '선택 비교', sub: 'A냐 B냐', price: 4900, preview: 'me' },
]
export const SECTIONS = {
  me: ['원국 해부 — 격국·용신·가장 강한 요소', '성격 팩트폭격 — 겉과 속, 자기모순', '연애와 인간관계 패턴', '돈·직업·성공 가능성', '대운 10개 흐름과 지금 위치', '가장 매운 ROAST TOP 5', '현실적인 행동 5가지'],
  love: ['끌리는 사람 vs 실제로 맞는 사람', '연애에서 반복되는 실수', '집착·회피·통제 패턴', '올해와 내년 인연 시기', '관계에서 먼저 고칠 습관', '최종 ROAST 한 줄'],
  money: ['재성·식상 구조로 본 돈 버는 방식', '새는 구멍과 소비 패턴', '조직형 vs 독립형', '돈이 붙는 시기(대운·세운)', '현실적인 재테크 습관 5가지', '최종 ROAST 한 줄'],
}
export const won = n => n.toLocaleString('ko-KR') + '원'
