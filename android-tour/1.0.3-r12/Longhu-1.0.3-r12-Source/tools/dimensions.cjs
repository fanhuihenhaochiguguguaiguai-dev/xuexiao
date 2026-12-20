// Report planar envelope measurements of the projected source outlines, in metres.
// The heights and recesses of the model are estimated separately from reference views.
const data=require('../src/footprints.json'),assert=require('node:assert/strict')
const rows=[]
for(const [key,label] of [[0,'校界'],[32,'行政楼与连桥'],[31,'图书馆'],[33,'西区教学楼 1'],[34,'西区教学楼 2'],[35,'西区教学楼 3'],[36,'西区教学楼 4'],[37,'西区教学楼 5'],[30,'曲线连廊区域'],...[23,24,25,26,27,28,29].map((id,i)=>[id,'生活区第 '+(i+1)+' 排']),[39,'看台'],[40,'球场']]){
 const p=data[key]
 assert.deepEqual(p[0],p.at(-1))
 const size=[0,1].map(j=>{const a=p.map(q=>q[j]);return Math.max(...a)-Math.min(...a)})
 let area=0
 for(let k=1;k<p.length;k++)area+=(p[k][0]*p[k-1][1]-p[k][1]*p[k-1][0])/2
 rows.push({key,label,x:+size[0].toFixed(2),z:+size[1].toFixed(2),m2:Math.abs(Math.round(area))})
}
console.log('底图沿校园局部坐标的外包尺寸。非测绘成果，数值保留一位小数。')
for(const {key,label,x,z,m2} of rows)console.log(key,label,x.toFixed(1)+' m × '+z.toFixed(1)+' m',m2+' m²')
assert.ok(rows[0].x>500&&rows[0].z>570&&rows[0].m2>260000)

