# 우리집놀자 (Vercel Postgres SQL 버전)

## 배포 방법
1. 이 압축 파일을 풀고 GitHub 저장소에 모든 파일을 그대로 업로드(Push)합니다.
2. Vercel에서 해당 GitHub 저장소를 Import해 배포합니다.
3. Vercel 프로젝트 대시보드의 **Storage** 탭에서 **Postgres (SQL)** DB를 생성 및 연결합니다.
4. 배포가 완료되면 브라우저 주소창에 아래 주소로 **딱 한 번** 접속합니다:
   `https://내도메인.vercel.app/api/init-db`
   -> SQL 테이블(users, rooms, bookings)과 기본 샘플 객실이 자동 생성됩니다!
5. 사이트에서 **최초 회원가입**하는 계정 또는 `admin@woorijib.com`으로 가입하는 계정에 **관리자 권한**이 자동으로 부여됩니다.
