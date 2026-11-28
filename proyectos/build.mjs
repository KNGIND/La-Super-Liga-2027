/* Empaqueta cada carpeta de proyectos/ en un proyecto.json que el Creador sabe importar.
   Uso:  node proyectos/build.mjs
   Cada carpeta necesita index.js (y opcionalmente style.css, index.html, meta.json con {name, mount, notes}). */
import { readdirSync, readFileSync, existsSync, writeFileSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
for (const dir of readdirSync(root)) {
    const d = join(root, dir);
    if (!statSync(d).isDirectory() || !existsSync(join(d, 'index.js'))) continue;
    const read = (f, fb = '') => (existsSync(join(d, f)) ? readFileSync(join(d, f), 'utf8') : fb);
    const meta = JSON.parse(read('meta.json', '{}'));
    const proyecto = { name: meta.name ?? dir, mount: meta.mount ?? 'global', screen: 'home', position: 'end', notes: meta.notes ?? '', js: read('index.js'), css: read('style.css'), html: read('index.html') };
    writeFileSync(join(d, 'proyecto.json'), JSON.stringify(proyecto, null, 1));
    console.log(`✔ ${dir}/proyecto.json (${Math.round(JSON.stringify(proyecto).length / 1024)} KB)`);
}
