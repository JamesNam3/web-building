# 🐾 mini_sns — 멍냥라운지 (커뮤니티 + SNS)

반려동물 사진과 이야기를 나누는 SNS. React + Vite, 백엔드 서버 없이 브라우저에서 Supabase(Auth · DB)에 직접 연결합니다.

- 배포 주소: https://jamesnam3.github.io/web-building/mini_sns/
- Supabase 프로젝트: `mini-sns` (ap-northeast-2)

## 실행

```bash
npm install
npm run dev
```

`.env.local` 에 접속 정보를 넣습니다 (`.env.example` 참고).

| 변수 | 설명 |
|---|---|
| `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase 프로젝트 URL / 공개 키 |
| `VITE_UNSPLASH_ACCESS_KEY` | (선택) Unsplash API Access Key. 없으면 dog.ceo / thecatapi 이미지로 대체 |

## 기능

- 회원가입(@사용자명 중복 확인, 표시 이름, 반려동물 정보) / 로그인 / 로그아웃
- 피드: 카테고리 필터(자랑·질문·산책·간식후기·입양), 최신순/인기순, 피드 보기 ↔ 목록(게시판) 보기, 더 보기
- 게시물 작성 4단계: ① 카테고리 + 내용 → ② Unsplash 랜덤 이미지 9장 (dog / puppy / cat / kitten / 직접 검색) → ③ 선택 (🔄 새로고침) → ④ 확인 후 게시 (`image_url`, `image_author` 저장)
- 게시물 상세: 좋아요, 공유, 본인 글 수정·삭제, 댓글 작성·삭제
- 프로필(`#/u/:username`): 게시물 그리드, 게시물 수 · 받은 좋아요 합계
- 프로필 편집 / 회원 탈퇴 (게시물·댓글 함께 삭제)

## DB (`supabase/migrations/`)

| 테이블 | 컬럼 |
|---|---|
| users | id, auth_id, username(UNIQUE), email(UNIQUE), password, display_name, bio, profile_image_url, phone, pet_name, pet_type, pet_age, created_at |
| posts | id, user_id(FK→users, CASCADE), title, caption, category(기본 '자랑'), image_url, image_author, likes_count(기본 0), created_at, updated_at |
| comments | id, content, user_id(FK→users, CASCADE), post_id(FK→posts, CASCADE), created_at |

- **로그인/비밀번호**: Supabase Auth가 처리하며, Auth가 bcrypt로 암호화한 해시를 트리거가 `users.password` 에 복사합니다. `auth_id` 는 Auth 계정과 연결하기 위한 컬럼입니다.
- **비공개 컬럼**: `email`, `phone`, `password` 는 다른 사용자가 조회할 수 없습니다 (본인 연락처는 `get_my_contact()` RPC).
- **좋아요**: 별도 테이블 없이 `likes_count` 숫자로 관리합니다. 클라이언트는 `change_likes(post_id, ±1)` RPC로만 바꿀 수 있고, 내가 누른 게시물은 브라우저(localStorage)에 기억합니다.
- **updated_at**: 제목·내용·카테고리·이미지가 바뀔 때만 갱신 (좋아요 수 변경은 제외).
- **탈퇴**: `delete_my_account()` → Auth 계정 삭제 → users → posts·comments 연쇄 삭제.
- `posts_feed` 뷰: 게시물 + 작성자 정보 + 댓글 수 (피드/상세/프로필에서 사용).

## 배포

루트의 `.github/workflows/deploy.yml` 이 `main` 푸시 시 my-community 와 mini_sns 를 함께 빌드해 GitHub Pages에 올립니다.
Unsplash를 쓰려면 저장소 **Settings → Secrets and variables → Actions** 에 `UNSPLASH_ACCESS_KEY` 를 추가한 뒤 워크플로를 다시 실행하세요.
