const l=new Set(`select from where join left right inner outer full cross on and or not in as order by group having limit offset
   desc asc distinct count sum avg min max case when then else end is null true false like ilike between with recursive
   union all intersect except explain analyze create table view if exists primary foreign key references unique check
   default insert into values update set delete returning begin commit rollback cast alter drop truncate index over
   partition rows preceding following row current column constraint using
   document kv config vault put get graph node edge shortest_path algorithm vector dim metric search
   similar to mode exact timeseries metrics hypertable time_column chunk_interval queue work push lpush
   events hll sketch filter add upsert grant revoke deny`.split(/\s+/)),c=new Set(`int integer smallint bigint serial float double real decimal numeric boolean bool text varchar char uuid json jsonb
   blob bytea date time timestamp timestamptz interval money currency country2 country3 geopoint ipaddr port`.split(/\s+/)),u=/--[^\r\n]*|\/\*[\s\S]*?(?:\*\/|$)|'(?:''|[^'])*(?:'|$)|"(?:""|[^"])*(?:"|$)|(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[\p{L}_][\p{L}\p{M}\p{N}_$]*|::|\s+|[\s\S]/gu,d={tokenize(a){const n=[];let r="",o=!1;for(const[e]of a.matchAll(u)){const i=e.toLowerCase();let t="text";e.startsWith("--")||e.startsWith("/*")?t="comment":e[0]==="'"||e[0]==='"'?t="string":/^(?:\d|\.\d)/.test(e)?t="number":r!=="."&&(o&&c.has(i)?t="type":l.has(i)&&(t="keyword")),t!=="comment"&&/\S/.test(e)&&(r=e,o=i==="as"||e==="::"||e[0]==='"'||t==="text"&&/^[\p{L}_]/u.test(e));const s=n.at(-1);t==="text"&&s?.kind==="text"?s.value+=e:n.push({kind:t,value:e})}return n}};export{d as sqlCodeGrammar};
