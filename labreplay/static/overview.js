"use strict";
const symbols={"ChevronRight":"<path d=\"m9 18 6-6-6-6\"/>","PanelsTopLeft":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/><path d=\"M9 21V9\"/>","WandSparkles":"<path d=\"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72\"/><path d=\"m14 7 3 3\"/><path d=\"M5 6v4\"/><path d=\"M19 14v4\"/><path d=\"M10 2v2\"/><path d=\"M7 8H3\"/><path d=\"M21 16h-4\"/><path d=\"M11 3H9\"/>","ChartNoAxesCombined":"<path d=\"M12 16v5\"/><path d=\"M16 14v7\"/><path d=\"M20 10v11\"/><path d=\"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15\"/><path d=\"M4 18v3\"/><path d=\"M8 14v7\"/>","PanelTop":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M3 9h18\"/>","Grid2X2":"<path d=\"M12 3v18\"/><path d=\"M3 12h18\"/><rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\"/>","GanttChart":"<path d=\"M6 5h12\"/><path d=\"M4 12h10\"/><path d=\"M12 19h8\"/>","Boxes":"<path d=\"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z\"/><path d=\"m7 16.5-4.74-2.85\"/><path d=\"m7 16.5 5-3\"/><path d=\"M7 16.5v5.17\"/><path d=\"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z\"/><path d=\"m17 16.5-5-3\"/><path d=\"m17 16.5 4.74-2.85\"/><path d=\"M17 16.5v5.17\"/><path d=\"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z\"/><path d=\"M12 8 7.26 5.15\"/><path d=\"m12 8 4.74-2.85\"/><path d=\"M12 13.5V8\"/>","GitCompareArrows":"<circle cx=\"5\" cy=\"6\" r=\"3\"/><path d=\"M12 6h5a2 2 0 0 1 2 2v7\"/><path d=\"m15 9-3-3 3-3\"/><circle cx=\"19\" cy=\"18\" r=\"3\"/><path d=\"M12 18H7a2 2 0 0 1-2-2V9\"/><path d=\"m9 15 3 3-3 3\"/>","LayoutGrid":"<rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"/><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"/>","BookOpenCheck":"<path d=\"M12 21V7\"/><path d=\"m16 12 2 2 4-4\"/><path d=\"M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3\"/>","Orbit":"<path d=\"M20.341 6.484A10 10 0 0 1 10.266 21.85\"/><path d=\"M3.659 17.516A10 10 0 0 1 13.74 2.152\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/><circle cx=\"19\" cy=\"5\" r=\"2\"/><circle cx=\"5\" cy=\"19\" r=\"2\"/>","Layers3":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>","Network":"<rect x=\"16\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"2\" y=\"16\" width=\"6\" height=\"6\" rx=\"1\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"6\" rx=\"1\"/><path d=\"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3\"/><path d=\"M12 12V8\"/>","GalleryVerticalEnd":"<path d=\"M7 2h10\"/><path d=\"M5 6h14\"/><rect width=\"18\" height=\"12\" x=\"3\" y=\"10\" rx=\"2\"/>","ChevronsUpDown":"<path d=\"m7 15 5 5 5-5\"/><path d=\"m7 9 5-5 5 5\"/>","PanelsLeftBottom":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/><path d=\"M9 15h12\"/>","ChevronLeft":"<path d=\"m15 18-6-6 6-6\"/>","ArrowLeft":"<path d=\"m12 19-7-7 7-7\"/><path d=\"M19 12H5\"/>","PanelLeft":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M9 3v18\"/>","ScanLine":"<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/><path d=\"M7 12h10\"/>","Timer":"<line x1=\"10\" x2=\"14\" y1=\"2\" y2=\"2\"/><line x1=\"12\" x2=\"15\" y1=\"14\" y2=\"11\"/><circle cx=\"12\" cy=\"14\" r=\"8\"/>","Cpu":"<path d=\"M12 20v2\"/><path d=\"M12 2v2\"/><path d=\"M17 20v2\"/><path d=\"M17 2v2\"/><path d=\"M2 12h2\"/><path d=\"M2 17h2\"/><path d=\"M2 7h2\"/><path d=\"M20 12h2\"/><path d=\"M20 17h2\"/><path d=\"M20 7h2\"/><path d=\"M7 20v2\"/><path d=\"M7 2v2\"/><rect x=\"4\" y=\"4\" width=\"16\" height=\"16\" rx=\"2\"/><rect x=\"8\" y=\"8\" width=\"8\" height=\"8\" rx=\"1\"/>","Trees":"<path d=\"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0Z\"/><path d=\"M7 16v6\"/><path d=\"M13 19v3\"/><path d=\"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5\"/>","FlaskConical":"<path d=\"M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2\"/><path d=\"M6.453 15h11.094\"/><path d=\"M8.5 2h7\"/>","MousePointer2":"<path d=\"M4.037 4.688a.495.495 0 0 1 .651-.651l16 6.5a.5.5 0 0 1-.063.947l-6.124 1.58a2 2 0 0 0-1.438 1.435l-1.579 6.126a.5.5 0 0 1-.947.063z\"/>","Sparkles":"<path d=\"M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z\"/><path d=\"M20 2v4\"/><path d=\"M22 4h-4\"/><circle cx=\"4\" cy=\"20\" r=\"2\"/>","SquarePlus":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M8 12h8\"/><path d=\"M12 8v8\"/>","FileUp":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M12 12v6\"/><path d=\"m15 15-3-3-3 3\"/>","ArrowUpRight":"<path d=\"M7 7h10v10\"/><path d=\"M7 17 17 7\"/>","FileText":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 9H8\"/><path d=\"M16 13H8\"/><path d=\"M16 17H8\"/>","FileSpreadsheet":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M8 13h2\"/><path d=\"M14 13h2\"/><path d=\"M8 17h2\"/><path d=\"M14 17h2\"/>","NotebookText":"<path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><rect width=\"16\" height=\"20\" x=\"4\" y=\"2\" rx=\"2\"/><path d=\"M9.5 8h5\"/><path d=\"M9.5 12H16\"/><path d=\"M9.5 16H14\"/>","Info":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 16v-4\"/><path d=\"M12 8h.01\"/>","Navigation":"<polygon points=\"3 11 22 2 13 21 11 13 3 11\"/>","Hand":"<path d=\"M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2\"/><path d=\"M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2\"/><path d=\"M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8\"/><path d=\"M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15\"/>","ChevronDown":"<path d=\"m6 9 6 6 6-6\"/>","ArrowRight":"<path d=\"M5 12h14\"/><path d=\"m12 5 7 7-7 7\"/>","CircleCheck":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"m9 12 2 2 4-4\"/>","Clock":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6l4 2\"/>","Camera":"<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>","NotebookPen":"<path d=\"M13.4 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7.4\"/><path d=\"M2 6h4\"/><path d=\"M2 10h4\"/><path d=\"M2 14h4\"/><path d=\"M2 18h4\"/><path d=\"M21.378 5.626a1 1 0 1 0-3.004-3.004l-5.01 5.012a2 2 0 0 0-.506.854l-.837 2.87a.5.5 0 0 0 .62.62l2.87-.837a2 2 0 0 0 .854-.506z\"/>","Check":"<path d=\"M20 6 9 17l-5-5\"/>","MessageCircleMore":"<path d=\"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719\"/><path d=\"M8 12h.01\"/><path d=\"M12 12h.01\"/><path d=\"M16 12h.01\"/>","ImagePlus":"<path d=\"M16 5h6\"/><path d=\"M19 2v6\"/><path d=\"M21 11.5V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7.5\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/>","Mic":"<path d=\"M12 19v3\"/><path d=\"M19 10v2a7 7 0 0 1-14 0v-2\"/><rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\"/>","MapPin":"<path d=\"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0\"/><circle cx=\"12\" cy=\"10\" r=\"3\"/>","SlidersHorizontal":"<path d=\"M10 5H3\"/><path d=\"M12 19H3\"/><path d=\"M14 3v4\"/><path d=\"M16 17v4\"/><path d=\"M21 12h-9\"/><path d=\"M21 19h-5\"/><path d=\"M21 5h-7\"/><path d=\"M8 10v4\"/><path d=\"M8 12H3\"/>","Maximize2":"<path d=\"M15 3h6v6\"/><path d=\"m21 3-7 7\"/><path d=\"m3 21 7-7\"/><path d=\"M9 21H3v-6\"/>","Paperclip":"<path d=\"m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551\"/>","RefreshCw":"<path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\"/><path d=\"M21 3v5h-5\"/><path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\"/><path d=\"M8 16H3v5\"/>","Hash":"<line x1=\"4\" x2=\"20\" y1=\"9\" y2=\"9\"/><line x1=\"4\" x2=\"20\" y1=\"15\" y2=\"15\"/><line x1=\"10\" x2=\"8\" y1=\"3\" y2=\"21\"/><line x1=\"16\" x2=\"14\" y1=\"3\" y2=\"21\"/>","Ruler":"<path d=\"M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z\"/><path d=\"m14.5 12.5 2-2\"/><path d=\"m11.5 9.5 2-2\"/><path d=\"m8.5 6.5 2-2\"/><path d=\"m17.5 15.5 2-2\"/>","ListFilter":"<path d=\"M2 5h20\"/><path d=\"M6 12h12\"/><path d=\"M9 19h6\"/>","Plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","TabletSmartphone":"<rect width=\"10\" height=\"14\" x=\"3\" y=\"8\" rx=\"2\"/><path d=\"M5 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2h-2.4\"/><path d=\"M8 18h.01\"/>","MousePointerClick":"<path d=\"M14 4.1 12 6\"/><path d=\"m5.1 8-2.9-.8\"/><path d=\"m6 12-1.9 2\"/><path d=\"M7.2 2.2 8 5.1\"/><path d=\"M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z\"/>","CircuitBoard":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\"/><path d=\"M11 9h4a2 2 0 0 0 2-2V3\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"M7 21v-4a2 2 0 0 1 2-2h4\"/><circle cx=\"15\" cy=\"15\" r=\"2\"/>","Waypoints":"<path d=\"m10.586 5.414-5.172 5.172\"/><path d=\"m18.586 13.414-5.172 5.172\"/><path d=\"M6 12h12\"/><circle cx=\"12\" cy=\"20\" r=\"2\"/><circle cx=\"12\" cy=\"4\" r=\"2\"/><circle cx=\"20\" cy=\"12\" r=\"2\"/><circle cx=\"4\" cy=\"12\" r=\"2\"/>","ListChecks":"<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>","Box":"<path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\"/><path d=\"m3.3 7 8.7 5 8.7-5\"/><path d=\"M12 22V12\"/>","Image":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" ry=\"2\"/><circle cx=\"9\" cy=\"9\" r=\"2\"/><path d=\"m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21\"/>","FileJson":"<path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\"/><path d=\"M14 2v5a1 1 0 0 0 1 1h5\"/><path d=\"M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1\"/><path d=\"M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1\"/>","Bookmark":"<path d=\"M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z\"/>","CopyPlus":"<line x1=\"15\" x2=\"15\" y1=\"12\" y2=\"18\"/><line x1=\"12\" x2=\"18\" y1=\"15\" y2=\"15\"/><rect width=\"14\" height=\"14\" x=\"8\" y=\"8\" rx=\"2\" ry=\"2\"/><path d=\"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2\"/>"};
Object.assign(symbols,{
 Play:'<path d="M6 4v16l14-8Z" fill="currentColor"/>',
 List:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
 Sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4"/>'
});
const $=id=>document.getElementById(id);
const I=(name,size=18)=>'<svg aria-hidden="true" class="i" viewBox="0 0 24 24" style="--sz:'+size+'px">'+symbols[name]+'</svg>';
const square=(name,cls='',size=19)=>'<span class="square '+cls+'">'+I(name,size)+'</span>';
const go=p=>'data-go="'+p+'"';
const B=(title,name='',cls='white',page='',more='')=>'<button class="'+cls+'" '+(page?go(page):'')+' '+more+'>'+(name?I(name):'')+title+'</button>';
const link=(title,page)=>B(title+I('ChevronRight',15),'','link',page);
const badge=(title,cls='')=>'<span class="status '+cls+'">'+title+'</span>';
const series=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const mark=`<svg class="brand-logo" viewBox="0 0 48 48" aria-hidden="true"><defs>
      <linearGradient id="logoa" x2=".8" y2="1"><stop stop-color="#91edff"/><stop offset=".5" stop-color="#69a3ff"/><stop offset="1" stop-color="#413cca"/></linearGradient>
      <linearGradient id="logob" x1="0" x2=".97" y2=".2"><stop stop-color="#4a45e9"/><stop offset=".55" stop-color="#7772ff"/><stop offset="1" stop-color="#beadff"/></linearGradient>
      <linearGradient id="logoc" y2="1" x2="0"><stop stop-color="#887aff"/><stop offset="1" stop-color="#3b27bd"/></linearGradient></defs>
      <path d="M4 14q0-3 3-5L17 3q2-1 2 2v15L4 30Z" fill="url(#logoa)"/><path d="M4 30l26-15q3-2 6 0l7 4q2 1 0 3L18 37Q5 39 4 30Z" fill="url(#logob)"/><path d="M4 30q1 4 13 0l20-11 7 2-27 16q-3 2-6 0l-5-3q-2-1-2-4Z" fill="url(#logoc)" opacity=".7"/><path d="M23 40l20-12v6q0 2-2 3l-11 6q-2 1-4 0Z" fill="url(#logoa)"/><path d="M24 4v10l9-5z" fill="#a28aff"/>
    </svg>`;
const brand='<button class="brand" data-go="home">'+mark+'<span>LabReplay</span></button>';
const screens=[
 ['home','实验总览','PanelsTopLeft','新建与继续实验'],
 ['builder','设计工作台','WandSparkles','从需求到专属界面'],
 ['pro','专业界面','ChartNoAxesCombined','数据、操作与原始记录'],
 ['simple','简易界面','PanelTop','聚焦当下的任务'],
 ['touch','触屏界面','Grid2X2','大按钮与按需响应'],
 ['parallel','并行任务','GanttChart','统一管理多项实验'],
 ['objects','对象档案','Boxes','样品、装置和版本'],
 ['review','对比复盘','GitCompareArrows','复查差异和来源'],
 ['library','实验模板','LayoutGrid','按实验组织方式选择'],['case','案例回放','BookOpenCheck','回查真实脱敏数据'],
 ['replay','研究回放','GalleryVerticalEnd','事件时间线与关键帧'],
 ['analysis','分析报告','ChartNoAxesCombined','汇总、推理与报告导出'],
 ['archive','科研档案','NotebookText','课题、原始记录和备注']
];
const projects=[
 {name:'偏振片透射照度测量',type:'物理光学',sym:'Orbit',no:'OP–024',layout:'重复测量',state:'记录中',tone:'',color:'#049678'},
 {name:'复合材料拉伸对照',type:'材料工程',sym:'Layers3',no:'MT–016',layout:'多组对照',state:'等待中',tone:'sky',color:'#5087d4'},
 {name:'图像分类模型训练',type:'机器学习',sym:'Network',no:'ML–031',layout:'计算实验',state:'运行中',tone:'lilac',color:'#8162cb'}
];
let page='home',project=0,mode='guide',fieldsOpen=false,feedbackTimer;
function frame(content){
 const active=['simple','touch'].includes(page)?'pro':page;
 const nav=[['home','实验总览'],['pro','实验工作台'],['replay','研究回放'],['archive','科研档案']];
 const menu=B('<span class="prism"><span></span></span>全部页面','','directory','menu','aria-haspopup="dialog"');
 const info=page==='case'?'脱敏数据':optics.header();
 $('app').className=['simple','touch'].includes(page)?'light-lab wide':'light-lab';
 $('app').innerHTML=`<header class="mast"><div class="mast-brand">${brand}<span class="demo"><i class="dot"></i>${info}</span></div>
  <nav aria-label="工作空间">${nav.map(([id,name])=>B(name,'',active===id?'active':'',id,active===id?'aria-current="page"':'')).join('')}</nav>
  <div class="utilities">${window.labAI?labAI.entry+'<i class="divider"></i>':''}${menu}</div></header>
  <main class="body page-${page}">${content}</main>
  <footer class="pager">
   ${B('全部页面','PanelsLeftBottom','directory','menu')}
   <div class="pageno">${B(I('ChevronLeft',16),'','','prev','aria-label="上一屏"')}<span></span>${B(I('ChevronRight',16),'','','next','aria-label="下一屏"')}</div>
  </footer>`;
 const hero=$('optical-cover');
 if(hero&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
  const lens=hero.querySelectorAll('.lens-ruling')[1];
  hero.onpointermove=e=>{
   if(e.pointerType==='touch')return;
   const rect=hero.getBoundingClientRect(),offset=(e.clientX-rect.left)/rect.width-.5;
   hero.style.setProperty('--drift',offset*17+'px');
   lens.style.transform=`rotate(${60+offset*56}deg)`
  };
  hero.onpointerleave=()=>{hero.style.removeProperty('--drift');lens.style.transform='rotate(60deg)'}
 }
}

// 光影实验室 · 玻璃偏振片与实验标识
function makeSky(){
  const wave=(key,fill,path,returnPath,opacity=1)=>`<path id="${key}" d="${path}${returnPath}Z" opacity="${opacity}" fill="url(#${fill})"/><path d="${path}" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>`;
  const ribbon = (n,f)=>series(n,j=>`<path d="${f(j/n)}" fill="none" stroke="white" opacity="${.08+.42*(1-j/n)**4}" stroke-width="1.3"/>`)
  $("silk").innerHTML=`<defs>
    <linearGradient id="f1" x1=".1" y1="0" x2=".7" y2=".87"><stop stop-color="#d6c3ff"/><stop offset=".22" stop-color="#c2bcff"/><stop offset=".44" stop-color="#faf9ff"/><stop offset=".74" stop-color="#d9f2ff"/><stop offset="1" stop-color="#c2deff" stop-opacity="0"/></linearGradient>
    <linearGradient id="f2" x1="0" y1=".2" x2=".96" y2=".49"><stop stop-color="#fff" stop-opacity=".1"/><stop offset=".44" stop-color="#fff"/><stop offset=".6" stop-color="#ceeaff"/><stop offset=".78" stop-color="#b6caff"/><stop offset=".91" stop-color="#e5ceff"/><stop offset="1" stop-color="#ffdcdc"/></linearGradient>
    <linearGradient id="f3" x1="0" y1="0" x2=".6" y2=".43"><stop stop-color="#92e8ff"/><stop offset=".2" stop-color="#a2c9ff"/><stop offset=".35" stop-color="#e0dfff"/><stop offset=".52" stop-color="#fdf4ff"/><stop offset=".64" stop-color="#fff"/><stop offset="1" stop-color="#e0f6ff" stop-opacity=".1"/></linearGradient>
    <linearGradient id="f4" x1=".6" y1="0" x2=".85" y2=".47"><stop stop-color="#fff"/><stop offset=".28" stop-color="#ffdee8"/><stop offset=".57" stop-color="#c5c4ff"/><stop offset=".79" stop-color="#eef6ff"/><stop offset="1" stop-color="#fafaff" stop-opacity=".3"/></linearGradient>
    <linearGradient id="fade" x2="0" y2="1"><stop stop-color="#f7fbff" stop-opacity="0"/><stop offset="1" stop-color="#fafbff" stop-opacity=".88"/></linearGradient>
    </defs>
    <g class="waves">
    ${wave("a","f1","M-24 197C259 240 491 730 961 641","L1480 970H-24",.58)}
    ${ribbon(18,t=>`M-24 ${202+134*t}C259 ${240+230*t} 491 ${730-66*t} 961 641`)}
    ${wave("b","f2","M189 807C1012 775 1297 179 1660 236","L1660 949H189",.67)}
    ${ribbon(21,t=>`M489 770C1030 ${696+42*t} 1297 ${179+86*t} 1660 ${236+130*t}`)}
    ${wave("c","f3","M-10 435C450 907 1150 327 1650 618","V947H-10",.74)}
    ${ribbon(20,t=>`M-10 ${435+195*t}C450 ${907-200*t} 1150 ${327+104*t} 1650 618`)}
    ${wave("d","f4","M282 934C508 707 1159 774 1644 352","L1644 962H300",.68)}
    ${ribbon(22,t=>`M282 934C508 ${707-119*t} 1159 ${774+102*t} 1644 ${352+220*t}`)}
    <path d="M0 437C479 931 1176 337 1650 618" fill="none" stroke="#fff9" stroke-width="8" style="filter:blur(9px)"/>
    <path d="M282 934C508 707 1159 774 1644 352" fill="none" stroke="#fff8" stroke-width="12" style="filter:blur(12px)"/>
    </g>
    <rect y="529" width="1600" height="371" fill="url(#fade)"/>`
}
if($("silk"))makeSky();
const palettes=[
  ["#6852ed","#ab9aff","#edf0ff","#7754ee"],
  ["#009baa","#66dace","#d3fcff","#349bc6"],
  ["#e87549","#ffb383","#ffeed9","#fb7a9f"],
  ["#497fc8","#7ccbff","#e3f4ff","#6279fb"]
];
let graphicId=0;
function studioLens(angle){
  const id="cr"+graphicId++;
  const lens=(x,a,j)=>{
    const k=j?"b":"a",tint=j?"#ffeafa":"#beffff";
    return `<g transform="translate(${x} 179) skewY(-5) scale(.665 1)">
      <circle cx="-25" r="131" fill="url(#${id}metal)" stroke="#edf7ff" stroke-width="3"/>
      <path d="M-25-131H0V131H-25A131 131 0 0 1-25-131" fill="url(#${id}side${k})" opacity=".87"/>
      ${series(5,i=>`<circle cx="-${i*4+3}" r="129" stroke="#f9fbff" stroke-width="1.1" fill="none" opacity=".62"/>`)}
      <circle r="132" fill="url(#${id}glass${k})" stroke="#fff" stroke-width="2.7"/>
      <circle r="125" fill="none" stroke="url(#${id}metal)" stroke-width="9"/>
      <circle r="119" fill="none" stroke="#fff" opacity=".9" stroke-width="1.7"/>
      <g class="lens-ruling" style="transform:rotate(${a}deg)">
      ${series(96,i=>`<path transform="rotate(${i*3.75})" d="M0 -117v${i%4?4:7}" stroke="white" stroke-width="${i%4?1.1:2.1}" opacity="${i%4?.53:.98}"/>`)}
      <circle r="107.4" stroke="#f2f4ff" fill="none" stroke-width="1.1"/>
      ${series(39,i=>{
        const d=(i-19)*5.4,y=Math.sqrt(105*105-d*d);
        return `<path d="M${d} -${y}V${y}" stroke="${tint}" stroke-width="${d?.86:2.2}" opacity="${d?.44:.95}"/>`
      })}
      <path d="M-4 -126h8v15h-8z" fill="white"/>
      </g>
      <path d="M-112 42A120 120 0 0 1 93-76Q-14-77-112 42Z" fill="white" opacity=".26"/>
      <path d="M-53 114A125 125 0 0 0 121-38Q93 71-53 114" fill="white" opacity=".49"/>
      <ellipse rx="8" ry="22" fill="white" opacity=".85" filter="url(#${id}blur)"/>
      <ellipse rx="4" ry="6" fill="white"/>
    </g>`;
  };
  const beam=(x,w,op)=>`<g opacity="${op}"><rect x="${x}" y="129" width="${w}" height="100" fill="url(#${id}beam)"/><path d="M${x} 179h${w}" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path class="ray-pulse" d="M${x} 179h${w}" stroke="#fff" filter="url(#${id}blur)" stroke-width="17" stroke-dasharray="55 234" stroke-linecap="round"/></g>`;
  const stops=(list)=>list.map((color,i)=>`<stop offset="${i/(list.length-1)}" stop-color="${color}"/>`).join("");
  const edge=arr=>stops(["#fff",...arr,"#fff"]);
  return `<svg class="lens-art" viewBox="0 0 690 360" role="img" aria-label="可转动的偏振片光路示意图">
    <defs>
      <linearGradient id="${id}metAl" x2=".2" y2="1">${edge(["#adc4ff","#fff9fe","#fff","#bdd9fc","#857bff","#bacdff","#fff","#aaadff"])}</linearGradient>
      <linearGradient id="${id}metal" x1=".99" x2=".15" y2="1">${edge(["#d1fcff","#ffffff","#a2b7ff","#fff","#eaeaff","#af9bf7","#ddefff","#fff"])}</linearGradient>
      <linearGradient id="${id}sidea" x2="0" y2="1">${edge(["#64d2ff","#9094fe","#effeff","#b8faff","#9da4ff","#7183e7","#d9e0ff","#728de5"])}</linearGradient>
      <linearGradient id="${id}sideb" x2="0" y2="1">${edge(["#ffc3e3","#a175ff","#dcabff","#ffe6fc","#8071fa","#7264ef","#bcceff","#8580ff"])}</linearGradient>
      <linearGradient id="${id}glassa" x1=".12" y1=".06" x2=".84" y2=".99">${stops(["#a2deff","#4cc9ff","#5987fc","#7975fb","#b8bcff","#ffddfd"])}</linearGradient>
      <linearGradient id="${id}glassb" x1=".8" x2=".28" y2="1">${stops(["#ffe1d6","#efabeb","#bb8af9","#9260ed","#785ff7","#9ebeff","#ffe6ff"])}</linearGradient>
      <linearGradient id="${id}beam" x2="0" y2="1"><stop stop-color="#9b88ff" stop-opacity="0"/><stop offset=".3" stop-color="#87c3ff" stop-opacity=".4"/><stop offset=".46" stop-color="#dcfcff"/><stop offset=".5" stop-color="white"/><stop offset=".59" stop-color="#93e6ff"/><stop offset=".7" stop-color="#afa5ff" stop-opacity=".45"/><stop offset="1" stop-color="#ad90ff" stop-opacity="0"/></linearGradient>
      <linearGradient id="${id}fan" x2="0" y2="1">${stops(["#ffb6cf","#ffc5f8","#fff","#cdb8ff","#93ecff"])}</linearGradient>
      <radialGradient id="${id}shine"><stop stop-color="#fff"/><stop offset=".13" stop-color="#fff"/><stop offset=".77" stop-color="#e7fcff" stop-opacity=".27"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}shade"><stop stop-color="#645ada" stop-opacity=".36"/><stop offset="1" stop-color="#747ddd" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}mask"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".15" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="${id}fade"><rect width="690" height="360" fill="url(#${id}mask)"/></mask>
      <filter id="${id}blur" x="-100%" y="-300%" width="300%" height="700%"><feGaussianBlur stdDeviation="4"/></filter>
    </defs>
    <ellipse cx="266" cy="344" rx="180" ry="15" fill="url(#${id}shade)"/>
    <ellipse cx="466" cy="322" rx="170" ry="17" fill="url(#${id}shade)"/>
    <g transform="rotate(-10 352 179)" mask="url(#${id}fade)">
      <path d="M40 167H496M25 190H479" stroke="white" stroke-opacity=".74" stroke-width=".8"/>
      ${beam(-25,257,.84)}
      ${lens(232,0,0)}
      ${beam(232,216,1)}
      ${lens(448,angle,1)}
      <path d="M448 179 710 132V226Z" fill="url(#${id}fan)" opacity=".47"/>
      ${beam(448,267,.8)}
      <path d="M448 179 710 151M448 179 710 208" stroke="#fff" opacity=".72"/>
      <path d="M-10 179H700" stroke="white" stroke-width="1.5"/>
      ${[232,448].map((a,i)=>`<g class="flare" style="animation-delay:${-i*1.7}s">
        <ellipse cx="${a}" cy="179" rx="40" ry="47" fill="url(#${id}shine)"/>
        <path d="M${a} 147l2 29 42 3-42 3-2 30-2-30-41-3 41-3z" fill="#fff"/></g>`).join("")}
    </g>
    ${[[103,89,8],[555,247,9],[392,76,6],[63,266,4],[323,310,6],[546,63,5],[172,129,10]].map(([x,y,r],i)=>`<g transform="translate(${x} ${y})"><path class="flare" style="animation-delay:-${i*.42}s" fill="white" d="M0 -${r}Q0 0 ${r} 0Q0 0 0 ${r}Q0 0 -${r} 0Q0 0 0 -${r}Z"/></g>`).join("")}
  </svg>`
}
function opticsArt(a){
  const id="thumb"+graphicId++;
  const strength=Math.cos(a*Math.PI/180)**2;
  const plate=(x,ang)=>`<g transform="translate(${x} 154) skewY(-7) scale(.54 1)">
      <circle cx="-10" r="122" fill="url(#${id}Edge)" stroke="#fff" stroke-width="2"/>
      <circle r="122" fill="url(#${id}Glass)" stroke="#fff" stroke-width="4"/>
      <circle r="112" fill="none" stroke="#b6daff" stroke-width="2"/>
      <g transform="rotate(${ang})">${series(23,i=>{
        const t=(i-11)*9, y=Math.sqrt(108**2-t*t);
        return `<path d="M${t} -${y}v${2*y}" stroke="#faf9ff" opacity="${t?.46:.98}" stroke-width="${t?1.2:4}"/>`
      })}<path d="M-6 -109L0 -119 6 -109" fill="white"/></g>
      <path d="M-98 33A104 104 0 0 1 85-61Q-35-59-98 33" fill="white" opacity=".15"/>
     </g>`;
  return `<svg viewBox="0 0 670 330" preserveAspectRatio="xMidYMid slice" aria-label="${a}° 光路示意">
    <defs>
     <linearGradient id="${id}Wall" x2="1" y2=".8"><stop stop-color="#9692fa"/><stop offset=".55" stop-color="#b0caff"/><stop offset="1" stop-color="#ffe1f5"/></linearGradient>
     <linearGradient id="${id}Edge" x2=".3" y2="1"><stop stop-color="#5270c5"/><stop offset=".2" stop-color="white"/><stop offset=".37" stop-color="#abbaff"/><stop offset=".72" stop-color="#4e4ebe"/><stop offset="1" stop-color="white"/></linearGradient>
     <linearGradient id="${id}Glass" x2=".5" y2="1"><stop stop-color="#edfcff"/><stop offset=".34" stop-color="#87b6ff"/><stop offset=".78" stop-color="#6153e2"/><stop offset="1" stop-color="#bbaafd"/></linearGradient>
     <linearGradient id="${id}Beam" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".28" stop-color="#bdffff" stop-opacity=".7"/><stop offset=".5" stop-color="white"/><stop offset=".72" stop-color="#bdffff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    </defs>
    <rect width="670" height="330" fill="url(#${id}Wall)"/>
    <g transform="rotate(-7 330 150)">
    <path fill="url(#${id}Beam)" d="M-20 123H447v63H-20z"/>
    ${plate(207,0)}${plate(452,a)}
    <path fill="url(#${id}Beam)" opacity="${strength}" d="M452 123H700v63H452z"/>
    <path d="M-10 154H452" stroke="white" stroke-width="3"/>
    <circle cx="207" cy="154" r="8" fill="white"/><circle cx="452" cy="154" r="8" fill="white"/></g></svg>`;
}
function emblem(type){
  const id="m"+graphicId++,colors=palettes[type];
  const block=`<path d="M8 27Q3 22 10 18L46 3Q51 1 56 4L91 19Q98 23 92 28L56 48Q50 51 44 48Z" stroke="#ffffffeb" stroke-width="1.8"/>`;
  let obj="";
  if(type===0){
    obj=`<g transform="rotate(30 50 50)">
      <ellipse cx="49" cy="56" rx="38" ry="39" fill="url(#${id}g)" stroke="#6f64c9"/>
      <circle cx="50" cy="49" r="39" fill="url(#${id}h)" stroke="white" stroke-width="2"/>
      <circle cx="50" cy="49" r="32" fill="url(#${id}g)" stroke="#fff" stroke-width="1.7"/>
      <circle cx="50" cy="49" r="27" stroke="white" stroke-dasharray="1.1 2.45" stroke-width="3.5" fill="none" opacity=".85"/>
      <circle cx="50" cy="49" r="21" fill="#f6f4ff" stroke="#e2ecff" stroke-width="3"/>
      <path d="M50 34L54 46 65 49 54 52 50 64 46 52 35 49 46 46Z" fill="#8271f3"/>
      <circle cx="50" cy="18" r="5" stroke="#fff" fill="#6951f0"/>
    </g>`
  }else if(type===1) obj=series(3,j=>`<g transform="translate(3 ${42-18*j}) scale(.94)" fill="url(#${id}g)"><path d="M6 24v8l40 21q6 3 11 0l38-21v-9Z"/>${block}<path d="m22 23 27-12 29 12-28 15Z" fill="#dcffff" opacity=".57"/><path d="m23 25 27 14 28-14" stroke="white" fill="none"/></g>`);
  else if(type===2)obj=`<g transform="translate(0 -3)"><path d="M8 31l42-22 42 22v46L50 97 8 77Z" fill="url(#${id}g)" stroke="#fff" stroke-width="2"/><path d="M9 31 50 54 91 31 50 8Z" stroke="white" stroke-width="2" fill="url(#${id}h)"/>
     <path d="M50 54V96" fill="none" stroke="white" stroke-width="2"/><path d="M9 31 50 54V96L8 75Z" fill="white" opacity=".23"/>
     <g transform="translate(19 18) scale(.62)"><path d="M8 31l42-22 42 22v46L50 97 8 77Z" stroke="#fff" stroke-width="2" fill="url(#${id}g)"/><path d="M9 31 50 54 91 31 50 8Z" stroke="white" stroke-width="2" fill="#fff9"/><path d="M50 54v43" stroke="white" stroke-width="2.5"/></g></g>`;
  else obj=`<g transform="rotate(12 50 50)"><rect x="19" y="9" width="66" height="82" rx="13" stroke="#fff" stroke-width="2" fill="url(#${id}g)"/><path d="M33 35h38m-38 12h38m-38 12h23" stroke="white" stroke-width="5" stroke-linecap="round"/></g>`
  return `<svg viewBox="0 0 100 100" class="emblem" aria-hidden="true"><defs>
   <linearGradient id="${id}g" x1=".05" x2=".79" y2="1"><stop stop-color="${colors[2]}"/><stop offset=".35" stop-color="${colors[1]}"/><stop offset=".8" stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[3]}"/></linearGradient>
   <linearGradient id="${id}h" x1=".85" y1=".85" x2=".2" y2=".1"><stop stop-color="${colors[1]}"/><stop offset=".42" stop-color="white"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs>${obj}</svg>`
}
function folder(type){
  return `<span class="glass-file" aria-hidden="true"><i></i><u></u><b></b><span>${I(["Sun","Boxes","LayoutGrid","NotebookText"][type],17)}</span></span>`
}
function palette(type){
  const [c,l,w,t]=palettes[type];
  return `--col:${c};--tint:${l};--wash:${w};--end:${t}`
}

