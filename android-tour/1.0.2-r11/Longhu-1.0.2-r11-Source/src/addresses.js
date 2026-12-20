// Standing in the centre lobby looking south towards 37, left is +X.
// The suffix order follows the supplied 4F route. 33 has no confirmed slot.
const step=(a,b)=>Array.from({length:(b-a)/2+1},(_,i)=>a+2*i)
export const south=[1,2,...step(4,34),35,36,37,38,39,40,...step(42,72)]
export const north=[0,3,0,...step(5,31),0,0,0,0,73,74,...step(41,71),0]
export const portal=(j,s)=>s>0?[2,21,37].includes(j):j===19
export const address=(j,s,n=1)=>n===0&&portal(j,s)?0:(s>0?south[j]:north[j])
export const service=j=>j>=17&&j<=19
export const sectionName=(j,n)=>j===2?'端部通道':service(j)?n?'公共卫浴及洗衣区':j===17?'卫生间及淋浴间':'洗衣房':'电梯厅'

