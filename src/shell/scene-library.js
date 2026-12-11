(function(global){
  'use strict';
  // Keep the storage key so saved scenes survive the project rename.
  const KEY='astroview-library-v1',LIMIT=30;
  function create(storage){
    function list(){
      const raw=storage.getItem(KEY);
      if(raw===null)return [];
      let rows;
      try{rows=JSON.parse(raw);}catch{throw new Error('No se pudieron leer las escenas guardadas. No se han modificado.');}
      if(!Array.isArray(rows)||rows.some(row=>!row||typeof row.id!=='string'||!row.id||typeof row.name!=='string'||!row.scene||typeof row.scene!=='object'||Array.isArray(row.scene)))throw new Error('El archivo de escenas no es compatible. No se ha modificado.');
      return rows;
    }
    function save(name,scene){
      if(typeof name!=='string'||!name.trim()||name.trim().length>40||!scene||typeof scene!=='object'||Array.isArray(scene))throw new Error('Nombre o escena no válidos.');
      const rows=list();
      if(rows.length>=LIMIT)throw new Error('Tu colección admite hasta 30 escenas.');
      const word=new Uint32Array(1);global.crypto.getRandomValues(word);
      let id=Date.now().toString(36)+'-'+word[0].toString(36);
      while(rows.some(row=>row.id===id))id+='x';
      rows.unshift({id,name:name.trim(),scene});
      storage.setItem(KEY,JSON.stringify(rows));
      return id;
    }
    function remove(id){
      const rows=list(),next=rows.filter(row=>row.id!==id);
      if(next.length!==rows.length)storage.setItem(KEY,JSON.stringify(next));
    }
    return Object.freeze({list,save,remove});
  }
  global.FlightAnglesSceneLibrary=Object.freeze({create,KEY,LIMIT});
})(globalThis);
