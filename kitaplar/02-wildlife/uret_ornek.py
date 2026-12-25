"""Writes grup1.pdf (8.5x11 in) and previews"""
import subprocess, os
from hayvanlar import svg
from yari_gercekci import BATCH1 as SAMPLES
H='<style>@page{size:8.5in 11in;margin:0}body{margin:0}.p{width:8.5in;height:11in;box-sizing:border-box;padding:.72in .75in 0;page-break-after:always;overflow:hidden}.p:last-child{page-break-after:auto}h1{font:700 17pt "DejaVu Sans";text-align:center;margin:.17in 0}</style>'
T='/tmp/kw.html'; open(T,'w').write('<meta charset=utf8>'+H+''.join(f'<div class=p>{svg(f)}<h1>{n}</h1></div>' for n,f in SAMPLES))
J="const{chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file:///tmp/kw.html');await p.pdf({path:process.argv[1],preferCSSPageSize:true});await b.close()})()"
subprocess.run(['node','-e',J,os.path.abspath('grup1.pdf')],check=True)
