import * as esbuild from 'esbuild';

const ctx = await esbuild.context({
  entryPoints: ['web/src/index.ts'],
  bundle: true,
  outfile: 'web/dist/bundle.js',
  format: 'esm',
  sourcemap: true,
  target: 'es2020',
});

await ctx.watch();

const { host, port } = await ctx.serve({
  servedir: 'web',
  port: 8125,
});

console.log(`Dev server running at http://${host}:${port}/`);
