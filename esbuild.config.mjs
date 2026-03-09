import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['web/src/index.ts'],
  bundle: true,
  outfile: 'web/dist/bundle.js',
  format: 'esm',
  sourcemap: true,
  target: 'es2020',
  minify: process.argv.includes('--minify'),
});
