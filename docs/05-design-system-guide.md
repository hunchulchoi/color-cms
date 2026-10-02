# 콘텐츠·문화 디자인 시스템 가이드 (CDS: Culture Design System)

> **기반 벤치마킹**: [토스 TDS Mobile 디자인 시스템](https://tossmini-docs.toss.im/tds-mobile/)  
> **리디자인 목표**: 토스의 모바일 최적화된 높은 사용성(TDS 컴포넌트 구조, 제스처, 타이포 스케일)을 흡수하되, 금융 블루(`#3182F6`)에서 탈피하여 **문화·색채 예술(Color & Culture) 플랫폼의 감성과 품격을 담은 독창적인 브랜드 팔레트**로 전면 리디자인.

---

## 🎨 1. 파운데이션 (Foundation)

### 1-1. 컬러 시스템 (Color Palette)

토스의 기능주의적 차가운 블루 대신, **우아한 지성과 색채의 깊이를 상징하는 `Royal Iris (로얄 이리스 인디고 & 바이올렛)`**를 Primary로 정의하고, 감성을 북돋우는 **`Ochre Amber`**와 **`Coral Rose`**를 보조 포인트로 배치합니다.

```mermaid
flowchart LR
    subgraph PrimaryPalette["메인 브랜드 컬러 (Royal Iris)"]
        P50["50: #EEF2FF<br>(연한 틴트)"]
        P100["100: #E0E7FF"]
        P300["300: #A5B4FC"]
        P500["500: #6366F1<br>(Vibrant Iris)"]
        P600["600: #4F46E5<br>(Main Primary)"]
        P700["700: #4338CA<br>(Deep Hover)"]
        P900["900: #312E81<br>(Night Indigo)"]
    end

    subgraph AccentPalette["문화·감성 포인트 컬러"]
        Amber["Ochre Amber<br>#F59E0B"]
        Coral["Coral Rose<br>#F43F5E"]
        Mint["Sage Mint<br>#10B981"]
    end

    subgraph SurfacePalette["배경 & 뉴트럴 (Warm Canvas)"]
        Canvas["Canvas: #FBFBFC<br>(은은한 종이 질감)"]
        Card["Card: #FFFFFF"]
        Border["Border: #E4E4E7"]
        Text["Text: #18181B"]
    end
```

#### Primary: `Royal Iris` (로얄 이리스)
- **Primary 50** (`#EEF2FF`): 배경 강조, 배지 배경, 선택된 셀의 하이라이트
- **Primary 100** (`#E0E7FF`): 태그 배경, 약한 버튼 배경
- **Primary 200** (`#C7D2FE`): 구분선, 연한 포커스 링
- **Primary 300** (`#A5B4FC`): 인포그래픽 보조선, 디스에이블드 버튼
- **Primary 400** (`#818CF8`): 아이콘 포인트, 다크모드 서브텍스트
- **Primary 500** (`#6366F1`): 비비드 포인트, 인터랙티브 칩
- **Primary 600** (`#4F46E5`): **⭐ 공식 메인 Primary (브랜드 대표 컬러, 주 버튼, 활성 토글)**
- **Primary 700** (`#4338CA`): 버튼 호버/클릭(Pressed) 상태
- **Primary 800** (`#3730A3`): 헤드라인 강조
- **Primary 900** (`#312E81`): 딥 인디고 타이포그래피

#### Accents: 감성적 문화 배색
- **Ochre Amber** (`#F59E0B`): 큐레이션 추천, 골드 메달, 퀴즈 힌트
- **Coral Rose** (`#F43F5E`): 하트, 북마크, 중요한 알림, 사전 인기 검색어
- **Sage Mint** (`#10B981`): 저장 완료, 복사 완료 성공 피드백, 긍정 상태

#### Surface & Grayscale (Warm Slate)
- 토스의 차가운 쿨 그레이를 배제하고, 자연스러운 종이의 온기를 품은 웜 슬레이트 적용:
  - `Background Canvas`: `#FBFBFC`
  - `Surface White`: `#FFFFFF`
  - `Text Primary`: `#18181B` (명도 95%의 부드러운 오프블랙, 눈의 피로 저감)
  - `Text Secondary`: `#52525B` (부제, 설명문)
  - `Text Tertiary`: `#A1A1AA` (플레이스홀더, 비활성 텍스트)
  - `Border Subtle`: `#E4E4E7` (구분선, 카드 테두리)

---

### 1-2. 타이포그래피 시스템 (Typography)

TDS Mobile의 `t1`~`t7`(Title), `st1`~`st13`(Subtitle/Body) 계층 구조를 계승하되, 가독성과 서정미를 극대화한 한국어 모바일 타이포그래피 스케일로 정비합니다.

| 분류 | 토큰명 | Size / Line-Height | Weight | 용도 |
| :--- | :--- | :--- | :--- | :--- |
| **Display** | `D1` | 36px / 46px (1.28) | Bold (700) | 랜딩 히어로, '나의 컬러 찾기' 결과 메인 |
| **Title** | `T1` | 28px / 38px (1.35) | Bold (700) | 페이지 대제목, 사전 단어명 |
| | `T2` | 22px / 32px (1.45) | Bold (700) | 섹션 헤딩, 모달 타이틀 |
| | `T3` | 18px / 26px (1.44) | SemiBold (600) | 카드 타이틀, 퀴즈 질문 문항 |
| **Body** | `B1` | 16px / 24px (1.50) | Medium (500) | 본문 기본, 아티클 리딩, 입력창 텍스트 |
| | `B2` | 15px / 22px (1.47) | Regular (400) | 아티클 본문 보조, 상세 해설 텍스트 |
| | `B3` | 14px / 20px (1.43) | Regular (400) | 리스트 로우 보조 설명, 버튼 레이블 |
| **Caption** | `C1` | 13px / 18px (1.38) | Medium (500) | 배지, 컬러 HEX 코드, 칩 텍스트 |
| | `C2` | 11px / 16px (1.45) | Regular (400) | 저작권, 타임스탬프, 미디어 캡션 |

---

### 1-3. 둥근 모서리 & 다층 그림자 (Radius & Elevation)

- **Radius**:
  - `radius-sm`: 6px (작은 배지, 인풋 보조 요소)
  - `radius-md`: 10px (인풋 필드, 칩, 버튼)
  - `radius-lg`: 16px (카드, 퀴즈 선택 블록, 이미지 썸네일)
  - `radius-xl`: 24px (모달, 바텀시트 상단)
  - `radius-full`: 9999px (원형 버튼, 컬러 칩 스와치, 태그)
- **Elevation (Shadows)**:
  - `elevation-card`: `0 2px 8px -2px rgba(24, 24, 27, 0.05), 0 1px 4px -1px rgba(24, 24, 27, 0.03)`
  - `elevation-floating`: `0 12px 32px -4px rgba(79, 70, 229, 0.12), 0 4px 12px -2px rgba(24, 24, 27, 0.06)`
  - `elevation-modal`: `0 20px 48px -8px rgba(24, 24, 27, 0.20)`

---

## 🧩 2. 핵심 UI 컴포넌트 리디자인 규격 (TDS Mobile 벤치마킹)

### 2-1. Button (버튼 시스템)

```
[ Primary CTA Button ]
┌───────────────────────────────────────────────┐
│              나의 컬러 찾기 시작하기              │  Height: 52px / Bg: #4F46E5 / Radius: 14px
└───────────────────────────────────────────────┘

[ Secondary Outlined Button ]
┌───────────────────────────────────────────────┐
│               컬러 사전 둘러보기               │  Height: 48px / Border: #E0E7FF / Text: #4F46E5
└───────────────────────────────────────────────┘

[ Fixed Bottom CTA (모바일 하단 고정) ]
┌───────────────────────────────────────────────┐
│ [ 다시 하기 ]   │         결과 공유하기          │  Fixed bottom / Safe area padding (pb-safe)
└───────────────────────────────────────────────┘
```

* **FixedBottomCTA (TDS 시그니처 벤치마킹)**:
  * 모바일 뷰포트 하단에 고정(`position: sticky` 또는 `fixed bottom-0`).
  * 상단에 은은한 블러 페이드 그라데이션(`linear-gradient(to top, rgba(255,255,255,0.9), transparent)`)을 두어 본문과 자연스럽게 분리.
  * 아이폰 홈 인디케이터(Safe Area Inset) 완벽 대응 (`pb-safe`).

---

### 2-2. SearchField (컬러 사전 검색 인풋)

```
┌─────────────────────────────────────────────────────────┐
│ 🔍  궁금한 컬러나 단어를 입력해보세요 (예: 피치, 산호)   ⌫ │
└─────────────────────────────────────────────────────────┘
  Height: 48px / Bg: #F4F4F5 / Focus Ring: 2px #4F46E5 / Radius: 12px
```

* **인터랙션 명세**:
  * 비포커스: 은은한 웜 그레이 배경(`bg-zinc-100`).
  * 포커스: 깨끗한 흰색 배경(`bg-white`) + 브랜드 Primary 링(`ring-2 ring-indigo-600/30`).
  * 한글 초성/완성형 타이핑 시 즉각 우측에 `지우기(Clear)` 버튼 표출.
  * 300ms Debounce 후 하단에 자동완성 팝오버 뷰 표출.

---

### 2-3. ListRow & ColorCard (사전 및 아티클 리스트)

TDS Mobile의 `ListRow` 패턴(Left + Center + Right)을 색채 플랫폼에 최적화:

```
┌─────────────────────────────────────────────────────────┐
│  [ 컬러 칩 ]   피치 블러썸 (Peach Blossom)           📋  │
│    36x36      #F88379 · 산호빛 핑크                복사 │
└─────────────────────────────────────────────────────────┘
  Left: 둥근 사각 컬러 스와치 (36px, radius 8px)
  Center: 단어명(T3/Bold) + 컬러 코드 및 태그(C1/Regular)
  Right: HEX 원클릭 복사 버튼 (아이콘 + 피드백)
```

---

### 2-4. QuizOptionCard ('나의 컬러 찾기' 선택 카드)

```
┌─────────────────────────────────────────────────────────┐
│  🌅  새벽의 고요                                     ⚪  │
│      차분하고 고요한 나만의 사색 시간                    │
└─────────────────────────────────────────────────────────┘
  Normal: Border 1px #E4E4E7 / Bg: #FFFFFF
  Selected: Border 2px #4F46E5 / Bg: #EEF2FF / Radio: 🔵 (Checked)
```

* 탭 시 햅틱 효과와 미세한 축소-확대 애니메이션 (`active:scale-[0.98] transition-transform`).
* 선택 완료 시 부드러운 인디고 하이라이트 테두리 적용.

---

### 2-5. ProgressStepper (2단계 퀴즈 진행 바)

```
[ Step 1/2 ] ━━━━━━━━━━━━━━━─────────────── (50%)
  Height: 4px / Track: #E0E7FF / Fill: #4F46E5 / Radius: full
```

* Q1에서 Q2로 넘어갈 때 Framer Motion 기반으로 바가 부드럽게 차오르는 애니메이션.

---

### 2-6. Toast (클립보드 복사 & 알림)

```
       ┌─────────────────────────────────────┐
       │  ✓  #F88379 컬러 코드가 복사되었습니다 │
       └─────────────────────────────────────┘
  Bg: #18181B / Text: #FFFFFF / Radius: 9999px (Capsule) / Shadow: Floating
```

---

## 💻 3. Tailwind CSS 디자인 토큰 프리셋 (`tailwind.config.ts`)

실제 프로젝트에 즉시 적용할 수 있는 토큰 설정입니다:

```typescript
// tailwind.config.ts
import type { Config } from 'tailwindcss'

const config: Config = {
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#6366F1',
          600: '#4F46E5', // Main Primary (Royal Iris)
          700: '#4338CA',
          800: '#3730A3',
          900: '#312E81',
        },
        accent: {
          amber: '#F59E0B',
          coral: '#F43F5E',
          mint: '#10B981',
        },
        canvas: '#FBFBFC',
        surface: {
          card: '#FFFFFF',
          muted: '#F4F4F5',
        }
      },
      borderRadius: {
        'sm': '6px',
        'md': '10px',
        'lg': '16px',
        'xl': '24px',
      },
      boxShadow: {
        'card': '0 2px 8px -2px rgba(24, 24, 27, 0.05), 0 1px 4px -1px rgba(24, 24, 27, 0.03)',
        'floating': '0 12px 32px -4px rgba(79, 70, 229, 0.12), 0 4px 12px -2px rgba(24, 24, 27, 0.06)',
      }
    }
  }
}
export default config
```
