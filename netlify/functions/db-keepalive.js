// netlify/functions/db-keepalive.js
// 매일 1번 방명록 DB(Supabase)에 가벼운 조회를 보내서,
// 오래 안 쓰면 무료 프로젝트가 일시정지되는 문제(12/6, 12/13 두 번 발생)를 막습니다.
// Netlify 예약 함수(Scheduled Function) — 실제 배포본에서만 실행됩니다.

import { createClient } from '@supabase/supabase-js';

export const config = { schedule: '@daily' };

export default async () => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error('[db-keepalive] SUPABASE 환경 변수가 없습니다.');
    return new Response('missing env', { status: 500 });
  }

  const supabase = createClient(url, key);
  const { error, count } = await supabase
    .from('guestbook')
    .select('id', { count: 'exact', head: true });

  if (error) {
    console.error('[db-keepalive] 실패:', error.message);
    return new Response('fail', { status: 500 });
  }
  console.log(`[db-keepalive] 성공: 방명록 글 ${count}개 (${new Date().toISOString()})`);
  return new Response('ok');
};
