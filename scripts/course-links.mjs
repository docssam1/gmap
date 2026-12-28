import {mkdirSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
export function courseLinks(root,base){
  const address=new URL(base);
  for(const [folder,hash,title,poster,description] of [
    ['fields-basic','fields','필즈 베이직 어드바이저','fields-basic','상·중·하 463문항을 손필기 풀이와 계통맵으로 살펴보고 맞춤 시험지를 만들어 보세요.'],
    ['olympiad-1','olympiad/1','3% 올림피아드 1과정 어드바이저','gmap-intro','36개 단원의 개념과 풀이 영상을 살펴보고, 진단평가와 난이도별 유사문제로 연습하세요.']
  ]){
    mkdirSync(join(root,folder),{recursive:true});
    writeFileSync(join(root,folder,'index.html'),`<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · GMAP</title>
<meta name="description" content="${description}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GMAP 사고력 지도">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${new URL(folder+'/',address)}">
<meta property="og:image" content="${new URL(poster+'.jpg',address)}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="720">
<meta property="og:image:alt" content="${title} 소개 영상">
</head><body><a href="../#${hash}">${title} 소개 영상 보기</a>
<script>location.replace('../#${hash}')</script></body></html>`);
  }
}
