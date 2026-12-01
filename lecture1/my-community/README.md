# 🐾 my-community — 멍냥라운지

반려동물 자랑 & 정보 공유 커뮤니티 — React + Vite + Supabase

## 실행

```bash
npm install
npm run dev
```

`.env.local` 에 Supabase 접속 정보가 필요합니다 (`.env.example` 참고).

## 기능

- 이메일/비밀번호 로그인 · 회원가입 (가입 시 반려동물 이름·종류·나이 등록)
- 사진 중심 카드 그리드 목록 + 카테고리 필터 (#자랑 #질문 #산책 #간식후기 #입양)
- 이번 주 인기 게시물 TOP 3 (최근 7일 동안 받은 🐾 수 기준)
- 게시물 상세: 큰 사진 → 제목 → 작성자·반려동물 프로필 → 본문, 🐾 좋아요 · 공유 · 본인 글 삭제
- 댓글 작성/삭제, 댓글 🐾 좋아요
- 사진 업로드 (Supabase Storage `post-images` 버킷, 5MB 이하)

## DB 구조 (`supabase/migrations/003_restructure_to_spec.sql`)

| 테이블 | 주요 컬럼 |
|---|---|
| users | id(INT PK), auth_id(로그인 계정), name, email(UNIQUE), phone, created_at, pet_name, pet_type, pet_age |
| posts | id(INT PK), title, content, user_id(FK→users), created_at, updated_at(수정 시 자동 갱신), image_url, category(기본 '자랑'), like_count(자동 집계) |
| comments | id(INT PK), content, user_id(FK→users), post_id(FK→posts, CASCADE), created_at |
| post_likes / comment_likes | 누가 어떤 글·댓글에 🐾를 눌렀는지 (중복 방지·취소용) |

- 비밀번호는 Supabase Auth가 암호화(bcrypt)해 보관하므로 users 테이블에는 저장하지 않습니다.
- email, phone 은 다른 사용자에게 조회되지 않습니다.

## 구조

```
src/
  lib/          supabase 클라이언트, 상수/유틸
  context/      로그인 상태(AuthContext)
  components/   Header, PostCard, PawButton, PetBadge, TopPosts, CommentSection, PetIllustration
  pages/        Login, Signup, PostList, PostDetail, NewPost
supabase/migrations/  DB 스키마 (테이블, RLS, 뷰, 스토리지)
```

## 배포 (GitHub Pages)

- `main` 브랜치에 `lecture1/my-community/**` 변경이 푸시되면 `.github/workflows/deploy.yml`이 빌드 후 Pages에 배포합니다.
- 주소: https://jamesnam3.github.io/web-building/
- 백엔드 서버 없이 브라우저에서 Supabase(Auth · DB · Storage)에 직접 연결합니다.
- Pages 하위 경로(`/web-building/`)를 위해 `vite.config.js`의 `base`를 지정하고, 새로고침 404를 피하려고 `HashRouter`를 사용합니다.
