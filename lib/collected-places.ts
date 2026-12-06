import type { Place } from './curated-places.ts'

/**
 * **Claude 가 공개 출처로 모은 곳** — 써니·뮤조가 직접 가 본 곳(lib/curated-places.ts 의 CURATED)과
 * 따로 둔다 (써니 2026-12-06: "직접 가 본 곳만으로는 한계가 있다. 구분만 지어 달라").
 *
 * 넣는 기준
 * - 지점·도로명 주소를 공식 출처(미쉐린 가이드·공식 사이트·서울/구청 관광 페이지)나 지도로 확인한 곳만
 * - `facts` 에는 출처에 적힌 사실만 — 맛 평가·가격은 쓰지 않는다. 시간은 자주 바뀌니 확인된 것만, 짧게
 * - 병원·의원은 넣지 않는다 (팀 규칙 3장 1번). 가게에서 받는 것도, 제휴 링크도 없다
 * - 확인 기록(출처 링크·확인 날짜·주의할 점)은 Claude 프로젝트 문서 `claude/collected-places.md`
 *
 * 지시문에서는 "우리가 가 본 곳"과 다른 제목으로 나가고, 우리 곳이 같은 자리에 맞으면 우리 곳이 먼저다.
 */

/**
 * 동네 이름 — 무료 초안 글에 이 말이 나오면 그 동네를 지난다고 본다 (소문자로 비교).
 * 초안은 손님 언어로 쓰이므로 한국어·영어·중국어(간체·번체)·일본어를 같이 적는다.
 */
const SINSA = ['신사', 'sinsa', '가로수길', 'garosu', '잠원', 'jamwon', '新沙', '林荫道', '林蔭道', 'カロスキル', '蚕院']
const APGUJEONG = ['압구정', 'apgujeong', '도산공원', 'dosan park', '狎鸥亭', '狎鷗亭', '狎鴎亭', '岛山公园', '島山公園']
const CHEONGDAM = ['청담', 'cheongdam', 'k-star road', '케이스타로드', '한류스타거리', '清潭']
const GANGNAM_STATION = ['강남역', 'gangnam station', '江南站', '江南駅', '역삼', 'yeoksam', '驿三', '駅三', '신논현', 'sinnonhyeon', '언주', 'eonju']

const BY = 'Claude 수집 2026-12-06'

