// Original teaching concept graph. The four official areas are from the 2022
// curriculum; suggested progression and applications are GFIELD's own.
export const areas=[
 ['number','수와 연산','#18645c'],
 ['relation','변화와 관계','#305a91'],
 ['geometry','도형과 측정','#80622d'],
 ['data','자료와 가능성','#73578a']
];
export const curriculumSource='https://ncic.re.kr/book/list.do?bookIdx=9092';
// id, area, title, school foundation, prerequisite ids, principle, worked example,
// answer, thinking application, first scaffold (never uses source-problem numbers).
const definitions=[
 ['count','number','수 세기와 묶음','초등 1~2학년군 · 수 세기',[],'하나씩 짝지어 세면 빠뜨리지 않아요. 같은 개수씩 묶으면 더 쉽게 셀 수 있어요.','구슬 7개를 2개씩 묶으면 몇 묶음이고 몇 개가 남나요?','3묶음, 1개가 남아요.','묶어 세기 · 뛰어 세기','세어야 할 것을 한 번씩만 짚어 보세요.'],
 ['representation','number','수를 나타내는 여러 방법','교과 연계 · 자연수와 묶음 세기',['count'],'하나의 양을 서로 다른 기호나 묶음으로 표시할 수 있어요. 기호마다 나타내는 값을 확인해요.','큰 원은 10, 작은 점은 1이에요. 큰 원 2개와 점 3개는 어떤 수인가요?','23이에요. 10씩 2묶음과 1씩 3개예요.','고대의 수 · 주판 · 다르게 표현하기','각 기호가 뜻하는 값을 확인하고 같은 기호끼리 묶어 보세요.'],
 ['place','number','자릿값과 수의 크기','초등 1~2학년군 · 자연수',['count'],'같은 숫자라도 놓인 자리에 따라 나타내는 값이 달라요. 큰 자리부터 수의 크기를 비교해요.','수 42에서 4가 나타내는 값은 얼마일까요?','40이에요. 4는 십의 자리에 있어요.','다른 수 표현 · 수 카드 · 자릿수 비교','숫자의 개수와 수의 개수를 구별하고, 가장 큰 자리부터 살펴보세요.'],
 ['digits','number','수와 숫자 구별하기','초등 1~2학년군 · 자연수와 자릿값',['place','count'],'수는 양이나 순서를 나타내고 숫자는 수를 쓰는 기호예요. 같은 숫자가 여러 자리에 쓰일 수 있어요.','수 8과 22를 쓸 때 수는 몇 개, 숫자는 몇 개 쓰나요?','수는 2개, 숫자는 3개예요.','숫자 등장 횟수 · 자릿수별 묶음','한 자리 수와 두 자리 수를 구분하고, 필요한 숫자를 한 자리씩 세어 보세요.'],
 ['add','number','가르기와 모으기 · 덧셈과 뺄셈','초등 1~2학년군 · 덧셈과 뺄셈',['count'],'전체는 부분을 모은 수예요. 전체에서 한 부분을 빼면 다른 부분을 구할 수 있어요.','구슬 13개 중 빨간 구슬이 8개예요. 나머지는 몇 개일까요?','13－8＝5개','전체와 부분 · 차이 비교 · 보존','알고 있는 전체와 부분을 서로 다른 표시로 구분해요.'],
 ['multiply','number','같은 묶음과 곱셈','초등 1~2학년군 · 곱셈',['add'],'같은 수를 여러 번 더할 때 곱셈으로 나타낼 수 있어요. 한 묶음의 양과 묶음 수를 구별해요.','쿠키가 4개씩 3접시에 있어요. 모두 몇 개일까요?','4×3＝12개','묶음 수 · 배열 · 빠른 합','몇 개씩 몇 묶음인지 먼저 나타내 보세요.'],
 ['divide','number','똑같이 나누기와 나머지','초등 3~4학년군 · 나눗셈',['multiply'],'똑같이 나눌 때 한 묶음에 들어갈 수와 묶음의 수를 생각해요. 나머지는 한 묶음보다 작아요.','사탕 17개를 4개씩 담으면 몇 봉지인지 구해 보세요.','4봉지, 1개가 남아요.','반복 묶기 · 최대/최소 · 나머지','하나의 묶음을 먼저 만들고 몇 번 반복할 수 있는지 살펴보세요.'],
 ['parity','number','홀수와 짝수','초등 1~2학년군 · 홀수와 짝수',['count','add'],'둘씩 짝지었을 때 남는 것이 없으면 짝수, 하나가 남으면 홀수예요.','사과 3개와 5개를 모아 둘씩 짝지으면 남는 사과가 있나요?','8개는 짝수라 남지 않아요.','홀짝 추론 · 번갈아 변하는 상태','둘씩 짝을 지어 하나가 남는지 확인해 보세요.'],
 ['fractions','number','분수와 소수','초등 3~4학년군 · 분수와 소수',['divide'],'전체를 똑같이 나눈 몇 부분인지 분수로 나타내요. 1/10은 0.1과 같은 크기예요.','같은 크기의 피자 4조각 중 3조각은 전체의 얼마인가요?','3/4이에요.','부분 비교 · 분수만큼의 양','전체가 무엇인지 표시하고 똑같이 나눈 조각을 세어 보세요.'],
 ['factors','number','약수와 배수','초등 5~6학년군 · 약수와 배수',['multiply','divide'],'어떤 수를 나누어떨어지게 하는 수가 약수이고, 일정한 수를 곱해 만든 수가 배수예요.','6개씩 묶어 18개를 만들 수 있나요?','네. 6×3＝18이므로 18은 6의 배수예요.','반복 주기 · 공통 조건','몇 개씩 묶으면 남지 않는지 나누어 보세요.'],
 ['pattern','relation','반복 규칙과 마디','초등 1~2학년군 · 규칙 찾기',['count'],'같은 순서로 되풀이되는 가장 짧은 묶음을 찾아요.','빨강, 파랑, 파랑, 빨강, 파랑, 파랑…에서 일곱 번째 색은?','빨강이에요. 세 개가 한 묶음이에요.','반복 패턴 · 순서와 위치','처음 모양부터 다시 시작하는 곳까지 묶어 보세요.'],
 ['growth','relation','늘고 줄어드는 규칙','초등 3~4학년군 · 변화하는 규칙',['add','pattern'],'앞의 수나 모양과 다음 것을 비교해 한 번에 얼마씩 달라지는지 찾아요.','2, 5, 8, 11, □에서 다음 수를 구해 보세요.','14예요. 한 번에 3씩 늘어요.','증감 패턴 · n번째 규칙','이웃한 두 항이 어떻게 달라지는지 표시하세요.'],
 ['dual','relation','두 가지 규칙','초등 수학 · 규칙 찾기 확장',['pattern','growth'],'색, 개수, 방향처럼 서로 다른 특징이 함께 바뀔 때 한 가지씩 분리해서 규칙을 찾아요.','빨강 1개, 파랑 2개, 빨강 3개, 파랑 4개 다음은?','빨강 5개예요. 색은 번갈아, 개수는 1씩 늘어요.','이중패턴 · 공통 주기','색과 개수 또는 방향을 각각 따로 적어 보세요.'],
 ['equal','relation','같은 값과 등호','초등 3~4학년군 · 등호와 동치 관계',['add'],'등호 양쪽은 같은 값이에요. 양쪽에 같은 수를 더하거나 빼도 같아요.','7＋□＝10에서 □에 들어갈 수는?','3이에요. 10－7＝3.','수 퍼즐 · 복면산 · 조건 추론','식의 두 쪽이 어떤 값으로 같아야 하는지 먼저 확인해요.'],
 ['route','relation','길과 순서 탐색','교과 연계 · 덧셈, 규칙 찾기',['add','connect'],'출발과 도착, 움직일 수 있는 방향을 먼저 확인하고 가능한 길을 짧게 나누어 찾아요.','오른쪽 또는 위쪽으로 한 칸씩만 이동해 오른쪽으로 2칸, 위로 1칸을 가는 방법은 몇 가지인가요?','3가지예요. 위로 가는 순서가 첫째, 둘째, 셋째일 수 있어요.','길 찾기 · 미로 · 합이 되는 길','출발점, 도착점, 이동 규칙부터 확인해요.'],
 ['puzzle','relation','조건에 맞게 빈칸 채우기','교과 연계 · 수와 연산, 규칙과 관계',['equal','place'],'가장 적은 단서로도 정해지는 칸부터 채우고, 모든 조건에 맞는지 확인해요.','1, 2, 3을 한 번씩 넣는 줄에 2, □, 1이 있어요. 빈칸은?','3이에요.','스도쿠 · 가쿠로 · 수 퍼즐','조건을 여러 번 읽고 선택지가 가장 적은 칸을 찾아요.'],
 ['analogy','relation','같은 관계 찾기','교과 연계 · 규칙과 분류',['pattern','equal'],'두 대상 사이에 어떤 공통 관계가 있는지 찾고 다른 대상에도 같은 관계를 적용해요.','2→4, 3→6과 같은 관계로 5→□를 완성하세요.','10이에요. 두 배 관계예요.','유비추론 · 다른 규칙 찾기','한 짝에서 무엇이 어떻게 바뀌었는지 살펴보세요.'],
 ['reverse','relation','거꾸로 생각하기','교과 연계 · 덧셈과 뺄셈, 곱셈과 나눗셈',['add','equal'],'처음부터 찾기 어려우면 마지막 결과에서 출발해서 했던 일을 반대로 되돌려요.','어떤 수에 4를 더했더니 11이 되었어요. 어떤 수인가요?','11－4＝7이에요.','역연산 · 약속 연산 · 거꾸로 풀기','마지막에 한 일을 찾고 반대 계산으로 되돌려 보세요.'],
 ['strategy','relation','차례와 승리 전략','교과 연계 · 수 세기, 나머지, 규칙',['divide','parity','reverse'],'게임의 규칙을 확인하고 마지막에 이기려면 어떤 상태가 필요한지 거꾸로 살펴봐요.','돌이 3개이고 번갈아 꼭 1개씩 가져가요. 마지막 돌은 누가 가져갈까요?','먼저 시작한 사람이 1번째와 3번째 돌을 가져가요.','님 게임 · 최선의 선택','작은 개수일 때부터 직접 차례를 기록해 보세요.'],
 ['ratio','relation','비와 비례 관계','초등 5~6학년군 · 비와 비율',['multiply','divide','fractions'],'두 양의 크기를 같은 기준으로 비교해요. 같은 비에서는 두 양이 같은 배수로 늘어요.','사과 2개 값이 1,000원이라면 같은 사과 6개 값은?','3,000원이에요. 세 배예요.','같은 단위량 · 대응 관계','한 묶음에 얼마인지 또는 몇 배인지 먼저 알아보세요.'],
 ['shapes','geometry','평면도형과 구성 요소','초등 1~2학년군 · 여러 가지 모양',['count'],'모양이 돌아가도 변과 꼭짓점 같은 성질은 변하지 않아요.','삼각형과 사각형은 꼭짓점 수가 각각 몇 개인가요?','삼각형 3개, 사각형 4개예요.','도형 분류 · 연결 관계 · 회전','변이 어디에서 만나고 몇 번 꺾이는지 살펴보세요.'],
 ['symmetry','geometry','접기와 대칭','초등 5~6학년군 · 합동과 대칭',['shapes'],'접은 선을 기준으로 반대쪽에 같은 위치의 점이나 선이 놓여요.','종이를 반으로 접고 접힌 선에서 떨어진 곳에 구멍 하나를 뚫어요. 펼치면 몇 개일까요?','2개예요. 접힌 선 양쪽에 한 개씩 있어요.','종이 접기 · 잘라 펼치기','마지막으로 접은 선부터 표시해 반대쪽에 옮겨 보세요.'],
 ['connect','geometry','점과 선의 연결','교과 연계 · 점, 선분, 도형',['shapes'],'같은 점에 선이 몇 개 만나는지, 선을 따라 다른 점까지 갈 수 있는지 확인해요.','삼각형의 각 꼭짓점에는 변이 몇 개씩 만나나요?','2개씩 만나요.','한붓그리기 · 도형 연결','점마다 만나는 선의 수를 표시해 보세요.'],
 ['compose','geometry','도형 만들기와 변형','교과 연계 · 평면도형의 성질',['shapes','connect'],'조각을 옮기거나 돌려도 원래 조각의 수와 모양이 바뀌지는 않아요.','같은 정사각형 2개를 한 변끼리 붙이면 어떤 모양이 되나요?','직사각형이 돼요.','성냥개비 도형 · 조각 붙이기','어떤 선을 함께 쓰는지, 옮긴 뒤 무엇이 남는지 확인하세요.'],
 ['length','geometry','길이와 단위','초등 1~2학년군 · 길이 비교와 측정',['count','add'],'길이를 비교할 때 같은 길이의 단위를 사용해요. 이어진 길이는 부분을 더해 구해요.','3cm와 5cm 끈을 겹치지 않게 이으면 얼마나 길까요?','8cm예요.','꺾인 길 · 단위길이 바꾸기','길이의 단위와 시작점, 끝점을 맞추어 보세요.'],
 ['mass','geometry','무게 비교와 균형','초등 3~4학년군 · 무게',['add','equal'],'같은 거리의 양팔저울에서 내려간 쪽이 무거워요. 수평이면 두 쪽의 무게가 같아요.','사과 2개와 배 1개가 양팔저울에서 수평이에요. 같은 사과 1개와 배 1개 중 어느 쪽이 무거울까요?','배 1개가 무거워요.','시소 · 저울 등식 · 바꾸어 넣기','저울이 수평인지 한쪽이 내려갔는지 구별해요.'],
 ['time','geometry','시각과 시간','초등 1~2학년군 · 시각과 시간',['count','add'],'시각은 언제인지, 시간은 얼마나 지났는지 나타내요.','2시 10분부터 2시 25분까지 몇 분이 지났나요?','15분이에요.','달력 · 시간 규칙 · 순서','시작과 끝을 표시하고 지나간 시간만 세어 보세요.'],
 ['area','geometry','넓이와 부피','초등 5~6학년군 · 넓이와 부피',['length','multiply','compose'],'같은 크기의 단위 정사각형이나 단위 정육면체를 빠뜨리지 않고 세면 넓이와 부피를 구할 수 있어요.','가로 4cm, 세로 3cm인 직사각형의 넓이는?','12cm²예요.','칸 배열 · 겹친 부분 · 쌓기나무','같은 크기의 단위를 몇 줄씩 놓을 수 있는지 보세요.'],
 ['classify','data','기준에 따라 분류하기','초등 1~2학년군 · 분류하기',['count','shapes'],'정한 기준에 맞는 것끼리 모아요. 기준이 두 가지면 둘에 모두 맞는 것도 확인해요.','빨간 네모, 빨간 세모, 파란 네모 중 빨간색이면서 네모인 것은?','빨간 네모 하나예요.','포함 관계 · 겹치는 조건','조건 하나씩 표시하고 겹치는 부분을 확인해요.'],
 ['graphs','data','표와 그래프로 정리하기','초등 1~2·3~4학년군 · 표와 그래프',['classify','add'],'같은 항목끼리 세어 표에 기록하고, 그래프의 눈금과 표의 수를 비교해요.','사과를 고른 친구 4명, 배 3명이면 모두 몇 명이 조사에 참여했나요?','7명이에요.','누락 자료 · 합계와 차이','표와 그래프에서 같은 항목을 찾아 눈금을 비교하세요.'],
 ['cases','data','방법을 빠짐없이 세기','교과 연계 · 자료와 관계, 곱셈',['count','multiply','classify'],'하나를 고정하고 나머지를 차례로 바꾸면 중복되거나 빠지는 경우를 줄일 수 있어요.','티셔츠가 2종류, 바지가 3종류라면 옷차림은 몇 가지인가요?','2×3＝6가지예요.','경우의 수 · 수형도 · 순서 정하기','먼저 하나의 자리를 고정한 뒤 바꿀 수 있는 것을 차례로 써요.'],
 ['chance','data','가능성과 공정한 선택','초등 5~6학년군 · 가능성',['classify','cases'],'모든 구슬이 똑같이 뽑히기 쉽다면 원하는 색의 구슬이 차지하는 몫을 비교할 수 있어요.','같은 크기의 빨간 구슬 3개, 파란 구슬 1개 중 하나를 무작위로 뽑아요. 어느 색이 더 나올 가능성이 큰가요?','빨간색이에요.','가능성 비교 · 공정한 게임','전체 개수와 원하는 결과의 개수를 각각 확인하세요.']
];
export const concepts=definitions.map(([id,area,title,school,requires,principle,example,answer,thinking,scaffold])=>({id,area,title,school,requires,principle,example,answer,thinking,scaffold}));
export const conceptById=new Map(concepts.map(n=>[n.id,n]));
export const nextConcepts=id=>concepts.filter(n=>n.requires.includes(id));
export const unitConcepts={
 upper:['representation','digits','place','puzzle','pattern','dual','analogy'],
 middle:['symmetry','connect','length','mass','classify','strategy','compose'],
 lower:['equal','parity','puzzle','reverse','graphs','chance','cases']
};
// Reviews are explicitly routed to the skill they actually rehearse, not a generic review label.
const reviews={
 u801:'representation',u802:'representation',u803:'representation',u804:'representation',u805:'digits',u806:'count',u807:'digits',u8:'digits',
 u98a:'place',u98b:'place',u99a:'place',u99b:'parity',u100a:'puzzle',u100b:'puzzle',u101a:'puzzle',
 u102a:'pattern',u102b:'growth',u103a:'pattern',u103b:'pattern',u104a:'dual',u104b:'dual',u105a:'pattern',u105b:'dual',u106a:'analogy',u106b:'analogy',u107a:'analogy',u107b:'analogy',
 m94a:'symmetry',m94b:'symmetry',m95a:'symmetry',m95b:'symmetry',m96a:'connect',m97a:'connect',m97b:'connect',m98a:'length',m98b:'length',m99a:'length',m100a:'mass',m101a:'mass',m101b:'mass',m102a:'classify',m103a:'classify',m104a:'strategy',m104b:'strategy',m8:'strategy',m105b:'strategy',m106a:'equal',m106b:'compose',m107a:'compose',m107b:'compose',
 l94a:'equal',l94b:'place',l95a:'equal',l95b:'equal',l96a:'parity',l96b:'parity',l97a:'parity',l8:'parity',l98a:'puzzle',l99a:'puzzle',l99b:'puzzle',l100a:'equal',l101a:'reverse',l101b:'reverse',l102a:'graphs',l103a:'graphs',l104a:'chance',l104b:'chance',l105a:'chance',l105b:'chance',l106a:'cases',l106b:'cases',l107a:'cases'
};
// Item-specific distinctions within a unit, without guessing from a keyword.
const overrides={u1:'representation',u2:'digits',u2b:'digits',u2c:'digits',u3:'place',m2:'connect',m4:'mass',m5:'classify',m6:'strategy',m7:'add',l1:'equal',l2:'parity',l3:'puzzle',l4:'equal',l5:'graphs',l6:'chance',l7:'cases',u53b:'puzzle',m86b:'compose',m61a:'classify',l50a:'reverse',u45a:'route',u49b:'route',u53b:'route',u50b:'route',l3:'route',l38a:'route',u57a:'growth',u62a:'growth',u66a:'growth',u72a:'pattern',u74b:'pattern',u75a:'pattern',u81a:'classify',u89a:'classify',m40b:'connect',m64b:'classify',m77a:'strategy',m83a:'equal',m86a:'equal',m90a:'equal',l9a:'count',l14a:'count',l15a:'place',l45a:'analogy',l46a:'equal',l47a:'analogy',l48a:'analogy',l49a:'analogy',l49b:'analogy',l50b:'analogy',l51a:'puzzle',l51b:'equal',l52a:'analogy',l52b:'analogy',l53a:'equal',l53b:'multiply',l54a:'count',l54b:'count',l55a:'time',l55b:'reverse',l100a:'equal',l101a:'analogy',l101b:'analogy'};
// 필즈 입문: 단원마다 하나, 리뷰 단원과 결이 다른 몇 문항은 따로.
const introUnits={
 upper:['puzzle','place','equal','multiply','growth','growth','pattern'],
 middle:['shapes','compose','area','length','divide','graphs','reverse'],
 lower:['reverse','add','place','equal','route','cases','puzzle']
};
const introRanges=[
 ['8a',1,4,'puzzle'],['8a',5,8,'place'],['8a',9,11,'equal'],['8a',12,14,'multiply'],['8a',15,20,'growth'],['8a',21,23,'pattern'],
 ['8b',1,4,'shapes'],['8b',5,6,'compose'],['8b',7,9,'area'],['8b',10,13,'length'],['8b',14,17,'divide'],['8b',18,22,'graphs'],['8b',23,24,'divide'],['8b',25,26,'reverse'],
 ['8c',1,3,'reverse'],['8c',4,8,'add'],['8c',9,10,'place'],['8c',11,12,'reverse'],['8c',13,15,'equal'],['8c',16,19,'route'],['8c',20,22,'cases'],['8c',23,24,'puzzle'],
 ['7b',1,1,'add'],['7b',2,2,'divide'],['7b',4,4,'divide'],['7b',9,9,'divide'],['7b',13,13,'add'],['7b',15,15,'divide'],['7b',18,18,'length']
];
function introConcept(row){
 const head=String(row.code).slice(0,2),n=Number(String(row.code).slice(2));
 const hit=introRanges.find(([p,a,b])=>p===head&&n>=a&&n<=b);
 return hit?hit[3]:introUnits[row.volume]?.[Number(row.chapter)-1];
}
export function conceptFor(row){
 if(row?.intro)return conceptById.get(introConcept(row))||null;
 const id=reviews[row?.code]||overrides[row?.code]||unitConcepts[row?.volume]?.[Number(row?.chapter)-1];
 return conceptById.get(id)||null;
}
export function hintSteps(item,node){
 const raw=(item?.hints||[]).map(x=>typeof x==='string'?x.trim():'').filter(Boolean);
 // General strategy first; source-specific prompt second. Existing ideas are the
 // separate concept panel, rather than auto-revealing a candidate solution.
 return [...new Set([node?.scaffold,raw.at(-1)].filter(Boolean))];
}
