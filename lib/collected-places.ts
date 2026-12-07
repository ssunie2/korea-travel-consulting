import type { Place } from './curated-places.ts'

/**
 * **Claude 가 공개 출처로 모은 곳** — 써니·뮤조가 직접 가 본 곳(lib/curated-places.ts 의 CURATED)과
 * 따로 둔다 (써니 2026-12-06: "직접 가 본 곳만으로는 한계가 있다. 구분만 지어 달라").
 *
 * 넣는 기준
 * - 지점·도로명 주소를 공식 출처(미쉐린 가이드·공식 사이트·서울/구청 관광 페이지)나 지도로 확인한 곳만
 * - `facts` 에는 출처에 적힌 사실만 — 맛 평가·가격은 쓰지 않는다. 시간은 자주 바뀌니 확인된 것만, 짧게
 * - 병원·의원은 넣지 않는다 (팀 규칙 3장 1번). 가게에서 받는 것도, 제휴 링크도 없다
 * - 사건·사고·논란 보도는 **두 가지로 나눈다** (써니 2026-12-06 "브랜드 이미지를 깎을 수 없다" → 2026-12-07 고침)
 *   - **여행자가 겪는 일**(안전사고·강풍 운행 중단·긴 줄·바가지·휴관)은 빼지 않는다. `facts` 에 주의·팁으로 적는다 —
 *     할 일만 쓰고 가게를 탓하지 않는다. "케이블카 사고를 따지면 엘리베이터·놀이기구도 다 빠진다"(써니)
 *   - **가게가 저지른 일**(노동 문제·폭행·차별·위생 위반 처분)은 여행자에게 줄 팁이 없다. 넣으면 "논란 가게를 추천한 것"만
 *     남으니 계속 뺀다 — 런던베이글뮤지엄(노동 문제 보도)·프로간장게장(2012 가게 간 집단폭행 보도)·
 *     필동면옥(2023–25 식품위생법 위반 미쉐린 식당 17곳 명단, 2026-08 보도 — 내용 미상이라 써니 판단 전까지 뺌)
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
const COEX = ['코엑스', 'coex', '삼성역', '삼성동', 'samseong', '봉은사', 'bongeunsa', '별마당', 'starfield', '三成', '奉恩寺', '星空图书馆', '星空圖書館', 'コエックス', 'ピョルマダン']
const SEOLLEUNG = ['선릉', '선정릉', 'seolleung', '宣陵', '宣靖陵', 'ソンルン']
const JAMSIL = ['잠실', 'jamsil', '석촌', 'seokchon', '송리단길', 'songnidan', '롯데월드', 'lotte world', '올림픽공원', 'olympic park', '방이', 'bangi',
  '蚕室', '蠶室', '石村', '乐天世界', '樂天世界', 'ロッテワールド', '奥林匹克公园', '奧林匹克公園', 'オリンピック公園', '芳荑']
const MYEONGDONG = ['명동', 'myeongdong', '을지로', 'euljiro', '충무로', 'chungmuro', '明洞', '乙支路', '忠武路', 'ミョンドン']
const NAMDAEMUN = ['남대문', 'namdaemun', '회현', 'hoehyeon', '숭례문', '南大门', '南大門', '会贤', '會賢', '崇礼门', '崇禮門']
const NAMSAN = ['남산', 'namsan', '서울타워', 'seoul tower', '南山', '首尔塔', '首爾塔', 'ソウルタワー']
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
    price: 'free',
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
    price: 'free',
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
    price: 'free',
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
    price: 'high',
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
    price: 'high',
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
    price: 'mid',
    by: BY,
    sources: ['https://www.booking.com/hotel/kr/cappuccino.en-gb.html', 'https://thecalmchronicle.com/hotel-cappuccino-a-trendy-instagrammable-hotel-in-gangnam/', 'https://mom-mom.net/travel/properties/64f80baaacd3f742aa51a650'],
  },

  // ━━ 2차 — 코엑스·봉은사·잠실 (2026-12-06) ━━
  // ── 먹을 곳 ──
  {
    name: 'Nongmin Baegam Sundae main branch (농민백암순대 본점)',
    area: 'Gangnam/Seolleung (one stop from Samseong/COEX)',
    near: [...SEOLLEUNG, ...COEX],
    address: '40-4 Seolleung-ro 86-gil, Gangnam-gu, Seoul',
    kind: 'restaurant',
    facts: 'Sundae-gukbap — a rich pork soup with Baegam-style sundae (a lighter pork sausage) and sliced pork. '
      + 'One of the best-known sundae-soup places in Seoul, so waits of an hour are common: write your name on the paper list '
      + 'by the door and stay close — names are crossed out if you are not there when called. '
      + 'The main building and the annex face each other across the alley. About 6 minutes\' walk from Seolleung Station.',
    contains: ['pork', 'offal'],
    by: BY,
    sources: ['https://www.siksinhot.com/P/316304', 'https://magazine.hankyung.com/business/article/202610016709b', 'https://world.nol.com/en/content/pois/b915d32c-a060-4300-926a-f15252e2d049'],
  },
  {
    name: 'Bongpiyang Bangi main branch (봉피양 방이점)',
    area: 'Songpa/Bangi (near Olympic Park)',
    near: [...JAMSIL],
    address: '1-4 Yangjae-daero 71-gil, Songpa-gu, Seoul',
    kind: 'restaurant',
    facts: 'The main branch of Bongpiyang (run by the Byeokje Galbi group): Pyongyang-style cold buckwheat noodles — broth made every '
      + 'morning from Korean beef, noodles made in-house — and grilled pork galbi in a herb marinade; Korean-beef patties too.',
    contains: ['pork', 'beef'],
    by: BY,
    sources: ['https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?vcontsId=193200', 'https://polle.com/place/4NrUVe/%EB%B4%89%ED%94%BC%EC%96%91'],
  },
  {
    name: 'Jamsil Saemaeul Traditional Market (잠실 새마을전통시장)',
    area: 'Songpa/Jamsilsaenae (next to Jamsil Baseball Stadium)',
    near: [...JAMSIL, '새마을', 'saemaeul', '잠실새내', 'jamsilsaenae', '잠실야구장'],
    address: '24 Seokchonhosu-ro 12-gil, Songpa-gu, Seoul',
    kind: 'restaurant',
    facts: 'A neighbourhood market of about 50 years, 4 minutes\' walk from Jamsilsaenae Station (Line 2) and next to Jamsil Baseball Stadium. '
      + 'Ballpark food to take away — jokbal (braised pork trotters), fried chicken, dumplings, tteokbokki — and snacks such as '
      + 'kkwabaegi (twisted doughnuts). Liveliest on baseball nights; each stall keeps its own hours.',
    contains: ['pork'],
    price: 'budget',
    by: BY,
    sources: ['https://mediahub.seoul.go.kr/archives/1215221', 'https://bofuregi.blogspot.com/2024/08/jamsil-saemaul-traditional-market-in-seoul-and-nearby-attractions.html'],
  },
  // ── 볼거리 ──
  {
    name: 'Bongeunsa Temple (봉은사)',
    area: 'Gangnam/Samseong (across from COEX)',
    near: [...COEX],
    address: '531 Bongeunsa-ro, Gangnam-gu, Seoul',
    kind: 'activity',
    facts: 'A thousand-year-old Buddhist temple across the road from COEX, right outside Bongeunsa Station (Line 9) exit 1. Free to enter. '
      + 'Short temple-experience programmes for visitors (tea meditation, a temple walk) run on set days — times change, so check first.',
    price: 'free',
    by: BY,
    sources: ['https://www.trvlogue.com/ko/seoul-bongeunsa-temple-guide', 'https://mediahub.seoul.go.kr/archives/2019030', 'https://www.reportera.co.kr/travel/bongeunsa-temple-seoul-city/'],
  },
  {
    name: 'Starfield Library (별마당도서관)',
    area: 'Gangnam/Samseong (inside COEX Mall)',
    near: [...COEX],
    address: 'COEX Mall, 513 Yeongdong-daero, Gangnam-gu, Seoul',
    kind: 'activity',
    facts: 'A free, open library in the middle of COEX Mall with 13 m-high bookshelves and hundreds of magazines, many from abroad. '
      + 'Open every day 10:30–22:00. Linked underground to Samseong Station (Line 2) and Bongeunsa Station (Line 9, exit 7).',
    price: 'free',
    by: BY,
    sources: ['https://www.yugacrew.com/crewletter/starfield-lib', 'https://seoulstart.com/places/starfield-library', 'https://mediahub.seoul.go.kr/archives/1094120'],
  },
  {
    name: 'COEX Aquarium (코엑스 아쿠아리움)',
    area: 'Gangnam/Samseong (inside COEX Mall)',
    near: [...COEX],
    address: 'COEX Mall, 513 Yeongdong-daero, Gangnam-gu, Seoul',
    kind: 'activity',
    facts: 'A large indoor aquarium in COEX Mall — good for children and rainy days. 10:00–20:00, last entry 19:00; ticketed.',
    by: BY,
    sources: ['https://www.yugacrew.com/crewletter/coex-things-to-do'],
  },
  {
    name: 'Seolleung and Jeongneung Royal Tombs (선릉과 정릉)',
    area: 'Gangnam/Seolleung (one stop from Samseong/COEX)',
    near: [...SEOLLEUNG, ...COEX],
    address: '1 Seolleung-ro 100-gil, Gangnam-gu, Seoul',
    kind: 'activity',
    facts: 'Tombs of Joseon kings Seongjong and Jungjong and Queen Jeonghyeon in a pine wood among Gangnam\'s towers — part of the UNESCO '
      + 'World Heritage "Royal Tombs of the Joseon Dynasty". About 5–7 minutes from Seolleung Station exit 10; small entry fee. '
      + 'Usually closed on Mondays — check before going.',
    by: BY,
    sources: ['https://mediahub.seoul.go.kr/archives/2002081', 'https://mediahub.seoul.go.kr/archives/2013539', 'https://www.yugacrew.com/crewletter/coex-things-to-do'],
  },
  {
    name: 'Seoul Sky observatory, Lotte World Tower (서울스카이)',
    area: 'Songpa/Jamsil',
    near: [...JAMSIL],
    address: '300 Olympic-ro, Songpa-gu, Seoul (Lotte World Tower, floors 117–123)',
    kind: 'activity',
    facts: 'Observatory at the top of the 123-floor, 555 m Lotte World Tower, Korea\'s tallest building — 360-degree views over Seoul '
      + 'and Seokchon Lake. Ticketed.',
    by: BY,
    sources: ['https://www.ktriptips.com/kor/tourspot/2492348', 'https://mediahub.seoul.go.kr/archives/2008011'],
  },
  {
    name: 'Lotte World Adventure (롯데월드 어드벤처)',
    area: 'Songpa/Jamsil',
    near: [...JAMSIL],
    address: '240 Olympic-ro, Songpa-gu, Seoul',
    kind: 'activity',
    facts: 'Theme park with a huge indoor park plus Magic Island, the outdoor part on Seokchon Lake — works in any weather. '
      + 'Ticketed. From Jamsil Station (Lines 2 and 8) exit 4.',
    by: BY,
    sources: ['https://www.ktriptips.com/kor/tourspot/126498', 'https://travel.sygic.com/ko/poi/losdewoldeu-poi:21270', 'https://thesoulofseoul.net/lotte-world-seoul/'],
  },
  {
    name: 'Seokchon Lake (석촌호수)',
    area: 'Songpa/Jamsil',
    near: [...JAMSIL],
    address: 'Seokchon Lake, Songpa-gu, Seoul (east lake: 166 Songpanaru-gil)',
    kind: 'activity',
    facts: 'Two lakes, east and west, with a 2.5 km walking loop (about an hour all round) between Lotte World Tower and Lotte World\'s '
      + 'Magic Island. About 1,100 cherry trees make it one of Seoul\'s best cherry-blossom walks in early April, and it is lit up at night. '
      + 'About 10 minutes\' walk from Jamsil Station.',
    price: 'free',
    by: BY,
    sources: ['https://mediahub.seoul.go.kr/archives/2002147', 'https://mediahub.seoul.go.kr/archives/2007461', 'https://www.fnnews.com/news/202503251049417041', 'https://mediahub.seoul.go.kr/archives/2014140'],
  },
  {
    name: 'Olympic Park (올림픽공원)',
    area: 'Songpa/Bangi',
    near: [...JAMSIL],
    address: '424 Olympic-ro, Songpa-gu, Seoul',
    kind: 'activity',
    facts: 'A huge park built for the 1988 Seoul Olympics around the old Mongchon earthen fortress. Free; open 05:00–22:00. '
      + 'Best-known sights: the World Peace Gate and the "Lone Tree" standing alone on a wide lawn — the park has many gates, so head for '
      + 'the one nearest what you want to see. Mongchontoseong Station (Line 8) exit 1, or Olympic Park Station (Lines 5 and 9) exit 3.',
    price: 'free',
    by: BY,
    sources: ['https://mediahub.seoul.go.kr/archives/2006843', 'https://mediahub.seoul.go.kr/archives/2004074', 'https://mediahub.seoul.go.kr/archives/2003145'],
  },
  {
    name: 'Songnidan-gil (송리단길)',
    area: 'Songpa/Songpa-dong (behind Seokchon Lake)',
    near: [...JAMSIL],
    address: 'Around Baekjegobun-ro, Songpa-dong, Songpa-gu, Seoul',
    kind: 'activity',
    facts: 'Residential lanes behind Seokchon Lake filled with independent cafés, restaurants and bars; it grew fast after Lotte World Tower '
      + 'opened in 2017. Good for an afternoon café stop or dinner after the lake.',
    by: BY,
    sources: ['https://bizhankook.com/articles/17371.html'],
  },
  // ── 묵을 곳 ──
  {
    name: 'Signiel Seoul (시그니엘 서울)',
    area: 'Songpa/Jamsil (Lotte World Tower)',
    near: [...JAMSIL],
    address: '300 Olympic-ro, Songpa-gu, Seoul (Lotte World Tower)',
    kind: 'stay',
    facts: 'Luxury hotel high in Lotte World Tower — 235 rooms on floors 87–101, looking over the Han River and Seokchon Lake. '
      + 'The guest lounge does not admit children under 13.',
    price: 'high',
    by: BY,
    sources: ['https://www.lottehotel.com/cms/asset/2025/03/13/23403/7270-brochure-LTSG.pdf', 'https://www.stayfolio.com/findstay/signiel-seoul?adult_cnt=2'],
  },
  {
    name: 'Park Hyatt Seoul (파크 하얏트 서울)',
    area: 'Gangnam/Samseong (opposite COEX)',
    near: [...COEX],
    address: '606 Teheran-ro, Gangnam-gu, Seoul',
    kind: 'stay',
    facts: 'Luxury hotel opposite COEX, about a minute from Samseong Station exit 1 (Line 2); 185 rooms with floor-to-ceiling windows '
      + 'and an indoor pool on a top floor. Staff can help in English, Chinese and Japanese.',
    price: 'high',
    by: BY,
    sources: ['https://www.hyatt.com/park-hyatt/ko-KR/selph-park-hyatt-seoul/faqs', 'https://www.hyatt.com/park-hyatt/ko-KR/selph-park-hyatt-seoul', 'https://www.stayfolio.com/findstay/park-hyatt-seoul'],
  },
  {
    name: 'L7 Gangnam by LOTTE (L7 강남)',
    area: 'Gangnam/Seolleung (one stop from Samseong/COEX)',
    near: [...SEOLLEUNG, ...COEX],
    address: '415 Teheran-ro, Gangnam-gu, Seoul',
    kind: 'stay',
    facts: 'Four-star lifestyle hotel a few minutes from Seolleung Station exit 10 (Line 2), next to the Seolleung and Jeongneung royal tombs; '
      + 'kiosk check-in and a guest terrace with a foot spa. Mid-range for the area.',
    price: 'mid',
    by: BY,
    sources: ['https://www.hotelscombined.co.kr/Hotel/L7_Gangnam.htm?a_aid=108340', 'https://www.ktriptips.com/kor/stay/2548198', 'https://mom-mom.net/travel/properties/64f0bcdd0e9d8fca1f913491'],
  },
  {
    name: 'Lotte Hotel World (롯데호텔 월드)',
    area: 'Songpa/Jamsil (Lotte World)',
    near: [...JAMSIL],
    address: '240 Olympic-ro, Songpa-gu, Seoul',
    kind: 'stay',
    facts: 'Hotel inside the Lotte World complex at Jamsil Station, with a door straight into Lotte World Adventure; indoor pool and a kids\' '
      + 'lounge — an easy pick for families.',
    price: 'high',
    by: BY,
    sources: ['https://mom-mom.net/travel/properties/695ba7697c4b817000c92558', 'https://mom-mom.net/momnolja/properties/64f0bcd10e9d8fca1f9133ba'],
  },

  // ━━ 3차 — 명동·남대문·남산 (2026-12-06) ━━
  // ── 먹을 곳 ──
  {
    name: 'Hadongkwan Myeongdong main branch (하동관 명동본점)',
    area: 'Myeongdong',
    near: [...MYEONGDONG],
    address: '12 Myeongdong 9-gil, Jung-gu, Seoul',
    kind: 'restaurant',
    facts: 'Seoul-style gomtang — a clear Korean-beef soup with sliced beef and rice — served since 1939 and now run by the third generation. '
      + 'Michelin Bib Gourmand. It closes around 4 pm, or earlier once the day\'s soup runs out, so go for breakfast or lunch. '
      + 'About 4 minutes from Euljiro 1-ga Station (Line 2).',
    contains: ['beef', 'offal'],
    by: BY,
    sources: ['https://guide.michelin.com/hk/zh_HK/seoul-capital-area/kr-seoul/restaurant/hadongkwan', 'https://www.insight.co.kr/news/546916', 'https://world.nol.com/en/content/pois/27c48f05-7036-498f-a356-42a62cd886e2', 'https://www.siksinhot.com/P/29781'],
  },
  {
    name: 'Huirak Galchi (희락갈치)',
    area: 'Namdaemun Market (cutlassfish alley)',
    near: [...NAMDAEMUN],
    address: '22-6 Namdaemunsijang-gil, Jung-gu, Seoul',
    kind: 'restaurant',
    facts: 'Galchi-jorim — cutlassfish braised in a spicy red sauce — at the best-known of the ten or so fish restaurants in Namdaemun Market\'s '
      + 'cutlassfish alley, much visited by travellers from abroad; grilled mackerel and mixed grilled fish too. Open 07:00–21:00.',
    contains: ['fish', 'spicy'],
    by: BY,
    sources: ['https://info.koreacharts.com/tour/747813/contents.html', 'https://info.koreacharts.com/tour/748018/contents.html'],
  },
  {
    name: 'Seoryung (서령)',
    area: 'Hoehyeon (by Namdaemun Market, below Namsan)',
    near: [...NAMDAEMUN, ...MYEONGDONG],
    address: '1F, 10 Sowol-ro, Jung-gu, Seoul',
    kind: 'restaurant',
    facts: 'Pyongyang-style cold noodles of 100% buckwheat, milled in-house and made to order, in a broth of Ganghwa Island Korean beef — '
      + 'by a couple who have worked with buckwheat for over 20 years. Chosen for the Michelin Bib Gourmand in 2025. Open 11:00–20:50.',
    contains: ['beef', 'buckwheat'],
    by: BY,
    sources: ['https://www.gqkorea.co.kr/2025/03/12/%EC%A3%BC%EB%A7%90%EC%97%94-new-%EB%B9%95-%EA%B5%AC%EB%A5%B4%EB%A7%9D-%EC%8B%9D%EB%8B%B9%EC%9C%BC%EB%A1%9C', 'https://hotplacehunter.co.kr/?p=87726'],
  },
  // ── 볼거리 ──
  {
    name: 'Namdaemun Market (남대문시장)',
    area: 'Namdaemun',
    near: [...NAMDAEMUN],
    address: 'Namdaemun Market, Jung-gu, Seoul (Hoehyeon Station, Line 4, exit 5)',
    kind: 'activity',
    facts: 'Seoul\'s biggest traditional market — about 10,000 shops selling clothes, kitchenware, imported snacks and more — and lately famous '
      + 'for a viral scarf shop. Street food to try: dumplings, vegetable hotteok, kalguksu, and the cutlassfish alley. Start from Hoehyeon '
      + 'Station exit 5. Carry some cash — paying by card is not always easy at the stalls.',
    by: BY,
    sources: ['https://www.ktriptips.com/kor/shopping/132180', 'https://mediahub.seoul.go.kr/archives/2019924', 'https://biz.heraldcorp.com/article/10925871', 'https://www.trvlogue.com/ko/namdaemun-market-guide'],
  },
  {
    name: 'Namsan Seoul Tower (남산서울타워 · N Seoul Tower)',
    area: 'Namsan summit',
    near: [...NAMSAN],
    address: 'Summit of Namsan, Yongsan-gu, Seoul',
    kind: 'activity',
    facts: 'The tower on top of Namsan, built in 1975. CLOSED for renovation from January to March 2027 — on a trip in those months do not '
      + 'plan the observatory; the restaurants and cafés of Seoul Tower Plaza at its base stay open, and the summit and trails are still worth '
      + 'the walk for the view. Before the closure the observatory (ticketed) was open until 22:30 on weekdays and 23:00 at weekends, the city '
      + 'lights at night being the draw; hours after it reopens may differ, so tell the traveller to check. The love locks are being removed.',
    by: BY,
    sources: ['https://www.wikitree.co.kr/articles/1180023', 'https://www.ytn.co.kr/_ln/0115_202612040827136520', 'https://www.specialtimes.co.kr/news/articleView.html?idxno=493740', 'https://www.yugacrew.com/crewletter/namsan-night-view'],
  },
  {
    name: 'Namsan Cable Car (남산케이블카)',
    area: 'Myeongdong side of Namsan',
    near: [...NAMSAN, ...MYEONGDONG],
    address: '83 Sopa-ro, Jung-gu, Seoul',
    kind: 'activity',
    facts: 'Running since 1962: about 3 minutes up to near the summit, then a short walk to the tower. Roughly 10:00–23:00. '
      + 'The station is about 10 minutes uphill from Myeongdong Station exit 3. '
      + 'From January to March 2027 the tower at the top is closed for renovation (the summit, trails and the cafés at its base stay open).',
    tips: 'it stops when the wind reaches 9 m/s, and queues often run 1–2 hours at weekends and in peak season — go early, or walk up the '
      + 'Namsan North Forest Trail instead; with a wheelchair or pushchair the station is about 850 m and seven road crossings from Myeongdong Station.',
    by: BY,
    sources: ['https://news.seoul.go.kr/traffic/archives/10490', 'https://www.mt.co.kr/policy/2026/08/17/2026081711331318867', 'https://www.trvlogue.com/ko/namsan-cable-car-guide', 'https://mediahub.seoul.go.kr/archives/2016679'],
  },
  {
    name: 'Namsan North Forest Trail (남산 북측숲길)',
    area: 'Myeongdong side of Namsan',
    near: [...NAMSAN, ...MYEONGDONG],
    address: 'From Myeongdong Station exit 3, past the cable car station (Namsan Park entrance 4), Jung-gu, Seoul',
    kind: 'activity',
    facts: 'A newer forest path that is the quickest way up Namsan on foot: from Myeongdong Station exit 3 past the cable car station to the summit '
      + 'in about 25–35 minutes, uphill most of the way. A good free alternative when the cable car queue is long.',
    price: 'free',
    by: BY,
    sources: ['https://mediahub.seoul.go.kr/archives/2015205', 'https://mediahub.seoul.go.kr/archives/2016149', 'https://mediahub.seoul.go.kr/archives/2016424'],
  },
  {
    name: 'Namsangol Hanok Village (남산골한옥마을)',
    area: 'Chungmuro (foot of Namsan)',
    near: [...NAMSAN, ...MYEONGDONG],
    address: '28 Toegye-ro 34-gil, Jung-gu, Seoul',
    kind: 'activity',
    facts: 'Five Joseon-era hanok houses moved here and restored, with a traditional garden and pond at the foot of Namsan. Free. '
      + 'Houses open Tuesday–Sunday 09:00–21:00 (April–October) or 09:00–20:00 (November–March), closed Mondays; the garden is open all day and night. '
      + 'Chungmuro Station (Lines 3 and 4) exit 3 or 4.',
    price: 'free',
    by: BY,
    sources: ['https://news.seoul.go.kr/culture/archives/66', 'https://mediahub.seoul.go.kr/archives/2008692'],
  },
  // ── 묵을 곳 ──
  {
    name: 'L7 Myeongdong by LOTTE (L7 명동)',
    area: 'Myeongdong',
    near: [...MYEONGDONG, ...NAMSAN],
    address: '137 Toegye-ro, Jung-gu, Seoul',
    kind: 'stay',
    facts: 'Four-star lifestyle hotel at the edge of Myeongdong, about a minute from Myeongdong Station (Line 4) exit 9; some rooms look at '
      + 'Namsan Seoul Tower. Free 24-hour Nespresso lounge for guests. The rooftop outdoor foot spa is free for guests but runs only from '
      + '1 April to 30 November (closed December–March). The rooftop bar is for adults (18+) only.',
    price: 'mid',
    by: BY,
    sources: ['https://www.yeogi.com/domestic-accommodations/7022', 'https://mom-mom.net/travel/properties/64f0bcd40e9d8fca1f9133ef', 'https://www.allurekorea.com/?p=47490', 'https://namu.moe/w/L7%20%EB%AA%85%EB%8F%99', 'https://www.trvlogue.com/ko/l7-myeongdong-hotel-review'],
  },

  // ━━ 4차 — 가성비 (강남·잠실·명동, 2026-12-08) ━━
  // 써니: "4·5성급만 말고 가성비 좋은 곳도. 평이 좋아야 한다. 담배 쩐내 나는 모텔 말고, 에어비앤비 같은 느낌·게스트하우스도 좋다"
  // 숙소 기준: 예약 사이트 평점 8.5/10 이상 + 후기 많음, 전 객실 금연(또는 후기에 냄새 얘기 없음), 모텔 구조 아님.
  // 점수·후기 수·뺀 곳은 프로젝트 문서 claude/collected-places.md 에 (점수는 바뀌니 여기엔 안 적는다)
  // ── 묵을 곳 ──
  {
    name: 'Toyoko Inn Seoul Gangnam (토요코인 서울강남)',
    area: 'Gangnam Station',
    near: [...GANGNAM_STATION],
    address: '323 Gangnam-daero, Seocho-gu, Seoul',
    kind: 'stay',
    facts: 'Three-star business hotel of a Japanese chain, 309 rooms, about 5–10 minutes\' walk from Gangnam Station exit 5. '
      + 'Free buffet breakfast every morning (07:00–09:30) and free Wi-Fi; the whole hotel is non-smoking. Front-desk staff speak Korean, '
      + 'English and Japanese. Rooms are small but guests keep praising them as clean.',
    price: 'budget',
    by: BY,
    sources: ['https://m.booking.com/hotel/kr/toyoko-inn-seoul-gangnam.en-gb.html', 'https://www.waug.com/ko/accommodations/26317', 'https://www.trip.com/t/RExui8gJOP2', 'https://www.hotelscombined.co.kr/Hotel/Toyoko_Inn_Seoul_Gangnam.htm', 'https://www.trvlogue.com/ko/gangnam-toyoko-inn-review'],
  },
  {
    name: 'Gangnam Suncity Guesthouse (강남 썬시티 게스트하우스)',
    area: 'Sinsa (by Garosu-gil)',
    near: [...SINSA],
    address: '16-5 Nonhyeon-dong, Gangnam-gu, Seoul (about 130 m from Sinsa Station)',
    kind: 'stay',
    facts: 'Small guesthouse with private single, double and twin rooms, about 130 m from Sinsa Station and a short walk to Garosu-gil. '
      + 'All rooms non-smoking; self check-in; guests can cook, and there is a washer and dryer; free parking in the building. '
      + 'Check-in from 15:00, check-out by 10:00 — tell them ahead if arriving after 22:00. Guests often call it clean and good value.',
    price: 'budget',
    by: BY,
    sources: ['https://www.yeogi.com/domestic-accommodations/88596', 'https://kr.trip.com/hotels/seoul-hotel-detail-687581/gangnam-suncity-guesthouse-seoul/', 'https://www.hotelscombined.co.kr/Hotel/Gangnam_Suncity_Residence.htm'],
  },
  {
    name: 'Rosana Hotel (로사나 호텔)',
    area: 'Seokchon Lake, Jamsil',
    near: [...JAMSIL],
    address: '98 Samhaksa-ro, Songpa-gu, Seoul',
    kind: 'stay',
    facts: 'Three-star boutique hotel at the Seokchon Lake crossroads, remodelled, 81 rooms — all non-smoking, with double-glazed windows; '
      + 'some rooms look over the lake and Lotte World Tower. About 7 minutes\' walk from Seokchon-gobun Station (Line 9), 20 from Jamsil '
      + 'Station; Lotte World and the lake path are on foot. Breakfast buffet costs extra; free self-parking. Check-in 15:00, check-out 11:00, '
      + 'and bags can be left at the desk until midnight on the day you leave.',
    price: 'budget',
    by: BY,
    sources: ['https://www.yeogi.com/domestic-accommodations/6269', 'https://nol.yanolja.com/stay/domestic/3000821', 'https://www.hotelscombined.co.kr/Hotel/Rosana_Hotel.htm', 'https://mom-mom.net/travel/properties/64f0bfc4b599166c3d1a00b0'],
  },
  {
    name: 'Sotetsu Fresa Inn Seoul Myeong-dong (소테츠 프레사 인 서울 명동)',
    area: 'Myeongdong',
    near: [...MYEONGDONG],
    address: '48 Myeongdong-gil, Jung-gu, Seoul',
    kind: 'stay',
    facts: 'Three-star business hotel of a Japanese chain in the middle of Myeongdong, 152 compact rooms, about 5 minutes\' walk from '
      + 'Myeongdong Station (Line 4) or Euljiro 1-ga Station (Line 2). Self check-in kiosks and coin laundry; no parking. '
      + 'Card or QR payment only — no cash. Breakfast costs extra. Check-in 15:00, check-out 12:00.',
    tips: 'rooms on the street side can hear Myeongdong at night — ask for a higher floor if you sleep lightly.',
    price: 'budget',
    by: BY,
    sources: ['https://www.ktriptips.com/kor/stay/2992043', 'https://www.yeogi.com/domestic-accommodations/64580', 'https://www.waug.com/ko/accommodations/38505'],
  },
  {
    name: 'Olive Hostel Myeongdong (올리브 호스텔 명동)',
    area: 'Myeongdong (below Namsan)',
    near: [...MYEONGDONG, ...NAMSAN],
    address: '43-7 Namsan-dong 2-ga, Jung-gu, Seoul',
    kind: 'stay',
    facts: 'Small hostel of about 25 rooms on the slope below Namsan, about 4 minutes\' walk from Myeongdong Station; rooftop terrace, '
      + 'laundry and luggage storage. Guests single out the friendly, helpful staff. Good for solo travellers and friends on a budget.',
    tips: 'the walk up from the station is uphill and the bathrooms are small — pack light.',
    price: 'budget',
    by: BY,
    sources: ['https://www.hotelscombined.com/Hotel/Seoul_Global_Hostel.htm', 'https://www.ca.kayak.com/Seoul-Hotels-Seoul-Global-Hostel.2044013.ksp', 'https://www.momondo.com/hotels/seoul/Olive-Hostel.mhd2044013.ksp', 'https://www.traveloka.com/ja-jp/hotel/south-korea/olive-hostel-1000000449711'],
  },
  {
    name: 'ALL STAY Myeongdong (올스테이 명동)',
    area: 'Chungmuro (east of Myeongdong)',
    near: [...MYEONGDONG],
    address: '14 Changgyeonggung-ro 1-gil, Jung-gu, Seoul',
    kind: 'stay',
    facts: 'Apartment-style hotel — the nearest thing here to a home rental: every room has a kitchen with cookware, a fridge, a microwave '
      + 'and its own washing machine; all non-smoking, electronic-key entry, rooftop terrace. About 4–6 minutes\' walk from Chungmuro Station '
      + 'and 15 minutes to Myeongdong Street. Check-in 16:00–22:00, check-out 11:00. Suits families and longer stays.',
    price: 'mid',
    by: BY,
    sources: ['https://mom-mom.net/travel/properties/68c2f36d34ca85460e7e06d2', 'https://www.hotels.com/ho3820523776', 'https://uk.hotels.com/ho3820523776/', 'https://hotelping.net/en/hotels/all-stay-myeongdong'],
  },
  // ── 먹을 곳 ──
  {
    name: 'Namdaemun Market Kalguksu Alley (남대문시장 칼국수골목)',
    area: 'Namdaemun Market',
    near: [...NAMDAEMUN],
    address: 'Namdaemun Market, a few steps from Hoehyeon Station (Line 4) exit 5, Jung-gu, Seoul',
    kind: 'restaurant',
    facts: 'A narrow alley of tiny noodle stalls that grew up right after the Korean War: knife-cut noodle soup (kalguksu), barley-rice '
      + 'bibimbap and cold noodles, eaten side by side at shared counters. Many stalls bring a small bowl of spicy cold noodles with the kalguksu. '
      + 'Coming out of Hoehyeon Station exit 5 toward the market, it is on the left.',
    tips: 'staff at the entrance will call you in — any stall is fine, the menus are much the same; expect to share a counter at lunchtime.',
    contains: ['wheat', 'anchovy broth'],
    price: 'budget',
    by: BY,
    sources: ['https://www.timeout.com/seoul/attractions/namdaemun-market', 'https://www.trvlogue.com/ko/namdaemun-market-guide', 'https://creatrip.com/en/blog/5206', 'https://polle.com/place/4rJKDG/%EB%82%A8%EB%8C%80%EB%AC%B8%EC%8B%9C%EC%9E%A5%20%EC%B9%BC%EA%B5%AD%EC%88%98%EA%B3%A8%EB%AA%A9'],
  },
]
