const http=require('node:http'),fs=require('node:fs'),{DatabaseSync}=require('node:sqlite'),{randomUUID}=require('node:crypto'),menu=require('./public/menu.js')
process.umask(0o077)
const db=new DatabaseSync(process.env.DB_PATH||__dirname+'/appointments.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS requests (id TEXT PRIMARY KEY, received TEXT DEFAULT CURRENT_TIMESTAMP, details TEXT NOT NULL)')
if(process.argv.includes('--list')){
 for(const row of db.prepare('SELECT * FROM requests ORDER BY received DESC').iterate())console.log(row.id,row.received,JSON.parse(row.details))
 process.exit()
}
const rate=new Map()
setInterval(()=>rate.clear(),600000).unref()
const files=fs.readdirSync(__dirname+'/public')
const types={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',webp:'image/webp'}
http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 res.setHeader('Referrer-Policy','strict-origin-when-cross-origin')
 const send=(status,data={})=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
 try{
 let path=req.url.split('?')[0].slice(1)||'index.html'
 if(req.method==='GET'&&files.includes(path)){
 res.setHeader('Content-Type',types[path.split('.').pop()])
 fs.createReadStream(__dirname+'/public/'+path).pipe(res);return
 }
 if(path!=='api/book'||req.method!=='POST')return send(404)
 if(req.headers['content-type']!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return send(403)
 const key=req.socket.remoteAddress
 rate.set(key,(rate.get(key)||0)+1)
 if(rate.get(key)>60)return send(429)
 let body=''
 req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;if(body.length>4096)return send(413)}
 let d
 try{d=JSON.parse(body)}catch{return send(400)}
 const keys=['name','mobile','gender','category','service','date','time','notes']
 if(!d||Object.keys(d).length!==8||keys.some(k=>typeof d[k]!=='string'))return send(400)
 const {name,mobile,gender,category,service,date,time,notes}=d
 const item=Object.hasOwn(menu,category)&&menu[category].find(s=>s[0]===service)
 const stamp=date+'T'+time
 const dateObj=new Date(stamp+'Z')
 if(!item||!name.trim()||name.length>80||notes.length>500||!/^([6-9]\d{9})$/.test(mobile)||!['Male','Female','Other'].includes(gender)||!/^\d{4}-\d\d-\d\d$/.test(date)||!/^\d\d:(00|30)$/.test(time)||!Number.isFinite(+dateObj)||dateObj.toISOString().slice(0,16)!==stamp||+dateObj<=Date.now()+19800000||time<'09:00'||dateObj.getUTCHours()*60+dateObj.getUTCMinutes()+item[2]>1320)return send(422)
 const id=randomUUID().slice(0,13)
 db.prepare('INSERT INTO requests(id,details) VALUES(?,?)').run(id,JSON.stringify(d))
 send(201,{id})
 }catch{send(500)}
}).listen(process.env.PORT||3000,()=>console.log('Salon running on port '+(process.env.PORT||3000)))
