/* One browser database, with transactional compare-and-write across tabs. */
(() => {
  'use strict';
  globalThis.ReadingDeskStorage = {
    open() {
      return new Promise((resolve,reject)=>{
        const request=indexedDB.open('decisions-lab-reading-desk',1);
        let settled=false;
        request.onupgradeneeded=()=>request.result.createObjectStore('library');
        request.onerror=()=>{settled=true;reject(request.error);};
        request.onblocked=()=>{settled=true;reject(Error('数据库正在等待旧页面关闭，请关闭旧页后重试。'));};
        request.onsuccess=()=>{
          const db=request.result;
          if(settled){db.close();return;}
          settled=true;db.onversionchange=()=>db.close();
          resolve({
            close:()=>db.close(),
            read(){
              return new Promise((done,fail)=>{
                const tx=db.transaction('library','readonly'), get=tx.objectStore('library').get('current');
                tx.oncomplete=()=>done(get.result??null);
                tx.onabort=()=>fail(tx.error||Error('读取失败'));
                tx.onerror=()=>{};
              });
            },
            write(expected,value){
              return new Promise((done,fail)=>{
                const tx=db.transaction('library','readwrite'), store=tx.objectStore('library'), get=store.get('current');
                let conflict=false;
                get.onsuccess=()=>{
                  if((get.result??null)!==expected){conflict=true;tx.abort();return;}
                  store.put(value,'current');
                };
                tx.oncomplete=()=>done();
                tx.onabort=()=>{const error=Error(conflict?'另一标签页已修改资料；本页停止保存。请先导出，再重新载入。':(tx.error?.message||'保存事务未完成'));error.name=conflict?'ReadingConflictError':'ReadingStorageError';fail(error);};
                tx.onerror=()=>{};
              });
            }
          });
        };
      });
    }
  };
})();