function mini(n){
 const {color}=projects[n];
 const vals=[optics.mini(),[39,30,36,27,24,22],[40,44,27,32,18,25,14,19,10,13,8,9,4,8,4,4]][n];
 const points=vals.map((v,i)=>[3+i*(137/(vals.length-1)),v]);
 const line='M'+points.join(' L');
 return '<svg class="mini" viewBox="0 0 145 52" fill="none"><defs><linearGradient id="m'+n+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".24"/><stop offset="1" stop-color="'+color+'" stop-opacity=".005"/></linearGradient></defs>'+
 (n===1?series(6,i=>i>=4?'<rect x="'+(i*24+6)+'" y="5" width="14" height="42" stroke="#b9cfec" stroke-dasharray="3 3" rx="3"/>':'<rect x="'+(i*24+6)+'" y="'+(47-vals[i])+'" width="14" height="'+vals[i]+'" fill="'+color+'" opacity="'+(i>=4?.25:.9)+'" rx="3"/>'):'<path d="'+line+'V51H3Z" fill="url(#m'+n+')"/><path d="'+line+'" stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"/>'+(n===0?points.map(([x,y],i)=>i%2?'':'<circle cx="'+x+'" cy="'+y+'" r="3" fill="white" stroke="'+color+'" stroke-width="1.8"/>').join(''):''))+'</svg>'
}

