const fs=require('node:fs');const path=require('node:path');const {Pool}=require('pg');require('dotenv').config();
const kind=process.argv[2];if(!['schema','seed'].includes(kind)){console.error('Uso: node scripts/run-sql.js schema|seed');process.exit(1);}
if(!process.env.DATABASE_URL){console.error('Defina DATABASE_URL en backend/.env');process.exit(1);}
(async()=>{const pool=new Pool({connectionString:process.env.DATABASE_URL});try{const sql=fs.readFileSync(path.resolve(__dirname,'../../database',`${kind}.sql`),'utf8');await pool.query(sql);console.log(`${kind}.sql ejecutado correctamente.`);}catch(e){console.error(`No se pudo ejecutar ${kind}.sql:`,e.message);process.exitCode=1;}finally{await pool.end();}})();
