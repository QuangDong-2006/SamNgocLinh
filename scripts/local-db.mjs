import {existsSync,mkdirSync,writeFileSync,unlinkSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
import {spawnSync} from 'node:child_process'
import path from 'node:path'
const dir=path.join(process.env.LOCALAPPDATA, 'NgocLinhDev')
const data=path.join(dir,'data')
const pg=path.join(dir,'pgsql','bin')
const secret=()=>randomBytes(18).toString('base64url')
if(!existsSync('.env')){
  writeFileSync('.env',[
    'DATABASE_URL=postgresql://ngoclinh:'+secret()+'@127.0.0.1:55432/samngoclinh',
    'WEB_ORIGIN=http://127.0.0.1:3000','API_ORIGIN=http://127.0.0.1:4000',
    'ADMIN_EMAIL=admin@ngoclinh.local','ADMIN_PASSWORD='+secret(),
    'ADVISOR_EMAIL=tuvan@ngoclinh.local','ADVISOR_PASSWORD='+secret(),
    'OPENAI_API_KEY=', 'OPENAI_MODEL=gpt-5.4-mini','NEXT_TELEMETRY_DISABLED=1',''
  ].join('\n'),{flag:'wx'})
}
process.loadEnvFile()
const u=new URL(process.env.DATABASE_URL)
if(u.hostname!=='127.0.0.1'||u.port!=='55432'||!existsSync(path.join(pg,'pg_ctl.exe'))) throw Error('Expected the dedicated NgocLinhDev instance on 127.0.0.1:55432. See README.')
const config={cwd:dir,windowsHide:true,env:{...process.env,PGHOST:u.hostname,PGPORT:u.port,PGUSER:u.username,PGPASSWORD:decodeURIComponent(u.password),PGCLIENTENCODING:'UTF8'}}
function run(cmd,args,optional=false){
  const result=spawnSync(path.join(pg,cmd+'.exe'),args,{...config,stdio:args.includes('start')?'ignore':'pipe',encoding:'utf8',timeout:90000})
  if(result.error) throw result.error
  if(result.status!==0&&!optional)throw Error(result.stderr||result.stdout)
  return result
}
if(process.argv[2]==='stop'){
  run('pg_ctl',['-D',data,'stop','-m','fast'])
  process.exit()
}
if(!existsSync(path.join(data,'PG_VERSION'))){
  const passfile=path.join(dir,'.initpass-'+secret())
  writeFileSync(passfile,decodeURIComponent(u.password),{flag:'wx'})
  try {run('initdb',['-U',u.username,'-A','scram-sha-256','--pwfile='+passfile,'--locale=C','-E','UTF8','-D',data])}
  finally {unlinkSync(passfile)}
}
if(run('pg_ctl',['-D',data,'status'],true).status!==0)
  run('pg_ctl',['-D',data,'-l',path.join(dir,'postgres.log'),'-o','-p '+u.port+' -h 127.0.0.1','-w','start'])
if(!run('psql',['-d','postgres','-Atc',"SELECT 1 FROM pg_database WHERE datname='samngoclinh'"]).stdout.trim()) run('createdb',['samngoclinh'])
if(process.argv[2]==='backup'){
  // pg_dump is a native Windows binary. Keep its output path ASCII-safe so
  // backups also work when the project folder contains Vietnamese characters.
  const name=path.join(dir,'backup-'+Date.now()+'.dump')
  mkdirSync(path.dirname(name),{recursive:true})
  run('pg_dump',['-Fc','-d','samngoclinh','-f',name])
  run('pg_restore',['--list',name])
  console.log(name)
}
console.log(run('psql',['-d','samngoclinh','-Atc','SELECT version()']).stdout)
