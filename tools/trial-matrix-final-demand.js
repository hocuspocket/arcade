// All six heroes, nine opponents, both lessons and both facings, using only pad input.
'use strict';
const assert=require('assert'),fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'),SIM=require(root+'/tools/sim-final-demand'),C=require(root+'/tools/sim-common'),A=require(root+'/games/final-demand/assets');
const out=root+'/tools/final-demand-preview/trials';fs.mkdirSync(out,{recursive:true});const rows=[];let screenshots=0;
const mask=k=>k.reduce((v,s)=>v|1<<SIM.KEY[s],0);
function run(hero,rival,lesson,face,threshold){
 const cfg={start:'practice',p1:hero.id,p2:rival.id,stage:rival.stage,seed:'31',reveal:'1'},it=SIM.boot(cfg,{text:true}),tape=[],d=new Int32Array(256);let max=0,failed=0,doneAt=-1;
 const tick=(h=[],e=[])=>{const v=mask(h)|(mask(e)<<16);tape.push(v);C.feed(it.input,v);it.game.update();const st=it.cap.stats();if(st.trial){max=Math.max(max,st.trial.step);failed=Math.max(failed,st.trial.failure);if(st.trial.count&&doneAt<0)doneAt=tape.length;}};
 const wait=(n,h=[])=>{for(let i=0;i<n;i++)tick(h);},press=(k,h=[])=>{tick([...h,k],[k]);tick(h);};
 wait(3);press('start');press('down');press('down');for(let k=0;k<8&&it.cap.stats().trial?.index!==lesson;k++)press('right');assert.equal(it.cap.stats().trial?.index,lesson);press('start');if(face<0)press('select',['left']);
 if(lesson){press('up');for(let i=0;i<70;i++){it.cap.digest(d);if(d[9]>0&&d[11]<0&&d[9]<(threshold<<8))break;tick();}press('b');for(let i=0;i<70;i++){it.cap.digest(d);if([0,1,2].includes(d[13]))break;tick();}}
 press('a');wait(5);press('a');wait(30);it.game.draw();const st=it.cap.stats();
 const r={hero:hero.id,rival:rival.id,lesson,face,threshold,success:st.trial.count===1,max,failed,damage:st.training.best,hits:st.training.hits,ticks:tape.length,doneAt,cfg,tape};
 if(r.success&&(rival.id==='audit'||(hero.id==='audit'&&rival.id==='excel'))){C.snapshot(it,path.join(out,hero.id+'-'+lesson+'-'+face+'.png'),3);screenshots++;}
 it.game.destroy();return r;
}
for(const hero of A.fighters.filter(f=>f.playable))for(const rival of A.fighters)for(const lesson of [0,1])for(const face of [1,-1]){
 let r;for(const threshold of lesson?[48,32,20]:[0]){r=run(hero,rival,lesson,face,threshold);if(r.success)break;}
 rows.push(r);console.log(JSON.stringify({...r,tape:undefined,cfg:undefined}));
}
fs.writeFileSync(out+'/routes.json',JSON.stringify({rows,screenshots,allPassed:rows.every(r=>r.success),sourceSha256:require('crypto').createHash('sha256').update(fs.readFileSync(root+'/games/final-demand/game.js')).digest('hex')},null,2)+'\n');assert(rows.every(r=>r.success),rows.filter(r=>!r.success).map(r=>[r.hero,r.rival,r.lesson,r.face].join('/')).join(', '));console.log('All '+rows.length+' real-controller combinations passed; '+screenshots+' captures.');
