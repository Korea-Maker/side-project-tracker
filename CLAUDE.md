# Side Project Tracker

## 프로젝트 개요
사이드 프로젝트를 관리하는 칸반 보드 웹앱.

## 기술 스택
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS v4
- Drizzle ORM + Turso (LibSQL)
- Vercel 배포

## DB 스키마
```
projects: id, title, description, status(idea/active/done/archived), tech_stack (JSON), github_url, deploy_url, created_at, updated_at
tasks: id, project_id, title, completed, sort_order
notes: id, project_id, content, created_at
```

## MVP 기능
1. 프로젝트 CRUD + 칸반 보드 (드래그앤드롭) - idea/active/done/archived 컬럼
2. 프로젝트별 체크리스트 (tasks)
3. GitHub 레포 URL 연동 (표시만, API 연동은 v2)
4. 다크 모드
5. 반응형 디자인

## 작업 지시
- 에이전트 팀(ultrathink)을 구성해서 플랜 세우고 분업해서 진행
- Next.js는 최신 안정 버전 사용 (CVE-2025-29927 패치된 버전)
- 한국어 UI
- 깔끔하고 모던한 디자인
- 완료되면 `openclaw gateway wake --text "Done: 사이드 프로젝트 트래커 MVP 완성" --mode now` 실행
