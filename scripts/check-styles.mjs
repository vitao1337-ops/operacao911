import fs from 'node:fs/promises';
import path from 'node:path';

async function walk(dir){return(await Promise.all((await fs.readdir(dir,{withFileTypes:true})).map(e=>e.isDirectory()?walk(path.join(dir,e.name)):path.join(dir,e.name)))).flat();}
const files=await walk('src');
const violations=[];
for(const file of files){const text=await fs.readFile(file,'utf8');if(file.endsWith('.css')){if(!file.endsWith('.module.css')&&!file.startsWith('src/styles/'))violations.push(`${file}: CSS fora de Modules/tokens/base`);if(/!important/.test(text))violations.push(`${file}: !important`);}if(/\.(tsx?|jsx?)$/.test(file)&&/(tailwindcss|bootstrap|styled-components|@emotion\/)/.test(text))violations.push(`${file}: stack de estilo não permitida`);}
const global=await fs.readFile('src/styles/global.css','utf8');if(/\.[a-zA-Z][\w-]*\s*\{/.test(global))violations.push('global.css contém seletor de classe de componente');
const modules=files.filter(f=>f.endsWith('.module.css'));
if(violations.length){console.error(violations.join('\n'));process.exit(1);}
console.log(`OK: ${modules.length} CSS Modules; global restrito à base; sem !important/Tailwind/Bootstrap/CSS-in-JS.`);
