// Bundle the viewer as a single HTML file, including licensed fonts.
// Usage: node ui-kit/export.cjs ./5-ways-2-live-ui.html [--solo]
const fs=require('node:fs');
const path=require('node:path');
const load=(file,encoding='utf8')=>fs.readFileSync(path.join(__dirname,file),encoding);
const data=(file,mime)=>'data:'+mime+';base64,'+load(file,'base64');
const output=process.argv[2];
if(!output||!output.endsWith('.html')||path.resolve(output)===path.join(__dirname,'index.html')){
  throw new Error('Chọn đường dẫn HTML mới để xuất bản.');
}
let html=load('index.html');
const manifest=JSON.parse(load('manifest.json'));
const images=Object.fromEntries(manifest.items.map(({file})=>[file,data(file,file.endsWith('.svg')?'image/svg+xml':'image/webp')]));
const fontCSS=load('assets/fonts/fonts.css').replace(/url\(\.\/([^)]+)\)/g,(_,file)=>
  'url("'+data('assets/fonts/'+file,'font/woff2')+'")');
const licenses=['bungee','be-vietnam-pro'].map(name=>load('assets/fonts/'+name+'-LICENSE.txt')).join('\n\n');
html=html.replace(/<link rel="stylesheet" href="\.\/([^"]+)">/g,(_,file)=>{
  const css=load(file).replace('@import url("./assets/fonts/fonts.css");',()=>fontCSS)
    .replace(/url\(["'](assets\/[^"']+\.webp)["']\)/g,(_,asset)=>{
      if(!images[asset])throw new Error('Missing '+asset);
      return 'url("'+images[asset]+'")';
    });
  return '<style>\n'+css+'\n</style>';
});
html=html.replace('./assets/trim/logo.webp',()=>images['assets/trim/logo.webp']);
for(const item of manifest.items)item.file=images[item.file];
html=html.replace(/<script src="\.\/([^"]+)"><\/script>/g,(_,file)=>{
  const src=file==='assets.js'?'const KIT = '+JSON.stringify(manifest)+';':load(file);
  return '<script>\n'+src+'\n</script>';
});
html=html.replace('</head>',()=>'<script type="text/plain" id="font-licenses">'+licenses+'</script>\n</head>');
if(process.argv.includes('--solo'))html=html.replace('body class="kit"','body class="kit solo"');
fs.writeFileSync(output,html);
console.log(output,Buffer.byteLength(html),'bytes');
