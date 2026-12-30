# 판다마켓 API

중고 상품을 거래하는 판다마켓의 API 서버입니다. 코드잇 스프린트 미션으로 만들고 있습니다.

- 사용한 것: Express 5, Mongoose 9, MongoDB Atlas, Render
- 배포 주소: https://eunjeong-sprint-be.onrender.com
- 무료 서버라 한동안 요청이 없으면 꺼집니다. 꺼진 뒤 첫 응답은 50초쯤 걸릴 수 있습니다.

## 실행 방법

Node.js 24 이상이 필요합니다(`RegExp.escape` 사용).

```bash
npm install
npm run dev
```

실행 전에 프로젝트 폴더에 `.env` 파일을 만들고 MongoDB 주소를 넣습니다.

```
MONGODB_URI="mongodb+srv://아이디:비밀번호@클러스터주소/panda-market"
```

요청 예시는 `test.http`에 있습니다(VS Code REST Client).

## API

| 기능 | 메서드와 주소 | 성공 | 실패 |
| :-- | :-- | :-- | :-- |
| 상품 목록 조회 | `GET /products` | 200 | |
| 상품 상세 조회 | `GET /products/:id` | 200 | 400 id 형식 오류, 404 없는 상품 |
| 상품 등록 | `POST /products` | 201 | 400 필수 값 없음·타입 오류·JSON 문법 오류 |
| 상품 수정 | `PATCH /products/:id` | 200 | 400 id 형식·값 오류, 404 없는 상품 |
| 상품 삭제 | `DELETE /products/:id` | 204 | 400 id 형식 오류, 404 없는 상품 |

- 목록 조회 쿼리: `offset`(건너뛸 개수, 기본 0), `limit`(가져올 개수, 기본 10), `keyword`(이름·설명 검색어)
- 목록 조회 응답: `{ "list": [상품], "totalCount": 검색된 전체 개수 }`
- 실패 응답: `{ "message": "이유" }`
- 등록·수정 요청 본문: `name`, `description`, `price`, `tags`

## 5️⃣ 스프린트 미션 5

중고마켓 API (Express, MongoDB)

### 기본

- [x] Product 스키마 작성 (`models/Product.js`)
  - [x] `id`, `name`, `description`, `price`, `tags`, `createdAt`, `updatedAt` 필드 (`id`는 MongoDB의 `_id`와 같은 값)
  - [ ] 필요한 필드 추가: 추가한 필드 없음
- [x] 상품 등록 API
  - [x] `name`, `description`, `price`, `tags`를 입력해 등록
- [x] 상품 상세 조회 API
  - [x] `id`, `name`, `description`, `price`, `tags`, `createdAt` 조회 (응답에 `_id`도 함께 나감)
- [x] 상품 수정 API
  - [x] PATCH 메서드 사용
- [x] 상품 삭제 API
- [x] 상품 목록 조회 API
  - [x] `id`, `name`, `price`, `createdAt` 조회 (응답에 `_id`도 함께 나감)
  - [x] offset 방식의 페이지네이션 (`offset`, `limit`)
  - [x] 최신순 정렬 (항상 최신순)
  - [x] `name`, `description`에 포함된 단어로 검색 (`keyword`)
- [x] 각 API에 에러 처리
- [x] 각 API 응답에 상태 코드
- [x] `.env` 파일에 환경 변수 설정 (`MONGODB_URI`)
- [x] CORS 설정 (모든 출처 허용)
- [x] render.com으로 배포
- [x] MongoDB 활용

### 요구사항 외에 추가로 한 것

- [x] 목록 응답에 검색된 전체 개수 `totalCount` 포함
- [x] `offset`, `limit`에 숫자가 아닌 값이나 음수가 오면 기본값으로 처리
- [x] 검색어에 `(`, `.` 같은 기호가 있어도 글자 그대로 검색 (`RegExp.escape`)
- [x] 등록·수정할 때 `name`, `description`, `price`, `tags`만 받아 저장 (`createdAt` 등을 보내도 무시)
- [x] 수정할 때도 스키마 조건 검사 (`runValidators`)
- [x] 요청 본문의 JSON 문법이 틀리면 400 응답
- [x] 오류 처리를 미들웨어 한 곳에 모음
- [x] `test.http`에 API별 요청 예시 작성