export const COLLECTED: Place[] = [
  // ── 신사·압구정·청담 — 먹을 곳 ──
  {
    name: 'Saebyeokjip Cheongdam (새벽집 청담동점)',
    area: 'Gangnam/Cheongdam',
    near: [...CHEONGDAM, ...APGUJEONG],
    address: '6 Dosan-daero 101-gil, Gangnam-gu, Seoul',
    kind: 'restaurant',
    facts: 'Korean beef (hanwoo) restaurant open 24 hours, every day, in the same Cheongdam spot for over 30 years. '
      + 'Known for yukhoe bibimbap (bibimbap with seasoned raw beef) and grilled beef ribeye; beef soups such as galbitang too. '
      + 'A late-night favourite.',
    contains: ['beef', 'raw beef'],
    by: BY,
    sources: ['https://www.siksinhot.com/P/323', 'https://www.esquirekorea.co.kr/article/78815'],
  },
  {
    name: 'Yeongdong Seolleongtang (영동설렁탕)',
    area: 'Gangnam/Sinsa (near Sinsa Station)',
    near: [...SINSA],
    address: '24 Gangnam-daero 101an-gil, Seocho-gu, Seoul',
    kind: 'restaurant',
    facts: 'Seolleongtang — ox-bone soup with beef and thin wheat noodles — in a clear broth, served unseasoned: '
      + 'add salt, pepper and green onion at the table. An old local favourite for over 40 years. '
      + 'Open around the clock except a 15:00–17:00 break.',
    contains: ['beef'],
    by: BY,
    sources: ['https://www.esquirekorea.co.kr/article/78815', 'https://www.siksinhot.com/P/242582', 'https://hotplacehunter.co.kr/?p=89478'],
  },
  {
    name: 'Pro Soy Crab Sinsa main branch (프로간장게장 신사본점)',
    area: 'Gangnam/Sinsa (near Sinsa Station)',
    near: [...SINSA],
    address: '7 Gangnam-daero 97-gil, Seocho-gu, Seoul',
    kind: 'restaurant',
    facts: 'Ganjang gejang — raw blue crab marinated in soy sauce — and a spicy marinated version. '
      + 'One of the best-known soy-crab restaurants in Seoul and popular with visitors from abroad.',
    contains: ['raw crab', 'shellfish'],
    by: BY,
    sources: ['https://www.siksinhot.com/P/242316', 'https://polle.com/place/28qMFZ'],
  },
  {
    name: 'Gebang Sikdang (게방식당)',
    area: 'Gangnam/Apgujeong Rodeo',
    near: [...APGUJEONG, ...CHEONGDAM],
    address: '17 Seolleung-ro 131-gil, Gangnam-gu, Seoul',
    kind: 'restaurant',
    facts: 'Soy-marinated crab set: one female blue crab with rice, seaweed soup, laver and the day\'s side dishes; '
      + 'a spicy marinated crab is the other choice. Michelin Bib Gourmand, and easy for solo diners.',
    contains: ['raw crab', 'shellfish'],
    by: BY,
    sources: ['https://guide.michelin.com/kr/ko/seoul-capital-area/kr-seoul/restaurant/gebang-sikdang', 'https://www.siksinhot.com/P/630120'],
  },
  {
    name: 'Jinmi Pyeongyang Naengmyeon (진미평양냉면)',
    area: 'Gangnam/Hakdong (between Nonhyeon and Cheongdam)',
    near: [...APGUJEONG, ...CHEONGDAM, '학동', 'hakdong', '논현', 'nonhyeon'],
    address: '305-3 Hakdong-ro, Gangnam-gu, Seoul',
    kind: 'restaurant',
    facts: 'Pyongyang-style cold buckwheat noodles in a light beef broth, with North Korean-style dumplings and '
      + 'sliced boiled meat on the side. Listed in the Michelin Guide Seoul.',
    contains: ['beef', 'pork'],
    by: BY,
    sources: ['https://guide.michelin.com/kr/ko/seoul-capital-area/kr-seoul/restaurant/jinmi-pyungyang-naengmyeon'],
  },
  // ── 카페 ──
  {
    name: 'London Bagel Museum Dosan (런던베이글뮤지엄 도산점)',
    area: 'Gangnam/Apgujeong Rodeo (Dosan Park side)',
    near: [...APGUJEONG],
    address: '33 Eonju-ro 168-gil, Gangnam-gu, Seoul',
    kind: 'cafe',
    facts: 'Bagels, bagel sandwiches and many cream-cheese flavours in a London-bakery-style room. Opens 08:00. '
      + 'Queues are long — even takeaway can take 20 minutes or more on weekend mornings, so come early on a weekday. '
      + 'No children allowed (a "no-kids zone").',
    by: BY,
    sources: ['https://www.siksinhot.com/P/1444441'],
  },
  // ── 볼거리 ──
  {
    name: 'Gentle Monster Haus Dosan (젠틀몬스터 하우스 도산)',
    area: 'Gangnam/Apgujeong Rodeo (Dosan Park side)',
    near: [...APGUJEONG, ...SINSA],
    address: '50 Apgujeong-ro 46-gil, Gangnam-gu, Seoul',
    kind: 'activity',
    facts: 'Flagship of the Korean eyewear brand Gentle Monster, laid out like an art installation; '
      + 'Nudake dessert café in the basement and Tamburins (fragrance) on the 4th floor. Open every day 11:00–21:00.',
    by: BY,
    sources: ['https://korean.visitseoul.net/shopping/GentleMonsterHausDosan/KOPozt8oi'],
  },
  {
    name: 'Dosan Park and Dosan Ahn Chang-ho Memorial Hall (도산공원·도산안창호기념관)',
    area: 'Gangnam/Apgujeong (between Garosu-gil and Apgujeong Rodeo)',
    near: [...APGUJEONG, ...SINSA],
    address: '20 Dosan-daero 45-gil, Gangnam-gu, Seoul',
    kind: 'activity',
    facts: 'A quiet park laid out in 1973 in honour of independence activist Ahn Chang-ho, with his tomb, a statue and '
      + 'a small memorial hall. A calm break between the boutiques of Garosu-gil and Apgujeong Rodeo.',
    by: BY,
    sources: ['https://mediahub.seoul.go.kr/archives/1261040', 'https://www.ktriptips.com/kor/culture/130926'],
  },
  {
    name: 'SONGEUN art space (송은)',
    area: 'Gangnam/Cheongdam',
    near: [...CHEONGDAM, ...APGUJEONG],
    address: '441 Dosan-daero, Gangnam-gu, Seoul',
    kind: 'activity',
    facts: 'Free contemporary art space in a building by the Swiss architects Herzog & de Meuron. '
      + 'Entry is free but must be booked in advance (Naver booking); Monday–Saturday 11:00–18:30, closed Sundays and '
      + 'public holidays, and closed between exhibitions — tell them to check songeun.or.kr before going.',
    by: BY,
    sources: ['https://songeun.stibee.com/p/34', 'https://www.gangnam.go.kr/office/gfac/board/gfac_artcube_02/514/view.do?mid=gfac_artcube_02', 'https://heypop.kr/?p=112766'],
  },
  {
    name: 'K-Star Road (한류스타거리)',
    area: 'Gangnam/Apgujeong Rodeo to Cheongdam',
    near: [...CHEONGDAM, ...APGUJEONG],
    address: 'Apgujeong-ro, from Apgujeong Rodeo Station (exit 2) to Cheongdam intersection, Gangnam-gu, Seoul',
    kind: 'activity',
    facts: 'About 1 km of Apgujeong-ro lined with 1.5 m "GangnamDol" art-toy statues of K-pop groups (17 of them, plus one 3 m statue). '
      + 'Free and open any time; about 30 minutes to see them all. The statues show the groups of when the road was made, '
      + 'not today\'s line-up.',
    by: BY,
    sources: ['https://www.gangnam.go.kr/board/article/2743/view.do?mid=ID01_05013', 'https://koreatodo.com/k-star-road-gangnamdo', 'https://thesoulofseoul.net/explore-k-star-road-in-gangnam-where-to-see-bts-exo-and-more-in-seoul/'],
  },
  {
    name: 'Jamwon Han River Park (잠원한강공원)',
    area: 'Gangnam/Sinsa (riverside)',
    near: [...SINSA],
    address: '221-124 Jamwon-ro, Seocho-gu, Seoul',
    kind: 'activity',
    facts: 'Riverside park along the south bank between Yeongdong and Banpo bridges, with a long bike path. '
      + 'About 17 minutes\' walk from Sinsa Station exit 5 — good for a sunset walk.',
    by: BY,
    sources: ['https://hangang.seoul.go.kr/archives/46678', 'https://mediahub.seoul.go.kr/archives/2007395'],
  },
  // ── 묵을 곳 ──
  {
    name: 'Andaz Seoul Gangnam (안다즈 서울 강남)',
    area: 'Gangnam/Apgujeong (Apgujeong Station)',
    near: [...APGUJEONG, ...SINSA],
    address: '854 Nonhyeon-ro, Gangnam-gu, Seoul',
    kind: 'stay',
    facts: 'Hyatt luxury hotel with 241 rooms, connected directly to Apgujeong Station (Line 3); interiors inspired by '
      + 'Korean bojagi wrapping cloth; indoor pool. Walkable to Garosu-gil and Apgujeong Rodeo.',
    by: BY,
    sources: ['https://www.hospitalitynet.org/announcement/41003607/andaz-seoul-gangnam---%EC%95%88%EB%8B%A4%EC%A6%88-%EC%84%9C%EC%9A%B8-%EA%B0%95%EB%82%A8.html', 'https://www.hotelscombined.co.kr/Hotel/Andaz_Seoul_Gangnam.htm'],
  },
  {
    name: 'Josun Palace, a Luxury Collection Hotel (조선 팰리스 서울 강남)',
    area: 'Gangnam/Gangnam Station–Yeoksam',
    near: [...GANGNAM_STATION],
    address: '231 Teheran-ro, Gangnam-gu, Seoul',
    kind: 'stay',
    facts: 'Luxury hotel with 254 rooms on Teheran-ro, near Yeoksam Station and one stop from Gangnam Station (Line 2); '
      + 'skyline views from the rooms.',
    by: BY,
    sources: ['https://info.koreacharts.com/tour/2783723/contents.html', 'https://guide.michelin.com/en/hotels-stays/seoul/josun-palace-a-luxury-collection-hotel-seoul-12550'],
  },
  {
    name: 'Hotel Cappuccino (호텔 카푸치노)',
    area: 'Gangnam/Eonju–Sinnonhyeon',
    near: [...GANGNAM_STATION, '논현', 'nonhyeon'],
    address: '155 Bongeunsa-ro, Gangnam-gu, Seoul',
    kind: 'stay',
    facts: 'Mid-range design hotel about 3 minutes\' walk from Eonju Station (Line 9), within reach of Sinnonhyeon and Gangnam stations; '
      + 'some rooms take pets; rooftop bar.',
    by: BY,
    sources: ['https://www.booking.com/hotel/kr/cappuccino.en-gb.html', 'https://thecalmchronicle.com/hotel-cappuccino-a-trendy-instagrammable-hotel-in-gangnam/', 'https://mom-mom.net/travel/properties/64f80baaacd3f742aa51a650'],
  },
]
