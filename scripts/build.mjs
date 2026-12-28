import {build} from 'esbuild'
import {nodeModulesPolyfillPlugin} from 'esbuild-plugins-node-modules-polyfill'
import {mkdirSync,copyFileSync,rmSync,existsSync} from 'node:fs'
rmSync('dist',{recursive:true,force:true})
mkdirSync('dist')
for (const font of ['fraunces','dm-sans']){
  copyFileSync('node_modules/@fontsource-variable/'+font+'/files/'+font+'-latin-wght-normal.woff2','dist/'+font+'.woff2')
  copyFileSync('node_modules/@fontsource-variable/'+font+'/LICENSE','dist/'+font+'-license.txt')
}
for(const file of ['index.html','style.css','icon.svg'])if(existsSync('src/'+file))copyFileSync('src/'+file,'dist/'+file)
await build({entryPoints:existsSync('src/app.mjs')?['src/app.mjs','src/worker.mjs']:['src/worker.mjs'],outdir:'dist',bundle:true,format:'esm',minify:true,platform:'browser',target:'es2022',logLevel:'info',
  define:{global:'globalThis','process.env.NODE_ENV':'"production"'},
  plugins:[nodeModulesPolyfillPlugin({globals:{Buffer:true,process:true}})]})
