export const LIMITS = { file:20*1024**2, zip:200*1024**2, json:300*1024**2 } as const;
export const utf8Bytes=(value:string)=>new TextEncoder().encode(value).byteLength;
export function checkBackupLimits(jsonBytes:number,zipBytes=0){
  if(jsonBytes>LIMITS.json)throw Error('备份 JSON 超过 300 MiB，无法生成可重新加载的备份。请按分类分批导出；历史与模板也计入容量。');
  if(zipBytes>LIMITS.zip)throw Error('压缩 ZIP 超过 200 MiB，已停止下载。请按分类分批导出。');
}
export async function requestPersistence(){return navigator.storage?.persist ? navigator.storage.persist() : null;}
export const formatBytes=(value:number)=>value===0?'0 KiB':value<1024?'不足 1 KiB':value<1024**2?`${(value/1024).toFixed(1)} KiB`:value<1024**3?`${(value/1024**2).toFixed(1)} MiB`:`${(value/1024**3).toFixed(2)} GiB`;
