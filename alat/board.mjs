import {execFileSync} from 'node:child_process'
import {beats,hits} from '../mesin/retur.js'
const dir=process.argv[2]||'return240',frames=hits.flatMap(e=>[e.f-1,e.f,e.f+1])
execFileSync('montage',[...frames.map(f=>dir+'/'+String(f).padStart(3,'0')+'.jpg'),'-tile','3x7','-geometry','180x320+2+2',dir+'/contacts.jpg'])
