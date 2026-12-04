// A read-only worker keeps serialization and embedded-resource scanning off the editor thread.
import {utf8Bytes} from './capacity';
export type CapacityStats={total:number;body:number;images:number;attachments:number;history:number;other:number;records:number;categories:number;imageCount:number;attachmentCount:number;historyCount:number;jsonBytes:number;time:number};
export function measureRow(stats:CapacityStats,table:string,row:any){
 const bytes=utf8Bytes(JSON.stringify(row));stats.total+=bytes;
 if(table==='records'){
  stats.records++;const html=typeof row.html==='string'?row.html:'';let resourceBytes=0;
  // Count each stored occurrence, not unique content: copies really occupy separate strings.
  for(const match of html.matchAll(/<(img|a)\b[^>]*>/gi)){
   const attr=match[1].toLowerCase()==='img'?'src':'href';
   const found=match[0].match(new RegExp('\\b'+attr+'\\s*=\\s*(["\'])(data:[^"\']*)\\1','i'));
   if(!found)continue;const size=utf8Bytes(found[2]);resourceBytes+=size;
   if(attr==='src'){stats.images+=size;stats.imageCount++;}else{stats.attachments+=size;stats.attachmentCount++;}
  }
  const htmlBytes=utf8Bytes(JSON.stringify(html));stats.body+=htmlBytes-resourceBytes;stats.other+=bytes-htmlBytes;
 }else if(table==='history'){stats.history+=bytes;stats.historyCount++;}
 else {stats.other+=bytes;if(table==='categories')stats.categories++;}
}
const empty=():CapacityStats=>({total:0,body:0,images:0,attachments:0,history:0,other:0,records:0,categories:0,imageCount:0,attachmentCount:0,historyCount:0,jsonBytes:0,time:Date.now()});
self.onmessage=()=>{const request=indexedDB.open('RecordHub');request.onerror=()=>self.postMessage({error:'无法读取本地数据库'});request.onsuccess=async()=>{const database=request.result;const stats=empty();const names=['records','categories','history','templates','prefs'];const counts:Record<string,number>={};try{for(const name of names){counts[name]=0;let key:IDBValidKey|undefined;let more=true;while(more){const batch=await new Promise<{rows:any[];key?:IDBValidKey}>((resolve,reject)=>{const tx=database.transaction(name,'readonly');const rows:any[]=[];let last:IDBValidKey|undefined;const cursor=tx.objectStore(name).openCursor(key===undefined?null:IDBKeyRange.lowerBound(key,true));cursor.onsuccess=()=>{const item=cursor.result;if(item){rows.push(item.value);last=item.key;if(rows.length<50)item.continue();}};tx.oncomplete=()=>resolve({rows,key:last});tx.onerror=tx.onabort=()=>reject(tx.error);});for(const row of batch.rows)measureRow(stats,name,row);counts[name]+=batch.rows.length;key=batch.key;more=batch.rows.length===50;await new Promise(resolve=>setTimeout(resolve,0));}}
const envelope:any={format:'RecordHub',version:2,appVersion:'1.1.0'};for(const name of names)envelope[name]=[];stats.jsonBytes=stats.total+utf8Bytes(JSON.stringify(envelope))+Object.values(counts).reduce((sum,n)=>sum+Math.max(0,n-1),0);self.postMessage({stats});}catch{self.postMessage({error:'统计失败，请重试；原数据未修改'});}finally{database.close();}};};
