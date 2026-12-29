import {build} from 'esbuild'
import fs from 'node:fs'
import path from 'node:path'
const {readFileSync:read,writeFileSync:write}=fs;
const readstr=f=>read(f,'utf8')
const lock=JSON.parse(readstr('package-lock.json')).packages
const notices=Object.entries(lock).filter(([name,pkg])=>name&&!pkg.dev).map(([dir,{version,license}])=>{
  const name=dir.slice(13),f=fs.readdirSync(dir).find(k=>/^license(.(txt|md))?$/i.test(k));
  if(!f&&name!=='react-compiler-runtime')throw Error(name)
  return [name+' '+version+' · '+license,'https://www.npmjs.com/package/'+name+'/v/'+version+'\n',readstr(f?path.join(dir,f):'react-compiler-runtime-LICENSE').trim()].join('\n')
}).join('\n\n--------------------------------------------------------------\n\n')
write('THIRD-PARTY-NOTICES.txt',notices+'\n')
const b=await build({entryPoints:['board.jsx'],bundle:true,write:false,jsx:'automatic',logLevel:'info',minify:true,target:'chrome116',define:{'process.env.NODE_ENV':'"production"'},legalComments:'inline',outfile:'demo.js'})
const js=b.outputFiles[0].text
const css=readstr('node_modules/@xyflow/react/dist/style.css')+'\n'+readstr('board.css')
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"><title>云屿 · 灵感画布 ｜ 离线交互原型</title><style>html body .photo i{background-image:url("data:image/png;base64,${read('storyboard.png').toString('base64')}")}${css}</style></head><body><div id="root"></div><script id="notices" type="text/plain">${notices.replace(/<\\?\/script/ig,'< /script')}</script><script>${js.replace(/<\/script/gi,'<\\/script')}</script></body></html>`
write('board.html',html)