let tileView=true;
function runCard(p,n){
 const count=[optics.count(),4,36][n],total=[21,6,50][n];
 return `<button data-go="p${n}" class="proj-card frost" style="${palette(n)}">
  <span class="proj-emblem">${emblem(n)}</span>
  <span class="proj-name"><small>${p.type}　·　${p.no}</small><b>${p.name}</b></span>${I('ArrowUpRight',17)}
  <span class="proj-under"><span class="state">${n?p.state:optics.status()}</span><span>${[optics.source(),'剩余 18 分 42 秒','模型 V3'][n]}</span><strong>${count} / ${total} <span class="proj-unit">${['次读数','个试件','轮训练'][n]}</span></strong></span>
  <span class="proj-stats">${mini(n)}<span class="mini-progress"><i style="width:${100*count/total}%"></i></span></span>
 </button>`
}
function home(){
 const recent=[['Trees','城市公园鸟类观察','生态调查','长期观察','今天 09:18','',8],['FlaskConical','有机样品分离与表征','有机化学','对象追踪','昨天 17:42','warn',6],['MousePointer2','交互界面可用性测试','人机交互','行为观察','12 月 17 日','lilac',7]];
 const p=projects[0],count=optics.count(),pending=optics.pending(),status=optics.status();
 const latest=optics.evidence().at(-1);
 const progress=tasks[0].desc+(pending?' 待核对':'');
 const toggle=(grid,label)=>B('',grid?'Grid2X2':'List','',grid?'tiles':'rows',`aria-label="${label}" title="${label}" aria-pressed="${grid===tileView}"`);
 return `<div class="lead-row between"><h1>实验总览</h1>${B('新建实验','Plus','glass-btn','builder')}</div>
 <section class="light-hero frost" id="optical-cover" style="${palette(0)}">
  <div class="hero-art">${studioLens(60)}</div>
  <div class="hero-text"><div class="hero-code"><span class="live"><s></s>${status}</span>${p.type}　/　${p.no}</div>
   <h2>${p.name}</h2>
   <div class="overview-meta">已记录 <b>${count}</b> / 21 次<em></em>${B((status==='已结束'?'本轮已结束':progress)+I('ChevronRight',14),'',pending?'pending-link':'','p0')}</div>
   <div class="seg-track" style="--total:21" aria-hidden="true">${series(21,i=>`<i class="${i<count?'filled':''}" style="--i:${i}"></i>`)}</div>
   <div class="flex hero-row">${B((['已完成','已结束'].includes(status)?'查看实验':'继续实验')+I('ArrowRight',19),'','primary','p0')}${B('研究回放','Play','glass-btn','opticalReplay')}</div>
  </div>
 </section>
 <section><div class="between breakout"><h2>我的实验 <small>${projects.length}</small></h2>
  <div class="flex">${link('并行任务','parallel')}<div class="layout-toggle">${toggle(true,'卡片视图')}${toggle(false,'列表视图')}</div></div></div>
  <div class="project-grid ${tileView?'':'linear'}">${projects.map(runCard).join('')}</div></section>
 <div class="home-bottom between wrap">${B('最近记录　'+latest.title+I('ChevronRight',15),'Clock','recent-link',latest.target)}${link('科研档案','archive')}</div>`+
 '<section class="hero homeSection card pad"><h2>今天想做什么实验？</h2><div class="prompt"><input id="rs-home" maxlength="800" aria-label="研究需求" placeholder="描述实验目标、要记录的数据或你的操作习惯…">'+B('生成工作台','Sparkles','primary','rsHome')+'</div><div class="start flex wrap">'+B('语音描述','Mic','','voice')+'<i class="sep"></i>'+B('空白实验','SquarePlus','','builder')+'<i class="sep"></i>'+B('导入方案','FileUp','','rsImport')+'<i class="sep"></i>'+B('浏览模板','LayoutGrid','','library')+'<i class="sep"></i>'+optics.cameraButton(true)+'</div></section>'+proofBanner()+research.saved()+
 '<section class="homeSection"><div class="between titleline"><h2>最近实验</h2>'+link('查看档案','archive')+'</div><div class="tablebox card"><table><thead><tr><th>实验名称</th><th>研究领域</th><th>组织方式</th><th>上次打开</th><th></th></tr></thead><tbody>'+recent.map(([sym,name,subject,style,time,tone,id])=>'<tr data-go="detail'+id+'"><td><span class="flex">'+square(sym,tone,16)+name+'</span></td><td>'+subject+'</td><td><span class="tag">'+style+'</span></td><td class="muted">'+time+'</td><td class="soft">'+I('ChevronRight',16)+'</td></tr>').join('')+'</tbody></table></div></section>'
}
const real={"curve.csv":["point_id,run_id,sample_id,run_start_s,cycle,peak_time_s,value,unit,status,lower_bound","1,R1,S1,9100,1,,3662.4,a.u.,recorded,","2,R1,S1,9100,2,,3825.9,a.u.,recorded,","3,R1,S1,9100,3,,3880.509,a.u.,recorded,","4,R1,S1,9100,4,,3880.509,a.u.,recorded,","5,R1,S1,9100,5,,3880.509,a.u.,recorded,","6,R2,S1,9416,1,,,a.u.,saturated,5862.129","7,R2,S1,9416,2,,,a.u.,saturated,5862.129","8,R2,S1,9416,3,,,a.u.,saturated,5862.129","9,R2,S1,9416,4,,,a.u.,saturated,5862.129","10,R2,S1,9416,5,,,a.u.,saturated,5862.129","11,R3,S1,9722,1,,4392.591,a.u.,recorded,","12,R3,S1,9722,2,,3793.2,a.u.,recorded,","13,R3,S1,9722,3,,3302.7,a.u.,recorded,","14,R3,S1,9722,4,,2812.2,a.u.,recorded,","15,R3,S1,9722,5,,2452.5,a.u.,recorded,","16,R4,S1,9970,1,,1570.581,a.u.,recorded,","17,R4,S1,9970,2,,1308,a.u.,recorded,","18,R4,S1,9970,3,,1128.15,a.u.,recorded,","19,R4,S1,9970,4,,981,a.u.,recorded,","20,R4,S1,9970,5,,882.9,a.u.,recorded,"],"log_raw.md":["# 现场记录摘录","","下列时间仅指开测。各次操作时刻均未记。","","| 开测 | 段 | 操作或状态 | 观察 |","|---|---|---|---|","| +9100 s | R1 | S1，工作液没换，也没晃。 | 低电位段平，没见杂峰。 |","| +9416 s | R2 | 加溶剂 D，晃匀。 | 低电位段仍平。 |","| +9722 s | R3 | 加试液 Q，晃匀，标称 0.13 mM。 | 出现一对氧化还原峰。 |","| +9970 s | R4 | 再加等量 Q，晃匀，标称 0.26 mM。 | 这对峰更明显了。 |","","四段都用档位 G。浓度为同比例缩放后的标称值。"],"plan.md":["# 分段测量","","方案 v2.0 · 节选","","在 0 至 +1.25 V 间循环扫描，扫速 0.1 V/s。固定检测器档位和电极面积，记录各圈发光峰强。","","先查空白与阳性响应，关注峰顶有无截断。原方案未给出本次分档加样的预定剂量、时刻或数值告警线。"]};
let segment=1;
const runs=Array.from({length:4},(_,i)=>{
 const lines=real['curve.csv'].slice(1+i*5,6+i*5).map(x=>x.split(','));
 const log=real['log_raw.md'][6+i].split('|').map(x=>x.trim());
 const vals=lines.map(x=>x[6]?Number(x[6]):null),bound=lines[0][9];
 const change=bound?'&gt; '+bound:((vals[4]-vals[0])/vals[0]*100).toFixed(2)+'%';
 return {start:log[1],act:log[3],obs:log[4],vals,bound,change:(change[0]!=='&'&&change[0]!=='-'?'+':'')+change,range:(2+i*5)+'–'+(6+i*5)};
});
function proofBanner(){
 return '<div class="proofbanner clickcard" data-go="case"><span class="badge">'+I('BookOpenCheck',20)+'真实案例</span><i class="sep"></i><div class="flex1 flex wrap"><b>连续五圈读数为空，应该填零吗？</b><span class="sub">电化学发光 · 脱敏实验数据</span></div>'+link('查看回放','case')+'</div>'
}
const legend=(label,color)=>'<span class="legend"><i style="background:'+color+'"></i>'+label+'</span>';
const plotText=(x,y,v,c='#6d8188',s=13,a='middle',weight=450)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+s+'" text-anchor="'+a+'" font-weight="'+weight+'">'+v+'</text>';
const svgChart=(w,h,c)=>'<svg viewBox="0 0 '+w+' '+h+'" fill="none" aria-label="实验数据图">'+c+'</svg>';
const stroke=(xy,c,width=2.6,dash='')=>'<polyline points="'+xy.join(' ')+'" stroke="'+c+'" stroke-width="'+width+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'"/>';
const dot=(x,y,c,r=4)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="white" stroke="'+c+'" stroke-width="2.5"/>';
function realPlot(){
 const y=x=>242-x*0.032;
 const grid=[0,1500,3000,4500,6000].map(v=>stroke([[58,y(v)],[746,y(v)]],'#dce8e7',1)+plotText(46,y(v)+5,v,'#74898e',13,'end')).join('');
 const tracks=runs.map((r,i)=>{
 const x=60+i*171,mid=x+85;
 const points=r.vals.map((v,j)=>[x+21+32*j,v==null?null:y(v)]);
 const line=r.bound?('<rect x="'+(x+12)+'" y="14" width="147" height="'+(y(+r.bound)-14)+'" rx="6" fill="#ffe2d7"/>'+stroke([[x+12,y(+r.bound)],[x+159,y(+r.bound)]],'#db6245',2.4,'6 4')+plotText(mid,40,'↑   &gt; '+r.bound,'#bc422a',15,'middle',650)+plotText(mid,82,'峰顶截断','#bb563f',14)):(stroke(points,'#048b75',3.3)+points.map(([xx,yy])=>dot(xx,yy,'#008870',4.5)).join(''));
 return '<g data-go="seg'+i+'"><rect x="'+(x+4)+'" y="8" width="163" height="237" rx="10" fill="'+(i===segment?(r.bound?'#ed7e57':'#009879'):'transparent')+'" fill-opacity=".065"/>'+(i?stroke([[x,14],[x,243]],'#d0ddde',1.3,'4 5'):'')+line+plotText(mid,270,'第 '+(i+1)+' 段 · R'+(i+1),i===segment?'#174849':'#64777b',14,'middle',600)+'</g>'
 }).join('');
 return svgChart(760,285,grid+tracks)
}
function fileRow(icon,name,caption,action){
 return '<button class="filebutton" data-go="'+action+'">'+square(icon)+'<span class="flex1">'+name+'<span class="sub">'+caption+'</span></span>'+I('ArrowUpRight',16)+'</button>'
}
function proofPage(){
 const s=runs[segment],no='R'+(segment+1);
 const timing=segment?'与上一段开测相隔 '+(parseInt(s.start)-parseInt(runs[segment-1].start))+' 秒。操作时刻未记，无法用开测间隔推算静置时长。':'只记录了第 1 段的开测时刻，无法推算操作到开测之间的时长。';
 const note=s.bound?'这 5 圈都标为饱和。每圈真实峰强均大于 '+s.bound+' a.u.，无法据此计算精确均值。':'本段首圈为 '+s.vals[0]+'，末圈为 '+s.vals[4]+' a.u.。段内变化 '+s.change+'，仅反映记录值的变化。';
 return '<div class="pagehead"><div><div class="eyebrow">真实案例　 /　电化学发光　 /　批次 01</div><h1>分段加样干预实验</h1><p class="muted" style="margin-top:5px">第 2 段连续五圈为空。点开原始行，核对缺失原因。</p></div><div class="tools flex wrap">'+B('光学读数回放','Camera','white','luxHistory')+B('查看原方案','FileText','white','srcPlan')+B('返回总览','ArrowLeft','primary','home')+'</div></div><div class="casegrid"><div class="stack"><div class="card pad"><div class="between wrap"><h3>分段峰强 <span class="sub">　a.u.</span></h3><div class="flex">'+legend('逐圈实测','#058d76')+legend('饱和下限','#e58361')+'</div></div><div class="chartbox">'+realPlot()+'</div><div class="segRow">'+runs.map((r,i)=>'<button data-go="seg'+i+'" class="'+(segment===i?'on ':'')+(r.bound?'alert':'')+'"><span class="sub">R'+(i+1)+' · '+(r.bound?'峰强下限':'段内变化')+'</span><b>'+r.change+'</b></button>').join('')+'</div></div><div class="card pad"><div class="between"><h3>现场日志</h3><span class="sub">时间仅代表开测时刻</span></div>'+runs.map((r,i)=>'<button class="evrow '+(segment===i?'on':'')+'" data-go="seg'+i+'"><span class="tag">R'+(i+1)+'</span><span>'+r.act+'</span><span class="soft">'+r.obs+'</span></button>').join('')+'</div></div>'+
 '<div class="stack"><div class="card pad"><div class="between"><h3>第 '+(segment+1)+' 段 · 证据核对</h3>'+badge(s.bound?'仅知下限':'有实测值',s.bound?'warn':'')+'</div><div style="font-size:32px;letter-spacing:-1px;margin:20px 0 9px;font-weight:660" class="'+(s.bound?'alerttext':'green')+'">'+s.change+(s.bound?'<span class="unit">a.u.</span>':'')+'</div><div class="insight '+(s.bound?'alert':'')+'">'+note+'</div><dl class="keyvalue"><dt>开测</dt><dd>'+s.start+'</dd><dt>操作</dt><dd>'+s.act+'</dd><dt>观察</dt><dd>'+s.obs+'</dd><dt>操作时刻</dt><dd>未记录</dd></dl><div class="rule"></div><h4>核对原始行</h4>'+fileRow('FileSpreadsheet','curve.csv','第 '+s.range+' 行 · 5 圈数据','srcCurve')+fileRow('NotebookText','log_raw.md','第 '+(segment+7)+' 行 · 现场记录','srcLog')+'</div><div class="source"><h4 class="flex green">'+I('Info',17)+'时间能说明什么？</h4><p style="margin-top:8px">'+timing+'</p><p class="tiny" style="margin-top:10px">项目脱敏副本 · 数值已缩放，仅供复盘。</p></div></div></div>'
}
function source(key){
 const name={srcCurve:'curve.csv',srcLog:'log_raw.md',srcPlan:'plan.md'}[key];
 const range=key==='srcCurve'?[1+segment*5,5+segment*5]:key==='srcLog'?[6+segment,6+segment]:[0,8];
 dialog(name,'<p class="muted">批次 01 · '+(key==='srcPlan'?'原始方案节选':'第 '+(segment+1)+' 段所引用的行已高亮')+'</p><div class="raw">'+real[name].map((l,i)=>'<div class="'+(i>=range[0]&&i<=range[1]?'on':'')+'"><span>'+(i+1)+'</span>'+l.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</div>').join('')+'</div>',880);
 const d=$('menu');const h=d.querySelector('.raw .on');if(h&&h.offsetTop>d.clientHeight-90)d.scrollTop=h.offsetTop-100
}

const tasks=[
 {p:'记录 60° 下的第 3 次读数',counter:'第 5 组 / 共 7 组',msg:'同一角度共测量 3 次，保留每一次原始读数。',main:'录入照度',desc:'60° · 第 3 次测量',unit:'lx',fields:['角度','照度','重复序号'],hint:'角度从 0° 到 90°，每隔 15° 测 3 次照度。希望能拍照和标记异常。',recent:['60° · 第 2 次读数为 203 lx','60° · 第 1 次读数为 201 lx','记录当前装置照片']},
 {p:'核对 B-02 试件状态',counter:'第 5 个 / 共 6 个',msg:'复核试件标签与组别，记录本次测量结果。',main:'登记试件',desc:'B-02 · 待测量',unit:'MPa',fields:['试件编号','抗拉强度','组别'],hint:'我要对比两组复合材料，每组有 3 个试件。需要记录试件编号、抗拉强度，拍下每个试件的外观。',recent:['B-01 · 实测 91.2 MPa','A-03 · 实测 80.6 MPa','A-02 · 已关联现场照片']},
 {p:'核对第 36 轮验证结果',counter:'第 36 轮 / 共 50 轮',msg:'查看验证集准确率和本轮配置，补记异常。',main:'记录指标',desc:'模型 V3 · 第 36 轮',unit:'%',fields:['训练轮次','验证集准确率','模型版本'],hint:'我要比较三次图像分类模型训练的结果，记录每轮验证集准确率、模型版本和参数配置，并标记异常。',recent:['V3 · 第 36 轮验证集准确率 92.4%','V3 · 已关联参数文件','V2 · 本轮训练结束']}
];
function toggle(opts,active,cls=''){
 return '<div class="segmented '+cls+'">'+opts.map(([key,icon,title])=>B(title,icon,key===active?'on':'',key,'aria-pressed="'+(key===active)+'"')).join('')+'</div>'
}
const modes=()=>toggle([['guide','Navigation','导航'],['quiet','Hand','按需']],mode,'mode');
const views=()=>toggle([['pro','ChartNoAxesCombined','专业'],['simple','PanelTop','简易'],['touch','Grid2X2','触屏']],page);
function workHead(){
 const p=projects[project];
 return '<div class="workhead"><div><div class="eyebrow">'+p.no+'　 /　'+p.type+'　 /　'+p.layout+'</div><h1>'+B(p.name+I('ChevronDown',20),'','','choose')+(project?'':badge(optics.status(),optics.pending()?'warn':''))+'</h1></div>'+optics.cameraButton()+'<div class="switches">'+views()+'<i class="sep"></i>'+modes()+'</div></div>'
}
function guide(flat=false){
 const t=tasks[project];
 if(mode==='quiet')return '<div class="quietbox between wrap"><div class="flex">'+square('Hand','',23)+'<div><h3>按需模式</h3><p>已暂停流程提示。需要时，点一下记录或提问。</p></div></div>'+(flat?B('查看方案','NotebookText','white','plan'):'')+'</div>';
 return '<section class="guidebox '+(flat?'slimbox':'')+'"><svg viewBox="0 0 310 200" class="art" fill="none" preserveAspectRatio="xMaxYMid slice">'+series(20,i=>'<path d="M'+(24+i*10)+' 214 C '+(202+i*2)+' 147 '+(110+i*5)+' 82 '+(252+i*8)+' 58 Q '+(285+i*10)+' 55 '+(278+i*10)+' 0" stroke="#73e6cb"/>')+'</svg><div><div class="between"><span class="flex">'+I('Navigation',16)+'流程导航</span><span>'+t.counter+'</span></div><h2>'+t.p+'</h2><p>'+t.msg+'</p></div>'+(project===0?optics.progress():'<div class="flex buttons">'+B('上一步','','btn')+B('下一步'+I('ArrowRight',16),'','white')+'</div>')+'</section>'
}
function chartData(dual=false){
 const optic=project===0&&!dual;
 const ys=optic?optics.axis():[50,60,70,80,90,100];
 const xs=optic?['0°','15°','30°','45°','60°','75°','90°']:['0','10','20','30','40','50'];
 const x=v=>54+v*651;
 const y=v=>235-(v-ys[0])/(ys.at(-1)-ys[0])*207;
 const grid=ys.map(v=>stroke([[54,y(v)],[705,y(v)]],'#e3ebed',1)+plotText(43,y(v)+5,v+(optic?'':'%'),'#6e858a',13,'end')).join('')+xs.map((v,i)=>plotText(x(i/(xs.length-1)),263,v)).join('');
 const curve=(vals,c,dashed=false)=>{
  const pts=vals.map((v,i)=>[x(i/(optic?6:50)),y(v)]);
  return (dashed?'':'<path d="M'+pts.join(' L')+' L'+pts.at(-1)[0]+' 235H54Z" fill="url(#wash)"/>')+stroke(pts,c,dashed?2.3:3.1,dashed?'7 5':'')+pts.map(([xx,yy],i)=>optic&&!dashed?optics.point(xx,yy,i):optic||i===pts.length-1?dot(xx,yy,c,i===pts.length-1?5.6:4.3):'').join('')
 };
 const trace=(n,high,start)=>Array.from({length:n},(_,i)=>i===n-1?high:Math.min(high-.3,start+(high-start)*(1-Math.exp(-i/9.4))+Math.sin(i*1.6)*1.0+Math.sin(i*.7)*.7));
 return svgChart(730,282,'<defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0f967d" stop-opacity=".2"/><stop offset="1" stop-color="#0f967d" stop-opacity=".014"/></linearGradient></defs>'+grid+
 (dual?curve(trace(51,87.3,52),'#8e7ad2',true)+curve(trace(51,90.8,55),'#118b76'):optic?curve(optics.previous,'#92a8ba',true)+curve(optics.means(),'#018976')+optics.marker(x,y):curve(trace(37,92.4,53),'#118b76')))
}
const meters=items=>'<div class="meterrow">'+items.map(([k,v,u])=>'<div><span class="sub">'+k+'</span><b>'+v+'<span class="unit">'+u+'</span></b></div>').join('')+'</div>';
function specimenGrid(){
 return '<div class="cellgrid">'+[81.4,83.1,80.6,91.2,0,0].map((v,i)=>'<div class="specimen '+(i===4?'wait':i===5?'idle':'')+'"><div class="between"><span>'+(i<3?'A':'B')+'-0'+(i%3+1)+'</span>'+I(i<4?'CircleCheck':i===4?'Timer':'Clock',18)+'</div><b>'+(v?v+'<span class="unit"> MPa</span>':i===4?'等待中':'待测量')+'</b></div>').join('')+'</div>'
}
function recentNotes(){
 return '<div class="card pad"><div class="between titleline"><h3>最近记录</h3>'+link('全部记录','replay')+'</div>'+research.recent()+tasks[project].recent.map((n,i)=>'<div class="note"><time>10:'+['42','39','31'][i]+'</time><span class="tag">'+(i===2?'备注':'记录')+'</span>'+n+'</div>').join('')+'</div>'
}
function professional(){
 if(project===0)return optics.bench();
 const title=['角度与透射照度','试件与分组','验证集准确率'][project];
 const measures=[[['当前角度','60','°'],['本组均值','202','lx'],['本组已记录','2 / 3','次']],[['已测量','4 / 6','个'],['A 组均值','81.7','MPa'],['B 组已测','1 / 3','个']],[['训练进度','36 / 50','轮'],['验证集准确率','92.4','%'],['当前模型','V3','']]][project];
 const t=tasks[project];
 return '<section class="twocol"><div class="stack"><div class="card pad"><div class="between wrap"><h3>'+title+'</h3><span class="flex">'+legend(['本轮均值','已测量','模型 V3'][project],'#07886e')+(project===2?'':legend(project?'等待中':'上轮均值',project?'#eca74a':'#8ba4b8'))+'</span></div>'+meters(measures)+(project===1?specimenGrid():'<div class="chartbox">'+chartData()+'</div>')+'<div class="between wrap"><span class="sub">'+['60° 的均值暂按 2 次读数计算','按试件编号归档 · 两组各 3 个试件','横轴为训练轮次 · 示例运行'][project]+'</span>'+B('查看原始记录'+I('ArrowUpRight',15),'','link','replay')+'</div></div>'+recentNotes()+'</div><div class="stack">'+guide()+'<div class="card pad measure"><div class="between"><h3>'+t.main+'</h3><span class="tag">'+t.desc+'</span></div><label>'+t.fields[0]+'<div class="display">'+['60°','B-02','36'][project]+I('ChevronDown',16)+'</div></label><label>'+t.fields[1]+'<div class="display big" data-go="rsEntry">输入读数<span class="muted">'+t.unit+'</span></div></label><div class="row">'+B('录入记录','NotebookPen','white','rsEntry')+B('补充备注','NotebookText','white','rsNote')+'</div>'+B('分析报告','ChartNoAxesCombined','primary','analysis')+'</div><div class="between card" style="padding:14px 20px"><h4 class="flex">'+I('Timer')+' 计时器</h4><div class="flex">'+B('问记录','MessageCircleMore','link','rsAskField')+'<i class="sep"></i>'+B('查看方案','','link','plan')+'</div></div></div></section>'
}
function simple(){
 if(project===0)return optics.simple();
 return '<div class="stack">'+guide(true)+'<section class="easyEntry card"><div class="between wrap"><h2>记下这次实验</h2>'+B('问记录','MessageCircleMore','ghost','rsAskField')+'</div><textarea id="rs-quick" class="quicktext rs-input" placeholder="写下刚才的操作、观察或想法…" maxlength="320"></textarea><div class="between wrap"><div class="flex wrap">'+B('录入数据','NotebookPen','white','rsEntry')+B('语音输入','Mic','white','rsQuickVoice')+'</div>'+B('保存备注','Check','primary','rsQuickSave')+'</div></section>'+recentNotes()+'<div class="between wrap"><span class="muted">当前实验 · '+projects[project].name+'</span>'+link('查看详细数据','pro')+'</div></div>'
}
function tileData(){
 const t=tasks[project];
 return [[t.main,t.desc,['ScanLine','Boxes','ChartNoAxesCombined'][project],'','rsEntry'],['记一笔','自由记录操作和观察','NotebookPen','sky','rsNote'],['问记录','查询已有记录与方案','MessageCircleMore','lilac','rsAskField'],['研究回放','回看记录与备注','GalleryVerticalEnd','','replay'],['计时器','10 秒倒计时','Timer','warn','rsTimer'],['标记此刻','留个标记，稍后补充','MapPin','sky','rsFlag']]
}
function tiles(){
 return '<div class="board">'+tileData().map(([title,sub,sym,cls,key],i)=>'<button class="card clickcard tile '+(i===0?'bigaction':'')+'" data-go="'+key+'"><div class="between">'+square(sym,cls,25)+I('ArrowUpRight',21)+'</div><div><b>'+title+'</b><div class="sub">'+sub+'</div></div></button>').join('')+'</div>'
}
function touch(){
 if(project===0)return optics.touch();
 return guide(true)+'<div class="between touchtools"><h2>常用操作</h2>'+B('自定义面板','SlidersHorizontal','white','builder')+'</div>'+tiles()+'<div class="between card touchFoot wrap"><div class="flex wrap"><span class="tag">最近记录</span><time class="soft">10:42</time>'+tasks[project].recent[0]+'</div>'+link('全部记录','replay')+'</div>'
}

const header=(title,desc,right='')=>'<div class="pagehead"><div><h1>'+title+'</h1><p class="muted" style="margin-top:6px">'+desc+'</p></div><div class="flex wrap">'+right+'</div></div>';
const actions=(arr)=>'<div class="stack" style="gap:0">'+arr.map(([a,b,c])=>'<div class="option"><span class="flex">'+I(a,17)+b+'</span><span class="sub">'+c+'</span></div>').join('')+'</div>';
const libraryItems=[
 ['重复测量','Orbit','记录同一条件下的多次读数，保留原始数据并查看趋势。','物理光学 · 仪器测量','build0'],
 ['多组对照','Layers3','按对象和条件排列实验矩阵，快速定位尚未完成的测量。','材料工程 · 农业研究','build1'],
 ['计算与仿真','Network','对照运行版本、参数与评价指标，查看训练曲线。','机器学习 · 数值模拟','build2'],
 ['长期观察','Trees','按日期和地点回看同一对象的变化，关联定点照片。','生态调查 · 环境研究','detail8'],
 ['对象追踪','Boxes','沿着来源、分组和关联资料，查找对象的完整经历。','化学 · 材料研究','objects'],
 ['行为观察','MousePointerClick','标记任务开始、中断与观察现象，按匿名编号回看。','心理学 · 人机交互','detail7'],
 ['装置调试','CircuitBoard','记录每次接线、配置和修改，比较前后两次状态。','电子工程 · 机械工程','detail5'],
 ['自由探索','Waypoints','从一个想法开始，把新尝试、失败和疑问留在同一处。','探索性研究','detail6'],
 ['顺序流程','ListChecks','从已有方案提取待核对事项，按需查看流程与提示。','课程实验 · 重复验证','plan']
];
function shape(k){
 const c=['#118477','#3b7bc9','#7857b5','#488853','#287a95','#ac6f36'][k%6];
 let g=series(11,i=>'<path d="M0 '+(60+i*7)+' Q80 '+(-50+i*11)+' 157 '+(60+i*6)+'T340 '+(41+i*7)+'" stroke="'+c+'" opacity=".65" stroke-width="1.2"/>');
 if(k%3===1)g=series(7,i=>'<path d="M75 '+(65+i*9)+'l94 -45 91 43-94 46Z" stroke="'+c+'" fill="white" fill-opacity=".23"/>');
 if(k%3===2)g=series(11,i=>'<ellipse cx="160" cy="79" rx="104" ry="38" transform="rotate('+i*10+' 160 79)" stroke="'+c+'" stroke-opacity=".75"/>');
 return '<svg class="shape" viewBox="0 0 292 153" fill="none">'+g+'</svg>'
}
function library(){
 const colors=['#e3f5ee','#e5f0fd','#efeafd','#e8f4df','#def1f6','#fcf0e4'];
 return header('实验模板','按工作方式选择起点，字段和面板可以随实验调整。',B('设计自己的工作台','WandSparkles','primary','builder'))+
 '<section class="cols3 shelf">'+libraryItems.map(([name,icon,desc,subject,target],i)=>'<button data-go="'+target+'" class="card clickcard tpl"><div class="template-art" style="background:'+colors[i%6]+';color:'+['#0b8065','#3565a8','#7857af','#508442','#3b779b','#a66329'][i%6]+'">'+shape(i)+square(icon,'',25)+'</div><div class="pad"><div class="between"><h3>'+name+'</h3>'+I('ArrowUpRight')+'</div><p class="muted">'+desc+'</p><div class="sub" style="margin-top:14px">'+subject+'</div></div></button>').join('')+'</section>'
}
function parallel(){
 const bars=[[[2,19,'核对装置'],[23,36,'角度扫描与读数'],[64,24,'复核数据']],[[11,25,'A 组测量'],[38,24,'等待 · B-02'],[65,30,'B 组测量']],[[6,34,'运行模型 V2'],[42,39,'运行模型 V3'],[83,16,'回看']]];
 return header('并行任务','12 月 19 日　周六　·　3 项实验正在进行',B('新建实验','Plus','primary','builder'))+
 '<div class="stack"><div class="card gantt"><div class="between titleline"><h3>今日时间线</h3><span class="sub">上午 08:00 – 下午 14:00</span></div><div class="gantt-inner"><div class="axis sub">'+series(7,i=>'<span>'+String(8+i).padStart(2,'0')+':00</span>')+'<b>10:42</b></div>'+projects.map((p,i)=>'<div class="flex"><div class="glabel flex">'+square(p.sym,p.tone)+p.name+'</div><div class="gtrack">'+bars[i].map(([offset,len,label],j)=>'<button data-go="p'+i+'" class="event '+(i===1&&j===1?'warn':p.tone)+'" style="left:'+offset+'%;width:'+len+'%;'+(offset>45?'opacity:.65':'')+'">'+label+'</button>').join('')+'</div></div>').join('')+'</div></div><h2 style="margin-top:7px">当前进度</h2><div class="cols3">'+projects.map(runCard).join('')+'</div><div class="card pad"><div class="between"><h3>已设提醒</h3><span class="sub">按计划时间排列</span></div><div class="note"><time>11:00</time><span class="tag">材料工程</span>查看 B-02 试件等待状态</div><div class="note"><time>12:00</time><span class="tag">物理光学</span>核对本轮角度记录</div></div></div>'
}

let sample=4;
function objects(){
 const codes=['A-01','A-02','A-03','B-01','B-02','B-03'];
 const code=codes[sample];
 const branch=n=>'<div class="card"><div class="between"><b>'+['A','B'][n]+' 组</b><span class="sub">3 个试件</span></div><div class="sample">'+codes.slice(n*3,n*3+3).map((k,j)=>{const ix=n*3+j;return B(k+'<span>'+['已测','已测','已测','已测','等待中','待测'][ix]+'</span>','',ix===sample?'picked':'','obj'+ix)}).join('')+'</div></div>';
 return header('对象档案','复合材料拉伸对照　 /　MT–016',B('打开本实验','ArrowUpRight','primary','p1'))+
 '<div class="twocol"><div class="stack"><div class="card pad"><div class="between titleline"><h3>试件来源与分组</h3><span class="sub">点击试件查看档案</span></div><div class="tree"><div class="origin">复合板材　M–01</div><div class="branch">'+branch(0)+branch(1)+'</div></div></div><div class="card pad"><h3>对象记录</h3><div class="note"><time>10:12</time><span class="tag">测量</span>B-01 已关联拉伸结果</div><div class="note"><time>09:38</time><span class="tag">资料</span>为 A 组添加 3 张外观照片</div><div class="note"><time>08:46</time><span class="tag">分组</span>创建 A、B 两组，共 6 个试件</div></div></div><div class="stack"><div class="card pad"><div class="between"><span class="flex">'+square('Box','sky')+'<h3>试件 '+code+'</h3></span>'+badge(sample<4?'已测量':sample===4?'等待中':'待测量',sample<4?'':'warn')+'</div><div class="rule"></div><dl class="keyvalue"><dt>所属实验</dt><dd>复合材料拉伸对照</dd><dt>来源</dt><dd>复合板材 M–01</dd><dt>对照组别</dt><dd>'+code[0]+' 组</dd><dt>抗拉强度</dt><dd>'+(sample<4?[81.4,83.1,80.6,91.2][sample]+' MPa':'暂无测量值')+'</dd></dl><div class="rule"></div><h4>关联资料</h4>'+fileRow('Image','外观照片 · '+code,'JPG · 示例附件','attach')+fileRow('FileText','试件登记表','第 '+(sample+2)+' 行','attach')+'</div><div class="insight">切换试件可查看各自的来源和结果。等待中的试件保留空值。</div></div></div>'
}
function review(){
 if(project===0)return optics.review();
 return header('对比复盘','图像分类模型训练　 /　ML–031　 /　已结束的两次运行',B('查看进行中的 V3','ArrowUpRight','white','p2'))+
 '<div class="twocol"><div class="stack"><div class="card pad"><div class="between"><h3>验证集准确率</h3><div class="flex">'+legend('模型 V1','#8e7ad2')+legend('模型 V2','#118b76')+'</div></div><div class="chartbox">'+chartData(true)+'</div><div class="sub">横轴为训练轮次，当前展示前 50 轮。</div></div><div class="card pad"><div class="between titleline"><h3>运行配置</h3><span class="pill">2 项变化</span></div><div class="tablebox"><table class="reviewtable"><thead><tr><th>配置项</th><th>模型 V1</th><th>模型 V2</th></tr></thead><tbody>'+[['验证集版本','Set 02','Set 02'],['输入尺寸','224 × 224','224 × 224'],['随机种子','42','42'],['学习率','0.001','0.0005'],['批量大小','32','64']].map((r,i)=>'<tr class="'+(i>2?'different':'')+'">'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></div></div><div class="stack"><div class="card pad"><h3>第 50 轮的差异</h3><div class="fact green">+3.5 <span class="unit">个百分点</span></div><p class="muted">验证集准确率从 87.3% 变为 90.8%。</p><div class="rule"></div><div class="insight alert"><b>有两项配置同时改变</b><p style="margin-top:7px">学习率和批量大小均有变化，仅凭这两次运行无法分辨各自的影响。</p></div><div class="rule"></div><h4>关联资料</h4>'+fileRow('FileSpreadsheet','训练日志','V1、V2 · 示例数据','attach')+fileRow('FileJson','参数快照','2 份 · 示例文件','attach')+'</div><div class="card pad"><h3 class="flex">'+I('Bookmark')+'下一轮验证</h3><p style="line-height:1.8;margin:10px 0 15px">保持批量大小不变，只调整学习率，差异还存在吗？</p>'+B('带入新实验','CopyPlus','ghost','build2')+'</div></div></div>'
}
function dialog(title,html,w=680){
 research.stopMic()
 const d=$('menu'); d.style.width='min(94vw,'+w+'px)';
 d.innerHTML='<div class="between"><h2>'+title+'</h2>'+B('×','','iconbtn','close','aria-label="关闭"')+'</div>'+html;
 if(!d.open)d.showModal();
 d.scrollTop=0
}
function toast(msg){
 $('feedback').innerText=msg;$('feedback').hidden=false;clearTimeout(feedbackTimer);feedbackTimer=setTimeout(()=>$('feedback').hidden=true,2300)
}
const research=(()=>{

 const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const stamp=t=>t?new Date(t).toLocaleString('zh-CN',{hour12:false}):'预置示例'
 const fmt=n=>Number(n.toFixed(2))
 const key='labreplay.research.v1'
 const storage=()=>window.labDemo?sessionStorage:localStorage
 function read(){
  try{
   const data=JSON.parse(storage().getItem(key))
   if(Array.isArray(data?.boards)&&Array.isArray(data?.notes)&&data.boards.every(b=>b&&/^[a-f0-9-]{36}$/.test(b.id)&&Array.isArray(b.fields)&&Number.isInteger(b.seconds))&&data.notes.every(n=>n&&!n.target&&!n.photo))return data
  }catch{}
  return {boards:[],notes:[]}
 }
 let db=read(),board=null,plan=null,draft='',clock,deadline=0,mic,speaker=false,answer=''
 const id=()=>board?.id||String(project)
 const optical=()=>!board&&project===0
 const title=()=>board?.name||projects[project].name
 const notes=()=>db.notes.filter(n=>n.owner===id())
 function save(data){
  try{storage().setItem(key,JSON.stringify(data));db=data;return true}
  catch{toast('浏览器无法保存，请检查站点存储权限和空间。');return false}
 }
 const entries=()=>[...notes().reverse(),...(optical()?optics.evidence().reverse():[])].sort((a,b)=>(Date.parse(b.time)||0)-(Date.parse(a.time)||0))
 function select(k){
  const b=db.boards.find(x=>x.id===k)
  if(!b&&!['0','1','2'].includes(k))return
  if(id()!==k){stopTimer();stopWatch();stopMic();answer='';speaker=false}
  board=b||null
  if(!b)project=Number(k)
 }
 function picker(){
  const list=projects.map((p,i)=>fileRow(p.sym,p.name,p.type+' · '+p.layout,'rsOpen'+i))
  db.boards.forEach(b=>list.push(fileRow('NotebookText',esc(b.name),esc(b.fields.join(' · ')),'rsOpen'+b.id)))
  dialog('切换工作台',list.join('')+B('创建专属工作台','Plus','ghost','voice'))
 }
 function saved(){
  if(!db.boards.length)return ''
  return `<section class="homeSection"><div class="between titleline"><h2>我的工作台</h2>${link('全部工作台','choose')}</div><div class="cols3">${db.boards.slice(-3).reverse().map(b=>fileRow('NotebookText',esc(b.name),esc(b.fields.join(' · ')),'rsOpen'+b.id)).join('')}</div></section>`
 }
 const presets=[
  ...tasks.map((t,i)=>({name:projects[i].name,fields:t.fields,hint:t.hint})),
  {name:'城市公园鸟类行为观察',fields:['观察点','鸟种','行为','数量','停栖时长'],hint:'记录公园的鸟种、行为、数量和停栖时长。左手操作，只看文字。'},
  {name:'用户体验研究',fields:['参与者编号','任务','用时','观察结果'],hint:'做界面可用性测试，记录参与者编号、任务、用时和观察结果。'},
  {name:'自由研究',fields:['研究对象','观察结果','备注'],hint:''}
 ]
 const fields=s=>[...new Set(s.split(/[，,、；;\/\n]+/).map(t=>t.trim()).filter(Boolean))].slice(0,10)
 function infer(text){
  const i=[/偏振|照度|勒克斯/,/试件|拉伸|抗拉/,/训练|准确率|模型版本/,/观察点|鸟|停栖/,/可用性|访谈|用户体验/].findIndex(r=>r.test(text))
  const p=presets.at(i)
  const requested=text.match(/(?:记录字段(?:为|是)?|字段为|字段是|记录)[：:\s]*([^。！\n]+)/)?.[1]||''
  const extra=fields(requested.split(/[，,；;]\s*(?:习惯|左手|右手|计时|静音|只看|每隔|希望|拍下|并标记|\d+\s*秒)/)[0].replace(/和|以及/g,'、'))
  const explicit=/记录字段|字段为|字段是/.test(text)||(!presets.some(t=>t.hint===text)&&extra.length>1)
  return {name:i<0?text.split(/[，。,\n]/)[0].slice(0,32):p.name,fields:(i<0||explicit)&&extra.length?extra:p.fields.slice(),
   text,left:/左手|左下/.test(text),silent:/静音|文字|别出声/.test(text),seconds:Number(text.match(/(\d{1,4})\s*秒/)?.[1]||10),
   step:i===0?Number(text.match(/每隔\s*(\d+)\s*[°度]/)?.[1]||15):null,repeats:i===0?Number(text.match(/(?:每组|每个角度|测)\s*(\d+)\s*次/)?.[1]||3):null}
 }
 function begin(i){
  draft=presets[i]?.hint||''
  plan=null
 }
 function setup(){
  if(!plan)return `<div class="chooseBar">${presets.map((p,i)=>B([...projects.map(r=>r.type),'野外观察','用户研究','自由研究'][i],'',draft===p.hint?'current':'','rsPreset'+i)).join('')}</div>
   <label>研究目标、记录内容和操作习惯<textarea id="rs-prompt" rows="5" maxlength="800" placeholder="例如，观察公园里的鸟，记录种类、行为和时长。">${esc(draft)}</textarea></label>
   <div class="between wrap">${B('语音描述','Mic','ghost','rsDescribe')}${B('生成工作台','Sparkles','primary','voiceCheck')}</div>
   <p class="sub">可输入文字或主动开启浏览器听写。系统按本地模板整理，确认后再保存。</p>`
  return `<label>课题名称<input id="rs-name" maxlength="64" value="${esc(plan.name)}"></label>
   <label>记录字段（逗号分隔，最多 10 个）<textarea id="rs-fields" rows="2" maxlength="280">${esc(plan.fields.join('，'))}</textarea></label>
   <label>步骤与提醒<textarea id="rs-steps" rows="3" maxlength="800">${esc(plan.text)}</textarea></label>
   ${plan.step!=null?`<div class="flex"><label>间隔角度<input id="rs-step" type="number" min="1" max="90" value="${plan.step}"></label><label>每组测几次<input id="rs-count" type="number" min="1" max="100" value="${plan.repeats}"></label></div>`:''}
   <div class="flex"><label>计时（秒）<input id="rs-seconds" type="number" min="1" max="3600" value="${plan.seconds}"></label>
   <label>惯用手<select id="rs-hand"><option value="right">右手</option><option value="left" ${plan.left?'selected':''}>左手</option></select></label></div>
   <label class="flex"><input id="rs-silent" type="checkbox" ${plan.silent?'checked':''}>仅文字提示</label>
   <div class="between wrap">${B('返回','ArrowLeft','link','rsBack')}${B('语音调整','Mic','ghost','rsAdjust')}${B('更新预览','RefreshCw','white','rsUpdate')}</div>
   <p class="sub">${window.labDemo?'仅保存在当前标签页，关闭前请先导出记录。':'创建后保存在当前浏览器，独立于原实验批次。'}</p>${B('创建并进入触屏工作台','Check','primary','voiceApply')}`
 }
 function design(){
  const p=plan||infer(draft||'自由研究')
  return header('设计工作台','描述需求，确认记录字段和操作习惯。',B('模板库','LayoutGrid','white','library')+B('我的工作台','PanelsTopLeft','white','choose'))+
   `<div class="buildergrid"><section class="card pad rs-form"><h3 class="flex">${I('WandSparkles',21)}${plan?'确认研究需求':'描述你的研究'}</h3>${setup()}</section>
   <div class="stack"><div class="stage"><div class="between"><b class="flex">${I('TabletSmartphone')}触屏预览</b>${badge(p.left?'左手操作':'右手操作')}</div>
   <div class="tablet"><h3>${esc(p.name)}</h3><div class="quietbox rs-wrap">${esc(p.text||'等待输入研究需求')}</div>
   <div class="flex wrap">${p.fields.map(s=>`<span class="pill">${esc(s)}</span>`).join('')}</div>
   <div inert class="rs-gap">${tools(p)}</div></div><div class="sub">布局预览 · 生成后可修改字段与按钮位置</div></div>
   <section class="card pad between wrap"><div><h3>已有实验</h3><p class="sub">使用松果读数复核和历史曲线，请打开原批次。</p></div>${B('进入 OP-024','Orbit','ghost','p0')}</section></div></div>`
 }
 function readPlan(){
  const name=$('rs-name').value.trim(),list=fields($('rs-fields').value)
  if(!name||!list.length){toast('请填写课题名称和记录字段');return false}
  for(const el of document.querySelectorAll('.rs-form input[type=number]')){
   if(!el.value||!el.reportValidity()){toast('请检查角度、次数或计时范围');return false}
  }
  Object.assign(plan,{name,fields:list,text:$('rs-steps').value.trim(),seconds:Number($('rs-seconds').value),left:$('rs-hand').value==='left',silent:$('rs-silent').checked})
  if($('rs-step')){plan.step=Number($('rs-step').value);plan.repeats=Number($('rs-count').value)}
  return true
 }
 function tools(p){
  const main=B('录入记录','NotebookPen','primary','rsEntry')
  const speak=B('语音提问','Mic','ghost','rsVoice')
  const timed=p.fields.some(f=>/时长|用时/.test(f))
  return `<div class="rs-grid">${B(p.seconds+' 秒计时','Timer','white','rsTimer','data-countdown')}${B('标记异常','MapPin','white','rsFlag')}${B('补充备注','NotebookText','white','rsNote')}${B('研究回放','GalleryVerticalEnd','white','replay')}
   ${timed?B('开始行为计时','Clock','ghost','rsWatch','data-watch'):''}</div>
   <div class="rs-grid">${p.left?main+speak:speak+main}</div>`
 }
 function step(){
  if(!board)return tasks[project].p+'。'+tasks[project].msg
  if(board.step&&board.repeats){
   const n=notes().filter(r=>r.kind==='记录').length
   const angle=Math.floor(n/board.repeats)*board.step
   return angle>90?'计划测量已结束，可查看分析报告。':`目标 ${angle}° · 第 ${n%board.repeats+1} / ${board.repeats} 次测量`
  }
  return board.text||'请按字段录入本次观察。'
 }
 function desk(){
  const heading=`<div class="workhead"><div><div class="eyebrow">我的工作台　/　浏览器本地</div><h1>${B(esc(board.name)+I('ChevronDown'),'','','choose')}</h1></div>${optics.cameraButton()}<div class="switches">${views()}${modes()}</div></div>`
  const body=`<section class="card pad stack rs-entry"><div class="between wrap"><h3>现场记录</h3>${badge(board.left?'左手操作':'右手操作')}</div>
   <div class="flex wrap">${board.fields.map(s=>`<span class="pill">${esc(s)}</span>`).join('')}</div>${tools(board)}
   ${B('基于此布局新建','CopyPlus','link','rsCopy')}</section>`
  return heading+`<div class="stack"><section class="${mode==='guide'?'guidebox':'quietbox'} rs-wrap"><h3>${mode==='guide'?'流程导航':'按需模式'}</h3><p>${mode==='guide'?esc(step()):'点击提问或记录。'}</p></section>
   <div class="${page==='simple'?'stack':'twocol lux-touch'}"><div class="stack">${optics.monitor()}${body}
   </div><div class="stack">${assistant(true)}<section class="card pad"><div class="between titleline"><h3>最近记录</h3>${link('全部记录','replay')}</div>${recent()}</section></div></div>`
 }


 const photoOf=r=>r.photo&&(window.labDemo?r.photo==='205-lux.jpg':/^\/api\/batches\/[A-Za-z0-9_-]+\/assets\/[a-z0-9._-]+$/i.test(r.photo))?`<img src="${esc(r.photo)}" alt="记录原图">`:''
 const recordAction=r=>/^lux(?:Replay\d+|Group[0-3])$/.test(r.target)?r.target:'rsDetail'+r.id
 function row(r,target=recordAction(r)){
  return `<button class="rs-row" data-go="${esc(target)}">${photoOf(r)||square(r.kind==='异常'?'Info':r.kind==='均值'?'ChartNoAxesCombined':'NotebookText',r.kind==='异常'?'warn':'')}
   <span class="flex1"><b>${esc(r.title)}</b><small>${esc(r.source)}　${esc(stamp(r.time))}</small></span>
   <span class="rs-value">${esc(r.value)}</span>${badge(esc(r.status||r.kind),r.kind==='未计入'||r.kind==='异常'?'warn':'')}${I('ChevronRight',16)}</button>`
 }
 const rowsHtml=list=>list.map(r=>row(r)).join('')||'<p class="sub rs-gap">这里还没有记录。</p>'
 const recent=()=>`<div class="rs-recent">${board||notes().length?rowsHtml(entries().slice(0,board?4:3)):''}</div>`
 const heading=(label,actions)=>header(label,esc(title())+'　/　'+(optical()?'OP-024 · 演示批次':'浏览器本地记录'),B('切换课题','ChevronsUpDown','white','choose')+actions)
 let filter='全部',search='',position=0
 const favorites=new Set()
 const recordKey=r=>id()+'/'+(r.target||r.id)
 function favorite(r,i){
  const liked=favorites.has(recordKey(r)),label=liked?'取消收藏':'收藏本条'
  return B('','Bookmark','star-action','rsStar'+i,`aria-label="${label}" aria-pressed="${liked}" title="${label}，刷新后清空"`)
 }
 function filtered(){
  const list=entries()
  if(optical())list.push(...optics.summaries().reverse())
  return list.filter(r=>(filter==='全部'||(filter==='已收藏'?favorites.has(recordKey(r)):filter==='关键帧'?r.photo:filter==='异常'?r.kind==='异常'||r.conflict:r.kind===filter))&&
   [r.title,r.value,r.note,r.source,r.kind,r.status,stamp(r.time)].join(' ').toLowerCase().includes(search.toLowerCase()))
 }
 function focusCard(list){
  if(!list.length)return `<section class="card pad"><h3>记录详情</h3><p class="configNote">没有匹配的记录，请切换筛选条件或返回工作台。</p>${link('进入工作台','pro')}</section>`
  const r=list[position],photo=photoOf(r),hasAngle=Number.isFinite(r.angle)
  const visual=photo?`<button class="frame-photo" aria-label="打开原始记录" data-go="${esc(recordAction(r))}">${photo}<span class="frame-zoom">${I('Maximize2')}</span></button>`:
   hasAngle?`<div class="frame-art">${studioLens(r.angle)}<span class="frame-label">光路示意 · ${r.angle}°</span></div>`:
   `<div class="frame-memo">${I('NotebookPen',32)}<p>${esc(r.note||r.value)}</p></div>`
  const detail=r.reported!=null&&r.detected!=null?
   `<div class="evidence"><div>人工读数<strong>${esc(r.reported)} <small>lx</small></strong></div><i>${r.detected===r.reported?'=':'≠'}</i>
    <div>图像识别<strong>${esc(r.detected)} <small>lx</small></strong></div></div>`:''
  const strip=list.map((item,i)=>{
   const label=item.kind==='均值'?item.angle+'°':item.angle!=null?item.title.replace(' · 第 ',' / ').replace(' 次',''):item.kind
   return B(`<span>${photoOf(item)||(Number.isFinite(item.angle)?opticsArt(item.angle):I('NotebookPen',25))}</span>${esc(label)}`,'','rs-frame','rsFocus'+i,
    `aria-current="${position===i}" title="${esc(item.title)}"`)
  }).reverse().join('')
  return `<div class="rs-scene" style="${palette(board?3:project)}">
   <section class="cinema frost">${visual}</section>
   <section class="frost inspector">
    <div class="between inspector-top"><span>${I(photo?'Camera':'NotebookText')}${esc(r.source)} · ${esc(r.kind)}</span>${favorite(r,position)}</div>
    <div class="flex wrap frame-caption"><h2>${esc(r.title)}</h2>${badge(esc(r.status||r.kind),r.pending||r.kind==='异常'?'warn':'')}</div>
    ${detail}
    ${hasAngle?`<div class="metric-reading">${r.kind==='均值'?'本组均值':'记录结果'}<strong>${esc(r.value)}</strong></div>`:''}
    <p class="rs-wrap">${esc(stamp(r.time))}${r.note&&hasAngle?'<br>'+esc(r.note):''}</p>
    ${B(r.kind==='均值'?'查看本组读数':r.target?'查看原始记录':'查看记录','ArrowUpRight','primary',esc(recordAction(r)))}
    ${r.pending?link('返回工作台核对','pro'):''}
   </section></div>
   <section class="film frost">
    <div class="between wrap"><div class="flex">
     ${B('','ChevronLeft','iconbtn','rsNext','aria-label="上一条" '+(position+1<list.length?'':'disabled'))}
     ${optical()?B('','Play','dial-play','luxPlay','aria-label="播放全部光学记录"') : I('GalleryVerticalEnd')}
     ${B('','ChevronRight','iconbtn','rsPrev','aria-label="下一条" '+(position?'':'disabled'))}
     <b>${list.length-position}</b><span class="sub"> / ${list.length}</span></div>
     ${B(filter==='已收藏'?'显示全部':'只看收藏','Bookmark','link','rsFilter'+(filter==='已收藏'?'全部':'已收藏'))}
    </div>
    <div class="rs-strip">${strip}</div>
   </section>`
 }
 function listBody(list){
  return list.map((r,i)=>`<div class="rs-event ${page==='replay'&&position===i?'rs-on':''}">${row(r,page==='replay'?'rsFocus'+i:recordAction(r))}${favorite(r,i)}</div>`).join('')||'<p class="configNote">没有匹配的记录。</p>'
 }
 function centerFrame(){
  const strip=document.querySelector('.rs-strip'),frame=strip?.querySelector('[aria-current=true]')
  if(frame)strip.scrollLeft+=frame.getBoundingClientRect().left-strip.getBoundingClientRect().left+(frame.offsetWidth-strip.clientWidth)/2
 }
 function refreshList(){
  const list=filtered()
  position=Math.max(0,Math.min(position,list.length-1))
  $('rs-list').innerHTML=listBody(list)
  if($('rs-focus')){
   $('rs-focus').innerHTML=focusCard(list)
   centerFrame()
  }
  document.querySelectorAll('.rs-filter button').forEach(el=>el.setAttribute('aria-pressed',el.textContent===filter))
 }
 function cabinet(){
  return `<div class="cabinet">${projects.map((p,i)=>{
   const n=db.notes.filter(r=>r.owner===String(i)).length+(i?0:optics.evidence().length+optics.summaries().length)
   return B(`${folder(i)}<span><small>${p.no}</small><b>${p.name}</b><small>${n} 条档案</small></span>${I('ChevronRight',16)}`,'','file-project','rsOpen'+i,
    `aria-pressed="${id()===String(i)}" style="${palette(i)}"`)
  }).join('')}</div>`
 }
 function browser(){
  const replay=page==='replay',list=filtered()
  const tabs=optical()?['全部','读数','均值','关键帧','异常','备注','未计入','已收藏']:['全部','记录','备注','异常','已收藏']
  const searchBox=`<input class="rs-input" id="rs-search" type="search" placeholder="搜索内容、来源、时间或读数" aria-label="搜索记录" value="${esc(search)}">`
  return heading(replay?'研究回放':'科研档案',B('分析报告','FileText','ghost','analysis')+B('进入工作台','PanelsTopLeft','white','pro'))+
   (replay?`<div id="rs-focus">${focusCard(list)}</div>`:cabinet())+
   `<section class="card pad rs-records"><div class="between wrap">
     <h3 class="flex">${I(replay?'GalleryVerticalEnd':'NotebookText',20)}${replay?'事件时间线':'记录与资料'}</h3>
     ${searchBox}${optical()?B('播放光学记录','Play','link','luxPlay'):link('补充备注','rsNote')}
    </div>
    <div class="rs-filter">${tabs.map(k=>B(k,'','','rsFilter'+k,`aria-pressed="${filter===k}"`)).join('')}</div>
    <div id="rs-list">${listBody(list)}</div>
    <div class="sub rs-gap between wrap">${optical()?`<span>前四组仅保存了均值，单次记录从 60° 开始。${link('查看各组均值','luxHistory')}</span>`:''}
     <span>收藏仅在本次浏览中保留，刷新后清空。</span></div>
   </section>`+(replay?'':`<div class="twocol rs-links"><section class="card pad"><h3>关联资料</h3>${fileRow('FileText','研究分析报告','基于当前数据生成','analysis')}${fileRow('GalleryVerticalEnd','过程回放',(entries().length+(optical()?optics.summaries().length:0))+' 条可回看记录','replay')}${optical()?fileRow('ListChecks','光学复核单','确认记录、分歧与照片编号','luxSheet'):''}</section>
    <section class="card pad"><div class="between"><h3>我的工作台</h3>${link('新建','voice')}</div>${db.boards.map(b=>fileRow('NotebookText',esc(b.name),esc(b.fields.join(' · ')),'rsOpen'+b.id)).join('')||'<p class="sub rs-gap">新建的工作台将保存在这里。</p>'}</section></div>`)
 }
 function stats(){
  const list=entries(), marks=list.filter(r=>r.kind==='异常').length
  if(!optical()){
   const records=notes().filter(r=>r.kind==='记录')
   const numbers=(board?.fields||tasks[project].fields).map((label,i)=>{
    if(/编号|序号|版本|日期|编码|^id$/i.test(label))return ''
    const values=records.map(r=>r.values?.[i]).filter(v=>v!==undefined&&v!==''&&Number.isFinite(Number(v))).map(Number)
    return values.length?`${label} · ${values.length} 项数值，均值 ${fmt(values.reduce((s,v)=>s+v/values.length,0))}，范围 ${Math.min(...values)} 至 ${Math.max(...values)}。`:''
   }).filter(Boolean)
   return {metrics:[['记录',records.length,'条'],['备注',notes().filter(r=>r.kind==='备注').length,'条'],['异常',marks,'处']],
    result:numbers.join('\n')||`本地已保存 ${notes().length} 条内容。没有可汇总的数值字段。`,
    reasoning:'仅对填写了数字的字段做描述统计。编号、类别或不同单位的数据不宜作数值比较。',next:marks?'回看标记的异常，核对时间和原始记录。':step()}
  }
  const data=optics.means(),last=data.at(-1),idx=data.length-1,delta=last-optics.previous[idx]
  const sample=optics.summary(),closed=optics.status()==='已结束'
  const unresolved=list.filter(r=>r.kind==='未计入').length
  return {metrics:[['计入进度',optics.count(),'/ 21'],['最近均值',fmt(last),'lx'],['与上轮差值',(delta>0?'+':'')+fmt(delta),'lx']],
   result:`从 0° 到 ${idx*15}°，照度从 ${data[0]} lx 变为 ${fmt(last)} lx。${idx*15}° 组有 ${sample.values.length} 次读数（${sample.values.join('、')} lx）${sample.values.length<3?'，当前为部分均值':''}。另有 ${unresolved} 条未计入记录，${marks} 处手动标记。`,
   reasoning:`相邻角度的均值${data.every((v,i)=>!i||v<=data[i-1])?'呈下降趋势':'并非一直下降'}。与上轮示例比较时，应先复核光源、仪器位置和角度零点。现有记录不能确定差异原因。`,
   next:closed?'本轮已结束，可查看复核单。':optics.pending()?'先核对待处理的照片和读数，再继续测量。':step()}
 }
 function report(){
  const s=stats()
  return heading('分析报告',B('研究回放','GalleryVerticalEnd','white','replay')+B('导出报告','FileText','primary','rsExport'))+
   `<div class="twocol"><div class="stack"><section class="card pad"><div class="between"><h3>研究结果</h3>${badge('本地统计')}</div>
    ${meters(s.metrics)}<p class="rs-wrap">${esc(s.result)}</p>
    ${optical()?`<div class="chartbox">${chartData()}</div><div class="flex wrap">${legend('本轮均值','#07886e')}${legend('上轮示例','#8ba4b8')}</div>
    <p class="sub rs-gap">前 14 次为示例。前四组只有均值，未确认的读数不参与计算。</p>`:''}</section>
    <section class="card pad"><div class="between"><h3>${optical()?'分组数据':'原始记录'}</h3>${link('科研档案','archive')}</div>${optical()?optics.history():rowsHtml(entries().slice(0,8))}</section></div>
    <div class="stack"><section class="card pad"><h3 class="flex">${I('Sparkles')}分析与推理</h3><p class="configNote rs-wrap">${esc(s.reasoning)}</p><h3>下一步</h3><p class="rs-gap rs-wrap">${esc(s.next)}</p>${link('回到工作台','pro')}</section>
    <section class="card pad"><h3>异常与复核</h3>${rowsHtml(entries().filter(r=>r.conflict||r.kind==='异常'||r.kind==='未计入').slice(0,5))}${link('查看全部记录','replay')}</section></div></div>`
 }
 function exportText(){
  const s=stats()
  const lines=[title()+' · 研究分析报告',stamp(Date.now()),'本地统计，需研究者复核',...s.metrics.map(([k,v,u])=>`${k}　${v} ${u}`),'','研究结果',s.result,'','分析与推理',s.reasoning,'','下一步',s.next]
  if(optical())lines.push('','OP-024 · 前 14 次为示例，前四组仅有均值。',...optics.means().map((v,i)=>`${i*15}°　${fmt(v)} lx　上轮示例 ${optics.previous[i]} lx`))
  lines.push('','过程记录（含未计入项）',...entries().map(r=>[stamp(r.time),r.title,r.value,r.status||r.kind,r.source,r.note].join('　')))
  const a=document.createElement('a')
  a.download='LabReplay-研究分析报告.txt'
  a.href=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}))
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }


 const countLabel=()=>deadline?`剩余 ${Math.max(0,Math.ceil((deadline-Date.now())/1000))} 秒 · 停止`:`${board?.seconds||10} 秒计时`
 function drawTimer(){
  document.querySelectorAll('[data-countdown]:not([inert] *)').forEach(el=>el.innerHTML=I('Timer')+countLabel())
 }
 function stopTimer(){
  clearInterval(clock)
  deadline=0
  drawTimer()
 }
 function timer(){
  if(deadline)return stopTimer()
  deadline=Date.now()+1000*(board?.seconds||10)
  drawTimer()
  clock=setInterval(()=>{
   if(Date.now()<deadline)return drawTimer()
   stopTimer()
   toast('计时结束')
   speak('计时结束')
  },500)
 }
 let watch,started=0
 function stopWatch(){
  clearInterval(watch)
  started=0
  drawWatch()
 }
 function drawWatch(){
  const el=document.querySelector('.rs-entry [data-watch]')
  if(el)el.textContent=started?'结束计时 · '+Math.floor((Date.now()-started)/1000)+' 秒':'开始行为计时'
 }
 function stopwatch(){
  if(started){
   const seconds=Math.round((Date.now()-started)/1000)
   stopWatch()
   recordDialog('记录')
   const i=board.fields.findIndex(f=>/时长|用时/.test(f))
   document.querySelectorAll('#menu .rs-data')[i].value=String(seconds)
   return
  }
  started=Date.now()
  drawWatch()
  watch=setInterval(drawWatch,500)
 }
 function guidance(){
  if(board&&!board.step){
   const list=notes()
   if(list.at(-1)?.kind==='异常')return '最近标记了异常，请先在研究回放中核对。确认后可补充备注。'
   const next=list.filter(n=>n.kind==='记录').length+1
   return `准备第 ${next} 条记录。请核对${board.fields.join('、')}，然后点“录入记录”。`
  }
  const r=optical()&&optics.pending()
  if(r?.check==='conflict')return `读数不一致。人工报数 ${r.params.reported_value} lx，仪表识别 ${r.ocr_candidates.value} lx。请选择读数并填写复核依据。`
  return r?'照片待核对，请先确认仪表读数和单位。':step()
 }
 function quick(){
  return `<div class="rs-grid">${B(countLabel(),'Timer','white','rsTimer','data-countdown')}${B('标记异常','MapPin','white','rsFlag')}${B('补充备注','NotebookPen','white','rsNote')}${B('研究回放','GalleryVerticalEnd','white','replay')}</div>`
 }
 function assistant(compact=false){
  return `<section class="card pad rs-assist">
  <div class="between wrap"><h3 class="flex">${square('Sparkles')}科研助手</h3><div class="flex">
   ${window.labAI?B('AI 对话','Sparkles','link','aiTalk'):''}${B('本地规则','Info','link','rsInfo')}${B(speaker?'关闭播报':'语音播报','MessageCircleMore','link','rsSpeaker')}</div></div>
  <p id="rs-answer" class="configNote rs-wrap" role="status">${esc(answer||guidance())}</p>
  <div class="flex">${B('下一步','','ghost','rsNextStep')}${B('刚才做了什么','','ghost','rsLast')}${B('看结果','','ghost','rsResult')}</div>
  <div class="flex rs-gap"><input id="rs-question" class="rs-input" placeholder="提问，或输入“备注 …”" maxlength="300" aria-label="问题">
  ${B('提问','ArrowRight','primary','rsAsk')}</div>
  <div class="between wrap rs-gap">${B(mic?'停止聆听':'免手持语音','Mic','link','rsVoice','id="rs-mic"')}${link('分析报告','analysis')}${link('科研档案','archive')}</div>
  ${compact?'':quick()}
  ${page==='touch'&&optical()?B('数字键盘','Grid2X2','ghost','rsPad'):''}</section>`
 }
 function reply(text){
  answer=text
  if($('rs-answer'))$('rs-answer').textContent=text
  else toast(text)
  speak(text)
 }
 function ask(text){
  const q=text.trim().replace(/[。？！]$/,'')
  if(!q)return toast('请先输入问题')
  if(/停止聆听|停止语音/.test(q))return stopMic()
  if(/下一步|怎么做|当前任务|正在做/.test(q))return reply(guidance())
  if(/在做什么|当前进度/.test(q))return reply('按现有记录，当前课题是'+title()+'。'+guidance())
  if(/刚才|上一次|做了什么|最近/.test(q)){
   const r=entries()[0]
   return reply(r?`最近一条 · ${r.title}，${r.value}（${r.status||r.kind}）。`:'还没有记录。')
  }
  if(/均值|平均|结果|进度|分析/.test(q))return reply(stats().result)
  if(/计时/.test(q)){
   if(/停止|取消/.test(q))stopTimer()
   else if(!deadline)timer()
   return reply(deadline?countLabel().split(' ·')[0]:'已停止计时。')
  }
  const value=q.match(/^(?:读数|照度|记录读数)?(?:为|是)?\s*(\d+(?:\.\d+)?)\s*(?:lx|勒克斯)?$/i)
  if(value&&optical()&&optics.dictate(value[1]))return reply(`听写草稿 ${value[1]} lx，请核对后确认。`)
  const note=q.match(/^(备注|标记异常)[\s，,:：]*(.+)/)
  if(note){
   stopMic()
   return recordDialog(note[1]==='备注'?'备注':'异常',note[2])
  }
  reply('我能回答“下一步”“刚才做了什么”“看结果”，也可以说“开始计时”或“备注”加上内容。')
 }
 function speak(text){
  if(!speaker||document.hidden)return
  const voice=window.speechSynthesis?.getVoices().find(v=>v.localService&&/^zh/i.test(v.lang))
  if(!voice){speaker=false;return toast('未找到本地中文语音，已保留文字提示。')}
  const line=new SpeechSynthesisUtterance(text)
  line.voice=voice
  line.lang=voice.lang
  speechSynthesis.cancel()
  speechSynthesis.speak(line)
 }
 function stopMic(){
  const current=mic
  mic=null
  current?.abort()
  $('rs-listening')?.remove()
  if($('rs-mic'))$('rs-mic').innerHTML=I('Mic')+'免手持语音'
 }
 function consent(target){
  if(mic)return stopMic()
  const supported=window.SpeechRecognition||window.webkitSpeechRecognition
  const help=target==='ask'?'可以问“下一步怎么做”，或说“停止聆听”。报出的读数仅填入草稿。':target==='adjust'?'例如“主按钮放左边，改成 30 秒计时”。':'请描述研究计划和希望记录的字段。'
  const ai=window.labAI&&['describe','quick'].includes(target)?B('AI 听写','Sparkles','ghost','rsTranscribe'+target):''
  dialog('语音输入',`<p class="configNote">${target==='quick'?'请描述本次实验操作或观察。':help}</p><p>${supported?'点击开始聆听后才会开启麦克风。浏览器可能将音频发送给语音服务。本站不保存录音。':'当前浏览器没有听写服务，可改用键盘或系统输入法。'}</p>
    <div class="flex wrap rs-gap">${supported?B('开始聆听','Mic','primary','rsListen'+target):''}${ai}${B('返回','','white','close')}</div>`,480)
 }
 function listen(target){
  $('menu').close()
  stopMic()
  try{
   const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
   const active=mic=new Speech()
   active.lang='zh-CN'
   active.continuous=target==='ask'
   active.onresult=e=>{
    if(mic!==active||window.speechSynthesis?.speaking)return
    const text=e.results[e.resultIndex][0].transcript.trim()
    if(target==='ask')return ask(text)
    stopMic()
    if(target==='quick'&&$('rs-quick')){
     $('rs-quick').value=text.slice(0,320)
    }else if(target==='describe'&&$('rs-prompt')){
     draft=text.slice(0,800)
     $('rs-prompt').value=draft
    }else if(target==='adjust'&&plan){
     if(/左/.test(text))plan.left=true
     if(/右/.test(text))plan.left=false
     if(/静音|文字/.test(text))plan.silent=true
     const t=text.match(/(\d+)\s*秒/)
     if(t)plan.seconds=Math.max(1,Math.min(3600,Number(t[1])))
     render()
     toast('请核对布局和计时设置。')
    }
   }
   active.onerror=()=>{if(mic===active){stopMic();toast('语音不可用，请用键盘输入。')}}
   active.onend=()=>{if(mic===active)stopMic()}
   active.start()
   if(target==='ask'&&$('rs-mic'))$('rs-mic').innerHTML=I('Mic')+'停止聆听'
   else {
    const field=$('rs-prompt')||$('rs-steps')||$('rs-quick')
    field?.insertAdjacentHTML('afterend',B('正在聆听 · 点此停止','Mic','ghost','rsStop','id="rs-listening"'))
   }
  }catch{stopMic();toast('浏览器未能启动听写。')}
 }
 function recordDialog(kind,text=''){
  const labels=kind==='记录'?(board?.fields||tasks[project].fields):[kind+'内容']
  const index=notes().filter(n=>n.kind==='记录').length
  const controls=labels.map((n,i)=>{
   let value=i?'':text
   if(kind==='记录'&&board?.step){
    const angle=Math.floor(index/board.repeats)*board.step
    if(angle<=90&&n==='角度')value=angle
    if(angle<=90&&n==='重复序号')value=index%board.repeats+1
   }
   return `<label>${esc(n)}${/时长|用时/.test(n)?'（秒）':''}<input class="rs-data" maxlength="320" value="${esc(value)}"></label>`
  }).join('')
  dialog(kind==='记录'?'录入记录':kind,`<div class="rs-form"><p class="sub">${esc(title())} · 保存到本浏览器</p>${controls}
    ${B('保存'+kind,'Check','primary','rsSave'+kind)}</div>`,520)
 }
 function commit(kind){
  const values=[...document.querySelectorAll('#menu .rs-data')].map(el=>el.value.trim())
  if(!values.some(Boolean))return toast('请先填写记录内容')
  if(kind==='记录'&&board?.step&&board.fields.some((f,i)=>f==='照度'&&!values[i]))return toast('请填写照度。')
  const labels=board?.fields||tasks[project].fields
  const note=kind==='记录'?values.map((v,i)=>v?labels[i]+'　'+v:'').filter(Boolean).join('\n'):values[0]
  const row={owner:id(),kind,values,note,id:crypto.randomUUID(),time:new Date().toISOString(),source:'本机录入',
   title:kind==='记录'?values.find(Boolean):kind,value:kind==='记录'?note:values[0]}
  if(!save({...db,notes:[...db.notes,row]}))return
  $('menu').close()
  answer=''
  if($('lux-monitor')&&!$('lux-monitor').hidden){
   const list=document.querySelector('#app .rs-recent')
   if(list)list.outerHTML=recent()
   if($('rs-answer'))$('rs-answer').textContent='已保存'+kind+'。'+step()
  }else render()
  toast('已保存，可在研究回放中查看。')
 }
 function pad(){
  const el=$('lux-reading')
  if(!el||el.disabled)return toast('当前没有可输入的读数。')
  dialog('输入照度 · lx',`<input class="rs-input rs-pad-read" id="rs-digits" readonly value="${esc(el.value)}">
   <div class="rs-pad">${[1,2,3,4,5,6,7,8,9,'.',0,'退格'].map(v=>B(v,'','white','rsDigit'+v)).join('')}</div>
   <div class="between">${B('清空','','white','rsClear')}${B('填入读数','Check','primary','rsFill')}</div>`,450)
 }


 function action(k){
  if(k==='rsHome'){
   draft=$('rs-home').value.trim()
   plan=draft?infer(draft):null
   return route('rsDesign')
  }
  if(k==='rsImport'){
   dialog('导入研究方案','<p class="configNote">选择 UTF-8 文本或 Markdown，读取前 800 字用于预览。原文件不会上传。</p><input type="file" id="rs-import" accept=".txt,.md,text/plain,text/markdown">')
   $('rs-import').onchange=async e=>{
    const input=e.target,file=input.files[0]
    if(!file)return
    try{
     const text=await file.slice(0,4096).text()
     if(!input.isConnected||!$('menu').open)return
     if(!text.trim()||text.includes('\0'))return toast('请选择有效的文本方案。')
     draft=text.trim().slice(0,800)
     plan=null
     route('rsDesign')
    }catch{toast('读取文件失败，请改用文字输入。')}
   }
   return
  }
  if(k==='choose')return picker()
  if(k==='voice'||k==='builder'){
   begin(k==='voice'?project:5)
   if(board&&k==='builder')draft=board.text
   return route('rsDesign')
  }
  if(k==='voiceCheck'){
   draft=$('rs-prompt').value.trim()
   if(!draft)return toast('请先描述研究目标。')
   plan=infer(draft)
   return render()
  }
  if(k==='voiceApply'){
   if(!readPlan())return
   const fresh={...plan,id:crypto.randomUUID()}
   if(!save({...db,boards:[...db.boards,fresh]}))return
   select(fresh.id)
   mode='guide'
   return route('touch')
  }
  if(k.startsWith('rsPreset')){begin(Number(k.slice(8)));return render()}
  if(k==='rsAdjust'||k==='rsUpdate'){
   if(!readPlan())return
   if(k==='rsAdjust')return consent('adjust')
   return render()
  }
  if(k==='rsDescribe')return consent('describe')
  if(k.startsWith('rsTranscribe')){
   $('menu').close()
   return labAI.open('transcribe',$(k==='rsTranscribequick'?'rs-quick':'rs-prompt'))
  }
  if(k==='rsStop')return stopMic()
  if(k==='rsCopy'){plan={...board};draft=plan.text;return route('rsDesign')}
  if(k==='rsBack'){plan=null;return render()}
  if(k.startsWith('rsOpen')){
   select(k.slice(6))
   return route(['archive','replay','analysis','touch','simple'].includes(page)?page:'pro')
  }
  if(k==='rsEntry'||k==='rsFlag'||k==='rsNote')return recordDialog(({rsEntry:'记录',rsFlag:'异常',rsNote:'备注'})[k])
  if(k.startsWith('rsSave'))return commit(k.slice(6))
  if(k.startsWith('rsDetail')){
   const n=notes().find(v=>v.id===k.slice(8))
   if(n)dialog(esc(n.title),`<p class="sub rs-gap">${esc(stamp(n.time))} · ${esc(n.kind)}</p><p class="configNote rs-wrap">${esc(n.note)}</p>`)
   return
  }
  if(k==='rsExport')return exportText()
  if(k.startsWith('rsStar')){
   const r=filtered()[Number(k.slice(6))]
   if(!r)return
   const key=recordKey(r)
   if(favorites.has(key))favorites.delete(key)
   else favorites.add(key)
   return refreshList()
  }
  if(k.startsWith('rsFilter')){filter=k.slice(8);position=0;return refreshList()}
  if(k.startsWith('rsFocus')||k==='rsPrev'||k==='rsNext'){
   position=k==='rsPrev'?position-1:k==='rsNext'?position+1:Number(k.slice(7))
   refreshList()
   if($('rs-focus').getBoundingClientRect().top < -100)$('rs-focus').scrollIntoView({block:'start'})
   return
  }
  if(k==='rsTimer')return timer()
  if(k==='rsWatch')return stopwatch()
  if(k==='rsAskField')return $('rs-question')?.focus()
  if(k==='rsQuickVoice')return consent('quick')
  if(k==='rsQuickSave')return recordDialog('备注',$('rs-quick').value)
  if(k==='rsSpeaker'){
   if(board?.silent)return toast('该工作台使用仅文字提示。')
   speaker=!speaker
   if(speaker)speak(guidance())
   else window.speechSynthesis?.cancel()
   const b=document.querySelector('[data-go="rsSpeaker"]')
   b.innerHTML=I('MessageCircleMore')+(speaker?'关闭播报':'语音播报')
   return
  }
  if(k==='rsVoice')return consent('ask')
  if(k.startsWith('rsListen'))return listen(k.slice(8))
  if(k==='rsInfo')return dialog('科研助手',`<p class="configNote">当前使用工作台步骤和本地记录回答问题。语音输入依赖浏览器，播报使用本地中文语音。不会自动拍照或确认读数。</p>`)
  if(k==='rsAsk'||k==='rsNextStep'||k==='rsLast'||k==='rsResult'){
   const input=$('rs-question')
   ask(({rsNextStep:'下一步',rsLast:'刚才',rsResult:'结果'})[k]||input.value)
   if(k==='rsAsk')input.value=''
   return
  }
  if(k==='rsPad')return pad()
  if(k==='rsClear')return $('rs-digits').value=''
  if(k.startsWith('rsDigit')){
   const d=$('rs-digits'),digit=k.slice(7)
   const v=digit==='退格'?d.value.slice(0,-1):d.value+digit
   if(/^\d{0,12}(\.\d{0,8})?$/.test(v))d.value=v
   return
  }
  if(k==='rsFill'){
   const el=$('lux-reading')
   el.value=$('rs-digits').value
   el.dispatchEvent(new Event('input',{bubbles:true}))
   return $('menu').close()
  }
 }
 function reset(){
  stopMic()
  if(speaker)window.speechSynthesis?.cancel()
  speaker=false
  position=0;filter='全部';search='';answer=''
 }
 function restore(k){
  const [view,owner]=k.split('/')
  select(owner||'0')
  if(['builder','voice'].includes(view))begin(view==='voice'?project:5)
  return view
 }
 function mounted(){
  if(page==='replay')centerFrame()
  drawTimer()
  drawWatch()
  if(!['pro','simple','touch'].includes(page)){
   stopMic()
   return
  }
  if(mic&&$('rs-mic'))$('rs-mic').innerHTML=I('Mic')+'停止聆听'
 }
 document.addEventListener('input',e=>{
  if(e.target.id==='rs-search'){search=e.target.value;position=0;refreshList()}
  if(e.target.id==='rs-prompt')draft=e.target.value
 })
 document.addEventListener('keydown',e=>{
  if(e.target.id==='rs-home'&&e.key==='Enter'&&!e.isComposing)action('rsHome')
  if(e.target.id==='rs-question'&&e.key==='Enter'&&!e.isComposing)action('rsAsk')
 })
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){stopMic();if(speaker)window.speechSynthesis?.cancel()}
 })
 window.addEventListener('pagehide',stopMic)
 return {recent,design,begin,desk,assistant,quick,browser,report,action,select,reset,mounted,restore,id,saved,stopMic,recordDialog,local:()=>!!board,
  updated:()=>{answer='';if(optical()&&['pro','simple','touch'].includes(page))speak(guidance())}}

})();
const order=[0,9,1,2,3,4,5,6,7,8,10,11,12];
function render(){
 if($('menu').open)$('menu').close();
 if(page==='home' && studio.active())return studio.render();
 const content={home,builder:research.design,replay:research.browser,archive:research.browser,analysis:research.report,parallel,objects,review,library,case:proofPage};
 const work={pro:professional,simple,touch};
 let html
 if(!work[page])html=content[page]()
 else if(research.local())html=research.desk()
 else html=workHead()+(project?optics.monitor():'')+work[page]()+ (project?research.assistant():'')
 frame(html)
 research.mounted()
 if(page==='pro')optics.bindDial()
 document.title='LabReplay · '+screens.find(x=>x[0]===page)[1];
 const num=$('app').querySelector('.pageno span');num.innerText=String(order.indexOf(screens.findIndex(s=>s[0]===page))+1).padStart(2,'0')+' / '+screens.length
}
function route(p){
 if(p==='aiSettings'||p==='aiTalk')return labAI.open(p==='aiTalk'?'ask':'settings')
 if(!p){return toast('界面预览 · 此操作暂未接入')}
 if(p.startsWith('ui:'))return studio.action(p.slice(3));
 if(p.startsWith('lux'))return optics.route(p);
 if(p==='rsDesign')p='builder';
 else if(p.startsWith('rs')||['builder','voice','voiceCheck','voiceApply','choose'].includes(p))return research.action(p);
 if(p==='tiles'||p==='rows'){
  tileView=p==='tiles';
  document.querySelector('.project-grid').classList.toggle('linear',!tileView);
  document.querySelectorAll('.layout-toggle button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.go===p));
  return
 }
 if(p==='opticalReplay'){research.select('0');p='replay'}
 if(p==='close')return $('menu').close();
 if(p==='menu')return dialog('全部页面','<div class="navPages">'+order.map((ix,i)=>{
 const [id,name,icon,caption]=screens[ix];return B('<span class="flex">'+I(icon,22)+String(i+1).padStart(2,'0')+'</span><b>'+name+'</b><span class="sub">'+caption+'</span>','',page===id?'selected':'',id)
 }).join('')+'</div><p class="muted">左右方向键翻页。光学实验使用独立演示批次，' + (window.labDemo?'本标签页独立保存记录。':'点击松果拍照才会采集。') + '电化学案例使用脱敏材料，其余为界面示例。</p>',800);
 if(p.startsWith('src'))return source(p);
 if(p==='history')return dialog('实验记录 · 示意',recentNotes().replace(link('全部记录','history'),''));
 if(p==='plan')return dialog('方案与流程 · 示意','<div class="configNote">'+tasks[project].hint+'</div>'+guide());
 if(p==='ask')return dialog('问记录 · 示意','<div class="configNote">刚才记录了什么？</div><div class="insight">'+tasks[project].recent[0]+'</div>');
 if(p==='field')return dialog(tasks[project].main+' · 表单预览','<div class="stack" style="margin-top:18px">'+tasks[project].fields.map((v,i)=>'<div class="display"><b>'+v+'</b><span class="muted">'+[['60°','— lx','第 3 次'],['B-02','— MPa','B 组'],['第 36 轮','— %','V3']][project][i]+'</span></div>').join('')+'<span class="muted">此处仅展示自定义字段的布局。</span></div>');
 if(p.startsWith('detail')){
 const info={detail8:['生态调查','城市公园鸟类观察','位置 / 观察时段 / 照片 / 数量'],detail7:['人机交互','交互界面可用性测试','匿名编号 / 任务类型 / 任务时长 / 遇到的问题'],detail6:['有机化学','有机样品分离与表征','样品来源 / 编号 / 表征图谱 / 关联记录'],detail5:['电子工程','装置调试','装置版本 / 接线照片 / 调整位置 / 现象']}[p];
 return dialog(info[1],'<div class="configNote">'+info[0]+' · 记录字段示意</div><div class="flex wrap">'+info[2].split(' / ').map(s=>'<span class="tag">'+s+'</span>').join('')+'</div>')
 }
 if(['prev','next'].includes(p)){const j=order.indexOf(screens.findIndex(s=>s[0]===page));p=screens[order[(j+(p==='prev'?order.length-1:1))%order.length]][0]}
 let move=false;
 if(/^p[012]$/.test(p)){research.select(p[1]);p='pro'}
 if(/^work[012]$/.test(p)){research.select(p.at(-1));p=page}
 if(/^build[012]$/.test(p)){research.begin(+p.at(-1));p='builder'}
 if(['objects','case'].includes(p)&&research.local())research.select('0')
 if(p==='review'&&research.local())p='analysis'

 if(p.startsWith('obj')&&p!=='objects')sample=+p.at(-1);
 else if(p.startsWith('seg'))segment=+p.at(-1);
 else if(['guide','quiet'].includes(p))mode=p;
 else if(screens.some(r=>r[0]===p)){
 move=page!==p;
 if(move||['replay','archive'].includes(p))research.reset();
 if(p==='touch'&&!['simple','pro'].includes(page))mode=research.local()?'guide':'quiet';
 if(['pro','simple'].includes(p)&&!['simple','touch','pro'].includes(page))mode='guide';
 page=p;
 if(!studio.active()&&location.hash!=='#live'&&location.hash!=='#ai'){
  const scoped=['touch','pro','simple','replay','archive','analysis'].includes(page)
  const target=page+(scoped&&research.id()!=='0'?'/'+research.id():'')
  const hash=target==='home'?'':'#'+target;
  if(hash!==location.hash)history.replaceState(null,'',location.pathname+location.search+hash)
 }
 }else return toast('静态示意 · 此操作暂未接入');
 render();if(move)window.scrollTo(0,0)
}
document.addEventListener('click',e=>{const hit=e.target.closest('button,[data-go]');if(hit){route(hit.dataset.go);return}if(e.target===$('menu')&&e.target.matches('dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)e.target.close()}});
window.addEventListener('keydown',e=>{if($('app').classList.contains('studio-shell')||e.target.matches('input,textarea')||$('menu').open||e.altKey||e.metaKey||e.ctrlKey)return;if(e.key==='ArrowRight')route('next');if(e.key==='ArrowLeft')route('prev')});

/*  ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

—-

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */

// UI 演示只保存当前页面的选择，不向光学批次提交数据。
const studio = (function(symbols){
 const img='sample-meter.png', park='sample-bird.png'
 const modes={}
 Object.assign(symbols,{
Speaker:'<path d="M11 5 6 9H3v6h3l5 4zM15 9q3 3 0 6M18 5q7 7 0 14"/>',
Headset:'<path d="M3 15v-3a9 9 0 0 1 18 0v3m-4 5h-3"/><rect x="3" y="12" width="4" height="7" rx="1.5"/><rect x="17" y="12" width="4" height="7" rx="1.5"/><path d="M20 19q0 2-2 2h-4"/>',
Pulse:'<path d="M2 12h5l3-9 4 18 3-9h5"/>',
Video:'<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 5-3.5a.6.6 0 0 1 1 .5v10a.6.6 0 0 1-1 .5L16 14Z"/>',
Pause:'<g fill="currentColor" stroke="none"><rect x="5" y="4" width="5" height="16" rx="1.4"/><rect x="14" y="4" width="5" height="16" rx="1.4"/></g>',
Play:'<path d="M6 4.5q0-1.3 1-.8l13 7.5q1 .8 0 1.6L7 20.3q-1 .5-1-.8Z" fill="currentColor" stroke="none"/>',
Stop:'<rect fill="currentColor" stroke="none" x="5" y="5" width="14" height="14" rx="3"/>',
Alert:'<path d="M10.2 4.6a2.1 2.1 0 0 1 3.6 0L22 19a1.65 1.65 0 0 1-1.5 2.4h-17A1.65 1.65 0 0 1 2 19ZM12 10v4m0 3.5h.01"/>',
CircleAlert:'<circle cx="12" cy="12" r="9.6"/><path d="M12 7v6m0 4h.01" stroke-width="2.2"/>',
Key:'<rect x="2" y="5" width="20" height="14" rx="2.5"/><path d="M6 9h.01m3.99 0h.01m3.99 0h.01m3.99 0h.01M6 12h.01m3.99 0h.01m3.99 0h.01m3.99 0h.01M8 15.3h8"/>',
Bell:'<path d="M3.7 15.6C6.5 13.2 3 3 12 3s5.5 10.2 8.3 12.6a1.4 1.4 0 0 1-1 2.4H4.7a1.4 1.4 0 0 1-1-2.4M10 21a3 3 0 0 0 4 0M12 2v1"/>',
Cloud:'<path d="M7 18H6a4.8 4.8 0 1 1 0-9.6 6.6 6.6 0 0 1 12.7 1.3A4.2 4.2 0 0 1 18 18h-1M9 14l2 2 4-4"/>',
Signal:'<path d="M4 19v-2m5 2v-6m5 6V9m5 10V5" stroke-width="2.5"/>',
Expand:'<path d="M9 3H3v6M15 3h6v6M3 15v6h6m6 0h6v-6"/>',
Flag:'<path d="M5 22V4c5-5 9 3 15-1v11c-6 4-10-4-15 1"/>',
ArrowUp:'<path d="M12 20V4m-7 7 7-7 7 7" stroke-width="2.3"/>',
Timeline:'<circle cx="12" cy="12" r="9.3"/><path d="m10 8 6 4-6 4Z" fill="currentColor"/>',
Folder:'<path d="M2.5 7V5.8a2 2 0 0 1 2-2h5l2.8 3H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7Z"/>',
Dashboard:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
Chart:'<path d="M3 3v17h18M7 15l5-6 4 3 5-7"/>',
More:'<path d="M5 12h.01m6.99 0h.01M19 12h.01" stroke-width="3.4"/>',
Zoom:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
Download:'<path d="M12 3v12m-4.5-4.5L12 15l4.5-4.5M4 16v4h16v-4"/>',
Edit:'<path d="M4 15 16 3a1.65 1.65 0 0 1 2.4 0L21 5.6a1.65 1.65 0 0 1 0 2.4L9 20l-6 1Zm10-10 5 5"/>',
ArrowBoth:'<path d="M4 8h16l-4-4M20 16H4l4 4"/>',
Back:'<path d="M3 4v16M20 5 9 12l11 7Z" fill="currentColor"/>',
Next:'<path d="M21 4v16M4 5l11 7-11 7Z" fill="currentColor"/>',
Equal:'<path d="M3 10v4m4.5-8v12M12 3v18m4.5-15v12M21 10v4" stroke-width="2.4"/>',
Eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
Brief:'<rect x="4" y="5" width="16" height="16" rx="2"/><rect x="8" y="2" width="8" height="5" rx="1" fill="white"/><path d="m8 14 3 3 5-6"/>',
Settings:'<path d="M3 7h5m4 0h9M3 17h9m4 0h5"/><circle cx="10" cy="7" r="2.5"/><circle cx="14" cy="17" r="2.5"/>',
Bulb:'<path d="M9 18h6m-5 3h4M9 15C9 13 5 12 5 9a7 7 0 0 1 14 0c0 3-4 4-4 6Z"/>',
Audio:'<path d="M4 16V9m4 10V6m4 16V2m4 15V8m4 6v-4"/>'
})
const icon=(n,s=19,w=1.8)=>`<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${symbols[n] || (()=>{throw Error('missing '+n)})()}</svg>`
const rep=series
const header=k=>`<header><div class="brand row">${mark}LabReplay</div>
<nav>${['科研总览','实时工作台','研究回放','分析报告','科研档案'].map((title,i)=>`<div class="${i===k?'selected':''}">${icon(['Dashboard','PanelsTopLeft','Timeline','Chart','Folder'][i],19)}${title}</div>`).join('')}</nav>
<div class="grow"></div><div class="sync row">${icon("Cloud",19)}演示 · 原工作台</div><div class="line"></div><div class="bell row">${icon('Bell',21)}</div><div class="avatar">林</div>${icon("ChevronDown",16)}</header>`
const button=(label,i,cl='')=>`<div class="btn ${cl}">${i?icon(i,18):''}${label}</div>`
const inline=(label,i='ArrowUpRight')=>`<div class="sm row link">${label}${icon(i,15)}</div>`
const tag=(label,cls='')=>`<span class="tag ${cls}">${label}</span>`
const pillTabs=(a,k)=>`<div class="segs">${a.map((s,i)=>`<span class="${i===k?'on':''}">${s}</span>`).join('')}</div>`
const sceneName='偏振片透射照度测量'
const viewTitle=(label,actions,cls='')=>`<div class="projectbar row ${cls}"><h1>${label}</h1><div class="grow"></div>${actions}</div>`
const opticTitle=(actions,after='')=>viewTitle(`${sceneName} ${icon('ChevronDown',19)}<span class="batch">OP-025</span>${after}`,actions)
const orb=(sz=42)=>`<div class="orb" style="width:${sz}px;height:${sz}px"><svg width="100%" height="100%" viewBox="0 0 60 60"><defs><radialGradient id="orbcolor" cx="30%" cy="20%" r="86%"><stop stop-color="#acffce"/><stop offset=".47" stop-color="#3bd6b0"/><stop offset="1" stop-color="#00858b"/></radialGradient></defs><circle cx="30" cy="30" r="27" fill="url(#orbcolor)"/>${rep(17,i=>`<ellipse cx="30" cy="30" rx="${11+i*.9}" ry="${26-i*.02}" transform="rotate(${i*6+15} 30 30)" fill="none" stroke="white" stroke-width=".8" stroke-opacity="${.08+i*.018}"/>`)}<path d="M14 30v2m6-9v14m7-19v24m7-20v15m7-12v10m6-6v2" fill="none" stroke="white" stroke-width="3.6" stroke-linecap="round"/></svg></div>`
const waveform=(w,h,color='#009e85',step=4)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${rep(Math.floor(w/step),i=>{
 const t=i*step/w
 const ht=Math.max(1.8,h*(.1+.86*(.5+.5*Math.sin(-.7+t*23)))*(Math.sin(.12+2.9*t)*.77+.18)*(.28+.72*Math.abs(Math.sin(i*.45+1.35)*.7+Math.cos(i*1.36)*.34)))
 return `<rect x="${i*step}" y="${(h-ht)/2}" width="${step*.56}" height="${ht}" rx="${step*.28}" fill="${color}" opacity="${.48+.51*Math.sin(Math.PI*t)}"/>`
})}</svg>`
const nums=(x)=>x.toString().padStart(2,'0')
const gridProgress=(pct,n=21)=>`<div class="bar">${rep(n,i=>`<i style="background:${i<pct?'#059781':i===pct?'#8bdbca':'#e0e9e9'}"></i>`)}</div>`
const flowChart=(w=880,h=170,pass=false,style='live')=>{
 const ml=44,mr=26,mt=17,mb=31,pw=w-ml-mr,ph=h-mt-mb
 const x=i=>ml+i*pw/6, y=v=>mt+(800-v)/800*ph
 const data=[792,741,601,399,pass?203:202]
 const old=[788,731,594,395,196,54,6]
 const poly=arr=>arr.map((v,i)=>(i?'L':'M')+x(i)+' '+y(v)).join(' ')
 const txt=(xx,yy,t,anchor='middle',col='#718589',size=13.5,weight=450)=>`<text x="${xx}" y="${yy}" text-anchor="${anchor}" fill="${col}" font-size="${size}" font-weight="${weight}">${t}</text>`
 return `<svg class="plot" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><linearGradient id="shade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#0bb48d" stop-opacity=".18"/><stop offset="1" stop-color="#0bb48d" stop-opacity=".012"/></linearGradient></defs>
 ${rep(5,i=>`<path d="M${ml} ${y(i*200)}h${pw}" stroke="#dbe6e6" ${i?'stroke-dasharray="4 4"':''}/>${txt(ml-13,y(i*200)+5,i*200,'end')}`)}
 ${rep(7,i=>txt(x(i),h-6,i*15+'°','middle',i===4?'#008571':'#647a81',14,i===4?650:450))}
 <path d="${poly(data)} L${x(4)} ${y(0)}H${ml}Z" fill="url(#shade)"/>
 <path d="${poly(old)}" fill="none" stroke="#91a6b9" stroke-linejoin="round" stroke-width="2.2" stroke-dasharray="6 6"/>
 ${old.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3.6" stroke="#91a6b9" stroke-width="2" fill="white"/>`).join('')}
 <path d="${poly(data)}" stroke="#008d78" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" fill="none"/>
 <path d="M${x(4)} ${y(data[4])}V${y(0)}" stroke="#00ac88" stroke-dasharray="4 3"/>
 ${data.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="4.4" stroke="#008c77" stroke-width="2.4" fill="white"/>`).join('')}
 <g transform="translate(${x(4)} ${y(data[4])})"><circle r="11" fill="#00987a" opacity=".15"/><circle r="6.7" fill="#008b76" stroke="white" stroke-width="2.3"/>
 <rect x="-37" y="-51" width="74" height="30" rx="7" fill="#103f3c"/><path d="M-6-22 0-16 6-22" fill="#103f3c"/>${txt(0,-30,data[4]+' lx','middle','#fff',15,600)}</g></svg>`
}
const legend=()=>`<div class="row legend"><i></i>本轮均值<i></i>上轮均值</div>`
const evidenceBox=(text,sub="")=>`<div class="ocrFrame"><i></i><i></i><i></i><i></i><b>${icon("ScanLine",16)}${text}</b></div>${sub?`<div class="pointer"><i></i><em></em><b>${sub}</b></div>`:''}`
const scene=(content,css='')=>`<div class="scene ${css}"><img class="feed" src="${img}"><div class="vignette"></div>${content}</div>`

const actionsLive=()=>pillTabs(['专业','简易','触屏'],0)+`<div class="line"></div><div class="timer row"><i></i>00:18:42</div>`+button('暂停','Pause')+button('结束记录','Stop','end')
const feedLive=()=>scene(`
 <div class="sceneTop row">
 <div class="lens row"><span class="dot"></span>松果 CAM 01 ${icon("ChevronDown",16)}</div><div class="grow"></div>
 <div class="lens row">${icon('ScanLine',17)} 识别标注 <span class="tgl"></span></div><div class="lens iconOnly">${icon("Expand")}</div></div>
 ${evidenceBox('205 lx','偏振片')}
 <div class="sceneBottom row"><div class="row observing">${icon('Eye',19)}<b>AI 观察</b><i></i>正在调节偏振片，仪表读数已更新</div><div class="grow"></div>
 <div class="lens row">${icon('Camera',18)}保存画面</div><div class="lens iconOnly">${icon("Flag",18)}</div></div>`)
const compareNums=(mode='live')=>`<div class="compareNums">
 <div><span>${icon('Mic',16)}语音录入</span><strong>250 <small>lx</small></strong></div>
 <div class="vs">≠</div>
 <div><span>${icon('ScanLine',16)}画面识别</span><strong>205 <small>lx</small></strong></div>
 </div>`
const assistantLive=()=>`<section class="card aiBox">
 <div class="aiHead row">${orb(43)}<h2>AI 科研助手</h2><div class="grow"></div><div class="row aideMode">智能辅助 ${icon("ChevronDown",16)}</div><div class="aiSpeaker">${icon('Speaker',20)}</div></div>
 <div class="flowStep"><div class="row"><h3>60° 下的第 3 次测量</h3><div class="grow"></div><span class="sm muted">已确认 <b>14</b> / 21 次</span></div>${gridProgress(14)}</div>
 <div class="warning">
 <div class="row"><div class="warnTitle row">${icon('Alert',19,2)}读数不一致</div><div class="grow"></div><div class="row small">查看原图 ${icon('ArrowUpRight',15)}</div></div>
 ${compareNums()}<div class="warnText">两者相差 <b>45 lx</b>，确认前不计入本组均值。</div>
 </div>
 <div class="assistBtns row">${button('确认读数','Check','primary')}${button('手动修正','Edit')}</div>
 <div class="listen">
 <div class="row speakRow"><div class="mic">${icon('Mic',22,2)}</div><strong>正在聆听</strong>${waveform(248,45)}<div class="grow"></div><div class="keyboard">${icon('Key',22)}</div></div>
 <div class="speakTip">可以说“按仪表记 205”，或问“下一步做什么？”</div></div></section>`
const chartLive=()=>`<section class="card curvePanel"><div class="row cardHead"><h2>照度曲线</h2><span class="unit">lx</span><div class="grow"></div>${legend()}<div class="line mini"></div>${icon('Maximize2',17)}</div>${flowChart(908,175)}</section>`
const eventData=[
 ['14:32:08','Alert','两路读数不一致','待核对','amber'],
 ['14:31:42','CircleCheck','第 2 次测量','203 lx','teal'],
 ['14:30:56','CircleCheck','第 1 次测量','201 lx','teal'],
 ['14:30:28','Orbit','进入第 5 组','60°','slate']
]
const activityLive=()=>`<section class="card eventPanel"><div class="row cardHead"><h2>过程记录</h2><div class="grow"></div>${inline('全部记录','ChevronRight')}</div>
 <div class="eventList">${eventData.map(([t,ic,what,value,cls])=>`<div class="event row ${cls}"><time>${t}</time><div class="eventI">${icon(ic,15,2)}</div><span>${what}</span><div class="grow"></div>${cls==='amber'?tag(value,'amber'):'<strong>'+value+'</strong>'}${icon('ChevronRight',15)}</div>`).join('')}</div></section>`
modes['01-live']=()=>`${header(1)}<main>${opticTitle(actionsLive())}<div class="liveGrid">${feedLive()}${assistantLive()}${chartLive()}${activityLive()}</div></main>`

function meshArt(){
 const cos=Math.cos,sin=Math.sin,pi=Math.PI
 const point=(u,v)=>{
  const t=2*pi*u
  const a=2*pi*v
  const twist=a+t*1.35, r=58+21*cos(3*t+.4)
  const x=(181+r*cos(twist))*cos(t)
  const y=(181+r*cos(twist))*sin(t)
  const z=r*sin(twist)+59*sin(2*t-.5)
  return [(427+x*1.12+y*.32).toFixed(1),(136-y*.48-z*.83+x*.14).toFixed(1)]
 }
 const period=v=>rep(275,i=>(i?'L':'M')+point(i/275,v).join(' '))
 const frame=u=>rep(90,i=>(i?'L':'M')+point(u,i/89).join(' '))
 return `<svg class="mesh" viewBox="0 0 800 300"><defs>
 <linearGradient id="meshC" x1=".15" y1="0" x2=".98" y2=".3"><stop stop-color="#1bbba1" stop-opacity=".4"/><stop offset=".28" stop-color="#40e2bb"/><stop offset=".51" stop-color="#b7f9cb"/><stop offset=".68" stop-color="#72f2eb"/><stop offset=".87" stop-color="#35c2dc"/><stop offset="1" stop-color="#63caff" stop-opacity=".7"/></linearGradient>
 <linearGradient id="meshD"><stop stop-color="#24b99a" stop-opacity="0"/><stop offset=".4" stop-color="#36b9af" stop-opacity=".65"/><stop offset="1" stop-color="#63caba" stop-opacity=".9"/></linearGradient>
 <pattern id="dots" x="0" y="0" width="23" height="23" patternUnits="userSpaceOnUse"><circle cx="3" cy="2" r=".85" fill="#a1dcdc" opacity=".25"/></pattern></defs>
 <rect width="800" height="300" fill="url(#dots)"/>
 <g stroke="#a2f2e2" fill="none" opacity=".3" stroke-width=".72"><path d="M100 246 704 44M248 0 661 300M426 0V300M54 145H800" stroke-dasharray="4 6"/><ellipse cx="428" cy="144" rx="354" ry="122" transform="rotate(-12 430 145)"/><circle cx="434" cy="152" r="202"/><circle cx="434" cy="152" r="278" stroke-dasharray="2 8"/></g>
 <g fill="none" stroke="url(#meshC)" stroke-width="1.05" opacity=".76">${rep(64,i=>`<path d="${period(i/64)}"/>`)}</g>
 <g fill="none" stroke="#aaf3f1" opacity=".31" stroke-width=".55">${rep(66,i=>`<path d="${frame(i/66)}"/>`)}</g>
 ${[[117,145],[426,71],[733,155],[585,246],[254,198],[620,72]].map(([x,y],i)=>`<g transform="translate(${x} ${y})" stroke="${i===3?'#ffd489':'#baffa9'}"><circle r="3.5" fill="${i===3?'#ffd489':'#aeffe4'}" stroke="none"/><circle r="8" fill="none" opacity=".4"/></g>`).join('')}
 </svg>`
}
const projectsInfo=[
 {ic:'Orbit',kind:'物理光学',title:sceneName,extra:'60° · 第 3 次读数待核对',num:'14',out:'/ 21 次测量',c:'#008976',t:'#e0f5ee',state:'记录中',button:'继续记录'},
 {ic:'Trees',kind:'野外调查',title:'城市公园鸟类行为观察',extra:'下次观察在明天 07:00',num:'36',out:'条观察记录',c:'#b57a35',t:'#fbefdb',state:'待继续',button:'查看观察点'},
 {ic:'Network',kind:'机器学习',title:'图像分类模型训练',extra:'验证集准确率 91.2%',num:'42',out:'/ 50 轮训练',c:'#5968bb',t:'#eceefe',state:'运行中',button:'查看训练'}]
function miniGraph(p,i){
 const defs=`<defs><linearGradient id="mc${i}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.c}" stop-opacity=".19"/><stop offset="1" stop-color="${p.c}" stop-opacity=".01"/></linearGradient></defs>`
 const mv=i===0?[6,10,19,34,48]:Array.from({length:47},(_,ii)=>55-45*(1-Math.exp(-ii/14))-Math.sin(.85*ii)*2.1-Math.sin(3*ii)*3.1-Math.cos(2.41*ii)*2.5)
 const pts=mv.map((v,j)=>[4+j*161/(mv.length-1),v])
 return `<svg class="miniPlot" width="170" height="64" viewBox="0 0 170 64">${defs}
 ${i===1?[8,15,13,22,39,29,12,14,32,48,29,18,26,41,18,10,17,29,42,50,32].map((v,j)=>`<rect x="${4+j*7.8}" y="${57-v}" width="4.5" height="${v}" fill="${p.c}" rx="2.25" opacity="${.3+v/85}"/>`).join(''):`<path d="M${pts.join(' L')}V61H4Z" fill="url(#mc${i})"/><polyline points="${pts.join(' ')}" fill="none" stroke="${p.c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>${i===0?pts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#fff" stroke="${p.c}" stroke-width="2"/>`).join(''):''}`}</svg>`
}
const spaceCard=(p,i)=>`<div class="card rCard" style="--ci:${p.c};--ti:${p.t}">
 <div class="row"><div class="tintIcon">${icon(p.ic,21)}</div><span class="sm pKind">${p.kind}</span><div class="grow"></div><div class="row pState"><i></i>${p.state}</div></div>
 <h2>${p.title}</h2><div class="row pValues"><strong>${p.num}</strong><span>${p.out}</span><div class="grow"></div>${miniGraph(p,i)}</div>
 <div class="row pFoot">${icon(['Camera','Clock','Pulse'][i],16)}${p.extra}<div class="grow"></div>${inline(p.button,'ArrowRight')}</div></div>`
const docs=[['FileText','铝合金试件拉伸对照','分析报告','材料科学','今天 11:26'],['Timeline','移动端任务可用性测试','研究回放','人机交互','昨天 16:48'],['NotebookText','宋代方志中的港口地名','研究笔记','数字人文','12 月 16 日']]
const homeDocs=()=>`<div class="card homeDocs"><div class="row"><h2>最近访问</h2><div class="grow"></div>${inline('进入档案','ChevronRight')}</div>
  ${docs.map(([ic,t,k,area,date],i)=>`<div class="docRow"><div class="row"><div class="docIcon d${i}">${icon(ic,19)}</div><b>${t}</b></div><span>${area}</span><span>${k}</span><span>${date}</span>${icon('More',18)}</div>`).join('')}</div>`
const homeTemplates=()=>`<div class="card homeTemplates"><div class="row"><h2>从模板开始</h2><div class="grow"></div>${inline('全部模板','ChevronRight')}</div><div class="tmplGrid">
 ${[['Ruler','重复测量'],['GitCompareArrows','多组对照'],['Trees','长期观察'],['Boxes','对象追踪'],['Cpu','计算仿真'],['NotebookPen','自由探索']].map(([ic,t])=>`<div class="itemTemp row">${icon(ic,20)}${t}${icon("ChevronRight",15)}</div>`).join('')}</div></div>`

const playPhoto=()=>scene(`<div class="sceneTop row"><div class="lens row">${icon("Camera",17)}松果 CAM 01</div><div class="lens row"><span class="oaTime">14:32:08</span></div><div class="grow"></div><div class="lens row">${icon('Zoom',18)}查看原图</div></div>
${evidenceBox('画面 · 205 lx')}
<div class="player"><div class="playBar"><i></i></div><div class="row">${icon("Play",24)}${icon("Speaker",21)}<strong>01:48 <em>/ 02:00</em></strong><div class="grow"></div><span>1.0×</span>${icon('Settings',20)}${icon('Expand',20)}</div></div>`,'historyScene')
function tracks(){
 const args=[{name:"测量事件",i:"Bookmark"},{name:"语音",i:"Mic"},{name:"视觉",i:"Eye"}]
 const clip=(x,n,t,cl='')=>`<div class="trackClip ${cl}" style="left:${x}%;width:${n}%">${t}</div>`
 const sound=(x,n)=>`<div style="position:absolute;left:${x}%">${waveform(n,29,'#588cbc',3)}</div>`
 const tags=clip(6.67,14,'进入 60°','sl')+clip(30,12,'201 lx')+clip(68.33,12,'203 lx')+clip(90,10,'分歧','or')
 const speech=sound(3,83)+sound(24,80)+sound(60,92)+sound(84,60)+sound(94,40)
 const scans=clip(3,18,'调节偏振片','sc')+clip(28,14,'第 1 次','sc')+clip(66.5,14,'第 2 次','sc')+clip(88,12,'第 3 次','sc')
 return `<section class="card trackCard"><div class="row cardHead"><h2>同步回放</h2><span class="tRange">14:30:20 – 14:32:20</span><div class="grow"></div><div class="row trTools">${icon('ChevronLeft',16)}上一事件<div class="line mini"></div>下一事件 ${icon('ChevronRight',16)}</div></div>
 <div class="tracks">
 <div class="axisText">${rep(7,i=>`<span style="left:${i/6*100}%">${nums(Math.floor(i/3))}:${nums(i%3*20)}</span>`)}</div>
 <div class="ticks"></div>
 ${args.map((q,i)=>`<div class="tr"><div class="row trName">${icon(q.i,16)}${q.name}</div><div class="trBack trB${i}">${[tags,speech,scans][i]}</div></div>`).join('')}
 <div class="scrub"><b>01:48</b></div></div></section>`
}
function recEntry(time,title,iconame,value,caption=''){
 return `<div class="timelineEntry"><div class="evsign">${icon(iconame,17)}</div><div class="evinfo"><div class="row"><time>${time}</time><strong>${title}</strong><div class="grow"></div><b>${value}</b></div>${caption?`<div class="footNote">${caption}</div>`:''}</div></div>`
}
function details(){
 return `<section class="card replaySide">
 <div class="row cardHead"><h2>事件时间线</h2><div class="grow"></div><div class="row sm muted">${icon('ListFilter',17)}全部事件 ${icon('ChevronDown',15)}</div></div>
 <div class="row stepH"><b>第 5 组　60°</b><div class="grow"></div><span>3 次测量已确认</span></div>
 <div class="eventChain">
 ${recEntry('14:30:28','进入第 5 组','Orbit','60°')}
 ${recEntry('14:30:56','第 1 次测量','CircleCheck','201 lx')}
 ${recEntry('14:31:42','第 2 次测量','CircleCheck','203 lx')}
 <div class="timelineEntry caseSpan"><div class="evsign">${icon('Alert',17)}</div>
 <div class="caseBox"><div class="row"><time>14:32:08</time><b>发现读数分歧</b><div class="grow"></div>${tag('已复核')}</div>
 <div class="twoSources">
 <section><div class="row sourceHead">${icon('Mic',16)}语音录入<strong>250 lx</strong></div>
 <div class="recordSound"><div class="playAudio">${icon('Play',16)}</div>${waveform(104,38,'#508c88',3)}<span>3″</span></div>
 </section>
 <section><div class="row sourceHead">${icon('ScanLine',16)}画面识别<strong>205 lx</strong></div>
 <div class="crop"><img src="${img}"></div></section></div>
 <div class="row caseExplain">${icon('Info',16)}相差 45 lx，复核前未计入均值。</div>
 </div></div>
 ${recEntry('14:32:16','研究者语音确认','Mic','205 lx','“按仪表记 205，我刚才说反了。”')}
 ${recEntry('14:32:17','更新本组均值','Chart','203 lx','已计入 201、203、205 lx 三次读数。')}
 </div>
 <div class="askRecord row">${orb(32)}<span>问 AI 这段记录里的细节…</span><div class="grow"></div>${icon('Mic',20)}</div></section>`
}
modes['03-replay']=()=>`${header(2)}<main>${opticTitle('<div class="row runPick">'+icon('Clock',17)+'12 月 19 日 · 第 5 组'+icon('ChevronDown',16)+'</div><div class="line"></div>'+button('导出片段','Download')+button('查看报告'+icon('ArrowRight',17),'','primary'))}
<div class="liveGrid playback">${playPhoto()}${details()}${tracks()}</div></main>`

const resultsTbl=()=>`<div class="measureTable">
<div class="headCells">${['角度','上轮均值','本轮均值','与上轮之差','本轮记录','来源'].map(t=>`<span>${t}</span>`).join('')}</div>
${[792,741,601,399,203].map((v,i)=>{const prev=[788,731,594,395,196][i];return `<div class="tableRow ${i===4?'selectedRow':''}"><b>${i*15}°</b><span>${prev} lx</span><strong>${v} lx</strong><span>+${v-prev} lx</span><span>${i===4?'3 次读数':'仅有均值'}</span>${i===4?inline('回放','Timeline'):inline('原表','FileSpreadsheet')}</div>`}).join('')}
</div>`
const reportDoc=()=>`<article class="card reportDoc">
 <div class="rptTop row"><span class="row">${icon('FileText',17)}阶段报告</span><i></i><span class="rptNum">OP-025</span><div class="grow"></div>2026 年 12 月 19 日</div>
 <h1>${sceneName}</h1>
 <div class="row rptSubtitle">物理光学<i></i>已记录 5 组角度<i></i>测量进度 15 / 21 次</div>
 <div class="rptChart"><div class="row"><h3>不同角度的透射照度</h3><span class="muted sm">lx</span><div class="grow"></div>${legend()}</div>
 ${flowChart(890,183,true)}
 </div>
 <div class="row rt"><h3>测量结果</h3><div class="grow"></div>${inline('导出表格','Download')}</div>
 ${resultsTbl()}
 <div class="rptNote row">${icon('Info',16)}前四组沿用已导入的均值。75° 和 90° 暂无本轮读数，图中仅显示上轮数据。</div>
 </article>`
const reportRight=()=>`<div class="insightStack">
 <div class="card analysisMain">
 <div class="aiHead row">${orb(40)}<h2>AI 科研分析</h2><div class="grow"></div><span class="row muted sm">${icon('RefreshCw',15)}重新分析</span></div>
 <div class="takeaway"><div class="row factBadge">${icon('Chart',18)}本轮变化 · 0° 至 60°</div>
 <div class="row changeFigures">792 <small>lx</small>${icon('ArrowRight',23)}203 <small>lx</small><div class="grow"></div><span>下降 74.4%</span></div></div>
 <h3 class="row think">${icon('Bulb',19)}还有哪些可能的解释？</h3>
 <p>60° 的均值比上轮高 7 lx。光源亮度变化和角度偏移都可能影响读数，现有记录无法区分这两种影响。</p>
 <div class="row references">${tag(icon("FileSpreadsheet",15)+'本轮数据','grey')}${tag(icon('GitCompareArrows',15)+'上轮记录','grey')}</div>
 </div>
 <div class="card reviewed">
 <div class="row cardHead"><h2>读数复核</h2><div class="grow"></div>${tag('已确认')}</div>
 <div class="row revMain"><div class="crop"><img src="${img}"></div><div><b>60° · 第 3 次测量</b><p>语音 250 lx　→　确认 205 lx</p></div></div>
 <div class="row reviewBottom"><span>确认依据　仪表原图与本人复述</span><div class="grow"></div>${inline('回看原始记录','ChevronRight')}</div>
 </div>
 <div class="card nextStep">
 <div class="row cardHead"><h2>下一步</h2><div class="grow"></div>${inline('添加到计划','Plus')}</div>
 <div class="task row"><i></i><span>补齐 75° 和 90° 两组读数，每组测量 3 次。</span></div>
 <div class="task row"><i></i><span>复测 60° 时，记录光源状态与角度刻度。</span></div>
 ${button('返回实时工作台'+icon('ArrowRight',18),'','soft')}</div></div>`
modes['04-analysis']=()=>`${header(3)}<main>${viewTitle('分析报告'+tag('草稿','grey'),pillTabs(['报告预览','数据对照','证据索引'],0)+'<div class="line"></div>'+button('编辑报告','Edit')+button('导出报告'+icon('ChevronDown',15),'Download','primary'))}
 <div class="reportLayout">${reportDoc()}${reportRight()}</div></main>`

function voiceRibbon(){
 return `<svg viewBox="0 0 245 67" width="245" height="67" class="ribbon"><defs><linearGradient id="tune"><stop stop-color="#61baf0"/><stop offset=".33" stop-color="#68e2c5"/><stop offset=".7" stop-color="#9af8ba"/><stop offset="1" stop-color="#6ed4e8"/></linearGradient></defs>${rep(19,j=>{
  const pts=rep(127,i=>{let x=i/126,xx=x*245,am=(.1+.9*Math.pow(Math.sin(x*Math.PI),1.8))*(.68+.3*Math.cos(x*19+.4)),yy=33+am*33*(Math.cos(6*Math.PI*x+j/8)*Math.cos(2*x+j/14)+.2*Math.cos(38*x-j/6));return (i?'L':'M')+xx.toFixed(1)+' '+yy.toFixed(1)})
  return `<path d="${pts}" fill="none" stroke="url(#tune)" stroke-width="1.2" opacity="${.32+Math.cos(j*.28)*.15}"/>`
 })}</svg>`
}
const naturePhoto=()=>`<div class="scene nature"><img class="feed" src="${park}"><div class="vignette"></div>
 <div class="sceneTop row"><div class="lens row"><span class="dot"></span>松果 CAM 01 ${icon("ChevronDown",16)}</div><div class="grow"></div>
 <div class="lens row">${icon("MapPin",17)}林缘 · 03 号观察点</div><div class="lens iconOnly">${icon("Expand")}</div></div>
 <div class="pointer"><i></i><em></em><b>疑似白头鹎<span>待确认</span></b></div>
 <div class="sceneBottom row"><div class="row observing">${icon('Eye',20)}<b>AI 观察</b><i></i>1 只鸟停在枝头，已持续 32 秒</div><div class="grow"></div>
 <div class="lens row">${icon('Camera',18)}保存画面</div><div class="lens iconOnly">${icon("Flag",18)}</div></div>
 </div>`
const voiceResponse=()=>`<section class="fieldVoice"><div class="row speechHeading">${orb(40)}<h2>AI 科研助手</h2><i></i>${icon('Headset',18)}耳机播报中<div class="grow"></div><div class="row intStop">${icon("Pause",16)}暂停播报</div></div>
 <div class="row question">${icon('Mic',17)}我刚才在这里记录了几次停栖？</div>
 <div class="reply">这是第 <strong>3</strong> 次。前两次共 <strong>1 分 18 秒</strong>，这次还在计时。</div>${voiceRibbon()}</section>`
const currentField=()=>`<section class="card summaryF"><div class="row"><h2>本次观察</h2><div class="grow"></div>${tag('计时中')}</div>
 <div class="ticking"><time>00:32</time><div>本次停栖时长</div></div>
 <div class="row animalLine"><span>观察对象</span><strong>疑似白头鹎</strong>${icon('Edit',16)}</div>
 <div class="row animalLine"><span>当前行为</span><strong>枝上停栖</strong>${icon('Edit',16)}</div>
 <div class="row animalLine"><span>开始时间</span><strong>07:12:16</strong></div>
 <div class="row fieldActions">${button('结束计时','Stop','primary')}${button('补充备注','NotebookPen')}</div>
 </section>`
const recentBird=()=>`<section class="card fieldRec"><div class="row"><h2>观察点记录</h2><div class="grow"></div>${inline('全部记录','ChevronRight')}</div>
 <div class="fieldRow fTot"><b>停栖事件</b><b>时长</b><b>状态</b></div>
 ${[['07:12:16','32 秒','计时中'],['07:08:35','47 秒','已记录'],['07:02:50','31 秒','已记录']].map(([t,span,stat],i)=>`<div class="fieldRow"><span class="row">${icon(i?'CircleCheck':'Clock',17)}${t}</span><strong>${span}</strong><span class="${i?'muted':'green'}">${stat}</span></div>`).join('')}
 <div class="row lastSpot">${icon('Timer',18)}下个观察点<div class="grow"></div><b>07:30　湖畔 04</b></div></section>`
modes['05-field']=()=>`${header(1)}<main>${viewTitle(`城市公园鸟类行为观察 ${icon('ChevronDown',19)}<span class="batch">EC-018</span>`,pillTabs(['专业','简易','触屏'],1)+`<div class="line"></div><div class="timer row"><i></i>00:12:48</div>`+button('暂停','Pause')+button('结束记录','Stop','end'))}
 <div class="fgLayout"><div class="fgLeft">${naturePhoto()}${voiceResponse()}</div><div class="fgRight">${currentField()}${recentBird()}</div></div></main>`

symbols.Search='<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>'
const topFolders=[['Clock','最近访问'],['Bookmark','我的收藏'],['Boxes','研究对象'],['BookOpenCheck','知识库']]
const teamFolders=[['Orbit','物理光学','7'],['Trees','野外调查','36'],['Network','机器学习','18'],['Layers3','材料科学','12'],['MousePointer2','人机交互','6'],['NotebookText','数字人文','9']]
const filesData=[
 ['FileText','偏振片透射照度测量 · 阶段报告','报告草稿','14:35','d0'],
 ['FileSpreadsheet','各角度照度汇总','数据表','14:33','d0'],
 ['Timeline','第 5 组测量回放','视频','14:32','d1'],
 ['Image','60° 第 3 次测量 · 仪表原图','关键帧','14:32','d2'],
 ['Mic','第 5 组现场语音','音频','14:30','d1'],
 ['FileSpreadsheet','上轮照度对照表','数据表','14:01','d0'],
 ['NotebookText','光路设置与测量方案','研究笔记','13:54','d2']
]
const collections=()=>`<aside class="archiveNav">${topFolders.map(([ic,t])=>`<div class="row folder">${icon(ic,19)}${t}</div>`).join('')}
 <div class="archiveDivider"></div><div class="row small muted">按研究领域<div class="grow"></div>${icon('Plus',17)}</div>
 ${teamFolders.map(([ic,t,n],i)=>`<div class="row folder ${i===0?'activeFolder':''}">${icon(ic,19)}${t}<div class="grow"></div><span>${n}</span></div>`).join('')}
 <div class="grow"></div><div class="archiveDivider"></div><div class="row archiveLoc">${icon('PanelsLeftBottom',19)}本机工作区<div class="grow"></div>${icon('Settings',18)}</div></aside>`
const allAssets=()=>`<div class="archiveCenter">
 <div class="row small muted arcCrumbs">科研档案 ${icon('ChevronRight',14)} 物理光学 </div>
 <div class="row archiveTitle"><h2>${sceneName}</h2><span class="batch">OP-025</span><div class="grow"></div>${icon('More',22)}</div>
 <div class="row arcStats"><span>${icon('Clock',15)}12 月 19 日</span><span>${icon('Folder',15)}7 份资料</span></div>
 <div class="row arcTypes"><b>全部</b><span>影像与音频</span><span>数据表</span><span>笔记与报告</span><div class="grow"></div><div class="row">${icon('ListFilter',16)}筛选</div></div>
 <div class="assetHead"><span>资料名称</span><span>类型</span><span class="row">更新时间 ${icon("ChevronDown",14)}</span><i></i></div>
 ${filesData.map(([ic,t,type,date,col],i)=>`<div class="assetRow ${i===3?'assetOn':''}"><div class="row">${i===3?`<img class="tinyPhoto" src="${img}">`:`<div class="docIcon ${col}">${icon(ic,20)}</div>`}<span>${t}</span></div><span>${type}</span><time>${date}</time>${icon('More',17)}</div>`).join('')}
 <div class="bundleBar row">${icon('GitCompareArrows',18)}按时间关联了 3 份资料<div class="grow"></div>${inline('查看第 5 组回放','ArrowRight')}</div></div>`
const detailAsset=()=>`<section class="assetDetails"><div class="row"><h2>资料详情</h2><div class="grow"></div>${icon('Bookmark',18)}<div class="line mini"></div>${icon('Download',18)}</div>
 <figure><img src="${img}"><div class="lens iconOnly">${icon('Expand',17)}</div></figure>
 <h3>60° 第 3 次测量 · 仪表原图</h3>
 <div class="row labelset">${tag("关键帧","grey")}${tag("读数已核对")}</div>
 <div class="archiveDivider"></div>
 ${[['来源设备','松果 CAM 01'],['采集时间','12 月 19 日 14:32:08'],['画面识别','205 lx'],['最终确认','205 lx']].map(([k,v])=>`<div class="row metaDetail"><span>${k}</span><b>${v}</b></div>`).join('')}
 <div class="archiveDivider"></div>
 <h4>关联资料</h4>
 <div class="row relatedFile">${icon('Mic',17)}第 5 组现场语音<div class="grow"></div>${icon('ChevronRight',16)}</div>
 <div class="row relatedFile">${icon('FileSpreadsheet',17)}各角度照度汇总<div class="grow"></div>${icon('ChevronRight',16)}</div>
 <div class="grow"></div>${button('回到采集时刻','Timeline','primary')}</section>`
modes['06-archive']=()=>`${header(4)}<main>${viewTitle('科研档案',`<div class="row searchInp">${icon("Search",18)}搜索课题、记录和报告<div class="grow"></div><span>Ctrl K</span></div>`+button('导入资料','FileUp')+button('新建文件夹','Plus','primary'))}
<div class="archiveShell card">${collections()}${allAssets()}${detailAsset()}</div></main>`
 Object.assign(symbols,{
Close:'<path d="m6 6 12 12M6 18 18 6"/>',
Pen:'<path d="M4 20l5-1L20 8l-4-4L5 15ZM14 6l4 4m-8 10h10"/><path d="M16 4l1.7-1.7q.8-.8 1.6 0l2.4 2.4q.8.8 0 1.6L20 8"/>',
Del:'<path d="m2 12 6-8h12q2 0 2 2v12q0 2-2 2H8Zm9-3 6 6m0-6-6 6"/>',
Touch:'<path d="M9 12V5a1.6 1.6 0 1 1 3.2 0v6-3a1.6 1.6 0 1 1 3.2 0v3-1.5a1.55 1.55 0 0 1 3.1 0V12v-1a1.55 1.55 0 1 1 3.1 0v4c0 4-2.9 7-6.6 7h-2c-2.6 0-4.4-1.2-6-3.2l-3.3-4.5c-1.2-1.9.7-3.9 2.7-2.5L9 14m-4-6a5.8 5.8 0 0 1 9.7-5.2"/>',
Minus:'<path d="M5 12H19"/>',
Undo:'<path d="M3 11h11a6 6 0 0 1 0 12h-3M8 6l-5 5 5 5" transform="translate(0,-2)"/>',
Chip:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9h.01M12 9h.01M16 9h.01M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01" stroke-width="2.6"/>',
Lock:'<path d="M7 10V7a5 5 0 0 1 10 0v3M5 10h14a1.5 1.5 0 0 1 1.5 1.5V20a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 20v-8.5A1.5 1.5 0 0 1 5 10ZM12 14v3"/>',
Shield:'<path d="M12 2Q8 5 4 5v7q0 6 8 10 8-4 8-10V5q-4 0-8-3ZM8 12l3 3 5-6"/>',
Dots:'<path d="M5 5h.01m6.99 0h.01M19 5h.01M5 12h.01m6.99 0h.01M19 12h.01M5 19h.01m6.99 0h.01M19 19h.01" stroke-width="3.7"/>',
Target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'
})
const ico=icon, grow='<div class="grow"></div>', identity=`<div class="brand row">${mark}LabReplay</div>`
const tbtn=(ic,t,c='',sz=24)=>`<div class="tb row ${c}">${ic?ico(ic,sz):''}${t}</div>`
const spaceArrow=ico("ChevronRight",18)
const roundIcon=(ic,sz=22,cl='')=>`<div class="rIcon ${cl}">${ico(ic,sz)}</div>`
function polarGauge(n){
  const args=(a,r)=>[77+Math.cos(a*Math.PI/180)*r,77+Math.sin(a*Math.PI/180)*r]
  return `<svg viewBox="0 0 154 154" width="154" height="154" class="gauge">
   <defs><linearGradient id="gring"><stop stop-color="#01867a"/><stop offset="1" stop-color="#16b686"/></linearGradient></defs>
   <path d="M${args(135,69)}A69 69 0 1 1 ${args(405,69)}" stroke="#e3eeec" stroke-width="5" fill="none" stroke-linecap="round"/>
   ${n?`<path d="M${args(135,69)}A69 69 0 ${n>60?1:0} 1 ${args(135+n*3,69)}" stroke="url(#gring)" stroke-width="5" fill="none" stroke-linecap="round"/>`:''}
   ${rep(37,i=>`<path d="M${args(135+i*7.5,61)}L${args(135+i*7.5,i%6?57:52)}" stroke="${i<=n*.4?'#068979':'#c0cece'}" stroke-width="${i%6?1.2:2}" stroke-linecap="round"/>`)}
   <circle cx="${args(135+n*3,69)[0]}" cy="${args(135+n*3,69)[1]}" r="6" fill="#00836e" stroke="white" stroke-width="2.5"/>
   <text x="77" y="88" fill="#0b3737" text-anchor="middle" font-size="42" font-weight="650">${n}°</text>
   <text x="77" y="114" fill="#647e80" text-anchor="middle" font-size="14.5">目标角度</text>
  </svg>`
}
const touchHeader=(mode)=>`<div class="topTouch row">${identity}<div class="line"></div><div class="row expName">${sceneName} ${ico('ChevronDown',19)}</div><span class="batch">OP-025</span>${grow}
 <div class="touchMode row">${ico("Touch",23)}触屏模式 · 示例 ${ico("ChevronDown",16)}</div><div class="line"></div>
 ${mode==='ready'?`<div class="row waiting">${ico('Clock',20)}未开始</div>${roundIcon('Settings',23)}`:`<div class="row timer"><i></i>00:18:${mode==='done'?'51':'42'}</div>${tbtn('Pause','暂停','compact',20)}`}</div>`
const touchFeed=(done=false)=>scene(`<div class="row sceneTop"><div class="lens row">${done?ico('Image',21):'<div class="dot"></div>'}${done?'已保存的关键帧':'松果 CAM 01'} ${done?'':ico('Signal',18)}</div>${grow}<div class="lens iconOnly">${ico('Expand',23)}</div></div>
 ${evidenceBox('205 lx','偏振片')}<div class="row sceneBottom"><div class="row observing">${ico(done?'CircleCheck':'ScanLine',22)}${done?'第 5 组 · 第 3 次读数已确认':'照度计 · 已识别读数'}</div>${grow}<div class="row camTime">${ico('Clock',17)}14:32:08</div></div>`,'touchCam')
function currentPanel(state){
 const ready=state==='ready',done=state==='done'
 const num=ready?0:done?15:14
 const values=ready?['','','']:[201,203,done?Number(ui.value):'']
 return `<div class="card currentPanel">
  <div class="row meterHeading"><h2>${done?'本组已完成':'测量进度'}</h2>${grow}<span><b>${num}</b> / 21 次</span></div>
  ${gridProgress(num)}
  <section class="row groupStage">${polarGauge(ready?0:60)}<div class="stepText"><div>第 ${ready?1:5} 组 <i>/</i> 共 7 组</div>
  <strong>${done?'3 次已记录':ready?'第 1 次测量':'第 3 次测量'}</strong><span>${done?'已保存原图和复核依据':ready?'等待开始记录':'等待确认后计入均值'}</span></div></section>
  <div class="samples">${values.map((v,i)=>`<div class="sampleSlot ${i===(ready?0:2)?(done?'done':'focus'):''}"><span>第 ${i+1} 次</span><strong>${v?v+' <small>lx</small>':i===2&&!ready?'<small>待核对</small>':'–'}</strong></div>`).join('')}</div>
  <div class="row avg">${ico('Chart',21)}本组均值${grow}<strong>${ready?'–':done?mean():202} <small>lx</small></strong>${ready?'':ico('ChevronRight',21)}</div>
  <div class="rule"></div>
  ${ready?`<div class="beforeDevices">
  <h3>开始前检查</h3>
  ${[['Camera','松果 CAM 01','待启用'],['Mic','免手持语音','随记录开启'],['Speaker','语音提示','仅读数不一致时']].map(([i,s,t])=>`<div class="row">${ico(i,21)}${s}${grow}<b>${t}</b></div>`).join('')}</div>`:
  done?`<div class="upnext"><div class="row">${ico('Navigation',21)}下一组 · 第 6 组</div>
  <strong>75° <span>第 1 次测量</span></strong>
  <p>调好角度后，点“10 秒计时”再读数。</p></div>`:
  `<div class="clash"><div class="row">${ico('Alert',22,2)}读数不一致${grow}<span>相差 45 lx</span></div>
  <div class="readCmp"><div><span>${ico('Mic',19)}语音录入</span><b>250 <small>lx</small></b></div><em>≠</em><div><span>${ico('ScanLine',19)}仪表识别</span><b>205 <small>lx</small></b></div></div></div>`}
 </div>`
}
function touchAI(state){
 const ready=state==='ready',done=state==='done'
 return `<section class="tAssist"><div class="row">${orb(41)}<h2>AI 科研助手</h2>${grow}${ready?`<span class="row">${ico('Hand',19)}开始前提示</span>`:done?`<span class="row">${ico('CircleCheck',20)}已记录</span>`:`<span class="row">${ico('Speaker',20)}语音提醒</span>`}</div>
 <strong>${ready?'先将偏振片调到 0°，每个角度测 3 次。':done?`60° 组已完成，均值 ${mean()} lx。下一组是 75°。`:'你报的是 250 lx，仪表显示 205 lx。记哪个？'}</strong>
 <div class="row tCaption">${ico(ready?'Mic':'MessageCircleMore',18)}${ready?'开始记录后，直接开口就能问我下一步怎么做。':done?'说“下一组”继续，或说“撤销上一条”更正读数。':'直接说“记仪表值”，或点右下角核对读数。'}</div>
 ${waveform(155,49,'#62efc5',4)}</section>`
}
function tActions(state,modified=true){
 const ready=state==='ready',done=state==='done'
 const items=[['Camera','保存画面'],modified?['Timer','10 秒计时']:['Chart','查看曲线'],['Flag','标记异常'],done?['Undo','撤销上条']:['Chip','手动输入']]
 const primary=tbtn(ready?'Play':done?'ArrowRight':'ScanLine',ready?'开始记录':done?'进入 75° 测量':'核对读数','tGo',32)
 const voice=tbtn('Mic',ready?'免手持语音'+smallToggle:'正在聆听 · 点按暂停','tSpeak',32)
 return `<div class="touchQuick">${items.map(([ic,t],i)=>`<div class="tChoice row ${i===1?'timerPick':''}"><span>${ico(ic,29,1.8)}</span>${t}</div>`).join('')}</div>
 <div class="tBase ${modified?'':'oldLay'}">${modified?voice+primary:primary+voice}</div>`
}

function touchPage(state='live',modified=true){
 return `<div class="tablet ${state}">${touchHeader(state)}<div class="touchInset">
  <div class="tGrid">${state==='ready'?waitingPhoto():touchFeed(state==='done')}${currentPanel(state)}${touchAI(state)}</div>
  ${tActions(state,modified)}
 </div></div>`
}
modes["08-touch"]=()=>touchPage()
modes["10-next"]=()=>touchPage("done")

const makeTop=active=>`<div class="makeTop row">${identity}<div class="grow"></div><div class="cSteps row">
${['描述需求','补充细节','确认方案','预览工作台'].map((w,i)=>`${i?`<i class="${active>=i?'past':''}"></i>`:''}<div class="row ${active===i?'now':active>i?'past':''}"><span>${active>i?ico('Check',19,2.4):i+1}</span>${w}</div>`).join('')}</div>${grow}${tbtn('Close','退出创建','compact',20)}</div>`
const primaryNext=(s,i='ArrowRight',cls='')=>tbtn('',s+ico(i,24),'solid '+cls)
const goBack=(copy='上一步')=>tbtn('ArrowLeft',copy,'backTouch',22)
const voiceBar=(ic,lab)=>`<span class="row voiceBar">${ico(ic,20)}${lab}</span>`
const stepTitle=(title,intro='',right='')=>`<div class="row makeTitle"><div><h1>${title}</h1>${intro?`<p>${intro}</p>`:''}</div>${grow}${right}</div>`
modes["01-entry"]=()=>{
 const plan=projectsInfo
 return `<div class="entryAll">${header(0)}<main class="space entryMain">
  <div class="hero">${meshArt()}<div class="idea"><h1>今天想研究什么？</h1><span class="versionLabel">LabReplay 4.0</span>
  <p>专为科研而生的 AI 工作台。说出需求，生成专属界面。</p>
  <div class="row entryActions">${tbtn('Mic','语音创建工作台','speakNew',30)}${tbtn("Pen","输入文字","ghost",24)}${tbtn("FileUp","导入方案","ghost",24)}</div>
  <div class="row exampleLine">${ico("MessageCircleMore",20)}试试野外观察示例　→</div>
  </div></div>
  <div class="spaceTitle row"><h2>进行中的研究</h2><b>3</b>${grow}<span class="row">${ico('GanttChart',19)}并行任务 ${ico('ChevronRight',17)}</span></div>
  <div class="rCards">${plan.map(spaceCard).join('')}</div>
  <div class="lowerHome">${homeDocs()}${homeTemplates()}</div></main></div>`
}
function soundRibbon(){
 const g=(x,mu,sig)=>Math.exp(-.5*Math.pow((x-mu)/sig,2))
 const env=x=>g(x,.245,.064)*.48+g(x,.445,.052)*.99+g(x,.582,.048)*.76+g(x,.719,.059)*.39
 function lineArt(i,num,flip=false){
  const ph= i/num
  const pts=rep(260,k=>{
   const t=k/259, a=env(t),v=t*28
   const y=110+a*(Math.sin(v-1.25+ph*2.5+(flip?1.8:0))*68+Math.cos(t*17+ph*1.9)*14+15*(ph-.5))+14*Math.sin(v*.72+ph*1.9)*Math.sin(Math.PI*t)**2
   return (k?'L':'M')+(t*1200).toFixed(2)+' '+(flip?220-y:y).toFixed(2)
  })
  return `<path d="${pts}" stroke="url(#r${flip?'B':'A'})" stroke-width="${i%8?1:1.4}" opacity="${(i%8?.23:.65)}"/>`
 }
 return `<svg class="soundRibbon" viewBox="0 0 1200 220" fill="none">
 <defs><linearGradient id="rA"><stop stop-color="#017d8b" stop-opacity=".1"/><stop offset=".21" stop-color="#37e3d4"/><stop offset=".43" stop-color="#95ffe4"/><stop offset=".65" stop-color="#9cffb1"/><stop offset=".8" stop-color="#68c8ff"/><stop offset="1" stop-color="#609ffe" stop-opacity="0"/></linearGradient>
 <linearGradient id="rB"><stop stop-color="#97eedd" stop-opacity="0"/><stop offset=".2" stop-color="#42ffe2"/><stop offset=".5" stop-color="#24e6ac"/><stop offset=".73" stop-color="#76f8fd"/><stop offset="1" stop-color="#4489e3" stop-opacity="0"/></linearGradient></defs>
 ${rep(171,i=>{const t=i/170,h=(5+env(t)*(92+35*Math.sin(t*79))*(.35+.6*Math.sin(i*16)**2))*.5;return `<path d="M${i*7.06} ${110-h}v${2*h}" stroke="#88ffdf" stroke-width="2.6" stroke-linecap="round" opacity="${.3+.29*Math.sin(i*.89)}"/>`})}
 ${rep(33,i=>lineArt(i,33))}${rep(30,i=>lineArt(i,30,true))}
 </svg>`
}
modes["02-listen"]=()=>`<div class="creation">${makeTop(0)}<main class="makeBody">
 ${stepTitle("说说你的研究计划","可以边想边说，缺少的信息我会再问你。",tbtn("Pen","切换到文字","compact",19))}
 <section class="saying card"><div class="soundStage">
 <div class="hearStatus row"><div class="row"><i></i>正在聆听</div>${grow}<span class="row">${ico('Mic',20)}模拟语音 · 未录音 ${ico('ChevronDown',16)}</span></div>
 ${soundRibbon()}<div class="duration">00:24</div></div>
 <div class="wordBody"><div class="row wordHead">${ico("Audio",22)}实时转写${grow}<span class="row">${ico("Pen",19)}编辑文字</span></div>
 <div class="wordLine">我要测<b>偏振片的透射照度</b>，从 <b>0°</b> 转到 <b>90°</b>，每隔 <b>15°</b> 测一组。<br>用<b>松果摄像头</b>读仪表，我也会报数。两个数对不上再提醒我。<br>我戴着手套，<b>按钮大一点</b>，最好能<b>直接说话</b>，不用按着。<i></i></div></div>
 <div class="hearFoot row"><span class="row">${ico('RefreshCw',21)}重新说</span>${grow}${tbtn("Pause","暂停","",23)}${primaryNext("说完了")}</div></section>
 <div class="row micNote">${ico("Lock",18)}界面演示使用示例转写，未启用麦克风或摄像头。</div>
 </main></div>`

const specPage=(index,head,intro,right,body,controls)=>`<div class="creation">${makeTop(index)}<main class="makeBody">${stepTitle(head,intro,right)}${body}<div class="controlFoot row">${goBack()}${grow}${controls}</div></main></div>`
const assistantId=(sz=46)=>`<div class="row assistantId">${orb(sz)}<h2>AI 科研助手</h2></div>`
const describeCard=(ic,t,d)=>`<div class="row planItem"><div>${ico(ic,24)}</div><div><span>${t}</span><div>${d}</div></div>${grow}${ico('Pen',19)}</div>`
modes['03-clarify']=()=>specPage(1,'还差一个细节','你可以直接回答，也可以点选次数。',tbtn('FileText','查看原话','compact',20),`
<div class="askGrid">
 <div class="card askAI">
  <section><div class="row">${assistantId(49)}${grow}<span class="row">${ico('Speaker',21)}重听</span></div>
   <h2>每个角度测几次？</h2><p>我会按次数安排记录表，再计算每组的结果。</p>
  </section>
  <div class="answerMeasure">
  <div class="row answerChip">${['1 次','3 次','5 次','自定义'].map((t,i)=>`<span class="row ${i===1?'selA':''}">${i===1?ico("Check",23,2.4):''}${t}</span>`).join('')}</div>
  <div class="row pickedHead">${ico('Mic',21)}你的语音回复${grow}${waveform(120,40,'#078b74')}</div>
  <div class="row reply">“每个角度测三次，取平均值。”${grow}${roundIcon("Pen",20)}</div>
  <div class="row answerCalc">${ico('CircleCheck',23)}已更新为 7 组 × 3 次，共 21 次测量。</div>
  </div></div>
 <div class="card descPanel"><div class="row descHead">${ico('ListChecks',26)}识别到的需求${grow}<span class="row">${ico("CircleCheck",18)}已补全</span></div>
 ${describeCard('Orbit','研究任务',sceneName)}
 ${describeCard('Ruler','角度范围','0° 至 90°，间隔 15°')}
 ${describeCard('Video','数据来源','松果摄像头读数 + 语音报数')}
 ${describeCard('Speaker','提醒条件','只在两个读数不一致时提醒')}
 ${describeCard('Touch','操作偏好','触屏大按钮，免手持语音')}
 </div>
</div>`,tbtn("Mic","重新回答","",25)+primaryNext("查看方案"))
function angleMark(n){
 return `<svg width="84" height="84" viewBox="0 0 84 84" fill="none">
 <circle cx="42" cy="42" r="40.5" fill="#f5fbfa" stroke="#d4e8e3" stroke-width="1.3"/>
 <circle cx="42" cy="42" r="28" stroke="#bfe3dc" stroke-width="1.2" fill="#daf2eb"/>
 ${rep(36,i=>`<path transform="rotate(${i*10} 42 42)" d="M42 6v${i%3?2:4}" stroke="${i%3?'#b1d9ce':'#569b94'}" stroke-width="1.25" stroke-linecap="round"/>`)}
 <g transform="rotate(${n} 42 42)"> ${rep(7,j=>{let ch=(j-3)*6,cy=Math.sqrt(24*24-ch*ch);return `<path d="M${42+ch} ${42-cy}v${2*cy}" stroke="#0c957f" opacity=".51" stroke-width="1.5" stroke-linecap="round"/>`})}
 <path d="M42 64V16" stroke="#087864" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="16" r="4" fill="#00826a" stroke="#d5faed" stroke-width="1.2"/></g>
 <circle cx="42" cy="42" r="4" fill="#ffffff" stroke="#00826a" stroke-width="2.5"/>
 </svg>`
}
const featureRow=(ic,t,s,end='')=>`<div class="row featureRow"><div class="ficon">${ico(ic,24)}</div><div><h3>${t}</h3><p>${s}</p></div>${grow}${end}</div>`
const smallToggle=`<div class="smallToggle"></div>`
const layoutPick=(small=false)=>`<div class="layoutPick row ${small?'short':''}"><span class="row">${ico('PanelTop',20)}桌面${small?'':'模式'}</span><span class="row selected">${ico('Touch',20)}触屏${small?'':'模式'}</span></div>`
modes['04-brief']=()=>specPage(2,'确认你的工作台方案','检查测量安排和交互方式，生成后还可以调整。',tbtn('Mic','语音修改','compact',22),`
<div class="specBlock">
<div class="card angleCard">
 <div class="row angleHead"><div class="row angleName">${ico('Orbit',27)}${sceneName} ${ico('Pen',19)}</div>${grow}<span>共 <b>7</b> 组</span><i></i><span>每组 <b>3</b> 次</span><i></i><span>合计 <b>21</b> 次</span></div>
 <div class="angleTray">${rep(7,i=>`<div class="aSample">${angleMark(15*i)}<strong>${i*15}°</strong></div>${i===6?'':`<div class="angleBridge">${ico('ChevronRight',18)}</div>`}`)}</div>
 <div class="row trayFoot">${ico('Chart',22)}每组计算平均照度，完成后生成角度与照度关系曲线。${grow}<span class="row">${ico('Settings',19)}调整参数</span></div>
 </div>
 <section class="specPair">
  <div class="card workRules"><div class="row ruleHead">记录与核对${grow}${ico('Pen',21)}</div>
   ${featureRow('ScanLine','同时记录画面和口述','对照仪表与口述的照度值，单位为 lx。')}
   ${featureRow('Alert','读数不一致时，先问再记','等待你确认，保留原始画面和语音转写。')}
   ${featureRow('Folder','归入本次研究档案','保存读数表、测量曲线和复核记录。')}
  </div>
  <div class="card workRules configs"><div class="row ruleHead">交互方式${grow}${layoutPick(true)}</div>
   ${featureRow('Hand','放大触控区','增大按钮和间距，方便戴手套操作。',smallToggle)}
   ${featureRow('Mic','免手持语音','开始记录后可随时暂停聆听。',smallToggle)}
   ${featureRow('Speaker','主动语音提醒','只在两个读数对不上时出声。',smallToggle)}
  </div>
 </section>
</div>`,voiceBar('Lock','生成预览不会启动摄像头')+tbtn('WandSparkles','生成工作台预览','solid',26))

function waitingPhoto(){
 return `<section class="standby"><div class="standtop row"><span class="row">${ico("Video",23)}松果 CAM 01${ico('ChevronDown',17)}</span>${grow}<span class="row">${ico('Lock',17)}摄像头未开启</span></div>
 <svg viewBox="0 0 796 448" width="796" height="448" class="viewLens" fill="none">
  <defs><pattern id="pins" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="5" cy="5" r="1" fill="#a8ffed" opacity=".18"/></pattern>
  <linearGradient id="camLine" x2=".8" y2="1"><stop stop-color="#c1ffde"/><stop offset=".65" stop-color="#49ebbd"/><stop offset="1" stop-color="#3cbcd6"/></linearGradient>
  <linearGradient id="camF" x2=".8" y2="1"><stop stop-color="#a0ffff" stop-opacity=".26"/><stop offset=".4" stop-color="#84fff2" stop-opacity=".1"/><stop offset="1" stop-color="#0a4542" stop-opacity=".9"/></linearGradient></defs>
  <rect width="796" height="448" fill="url(#pins)"/>
  <g transform="translate(398 177)" stroke="#8cf7dd"><g stroke-dasharray="4 6" opacity=".16"><path d="M-338 0h260M78 0h260M0 -160V-80"/><circle r="144"/></g>
   ${[87,116,205,315].map((r,i)=>`<circle r="${r}" opacity="${[.32,.16,.1,.06][i]}"/>`).join('')}
   ${rep(60,i=>`<path transform="rotate(${i*6})" opacity="${i%5?.38:.73}" d="M0 -98V-${i%5?101:105}"/>`)}
   <g stroke="url(#camLine)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
   <path d="M-68 -35v-10q0-9 9-9h10m98 0h10q9 0 9 9v10m0 70v10q0 9-9 9h-10m-98 0h-10q-9 0-9-9V35"/>
   <rect x="-49" y="-32" width="98" height="64" rx="18" fill="url(#camF)"/>
   <circle r="23" fill="#0e5352"/><circle r="16" fill="url(#camF)"/><path d="M-9 0q1-8 10-9"/><circle cx="34" cy="-16" r="2.5" fill="#bfffe9"/></g>
   <g fill="#c5ffe8" stroke="none"><circle cx="-116" cy="0" r="3.5"/><circle cx="116" cy="0" r="3.5"/></g></g>
 </svg>
 <div class="waitCopy"><h2>准备好后，点「开始记录」</h2><p>将演示第 5 组读数核对，不开启摄像头和麦克风。</p></div>
 <div class="standFoot row">${ico("Settings",19)}设备设置</div></section>`
}
function compareReading(a,b,i){
 return `<div class="readPick ${i?'':'selRead'}"><div class="row">${ico(i?'Mic':'ScanLine',22)}${a}${grow}<span>${i?'':ico('Check',17,3)}</span></div><strong>${b} <small>lx</small></strong></div>`
}
function checkReading(){
 return `<div class="checkBack" inert>${touchPage()}</div><div class="checkMask">
 <div class="confirmBox" role="dialog" aria-label="核对读数" aria-modal="true"><div class="checkHeading row"><span>${ico("Alert",29)}</span>
  <div><h1>核对本次读数</h1><p>第 5 组　/　60°　/　第 3 次测量</p></div>${grow}${roundIcon('Close',26)}</div>
 <div class="checkContent"><section>
  <div class="row zoomHeading"><h3>仪表画面</h3><span>14:32:08</span>${grow}<div class="row green">${ico('Expand',18)}查看原图</div></div>
  <div class="cropMeter"><img src="${img}"><div class="row">${ico('Zoom',17)}局部放大</div></div>
  <div class="row ztip">${ico("Info",19)}读数相差 45 lx，请选择或手动输入。</div>
  <div class="readSelect">${compareReading('仪表识别',205,0)}${compareReading('语音报数',250,1)}</div>
 </section><section>
 <div class="row zoomHeading"><h3>最终读数</h3>${grow}<span>可用下方键盘修改</span></div>
 <div class="row checkValue"><div class="row">${ico('ScanLine',21)}取自仪表</div>${grow}<strong>205<i></i></strong>lx</div>
 <div class="numpad">${[1,2,3,4,5,6,7,8,9,'.',0,ico('Del',33)].map(t=>`<div>${t}</div>`).join('')}</div>
 </section></div>
 <div class="confirmFoot row"><div class="explainCheck"><span class="row">${ico('Image',21)}保留原始画面与语音转写</span><p>确认后，本组均值将更新为 203 lx。</p></div>${grow}${tbtn('Mic','语音更正','faint',27)}${tbtn('Check','确认记录 205 lx','solid',29)}</div>
 </div></div>`
}
modes["07-ready"]=()=>touchPage("ready")
modes["09-review"]=checkReading

function adjustNote(no,ic,title,s){
 return `<div class="adjustOne row"><div class="markEdit">${no||ico(ic,25)}</div><div><h3>${title}</h3><p>${s}</p></div></div>`
}
function revisionPreview(changed){
 const contents=ui.desktop?modes["01-live"]():touchPage('live',changed).replace("松果 CAM 01","松果 CAM 01 · 示例").replace("点右下角",changed?"点右下角":"点左下角")
 return `<div class="previewFrame" inert><div class="screenModel ${ui.desktop?"desktopModel":""} ${changed?'changed':''}">${contents}</div></div>`
}
function editDialogue(changed){

 return `<section class="card editDialogue ${changed?'wasChanged':''}"><div class="editHead"><div class="row">${assistantId(42)}${grow}${ico("Speaker",23)}</div>
 <h2>${changed?'已按你的习惯调整':'想调整哪里？'}</h2>
 <p>${changed?'两处改动已在预览中标出。':'说出你的操作习惯，我来调整布局。'}</p></div>
 <div class="editText">${changed?`
   ${adjustNote(1,'Touch','主操作移至右下角','开始、核对和继续共用此位置。')}
   ${adjustNote(2,'Timer','加入 10 秒计时器','点本组均值仍可查看曲线。')}
   <div class="row prevUndo">${ico('Undo',21)}撤销本次调整${grow}${ico("ChevronRight",18)}</div>
   ${tbtn("Mic","继续语音修改","faint",25)}`:`
   <div class="speechTop row"><i></i>正在聆听${grow}<span>00:08</span></div>
   <div class="editWave">${waveform(307,70,'#009e83',5)}</div>
   <div class="talkMod">“我用右手操作，<br>把主按钮移到<b>右下角</b>，<br>再加一个 <b>10 秒计时器</b>。”</div>
   <div class="row reSay">${ico("RefreshCw",19)}重新说${grow}${ico("Pen",18)}编辑文字</div>`}</div></section>`
}
function editFlow(changed){
 return `<div class="creation">${makeTop(3)}<main class="previewPage">
 ${stepTitle(changed?'调整后的工作台':'你的专属工作台已生成',`<span class="row">${ico('Eye',20)}使用示例画面和读数预览，不写入研究档案。</span>`,`<div class="row pickMode">${layoutPick()}${roundIcon("Expand",22)}</div>`)}
 <div class="editStage">${editDialogue(changed)}${revisionPreview(changed)}</div>
 <div class="controlFoot row">${goBack('返回方案')}${grow}${changed?voiceBar('Bookmark','另存为模板')+tbtn("Settings","手动调整","",23)+primaryNext("创建并进入"):tbtn("Check","使用初版","",23)+tbtn("WandSparkles","应用修改","solid",25)}</div>
 </main></div>`
}
modes["05-preview"]=()=>editFlow(false)
modes["06-adjusted"]=()=>editFlow(true)

const wildlifeTitle="城市公园鸟类行为观察"
function birdLive(){
 return `<div class="scene touchCam birdLive"><img class="feed" src="${park}"><div class="vignette"></div>
 <div class="sceneTop row"><div class="lens row"><span class="dot"></span>松果 CAM 01 ${ico("Signal",17)}</div>${grow}
 <div class="lens row">${ico("MapPin",18)}林缘 · 03 号观察点</div><div class="lens iconOnly">${ico("Expand",23)}</div></div>
 <div class="pointer"><i></i><em></em><b>疑似白头鹎<span>待确认</span></b></div>
 <div class="sceneBottom row"><div class="row observing">${ico('Eye',22)}1 只鸟在枝头停栖</div>${grow}
 <div class="row camTime">${ico("Clock",18)}07:12:48</div></div></div>`
}
function bioSidebar(){
 return `<section class="card bioSide">
 <div class="row"><h2>本次停栖</h2>${grow}<div class="row watchOn"><i></i>计时中</div></div>
 <div class="watchBig"><strong>00:32</strong><p>07:12:16 开始</p></div>
 <div class="bioTag row">观察对象${grow}<b>疑似白头鹎</b>${ico("Pen",19)}</div>
 <div class="bioTag row">当前行为${grow}<b>枝上停栖</b>${ico('ChevronDown',20)}</div>
 <div class="row bioCaption"><h3>本站停栖记录</h3>${grow}<span>共 3 次</span></div>
 <div class="bioTimes">${[['07:12:16',32],['07:08:35',47],['07:02:50',31]].map(([hour,val],i)=>`<div class="row ${i===0?'activeBio':''}"><span>${hour}</span><div><i style="width:${val*2}%"></i></div><b>${val} 秒</b>${ico(i?'CircleCheck':'Timer',19)}</div>`).join('')}</div>
 <div class="row bioNext">${ico('MapPin',21)}下个观察点${grow}<b>07:30　湖畔 04</b></div>
 </section>`
}
function parkWork(){
 return `<div class="tablet inField">${touchHeader('live').replace(sceneName,wildlifeTitle).replace('OP-025','EC-018').replace('00:18:42','00:12:48')}
 <div class="touchInset">
 <div class="tGrid">${birdLive()}${bioSidebar()}
 <div class="tAssist birdAI"><div class="row">${orb(41)}<h2>AI 科研助手</h2>${grow}<span class="row">${ico('MessageCircleMore',20)}静音 · 仅文字</span></div>
 <div class="row tCaption">${ico("Mic",20)}这个观察点，已经记了几次停栖？</div>
 <strong>这是第 3 次。前两次共 1 分 18 秒，这次还在计时。</strong>
 </div></div>
 <div class="touchQuick">${[['Camera','保存画面'],['Trees','确认鸟种'],['Flag','切换行为'],['NotebookPen','补充备注']].map(([ic,t])=>`<div class="tChoice row"><span>${ico(ic,29)}</span>${t}</div>`).join('')}</div>
 <div class="tBase oldLay">${tbtn('Stop','结束本次停栖','tGo',30)}${tbtn('Mic','正在聆听 · 点按暂停','tSpeak',32)}</div></div>
 </div>`
}
function parkPreview(){
 return `<div class="creation">${makeTop(3)}<main class="previewPage">
 ${stepTitle('你的专属工作台已生成',`<span class="row">${ico('Eye',20)}使用示例画面和观察记录预览，不写入研究档案。</span>`,`<div class="row pickMode">${layoutPick()}${roundIcon("Expand",22)}</div>`)}
 <div class="editStage"><section class="card talkBird"><div class="birdQuote">
 <div class="row">${ico("Mic",24)}你的语音需求${grow}${waveform(105,41,'#73ebc1',4)}</div>
 <p>“我要在公园观察鸟，记录种类、行为和时间。帮我给停栖计时，主按钮放左边。别出声，回答打在屏幕上。”</p>
 </div>
 <div class="birdSummary"><h2 class="row">${orb(40)}已为你设置</h2>
 ${featureRow('Timer','停栖计时','按观察点汇总次数和时长。')}
 ${featureRow('Touch','左手操作','结束计时放到左下角。')}
 ${featureRow('MessageCircleMore','静音观察','接受语音提问，只用文字回答。')}
 ${tbtn("Mic","继续语音修改","faint",23)}</div></section>
 <div class="previewFrame" inert><div class="screenModel">${parkWork().replace("松果 CAM 01","松果 CAM 01 · 示例")}</div></div></div>
 <div class="controlFoot row">${goBack('返回方案')}${grow}${voiceBar('Bookmark','另存为模板')+tbtn("Settings","手动调整","",23)+primaryNext("创建并进入")}</div>
 </main></div>`
}
modes["11-field-preview"]=parkPreview
modes["12-field"]=parkWork
 const pages={
 home:'01-entry',voice:'02-listen',clarify:'03-clarify',plan:'04-brief',preview:'05-preview',
 adjusted:'06-adjusted',ready:'07-ready',touch:'08-touch',verify:'09-review',done:'10-next',
 nature:'11-field-preview',bird:'12-field',workbench:'01-live',replay:'03-replay',
 analysis:'04-analysis',archive:'06-archive',field:'05-field'
}
const desktopPages=['workbench','replay','analysis','archive','field']
const ui={view:'home',value:'205',overwrite:true,desktop:false,muted:false,timer:true,classic:false,paused:false}
const mean=()=>+((404+Number(ui.value))/3).toFixed(2)
const root=$('app')
const active=()=>!ui.classic
function goTo(view,replace=false){
 if(!Object.hasOwn(pages,view))return
 ui.view=view
 ui.classic=false
 ui.paused=false
 page='home'
 if(view==='verify'){ui.overwrite=true;ui.value='205'}
 const hash=view==='home'?'#v4':'#v4:'+view
 if(location.hash!==hash)history[replace?'replaceState':'pushState'](null,'',location.pathname+location.search+hash)
 if($('menu').open)$('menu').close()
 render()
 window.scrollTo(0,0)
}
function oldView(target){
 ui.classic=true
 history.replaceState(null,'',location.pathname+location.search+'#classic')
 route(target)
}
function resize(){
 const surface=root.querySelector('.lab-ui')
 if(!surface)return
 const width=document.documentElement.clientWidth
 const wide=desktopPages.includes(ui.view)
 const mobile=width<780&&!wide
 const touchScreen=['ready','touch','bird','done','verify'].includes(ui.view)
 const landscape=touchScreen&&!mobile&&width/window.innerHeight>1.49
 surface.classList.toggle('landscape',landscape)
 const base=wide?1600:landscape?1580:1360
 const maxZoom=landscape?window.innerHeight/882:1.3
 const scale=mobile?1:Math.min(width/base,Math.max(.65,maxZoom),1.3)
 surface.style.width=mobile?'100%':base+'px'
 surface.style.zoom=scale
 surface.style.setProperty('--preview-scale',String(Math.min(.622,(width-58)/1360)))
}
function bind(container,selector,actions){
 container.querySelectorAll(selector).forEach((el,i)=>{
  if(el.closest('[inert]'))return
  const key=Array.isArray(actions)?actions[i]:actions
  if(!key)return
  el.dataset.go='ui:'+key
  el.tabIndex=0
  el.setAttribute('role','button')
  if(!el.textContent.trim())el.setAttribute('aria-label',key)
 })
}
function wire(el){
 const bindTo=(selector,actions)=>bind(el,selector,actions)
 bindTo('.brand','home')
 bindTo('nav div',['home','workbench','replay','analysis','archive'])
 bindTo('.sync','classic')
 bindTo('.bell,.avatar','info')
 bindTo('.entryActions .tb',['voice','text','import'])
 bindTo('.exampleLine','nature')
 bindTo('.rCard',['workbench','field','training'])
 bindTo('.docRow',['analysis','replay','archive'])
 bindTo('.homeDocs .link','archive')
 bindTo('.homeTemplates .link','library')
 bindTo('.itemTemp',['voice','materials','nature','library','training','text'])
 bindTo('.spaceTitle span','parallel')
 bindTo('.makeTop .tb','home')
 bindTo('.wordHead span,.wordLine,.wordBody .ico,.reSay','text')
 bindTo('.makeTitle .tb',({voice:'text',clarify:'transcript',plan:'text'})[ui.view])
 bindTo('.hearFoot .tb',['pause','clarify'])
 bindTo('.hearFoot>span','restart')
 bindTo('.answerChip span',['repeat1','repeat3','repeat5','custom'])
 bindTo('.reply,.pickedHead,.askAI section span','transcript')
 bindTo('.planItem,.trayFoot span,.angleName,.ruleHead>svg','parameters')
 bindTo('.configs .featureRow',['large','mic','alert'])
 bindTo('.layoutPick span',['desktop','tablet'])
 bindTo('.controlFoot .tb',({
   clarify:['voice','answer','plan'],plan:['clarify','preview'],preview:['plan','create','apply'],
   adjusted:['plan','adjust','create'],nature:['home','adjust','bird']
 })[ui.view])
 bindTo('.editDialogue .tb,.talkBird .tb','rework')
 bindTo('.prevUndo','preview')
 bindTo('.controlFoot .voiceBar','template')
 bindTo('.pickMode .rIcon','full')
 bindTo('.touchMode,.expName','switch')
 bindTo('.topTouch .tb','pause')
 bindTo('.topTouch .rIcon,.standFoot,.standtop span:first-child','devices')
 bindTo('.tGo',({ready:'touch',touch:'verify',bird:'stopBird',done:'nextGroup'})[ui.view])
 bindTo('.tSpeak','mic')
 bindTo('.tChoice',ui.view==='bird'?['photo','species','behaviour','notes']:
   ['photo',ui.timer?'timer':'analysis','flag',ui.view==='done'?'undo':'manual'])
 bindTo('.tAssist','ask')
 bindTo('.avg','analysis')
 bindTo('.checkHeading .rIcon','touch')
 bindTo('.readPick',['meter','spoken'])
 bindTo('.numpad>div',[1,2,3,4,5,6,7,8,9,'.','0','delete'].map(v=>'key'+v))
 bindTo('.confirmFoot .tb',['speakValue','save'])
 bindTo('.zoomHeading .green,.sceneTop .iconOnly','photo')
 bindTo('.segs span',ui.view==='analysis'?['analysis','replay','archive']:['workbench','field',ui.view==='field'?'bird':'touch'])
 bindTo('.assistBtns .btn',['verify','manual'])
 if(['field','workbench'].includes(ui.view))bindTo('.projectbar .btn',['pause','analysis'])
 if(ui.view==='replay')bindTo('.projectbar .btn',['info','analysis'])
 bindTo('.fieldActions .btn',['stopBird','notes'])
 bindTo('.warnTitle + .grow + .small','photo')
 bindTo('.askRecord,.voiceBox','ask')
 bindTo('.archiveShell .btn,.relatedFile,.event,.bundleBar .link,.eventPanel .link','replay')
 bindTo('.btn.soft','workbench')
 bindTo('.btn:not([data-go]),.link:not([data-go]),.lens:not([data-go]),.folder,.searchInp','info')
}
function render(){
 const name=ui.view
 const wide=desktopPages.includes(name)
 root.className='studio-shell'
 const surface=document.createElement('div')
 surface.className='lab-ui '+(wide?'desktopView':'tabletView')+' view-'+name
 surface.innerHTML=modes[pages[name]]()
 root.replaceChildren(surface)
 document.title='LabReplay 4.0｜专为科研而生的 AI 工作台'
 const select=s=>surface.querySelector(s)
 if(name==='voice'&&ui.text)select('.wordLine').textContent=ui.text
 if(name==='adjusted'&&!ui.right){
   select('.adjustOne h3').textContent='主操作移至左下角'
   select('.tBase').classList.add('leftHand')
 }
 if(name==='adjusted'&&!ui.timer){
   select('.timerPick').innerHTML='<span>'+ico('Chart',26)+'</span>查看曲线'
   select('.timerPick').classList.remove('timerPick')
 }
 if(name==='adjusted'&&!ui.timer)select('.adjustOne:nth-child(2) h3').textContent='保留查看曲线'
 if(ui.desktop){
   select('.layoutPick .selected')?.classList.remove('selected')
   select('.layoutPick span')?.classList.add('selected')
 }
 if(ui.muted){
   const mic=select('.tSpeak')
   if(mic)mic.innerHTML=ico('Mic',26)+'开启语音演示'
 }
 if(ui.paused){
   const btn=select('.hearFoot .tb,.topTouch .tb,.projectbar .btn')
   if(btn)btn.innerHTML=ico('Play')+'继续'
   const text=select('.hearStatus>div')
   if(text)text.textContent='已暂停'
 }
 if(name==='done'||name==='touch'||name==='ready'){
   if(!ui.timer)select('.timerPick').innerHTML='<span>'+ico('Chart',26)+'</span>查看曲线'
   if(!ui.right)select('.tBase').classList.add('leftHand')
   if(ui.alertOff&&select('.tAssist .row span'))select('.tAssist .row span').textContent='仅文字提示'
 }
 if(name==='clarify'||name==='plan'){
   const n=ui.repeats||3
   if(name==='clarify'){
     const choices=surface.querySelectorAll('.answerChip span')
     choices.forEach((s,i)=>{
       const chosen=i===([1,3,5].includes(n)?[1,3,5].indexOf(n):3)
       s.classList.toggle('selA',chosen)
       s.innerHTML=(chosen?ico('Check',20):'')+([1,3,5][i]?[1,3,5][i]+' 次':'自定义')
     })
     select('.reply').firstChild.textContent=`“每个角度测 ${n} 次，取平均值。”`
     select('.answerCalc').lastChild.textContent=`已更新为 7 组 × ${n} 次，共 ${7*n} 次测量。`
   }else{
     const nums=surface.querySelectorAll('.angleHead b')
     nums[1].textContent=n
     nums[2].textContent=7*n
     surface.querySelectorAll('.smallToggle').forEach((s,i)=>s.classList.toggle('off',[ui.small,ui.muted,ui.alertOff][i]))
   }
 }
 wire(surface)
 if(window.labAI)select('header .sync')?.insertAdjacentHTML('beforebegin',labAI.entry)
 resize()
 select('.cSteps .now')?.scrollIntoView({inline:'center',block:'nearest'})
 if(name==='verify'){
  updateValue()
  select('.checkHeading .rIcon').focus({preventScroll:true})
 }
}
function updateValue(){
 const box=root.querySelector('.confirmBox')
 const v=ui.value
 const valid=v!==''&&v!=='.'
 box.querySelector('.checkValue strong').firstChild.textContent=v||'–'
 box.querySelector('.checkValue .row').textContent=v==='205'?'取自仪表':v==='250'?'取自语音':'手动输入'
 box.querySelectorAll('.readPick').forEach((s,i)=>{
   const picked=v===(i?'250':'205')
   s.classList.toggle('selRead',picked)
   s.querySelector('span').innerHTML=picked?ico('Check',17,3):''
 })
 box.querySelector('.explainCheck p').textContent=valid?`确认后，本组均值将更新为 ${mean()} lx。`:'请输入读数'
 box.querySelector('.confirmFoot .solid').textContent=valid?`确认记录 ${v} lx`:'请输入读数'
}
function option(label,target){
 return B(label,'','white','ui:'+target)
}
function choices(title,description,actions){
 dialog(title,`<p class="configNote">${description}</p><div class="flex wrap">${actions.map(([t,k])=>option(t,k)).join('')}</div>`)
}
const messages={
 info:'这是界面预览，相关功能待接入。',template:'模板保存为界面示例，未写入档案。',flag:'已标记示例读数，未写入批次。',
 timer:'10 秒计时器 · 界面预览',stopBird:'示例停栖结束，时长 32 秒。',species:'观察对象待确认 · 疑似白头鹎',
 behaviour:'当前行为为枝上停栖。',notes:'备注为界面预览。',devices:'松果摄像头和麦克风均未开启。',
 ask:'语音问答为示例，不会启动麦克风。',alert:'语音提醒设置已切换。',large:'触控区偏好已切换。',
 import:'导入方案将在功能接入后开放。',parameters:'本版展示固定角度，可返回上一步调整重复次数。'
}
function action(key){
 if(key==='ask'&&window.labAI)return labAI.open('ask')
 if(key==='classic')return oldView('home')
 if(['training','materials','library','parallel','original'].includes(key))return oldView(({training:'p2',materials:'p1',original:'p0'})[key]||key)
 if(key==='preview'&&ui.view==='plan'){
   ui.right=false
   ui.timer=false
   if(ui.repeats&&ui.repeats!==3)toast('已选择 '+ui.repeats+' 次。后续使用每组 3 次的演示数据。')
 }
 if(key==='preview'&&ui.view==='adjusted'){ui.right=false;ui.timer=false}
 if(key==='voice'&&ui.view==='home'){
   ui.text=''
   ui.repeats=3
   ui.desktop=false
 }
 if(ui.view==='home'&&window.innerWidth<780&&['workbench','field'].includes(key)){
   key=key==='field'?'bird':'touch'
 }
 if(key==='touch'&&ui.view==='workbench'){ui.right=true;ui.timer=true}
 if(Object.hasOwn(pages,key))return goTo(key)
 if(key==='apply'){ui.desktop=false;ui.timer=true;ui.right=true;return goTo('adjusted')}
 if(key==='create')return goTo(ui.desktop?'workbench':'ready')
 if(key==='full')return goTo(ui.view==='nature'?'bird':ui.desktop?'workbench':'touch')
 if(key==='rework')return ui.view==='nature'?action('text'):goTo('preview')
 if(key==='desktop'||key==='tablet'){
   if(ui.view==='nature'&&key==='desktop')return goTo('field')
   ui.desktop=key==='desktop'
   if(ui.desktop&&ui.view==='preview')toast('桌面示例可直接使用初版。')
   return render()
 }
 if(key==='mic'||key==='pause'||key==='alert'||key==='large'){
   const prop={mic:'muted',pause:'paused',alert:'alertOff',large:'small'}[key]
   ui[prop]=!ui[prop]
   return render()
 }
 if(key==='text'){
   dialog('输入研究需求 · 界面演示','<textarea id="promptText" rows="5" maxlength="240" placeholder="描述你的研究计划" style="width:100%;margin:18px 0;padding:14px;font:inherit;border-radius:12px"></textarea><p class="muted">可试用光学测量或鸟类观察示例，其他需求暂用光学示例预览。</p>'+option('预览示例','submitText'))
   $('promptText').value=ui.text||root.querySelector('.wordLine')?.innerText||''
   return $('promptText').focus()
 }
 if(key==='submitText'){
   ui.text=$('promptText').value.trim()
   return goTo(/鸟|停栖|野外/.test(ui.text)?'nature':'voice')
 }
 if(key==='transcript'){
   choices('示例转写','测偏振片的透射照度，从 0° 到 90°，每隔 15° 测一组。对照松果画面和口述读数。',[['编辑','text'],['返回','clarify']])
   if(ui.text)$('menu').querySelector('p').textContent=ui.text
   return
 }
 if(key==='restart'){ui.text='';ui.paused=false;return render()}
 if(key==='answer')return choices('模拟重新回答','选择一条语音回复。',[['一次','repeat1'],['三次取平均','repeat3'],['五次取平均','repeat5']])
 if(key==='custom')return choices('选择每组次数','预览可选 1 至 6 次。',repChoices())
 if(key.startsWith('repeat')){ui.repeats=Number(key.slice(6));return goTo('clarify')}
 if(key==='adjust')return choices('调整触屏布局','选择主操作的位置。',[['放在左边','left'],['放在右边','right'],[ui.timer?'移除计时器':'添加计时器','changeTimer']])
 if(['left','right','changeTimer'].includes(key)){
   if(key==='changeTimer')ui.timer=!ui.timer
   else ui.right=key==='right'
   return goTo('adjusted')
 }
 if(key==='switch')return choices('切换工作台','演示数据不会写入原批次。',[['科研总览','home'],['专业模式','workbench'],['野外观察','bird'],['重新设计','voice'],['原工作台','original']])
 if(key==='photo')return dialog('示例画面',`<img style="width:100%;margin-top:16px" src="${['field','bird'].includes(ui.view)?park:img}" alt="示例画面">`,950)
 if(key==='undo'||key==='nextGroup')return choices(key==='undo'?'撤销上条':'下一组 · 75°',key==='undo'?'返回待核对的示例状态。':'第 6 组从第 1 次测量开始。本次界面演示到这里结束。',key==='undo'?[['确认撤销','touch']]:[['查看回放','replay'],['分析报告','analysis'],['科研总览','home']])
 if(key==='manual'){goTo('verify');ui.value='';return updateValue()}
 if(key==='speakValue')return choices('模拟语音更正','选择语音示例。',[['记仪表值','meter'],['记口述值','spoken']])
 if(key==='meter'||key==='spoken'){
   if($('menu').open)$('menu').close()
   ui.value=key==='meter'?'205':'250'
   ui.overwrite=true
   return updateValue()
 }
 if(key.startsWith('key')){
   const k=key.slice(3)
   const v=k==='delete'?ui.value.slice(0,-1):(ui.overwrite?'':ui.value)+k
   ui.overwrite=false
   if(/^\d{0,6}(\.\d{0,3})?$/.test(v))ui.value=v
   return updateValue()
 }
 if(key==='save'){
   if(!ui.value||ui.value==='.')return toast('请输入读数')
   return goTo('done')
 }
 toast(messages[key]||messages.info)
}
function repChoices(){return Array.from({length:6},(_,i)=>[i+1+' 次','repeat'+(i+1)])}
function restore(){
 const k=research.restore(location.hash.slice(1))
 ui.classic=k!=='v4'&&!k.startsWith('v4:')
 const preview=k.slice(3)
 ui.view=Object.hasOwn(pages,preview)?preview:'home'
 const target=({voice:'builder',plan:'builder',workbench:'pro',})[k]||k
 page=screens.some(([id])=>id===target)?target:'home'
}
restore()
ui.right=true
window.addEventListener('popstate',()=>{restore();research.reset();window.scrollTo(0,0);refreshRoute()})
function refreshRoute(){if(ui.classic)route(page==='builder'?'rsDesign':page);else render()}
window.addEventListener('resize',resize)
// 旧版本机服务尚未加载示例图时，保留可读的示意画面。
 document.addEventListener('error',e=>{
   const pic=e.target
   if(!(pic instanceof HTMLImageElement)||![park,img].includes(pic.getAttribute('src')))return
   if(pic.closest('.lux-example')){
    pic.outerHTML=opticsArt(60)
    return
   }
   const bird=pic.getAttribute('src')===park
   const fallback=document.createElement('div')
   fallback.className='photoFallback'
   fallback.innerHTML=pic.closest('.cropMeter')?'205 lx':bird?
     '<svg viewBox="0 0 800 450"><path d="M0 390 Q380 300 800 316" stroke="#81ae8e" fill="none" stroke-width="16"/><path fill="#a7d7b1" d="M190 365L312 190Q370 114 414 142L461 138L420 162Q411 306 316 296Z"/><circle cx="390" cy="153" r="6" fill="#163b37"/></svg>':
     '<svg viewBox="0 0 800 450"><g stroke="#75e5cb" fill="#144e4b" stroke-width="6"><path d="M72 337H562M239 218H491" stroke-dasharray="10 5"/><circle cx="239" cy="215" r="94"/><circle cx="239" cy="215" r="80" stroke-dasharray="2 6"/><path d="M173 253L304 177"/><rect x="468" y="142" width="54" height="155" rx="21"/></g><rect x="598" y="107" width="162" height="253" fill="#d5b04f" rx="22"/><rect x="610" y="138" width="138" height="88" rx="9" fill="#C5DAD4"/><text x="627" y="194" font-size="42" fill="#132b2c">205 lx</text><circle cx="679" cy="290" r="28" fill="#254047"/></svg>'
   pic.replaceWith(fallback)
 },true)
 root.addEventListener('keydown',e=>{
 if(!root.querySelector('.lab-ui'))return
 if(e.key==='Escape'&&ui.view==='verify')return goTo('touch')
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-go]')){e.preventDefault();e.target.click()}
})
return {active,render,action}
})({...symbols});
