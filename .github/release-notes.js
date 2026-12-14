/* Prints the title or the notes of one version from CHANGELOG.md.
   Usage: node .github/release-notes.js 2.0.0 title|notes */
'use strict';
const fs=require('fs'),path=require('path');
const [version,what]=process.argv.slice(2);
const text=fs.readFileSync(path.join(__dirname,'..','CHANGELOG.md'),'utf8');
const lines=text.split('\n');
const start=lines.findIndex(l=>l.startsWith('## '+version+' '));
if(start<0){console.error('CHANGELOG.md has no section for version '+version);process.exit(1)}
let end=lines.findIndex((l,i)=>i>start&&l.startsWith('## '));if(end<0)end=lines.length;
const head=lines[start].slice(3).trim();                       /* "2.0.0 · 2026-12-14 · Daily AI quest, programme views and a new look" */
const name=head.split('·').map(s=>s.trim())[2]||'';
if(what==='title')console.log('Commute Quest '+version+(name?' – '+name:''));
else console.log(lines.slice(start+1,end).join('\n').trim());
