// Exercise the production geometry, collision grid, controls and simulation without rendering a frame.
const fs=require('node:fs'),esbuild=require('esbuild')
const res=esbuild.buildSync({entryPoints:['tools/route.js'],platform:'node',bundle:true,write:false,format:'cjs'})
new Function('require',res.outputFiles[0].text)(require)

