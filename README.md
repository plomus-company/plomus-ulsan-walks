# 울산 관광 탐험

[**울산에서 플레이하기 ↗**](https://plomus-ulsan-walks.just-chord-2350.chatgpt.site/)　·　[장면 제안하기](https://github.com/plomus-company/plomus-ulsan-walks/issues/new?template=place.md)　·　[지역 제작 노트](docs/LOCAL_GUIDE.md)　·　[전국 한 바퀴](https://plomus-seoul-walks.just-chord-2350.chatgpt.site/korea/)

바다에서 시작해 대숲에서 끝나는 하루입니다. 울산의 바람을 서로 다른 세 가지 움직임으로 보여 주세요.

## 인공지능 에이전트를 활용해서 우리 지역을 꾸며주세요!!!

동네에서만 볼 수 있는 풍경을 한 문장으로 들려주세요. 그림이나 코드가 없어도 좋습니다. 직접 본 순간을 설명해 주시면, 그 장면을 게임 속에서 어떻게 발견할지 함께 정할 수 있습니다.

아침부터 밤까지 세 장소를 걸어 보세요. 각 장소에서 보석 세 개를 모으고 타이밍을 맞춰 사진을 찍은 뒤 퀴즈에 도전합니다. 내 사진과 최고 별점은 현재 브라우저에 저장됩니다.

| 장소 | 지금 둘러볼 장면 | 함께 만들 아이디어 |
| --- | --- | --- |
| 간절곶 | 아침 · 간절곶 등대 근처에는 엽서에 소망을 적어 부칠 수 있는 커다란 소망우체통이 있어요. **기념품** 해맞이 엽서 | 아침을 여는 우편함 |
| 대왕암공원 | 노을 · 대왕암공원의 울퉁불퉁한 바위 해안 옆으로 일산해수욕장의 부드러운 모래밭이 이어져요. **기념품** 파도 자석 | 바위가 나누는 물결 |
| 태화강 십리대숲 | 밤 · 태화강 십리대숲의 은하수길에서는 대나무 줄기 사이로 작은 불빛들이 별처럼 반짝여요. **기념품** 댓잎 책갈피 | 대나무 사이로 스민 빛 |

### 첫 번째 제안 · 간절곶

등대와 낮은 풀밭 사이에 바다를 향한 창작 우편함을 놓고 구름 가장자리에 햇빛을 더해 주세요. 미리 준비한 짧은 인사말 중 하나를 골라 해맞이 엽서에 찍습니다.

이 아이디어는 아직 제안 단계입니다. [세 장소의 연출과 완료 기준](docs/LOCAL_GUIDE.md)에서 마음에 드는 장면을 골라 주세요.

1. **주민과 여행자**는 [제안 양식](https://github.com/plomus-company/plomus-ulsan-walks/issues/new?template=place.md)에 장소, 시간대, 기억에 남은 디테일을 적어 주세요.
2. **그림과 글을 만드는 분**은 직접 그린 스케치, 짧은 관찰 문장, 정답을 확인할 수 있는 퀴즈를 더해 주세요.
3. **개발자와 AI 에이전트**는 [참여 방법](CONTRIBUTING.md)과 [작업 지침](AGENTS.md)을 읽고 한 장면씩 변경해 주세요.

### AI 에이전트에게 건넬 첫 요청

> 울산 관광 탐험의 AGENTS.md와 docs/LOCAL_GUIDE.md를 읽어 줘. 간절곶의 ‘아침을 여는 우편함’ 한 장면을 맡아 줘. 등대와 낮은 풀밭 사이에 바다를 향한 창작 우편함을 놓고 구름 가장자리에 햇빛을 더해 주세요. 먼저 관련 코드를 찾고 작은 변경으로 구현해 줘. 실제 주소나 개인 메시지를 수집하지 않고 기기에만 저장되어야 합니다. 기존 기록을 보존하고 빌드와 테스트 결과, 직접 확인하지 못한 부분을 알려 줘. 배포는 하지 마.

## 3D 재질과 모바일 화질

시작 화면의 화질 버튼을 누르면 자동, 절전, 높음 순으로 바뀝니다. 이 선택은 해당 지역의 브라우저에만 저장됩니다. 자동 모드는 그리는 데 걸린 시간에 따라 해상도를 낮추고, 안정된 뒤 천천히 회복합니다. 기기가 뜨겁거나 프레임이 끊기면 절전을 선택하세요.

직접 생성한 AI 재질 원본을 WebP 한 장으로 묶어 배포합니다. assets/surfaces.b64의 4×4 배치는 위에서부터 포장석·데크·흙길·풀, 화강암·현무암·석벽·목재, 기와·회벽·유리·물, 나일론·캔버스·가죽·이끼입니다. WebGL에서는 기본색과 표면 요철, 거칠기를 조절합니다. 소프트웨어 모드에서는 거리에 따라 무늬의 해상도를 조정합니다. 모델과 재질은 게임용으로 재구성했으며 실제 장소를 스캔한 자료가 아닙니다.

## 풍경 촬영

걷다가 카메라 아이콘 또는 P 키를 누르면 잠시 멈추고 여행자와 보석을 숨깁니다. 화면을 끌어 풍경을 고르고 배율을 1배, 1.5배, 2배로 바꿔 보세요. 흰 셔터를 누른 뒤 미리보기에서 JPEG로 내려받거나 사진을 길게 눌러 저장하세요. 닫기나 Esc로 원래 자리와 시점에 돌아옵니다. 이 사진은 여권 기록과 별개입니다.

## 실시간 3D 산책

캐릭터의 어깨와 골반, 무릎과 발목은 걸음에 맞춰 움직입니다. 실사진은 표지와 현장 자료에서 제공하며 실제 탐험에서는 시점에 맞춰 입체 공간을 그립니다. 지역 특색을 살린 게임용 지형과 건물이므로 실제 통행로, 지형 측량, 문화재 복원 자료와는 차이가 있습니다.

왼쪽 원을 움직이거나 WASD와 방향키로 경로 안에서 앞뒤와 좌우로 걸을 수 있습니다. 화면을 끌어서 둘러보세요. Q와 E로 좌우 회전하고 V로 1인칭과 3인칭을 바꿀 수 있습니다. 정면 버튼으로 시선을 되돌리고, 자동 걷기 버튼이나 스페이스 키로 이동을 시작하고 멈춥니다. 보석을 수집하고 도착 후 화면을 끌어 촬영 각도를 정하세요. 흰 선이 노란 칸에 올 때 셔터를 누르면 현재 3D 구도가 여권 사진에 담깁니다.

## 내 컴퓨터에서 실행하기

Node.js 22, npm, Python 3, Bash가 있는 환경에서 이 저장소를 복제하고 루트에서 실행하세요.

```sh
npm ci
npm run build
npm test
python3 -m http.server 8000 --bind 127.0.0.1 --directory web
```

[로컬 게임 열기](http://127.0.0.1:8000) · 정적 배포 결과는 `web/`에 만들어집니다. 다른 지역 저장소는 필요하지 않습니다.

- [region.json](region.json)에 장소, 퀴즈, 기념품과 참고 자료가 있습니다. 정답 번호는 0부터 셉니다.
- [landscape.js](landscape.js)에서 모형을, [scene.js](scene.js)에서 장면과 카메라를 다룹니다. [fallback.js](fallback.js)도 함께 확인해 주세요.
- [game.js](game.js)는 이동, 촬영, 퀴즈, 저장을 담당합니다. [check.cjs](check.cjs)에서 플레이 흐름을 검증합니다.

## 운영 범위

이 저장소는 [울산 사이트](https://plomus-ulsan-walks.just-chord-2350.chatgpt.site/) 전용입니다. 전국 목록은 사이트 사이를 이동하는 링크입니다. 저장 기록은 브라우저와 사이트별로 관리합니다. 병합한 변경은 운영자가 이 지역의 빌드만 검수해 따로 게시합니다. 자동 배포는 설정하지 않았습니다.

실제 길찾기용 지도가 아닌 탐험 게임입니다. [자료 출처와 창작 원칙](docs/LOCAL_GUIDE.md) · [Three.js 라이선스](THREE-LICENSE.txt)


## 현장 사진과 지형

산책로를 선택한 다음 현장 자료를 열면 실제 사진과 축소 지형, 저작자 정보를 볼 수 있습니다. 표지 일부는 AI로 제작했습니다. 실제 사진은 Wikimedia Commons 제공 축소본이며 원본을 열어 확인할 수 있습니다. 게임용 3D 모형과 보행 동선은 창작물입니다. 화면 비율에 맞춰 일부가 잘리거나 크기가 조정될 수 있습니다. JPEG 변환 및 크기 변경본에도 각 사진의 기존 라이선스를 유지합니다.

- 간절곶 · Ganjeolgot, Ulsan on August 16th, 2018.jpg · Choi2451 · CC BY-SA 4.0
  - https://commons.wikimedia.org/wiki/File:Ganjeolgot,_Ulsan_on_August_16th,_2018.jpg
  - https://creativecommons.org/licenses/by-sa/4.0/
- 대왕암공원 · KU-Dwa5.jpg · Dittwjfsdgkvkdjg · CC BY-SA 3.0
  - https://commons.wikimedia.org/wiki/File%3AKU-Dwa5.jpg
  - https://creativecommons.org/licenses/by-sa/3.0/
- 태화강 십리대숲 · Taehwa River Bamboo Grove(Seepri), Ulsan.jpg · Choi2451 · CC BY-SA 3.0
  - https://commons.wikimedia.org/wiki/File%3ATaehwa_River_Bamboo_Grove%28Seepri%29%2C_Ulsan.jpg
  - https://creativecommons.org/licenses/by-sa/3.0/

## 지형 자료와 이용 조건

삼각형 지형에 쓰는 높이값은 각 관광지 또는 인근 대표 지점을 중심으로 가로세로 약 8 km를 잘라 250 m 간격으로 다시 표본화한 근사 자료입니다. 33×33 격자의 위쪽이 북쪽, 왼쪽이 서쪽입니다. 가까운 서울 명소들은 같은 지역의 중심점을 공유하기도 합니다. 좌표는 지형 선택용으로 반올림했습니다.

- 원자료는 Jonathan de Ferranti의 [Viewfinder Panoramas 3″ DEM](https://viewfinderpanoramas.org/dem3.html)입니다. 주로 2000년 우주왕복선 레이더 지형 관측(SRTM)에 기초하고 일부 누락 구역을 보완한 자료입니다.
- 높이맵은 [Jaanga Terrain DE3](https://github.com/jaanga/terrain-de3-96-127)에서 제공하는 줌 7 타일입니다. [Jaanga Terrain](https://github.com/jaanga/terrain) 프로젝트의 저작권 고지는 아래와 같습니다.
- 8비트로 변환된 지형을 해수면 및 한라산·지리산·설악산 등 국내 산의 높이 분포에 맞춰 회색값 3을 해수면, 한 단계당 약 20 m로 추정해 환산했습니다. 음수는 0으로 처리하고 격자점 사이를 이중선형으로 보간했습니다. 낮은 구릉, 좁은 봉우리, 해안 절벽은 실제보다 낮거나 평평할 수 있습니다. 거리나 높이를 정밀하게 측량하거나 길을 찾는 용도로 사용할 수 없습니다.
- [원작자의 이용 조건](https://viewfinderpanoramas.org/index.html)에 따라 변환물에 출처와 링크를 표시합니다. 제한적 상업 이용이 허용되며 대규모 복제는 원작자에게 먼저 문의해야 합니다. 원본 DEM이나 타일을 통째로 재배포하지 않습니다. 게임 코드에 적용하는 라이선스와 별도로 원자료 조건을 지켜 주세요.

### Jaanga Terrain

Copyright © 2014 Jaanga authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the “Software”), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

## 기기에서 성능 확인하기

코스의 현장 자료를 열고 10초 측정을 누르세요. 앞의 1초는 준비 시간이며 5초에 3인칭에서 1인칭으로 전환됩니다. 같은 코스와 화질에서 화면을 켜 둔 채 비교하세요. 다른 앱으로 전환하거나 화면 크기를 바꾸면 측정이 중단됩니다. 측정 중에는 내부 해상도를 유지합니다.

- FPS는 실제 화면 갱신 콜백의 빈도입니다. P95는 측정 구간의 95%가 이 시간 이내였다는 뜻입니다.
- 처리는 프레임을 만들고 그리기를 요청하는 데 쓴 시간의 중앙값입니다. WebGL의 GPU 완료 시간은 포함되지 않을 수 있습니다.
- 그 외는 다음 콜백까지의 나머지 시간에 대한 중앙값입니다. 화면 동기화, 브라우저 스케줄링, GPU 대기 등 여러 요인이 포함됩니다.
- 간격이 지나치게 불규칙하거나 표본이 적으면 경고를 표시하고 측정 결과로 화질을 낮추지 않습니다. 기록을 외부로 전송하지 않습니다.
