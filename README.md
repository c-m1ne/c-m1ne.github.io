# Min Portfolio (React + TypeScript)

"레코드가 모여, 파이프라인이 되다" 컨셉의 포트폴리오 사이트. 홈, 파이프라인, 모니터, 관리 4개 화면과 문서 뷰어로 구성된다.

## 실행

```bash
npm install
npm run dev        # 개발 서버 (http://localhost:5173)
npm run build      # dist/ 생성 (타입 검사 포함)
npm run preview    # 빌드 결과 미리보기
```

Node 20 이상.

## 문서 가져오기

문서 원본은 비공개 저장소 `Portfolio_Website_data_PROD`에 있다. 사이트는 그중 `index.html`만 가져온다.

```bash
# 데이터 저장소를 옆 폴더에 받아 둔 경우
npm run sync -- ../Portfolio_Website_data_PROD

# 공개해도 되는 문서만 (README의 public_ok: true)
npm run sync -- ../Portfolio_Website_data_PROD --only-public
```

하는 일

- 각 폴더의 `README.md` 메타 정보를 읽어 `src/data/records.generated.json` 생성
- `<폴더>/index.html`을 `public/docs/<id>/index.html`로 복사
- `full.html`, 강의 원본, `_private`, `_source`는 가져오지 않는다
- 각주 끝의 날짜는 지운다
- 문서 상단 틀의 한 줄 설명을 `scripts/summaries.json`의 설명으로 바꾼다 (미리보기 배너와 모니터 "설명" 열도 같은 글을 쓴다)
- `--only-public`이면 가져오지 않은 문서로 가는 링크를 "작성 중"으로 막는다

지금 `public/docs`에 들어 있는 18개 문서는 데이터 저장소(`c-m1ne/Portfolio_Website_data_PROD`)의 `public/` 폴더에서 가져온 공개용이다. 가져올 때는 `npm run sync -- <데이터 저장소>/public`처럼 `public/` 폴더를 지정한다.

## 구조

```
scripts/sync-content.mjs   데이터 저장소 -> 사이트 데이터
scripts/summaries.json     문서별 기술 한 줄 설명
public/docs/<id>/          문서 (index.html 하나씩)
src/data/                  시기(activities), 프로필, 생성된 records
src/lib/content.ts         문서와 레코드 계산, 검색
src/pages/                 Home, Pipeline, Monitor, Manage, DocPage
src/hooks/useRun.ts        파이프라인 디버그 실행 연출
```

- 주소는 `#/pipeline` 같은 해시 방식이다. GitHub Pages는 새로고침할 때 서버가 하위 주소를 모르기 때문이다.
- `vite.config.ts`의 `base`는 `./`라서 `user.github.io/<저장소>/` 어디에 올려도 열린다.
- 문서는 iframe으로 그대로 보여 준다. 문서 안의 `../다른-문서/index.html` 링크를 누르면 사이트 주소도 같이 바뀐다.

## 시기 정하기

README의 `activity`가 비어 있으면 `act_03`(MS 데이터 스쿨)으로 본다. 다르게 하려면 `src/data/activities.ts`의 `ACTIVITY_OVERRIDE`에 적는다. 지금은 `csharp`만 `act_04`(지금의 나)로 지정되어 있다.

## 채워야 할 값

`src/data/profile.ts`에서 `null`인 값(지역, 현재 상태)은 관리 화면에서 숨겨진다. 연락처(GitHub, 이메일 2개, 전화번호), 기술 스택(C# / .NET, React / TypeScript, SQL), 자격증(DP-900 취득, SQLD 시험 전)은 `src/pages/Manage.tsx`에 있다.

## 배포

`main`에 푸시하면 GitHub Actions(`.github/workflows/deploy.yml`)가 빌드해서 GitHub Pages에 올린다. 저장소 이름이 `c-m1ne.github.io`이면 주소는 `https://c-m1ne.github.io`이다.

- 처음 한 번: 저장소 Settings > Pages > Source를 "GitHub Actions"로 바꾼다
- `full.html`, `_private`, `_source`가 저장소에 들어 있으면 배포가 멈춘다
