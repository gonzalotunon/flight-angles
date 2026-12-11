(function(global){
  'use strict';
  function create(draw){
    let active=false,frame=null;
    function tick(time){
      frame=null;
      if(!active)return;
      try{draw(time);}catch(error){active=false;if(frame!==null)global.cancelAnimationFrame(frame);frame=null;throw error;}
      if(active&&frame===null)frame=global.requestAnimationFrame(tick);
    }
    function setActive(value){
      active=Boolean(value);
      if(active&&frame===null)frame=global.requestAnimationFrame(tick);
      else if(!active&&frame!==null){global.cancelAnimationFrame(frame);frame=null;}
    }
    return Object.freeze({setActive});
  }
  global.FlightAnglesFrameLoop=Object.freeze({create});
})(globalThis);
