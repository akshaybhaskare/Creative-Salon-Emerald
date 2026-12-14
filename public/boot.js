function loadScript(src){
 return new Promise(resolve=>{
 const script=document.createElement('script')
 script.src=src
 script.onload=script.onerror=resolve
 document.head.append(script)
 })
}
;(async()=>{
 if(!window.gsap)await loadScript('gsap.min.js')
 if(!window.ScrollTrigger)await loadScript('ScrollTrigger.min.js')
 await loadScript('app.js')
})()
