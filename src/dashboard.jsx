import { useState, useRef, useEffect } from "react";
import { apiFetch, useCollection } from "../studio/react.jsx";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

// ─────────────────────────────────────────────────────────────────────────────
// SUITE COLORS
// ─────────────────────────────────────────────────────────────────────────────
const C = {
  dark:        "transparent",
  card:        "#FFFFFF",
  surface:     "#F2F4F8",
  border:      "#D8DDE8",
  borderLight: "#BCC4D4",
  purple:      "#B4326A",
  purpleLight: "#8F2453",
  pink:        "#B4326A",
  pinkLight:   "#8F2453",
  coral:       "#A34A12",
  white:       "#1B2340",
  muted:       "#56607E",
  mutedLight:  "#414B69",
};

// ─────────────────────────────────────────────────────────────────────────────
// PLATFORM CONFIG
// ─────────────────────────────────────────────────────────────────────────────
const PLATFORMS = [
  { id: "instagram", label: "Instagram", color: "#B4326A", icon: "Ig" },
  { id: "tiktok",    label: "TikTok",    color: "#1B2340", icon: "Tt" },
  { id: "youtube",   label: "YouTube",   color: "#A3231F", icon: "Yt" },
  { id: "twitter",   label: "X",         color: "#56607E", icon: "X"  },
  { id: "bluesky",   label: "Bluesky",   color: "#1464B8", icon: "Bs" },
  { id: "linkedin",  label: "LinkedIn",  color: "#0A6C74", icon: "Li" },
];

// Assignees come from the live roster in People.
const useTeamNames = () => useCollection("people")[0].filter((p) => p.status !== "former").map((p) => p.name);

// ─────────────────────────────────────────────────────────────────────────────
// SEED DATA
// ─────────────────────────────────────────────────────────────────────────────
// Shown only when a platform is not connected. All values are fictional sample data and are labelled as such in the UI.
const DUMMY = {
  instagram: { followers:12480, growth:2.8,  impressions:184000, engagement:4.6, reach:96500,  clicks:2310 },
  tiktok:    { followers:8730,  growth:6.4,  impressions:402000, engagement:8.9, reach:258000, clicks:5120 },
  youtube:   { followers:5190,  growth:1.9,  impressions:91000,  engagement:5.7, reach:61000,  clicks:1480 },
  twitter:   { followers:3340,  growth:-0.6, impressions:47500,  engagement:2.2, reach:29800,  clicks:760  },
  bluesky:   { followers:1870,  growth:3.3,  impressions:12900,  engagement:6.1, reach:8800,   clicks:190  },
  linkedin:  { followers:940,   growth:1.1,  impressions:15200,  engagement:3.8, reach:11700,  clicks:420  },
};
const WEEKLY = [
  { day:"Mon", instagram:5200, tiktok:9100,  youtube:2400, twitter:1300, bluesky:380, linkedin:420 },
  { day:"Tue", instagram:5800, tiktok:10400, youtube:2700, twitter:1500, bluesky:410, linkedin:510 },
  { day:"Wed", instagram:4900, tiktok:8800,  youtube:2300, twitter:1200, bluesky:350, linkedin:480 },
  { day:"Thu", instagram:6300, tiktok:11800, youtube:3100, twitter:1700, bluesky:470, linkedin:530 },
  { day:"Fri", instagram:7100, tiktok:13600, youtube:3500, twitter:1900, bluesky:520, linkedin:450 },
  { day:"Sat", instagram:8400, tiktok:16200, youtube:4100, twitter:2100, bluesky:590, linkedin:260 },
  { day:"Sun", instagram:7600, tiktok:14900, youtube:3800, twitter:1800, bluesky:540, linkedin:240 },
];
const SENTIMENT = [
  { name:"Positive", value:61, color:"#1C6B3A" },
  { name:"Neutral",  value:28, color:"#8F9AB5" },
  { name:"Negative", value:11, color:"#A34A12" },
];
const COMMENTS_DATA = [
  { id:1, platform:"tiktok",   user:"@retrowave_dev", text:"This is exactly the vibe I needed — love the pixel art", sentiment:"positive", time:"2h", likes:87 },
  { id:2, platform:"tiktok",   user:"@indiegamefan",  text:"Wishlisted! What engine are you building on?",                    sentiment:"positive", time:"3h", likes:42 },
  { id:3, platform:"bluesky",  user:"studio.bsky",    text:"The lantern look is so well done. Following for updates",  sentiment:"positive", time:"4h", likes:18 },
  { id:4, platform:"twitter",  user:"@harborlight", text:"When's the demo dropping? Been watching since day 1",            sentiment:"positive", time:"5h", likes:31 },
  { id:5, platform:"twitter",  user:"@pixelskeptic",  text:"Three games at once feels risky. What's the plan?",      sentiment:"negative", time:"6h", likes:9  },
  { id:6, platform:"youtube",  user:"@8bitreviewer",  text:"Audio mix on the studio tour is a bit low, but the content is great",   sentiment:"neutral",  time:"8h", likes:23 },
];
const MSGS_DATA = [
  { id:1, from:"Priya", time:"9:14 AM",  text:"Studio tour edit is ready for review",   unread:true  },
  { id:2, from:"You",   time:"9:22 AM",  text:"On it — will check before noon."                         },
  { id:3, from:"Priya", time:"9:24 AM",  text:"Should we push the LinkedIn post to next week?"          },
  { id:4, from:"You",   time:"9:31 AM",  text:"Good call. Move it to Thursday."                       },
  { id:5, from:"Priya", time:"10:02 AM", text:"Ember Coast devlog clip is cut and ready for TikTok", unread:true },
];

// ─────────────────────────────────────────────────────────────────────────────
// CMS SEED  (Topics — update when spreadsheet provided)
// ─────────────────────────────────────────────────────────────────────────────
const CMS_STATUSES = [
  { id:"needs_record", label:"To film",       color:"#7A4B00", bg:"#FBEBC8", border:"#E8CE8C" },
  { id:"editing",      label:"In editing",    color:"#8F2453", bg:"#F9E4ED", border:"#E7B4CB" },
  { id:"needs_post",   label:"Ready to post", color:"#2747C9", bg:"#E3E8FA", border:"#B7C3F0" },
  { id:"posted",       label:"Posted",        color:"#1C6B3A", bg:"#DDF1E3", border:"#A9D8B8" },
];

// ─────────────────────────────────────────────────────────────────────────────
// PROJECTS / PM SEED
// ─────────────────────────────────────────────────────────────────────────────
const TICKET_STATUSES = [
  { id:"backlog",     label:"Backlog",     color:"#56607E", bg:"#EAEEF5", border:"#D8DDE8" },
  { id:"todo",        label:"To do",       color:"#8F2453", bg:"#F9E4ED", border:"#E7B4CB" },
  { id:"in_progress", label:"In progress", color:"#2747C9", bg:"#E3E8FA", border:"#B7C3F0" },
  { id:"review",      label:"In review",   color:"#7A4B00", bg:"#FBEBC8", border:"#E8CE8C" },
  { id:"done",        label:"Done",        color:"#1C6B3A", bg:"#DDF1E3", border:"#A9D8B8" },
];
const PRIORITY_LEVELS = [
  { id:"critical", label:"Critical", color:"#A3231F" },
  { id:"high",     label:"High",     color:"#A34A12" },
  { id:"med",      label:"Medium",   color:"#7A4B00" },
  { id:"low",      label:"Low",      color:"#56607E" },
];

// ─────────────────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────────────────
// Metrics a platform API does not provide arrive as null and render as an em dash, never as 0 or an estimate.
function fmt(n) { return n==null?"—":n>=1e6?(n/1e6).toFixed(1)+"M":n>=1000?(n/1000).toFixed(1)+"K":String(n); }
const pct = (n) => n==null?"—":`${n}%`;
const signedPct = (n) => n==null?"—":`${n>0?"+":""}${n}%`;
function getPl(id)   { return PLATFORMS.find(p=>p.id===id); }
function getSt(id)   { return CMS_STATUSES.find(s=>s.id===id); }
function getTkSt(id) { return TICKET_STATUSES.find(s=>s.id===id); }
function getPr(id)   { return PRIORITY_LEVELS.find(p=>p.id===id); }

function ScBadge({ status }) {
  const m = { scheduled:`bg-green-100 text-green-900 border-green-300`, draft:`bg-amber-100 text-amber-900 border-amber-300`, review:`bg-blue-100 text-blue-900 border-blue-300` };
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${m[status]||m.draft}`}>{status[0].toUpperCase()+status.slice(1)}</span>;
}

// Card wrapper using brand surface color
function Card({ children, className="" }) {
  return <div className={`rounded-xl border p-5 ${className}`} style={{background:C.card,borderColor:C.border}}>{children}</div>;
}

// ─────────────────────────────────────────────────────────────────────────────
// LIVE DATA HOOK
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// AI AGENT
// ─────────────────────────────────────────────────────────────────────────────

function AIAgent() {
  const [messages, setMessages] = useState([
    { role:"assistant", content:"Ask for post ideas, a week’s plan, or a read on your library. I build suggestions from tickets the team has finished and what is already in Content." }
  ]);
  const [input, setInput]   = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth"}); },[messages,loading]);

  async function send(overrideMsg) {
    const text = overrideMsg||input.trim(); if(!text) return;
    setInput("");
    const newMessages = [...messages,{role:"user",content:text}];
    setMessages(newMessages); setLoading(true);
    try {
      // The server chooses the model; the browser only sends the conversation.
      const res = await apiFetch("/api/ai",{ method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ messages:newMessages })});
      const data = await res.json();
      const reply = data.content?.find(b=>b.type==="text")?.text||"Sorry, something went wrong.";
      setMessages(m=>[...m,{role:"assistant",content:reply}]);
    } catch { setMessages(m=>[...m,{role:"assistant",content:"Connection error — please try again."}]); }
    setLoading(false);
  }

  const QUICK_PROMPTS = [
    "Suggest three ideas for Ember Coast",
    "What should we post about Deepwell?",
    "Ideas to introduce Closing Shift",
    "Look at our library. What should we do next?",
    "Plan a week of posts for Ember Coast",
  ];

  function renderMessage(msg) {
    return msg.content.split("\n").map((line,i)=>{
      if(line.startsWith("**")&&line.includes("**")){const parts=line.split(/(\*\*[^*]+\*\*)/g);return<p key={i} className="mb-1">{parts.map((p,j)=>p.startsWith("**")?<strong key={j} style={{color:C.pinkLight}}>{p.replace(/\*\*/g,"")}</strong>:<span key={j}>{p}</span>)}</p>;}
      if(line.startsWith("Hook:")||line.startsWith("Why it works:")||line.startsWith("Caption:")){const[label,...rest]=line.split(":");return<p key={i} className="mb-1"><span className="font-semibold" style={{color:C.purple}}>{label}:</span>{rest.join(":")}</p>;}
      if(line.match(/^\d+\./))return<p key={i} className="mb-1 pl-2">{line.split(/(\*\*[^*]+\*\*)/g).map((p,j)=>p.startsWith("**")?<strong key={j}>{p.replace(/\*\*/g,"")}</strong>:p)}</p>;
      if(line==="")return<div key={i} className="h-2"/>;
      return<p key={i} className="mb-0.5">{line}</p>;
    });
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-5 flex items-center gap-4" style={{background:C.card,border:`1px solid ${C.border}`}}>
        <div className="flex-1">
          <p className="font-bold text-base" style={{color:C.white}}>Post ideas</p>
          <p className="text-xs mt-0.5" style={{color:C.muted}}>Put together from templates and live studio data, not a language model</p>
        </div>
      </div>

      <div>
        <p className="text-xs font-semibold mb-2" style={{color:C.muted}}>Try one of these</p>
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((p,i)=>(
            <button key={i} onClick={()=>send(p)} disabled={loading}
              className="text-xs px-3 py-1.5 rounded-full transition-all disabled:opacity-40"
              style={{border:`1px solid ${C.border}`,background:C.surface,color:C.mutedLight}}>
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden" style={{border:`1px solid ${C.border}`}}>
        <div className="h-[420px] overflow-y-auto p-5 space-y-4" style={{background:C.dark}}>
          {messages.map((msg,i)=>(
            <div key={i} className={`flex ${msg.role==="user"?"justify-end":"justify-start"}`}>
              
              <div className="max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
                style={msg.role==="user"?{background:C.pink,color:"#fff",borderRadius:"16px 16px 4px 16px"}:{background:C.card,border:`1px solid ${C.border}`,color:C.white,borderRadius:"4px 16px 16px 16px"}}>
                {msg.role==="assistant"?renderMessage(msg):msg.content}
              </div>
            </div>
          ))}
          {loading&&(
            <div className="flex justify-start">
              
              <div className="rounded-2xl px-4 py-3" style={{background:C.card,border:`1px solid ${C.border}`}}>
                <div className="flex gap-1 items-center h-5">{[0,150,300].map(d=><div key={d} className="w-2 h-2 rounded-full animate-bounce" style={{background:C.purple,animationDelay:`${d}ms`}}/>)}</div>
              </div>
            </div>
          )}
          <div ref={bottomRef}/>
        </div>
        <div className="p-3 flex gap-2" style={{background:C.card,borderTop:`1px solid ${C.border}`}}>
          <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&!loading&&send()}
            placeholder="Ask for content ideas, trend analysis, campaign strategy…" disabled={loading}
            className="flex-1 rounded-xl px-4 py-2.5 text-sm outline-none disabled:opacity-50"
            style={{background:C.surface,border:`1px solid ${C.border}`,color:C.white}}/>
          <button onClick={()=>send()} disabled={loading||!input.trim()}
            className="px-5 py-2.5 text-xs font-semibold rounded-xl transition-opacity disabled:opacity-40"
            style={{background:C.pink,color:"#fff"}}>Send</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ANALYTICS
// ─────────────────────────────────────────────────────────────────────────────
function Analytics({ liveData, available }) {
  const [active, setActive] = useState("tiktok");
  const data   = liveData[active]||DUMMY[active];
  const isLive = available[active];
  const plat   = getPl(active);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {PLATFORMS.map(p=>(
          <button key={p.id} onClick={()=>setActive(p.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border"
            style={active===p.id?{background:p.color,color:"#fff",borderColor:p.color}:{background:C.surface,color:C.mutedLight,borderColor:C.border}}>
            {p.label}
            {available[p.id]&&<span className="w-1.5 h-1.5 rounded-full bg-green-600"/>}
          </button>
        ))}
      </div>

      {isLive
        ? <div className="rounded-xl p-4 flex items-center gap-3" style={{background:"#DDF1E3",border:"1px solid #A9D8B8"}}><span className="text-xl">{plat?.icon}</span><p className="text-sm text-green-800">Showing <strong>{data.source==="demo"?"demo data (fictional)":"live data"}</strong> for {plat?.label}.{data.source!=="demo"&&data.unavailable?.length>0&&<span style={{color:C.muted}}> Not provided by the platform API: {data.unavailable.join(", ")} (shown as —).</span>}</p></div>
        : <div className="rounded-xl p-4 flex items-center gap-3" style={{background:C.surface,border:`1px dashed ${C.border}`}}><span className="text-xl">{plat?.icon}</span><p className="text-sm" style={{color:C.muted}}>Showing <strong style={{color:C.white}}>sample data</strong> for {plat?.label}. Connecting real accounts needs a server, which this demo does not have.</p></div>
      }

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {[{l:"Followers",v:fmt(data.followers)},{l:"Growth",v:signedPct(data.growth),c:data.growth>0?"#1C6B3A":data.growth<0?"#A34A12":C.mutedLight},{l:"Impressions",v:fmt(data.impressions)},{l:"Eng. Rate",v:pct(data.engagement)},{l:"Reach",v:fmt(data.reach)},{l:"Clicks",v:fmt(data.clicks)}].map(k=>(
          <div key={k.l} className="rounded-xl p-4 border" style={{background:C.card,borderColor:C.border}}>
            <p className="text-xs font-medium mb-1" style={{color:C.muted}}>{k.l}</p>
            <p className="text-xl font-bold" style={{color:k.c||C.white}}>{k.v}</p>
          </div>
        ))}
      </div>
      <Card>
        <p className="text-sm font-semibold mb-4" style={{color:C.white}}>Weekly Impressions — All Platforms (sample series)</p>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={WEEKLY}>
            <defs>{PLATFORMS.map(p=><linearGradient key={p.id} id={`g${p.id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={p.color} stopOpacity={0.3}/><stop offset="95%" stopColor={p.color} stopOpacity={0}/></linearGradient>)}</defs>
            <XAxis dataKey="day" tick={{fontSize:11,fill:C.muted}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:11,fill:C.muted}} axisLine={false} tickLine={false} tickFormatter={fmt}/>
            <Tooltip formatter={(v,n)=>[fmt(v),getPl(n)?.label||n]} contentStyle={{borderRadius:10,border:`1px solid ${C.border}`,background:C.card,color:C.white,fontSize:12}}/>
            {PLATFORMS.map(p=><Area key={p.id} type="monotone" dataKey={p.id} stroke={p.color} fill={`url(#g${p.id})`} strokeWidth={active===p.id?2.5:1} strokeOpacity={active===p.id?1:0.35} dot={false}/>)}
          </AreaChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CMS
// ─────────────────────────────────────────────────────────────────────────────
function CMS() {
  const teamNames = useTeamNames();
  const [items, setItems] = useCollection("content");
  const [view,    setView]    = useState("board");
  const [filter,  setFilter]  = useState("all");
  const [search,  setSearch]  = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [newItem, setNewItem] = useState({title:"",type:"Video",status:"needs_record",platforms:[],assignee:"",due:"",notes:"",tags:""});

  const filtered = items.filter(item=>{
    const matchStatus = filter==="all"||item.status===filter;
    const matchSearch = !search||item.title.toLowerCase().includes(search.toLowerCase())||item.tags.join(" ").includes(search.toLowerCase());
    return matchStatus&&matchSearch;
  });
  function addItem(){if(!newItem.title)return;setItems(p=>[...p,{...newItem,id:Date.now(),tags:typeof newItem.tags==="string"?newItem.tags.split(",").map(t=>t.trim()).filter(Boolean):newItem.tags}]);setNewItem({title:"",type:"Video",status:"needs_record",platforms:[],assignee:"",due:"",notes:"",tags:""});setShowAdd(false);}
  function updateStatus(id,status){const it=items.find(i=>i.id===id);setItems(p=>p.map(i=>i.id===id?{...i,status}:i),status==="posted"?`Posted “${it.title}”`:`Moved “${it.title}” to ${getSt(status).label.toLowerCase()}`);}
  function deleteItem(id){setItems(p=>p.filter(i=>i.id!==id));}
  function togglePlatform(platId){setNewItem(p=>({...p,platforms:p.platforms.includes(platId)?p.platforms.filter(x=>x!==platId):[...p.platforms,platId]}));}
  const counts = CMS_STATUSES.reduce((acc,s)=>({...acc,[s.id]:items.filter(i=>i.status===s.id).length}),{});

  const inputStyle = {background:C.surface,border:`1px solid ${C.border}`,color:C.white,borderRadius:"8px",padding:"8px 12px",fontSize:"14px",outline:"none",width:"100%"};

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {CMS_STATUSES.map(s=>(
          <button key={s.id} onClick={()=>setFilter(filter===s.id?"all":s.id)}
            className="rounded-xl p-4 border text-left transition-all"
            style={{background:s.bg,borderColor:filter===s.id?s.color:s.border,boxShadow:filter===s.id?`0 0 0 2px ${s.color}44`:"none"}}>
            <div className="flex items-center justify-between mb-1"><span className="text-lg">{s.icon}</span><span className="text-2xl font-bold" style={{color:s.color}}>{counts[s.id]}</span></div>
            <p className="text-xs font-semibold" style={{color:s.color}}>{s.label}</p>
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search content…"
          style={{...inputStyle,width:"180px"}}/>
        <div className="flex gap-1 rounded-lg p-1" style={{background:C.surface}}>
          {["board","list"].map(v=><button key={v} onClick={()=>setView(v)} className="px-3 py-1 rounded-md text-xs font-medium transition-all" style={view===v?{background:C.purple,color:"#fff"}:{color:C.muted}}>{v[0].toUpperCase()+v.slice(1)}</button>)}
        </div>
        <button onClick={()=>setShowAdd(!showAdd)} className="ml-auto px-3 py-1.5 text-xs font-semibold rounded-lg" style={{background:C.pink,color:"#fff"}}>+ Add Content</button>
      </div>

      {showAdd&&(
        <div className="rounded-xl border p-5 space-y-4" style={{background:C.card,borderColor:C.border}}>
          <p className="text-sm font-semibold" style={{color:C.white}}>New Content Piece</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="md:col-span-2"><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Title *</label><input value={newItem.title} onChange={e=>setNewItem(p=>({...p,title:e.target.value}))} placeholder="Content title" style={inputStyle}/></div>
            <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Type</label><select value={newItem.type} onChange={e=>setNewItem(p=>({...p,type:e.target.value}))} style={inputStyle}>{["Video","Article","Carousel","Story","Thread","Reel","Update","Podcast"].map(t=><option key={t}>{t}</option>)}</select></div>
            <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Status</label><select value={newItem.status} onChange={e=>setNewItem(p=>({...p,status:e.target.value}))} style={inputStyle}>{CMS_STATUSES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></div>
            <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Assignee</label><select value={newItem.assignee} onChange={e=>setNewItem(p=>({...p,assignee:e.target.value}))} style={inputStyle}><option value="">Unassigned</option>{teamNames.map(m=><option key={m}>{m}</option>)}</select></div>
            <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Due Date</label><input type="date" value={newItem.due} onChange={e=>setNewItem(p=>({...p,due:e.target.value}))} style={inputStyle}/></div>
            <div className="md:col-span-2"><label className="text-xs font-medium block mb-2" style={{color:C.muted}}>Platforms</label><div className="flex flex-wrap gap-2">{PLATFORMS.map(p=><button key={p.id} onClick={()=>togglePlatform(p.id)} className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-all" style={newItem.platforms.includes(p.id)?{background:p.color,color:"#fff",borderColor:p.color}:{background:C.surface,color:C.muted,borderColor:C.border}}>{p.label}</button>)}</div></div>
            <div className="md:col-span-2"><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Notes</label><textarea value={newItem.notes} onChange={e=>setNewItem(p=>({...p,notes:e.target.value}))} rows={2} placeholder="Production notes…" style={{...inputStyle,resize:"none"}}/></div>
            <div className="md:col-span-2"><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Tags (comma separated)</label><input value={typeof newItem.tags==="string"?newItem.tags:newItem.tags.join(", ")} onChange={e=>setNewItem(p=>({...p,tags:e.target.value}))} placeholder="game, launch, trending" style={inputStyle}/></div>
          </div>
          <div className="flex gap-2">
            <button onClick={addItem} className="px-4 py-1.5 text-xs font-semibold rounded-lg" style={{background:C.pink,color:"#fff"}}>Add to CMS</button>
            <button onClick={()=>setShowAdd(false)} className="px-4 py-1.5 text-xs font-medium rounded-lg" style={{color:C.muted}}>Cancel</button>
          </div>
        </div>
      )}

      {view==="board"&&(
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {CMS_STATUSES.map(col=>{
            const colItems=filtered.filter(i=>i.status===col.id);
            return(
              <div key={col.id} className="rounded-xl border p-3 space-y-2 min-h-[200px]" style={{background:col.bg,borderColor:col.border}}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-1.5"><span>{col.icon}</span><span className="text-xs font-bold" style={{color:col.color}}>{col.label}</span></div>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{background:col.color}}>{colItems.length}</span>
                </div>
                {colItems.map(item=>(
                  <div key={item.id} className="rounded-lg border p-3 hover:brightness-110 transition-all cursor-default" style={{background:C.card,borderColor:C.border}}>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-xs font-semibold leading-tight flex-1" style={{color:C.white}}>{item.title}</p>
                      <span className="text-xs px-1.5 py-0.5 rounded flex-shrink-0" style={{background:C.surface,color:C.muted}}>{item.type}</span>
                    </div>
                    <div className="flex flex-wrap gap-1 mb-2">{item.platforms.map(pid=>{const pl=getPl(pid);return<span key={pid} className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{background:pl?.color+"22",color:pl?.color}}>{pl?.label}</span>;})}</div>
                    {item.notes&&<p className="text-[11px] mb-2 leading-tight" style={{color:C.muted}}>{item.notes}</p>}
                    <div className="flex items-center justify-between">
                      <span className="text-[10px]" style={{color:C.muted}}>{item.assignee} · {item.due}</span>
                      <select value={item.status} onChange={e=>updateStatus(item.id,e.target.value)} className="text-[10px] rounded px-1 py-0.5 outline-none cursor-pointer" style={{background:C.surface,border:`1px solid ${C.border}`,color:col.color}}>
                        {CMS_STATUSES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
                      </select>
                    </div>
                  </div>
                ))}
                {colItems.length===0&&<p className="text-xs text-center py-6 opacity-40" style={{color:col.color}}>No items</p>}
              </div>
            );
          })}
        </div>
      )}

      {view==="list"&&(
        <div className="rounded-xl border overflow-hidden" style={{background:C.card,borderColor:C.border}}>
          <table className="w-full text-sm">
            <thead><tr style={{borderBottom:`1px solid ${C.border}`,background:C.surface}}>
              {["Title","Type","Status","Platforms","Assignee","Due",""].map(h=><th key={h} className="text-left text-xs font-semibold px-4 py-3" style={{color:C.muted}}>{h}</th>)}
            </tr></thead>
            <tbody>{filtered.map((item,i)=>(
              <tr key={item.id} style={{borderBottom:`1px solid ${C.border}`,background:i%2===0?C.card:C.surface+"80"}}>
                <td className="px-4 py-3"><p className="font-medium text-xs" style={{color:C.white}}>{item.title}</p>{item.notes&&<p className="text-[11px] mt-0.5 truncate max-w-[200px]" style={{color:C.muted}}>{item.notes}</p>}</td>
                <td className="px-3 py-3"><span className="text-xs px-2 py-0.5 rounded-full" style={{background:C.surface,color:C.muted}}>{item.type}</span></td>
                <td className="px-3 py-3"><select value={item.status} onChange={e=>updateStatus(item.id,e.target.value)} className="text-xs rounded-lg px-2 py-1 outline-none cursor-pointer font-medium" style={{background:C.surface,border:`1px solid ${C.border}`,color:getSt(item.status)?.color}}>{CMS_STATUSES.map(s=><option key={s.id} value={s.id}>{s.icon} {s.label}</option>)}</select></td>
                <td className="px-3 py-3"><div className="flex flex-wrap gap-1">{item.platforms.map(pid=>{const pl=getPl(pid);return<span key={pid} className="text-[10px] px-1 rounded" style={{background:pl?.color+"22",color:pl?.color}}>{pl?.icon}</span>;})}</div></td>
                <td className="px-3 py-3 text-xs" style={{color:C.muted}}>{item.assignee}</td>
                <td className="px-3 py-3 text-xs" style={{color:C.muted}}>{item.due}</td>
                <td className="px-3 py-3"><button onClick={()=>deleteItem(item.id)} className="text-xs transition-colors" style={{color:C.border}} onMouseEnter={e=>e.target.style.color=C.pink} onMouseLeave={e=>e.target.style.color=C.border}>✕</button></td>
              </tr>
            ))}</tbody>
          </table>
          {filtered.length===0&&<div className="text-center py-12 text-sm" style={{color:C.muted}}>No content matches your filter.</div>}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROJECTS — full PM tool
// ─────────────────────────────────────────────────────────────────────────────
const BLANK_TICKET = { title:"", description:"", assignee:"", due:"", priority:"med", platforms:[], status:"todo", tags:"" };

function TicketModal({ ticket, onSave, onClose }) {
  const teamNames = useTeamNames();
  const [form, setForm] = useState(ticket||BLANK_TICKET);
  function togglePl(id){ setForm(f=>({...f,platforms:f.platforms.includes(id)?f.platforms.filter(x=>x!==id):[...f.platforms,id]})); }

  const inputStyle = {background:C.surface,border:`1px solid ${C.border}`,color:C.white,borderRadius:"8px",padding:"8px 12px",fontSize:"14px",outline:"none",width:"100%"};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(0,0,0,0.7)"}}>
      <div className="w-full max-w-lg rounded-2xl border p-6 space-y-4 max-h-[90vh] overflow-y-auto" style={{background:C.card,borderColor:C.border}}>
        <div className="flex items-center justify-between">
          <p className="text-base font-bold" style={{color:C.white}}>{ticket?.id?"Edit Ticket":"New Ticket"}</p>
          <button onClick={onClose} className="text-sm" style={{color:C.muted}}>✕</button>
        </div>

        <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Title *</label>
          <input value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))} placeholder="What needs to be done?" style={inputStyle}/></div>

        <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Description</label>
          <textarea value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={3} placeholder="More detail…" style={{...inputStyle,resize:"none"}}/></div>

        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Assignee</label>
            <select value={form.assignee} onChange={e=>setForm(f=>({...f,assignee:e.target.value}))} style={inputStyle}>
              <option value="">Unassigned</option>
              {teamNames.map(m=><option key={m}>{m}</option>)}
            </select></div>
          <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Due Date</label>
            <input type="date" value={form.due} onChange={e=>setForm(f=>({...f,due:e.target.value}))} style={inputStyle}/></div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Priority</label>
            <select value={form.priority} onChange={e=>setForm(f=>({...f,priority:e.target.value}))} style={{...inputStyle,color:getPr(form.priority)?.color||C.white}}>
              {PRIORITY_LEVELS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
            </select></div>
          <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Status</label>
            <select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} style={{...inputStyle,color:getTkSt(form.status)?.color||C.white}}>
              {TICKET_STATUSES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
            </select></div>
        </div>

        <div><label className="text-xs font-medium block mb-2" style={{color:C.muted}}>Platforms (multi-select)</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map(p=>(
              <button key={p.id} onClick={()=>togglePl(p.id)} type="button"
                className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border transition-all"
                style={form.platforms.includes(p.id)?{background:p.color,color:"#fff",borderColor:p.color}:{background:C.surface,color:C.muted,borderColor:C.border}}>
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div><label className="text-xs font-medium block mb-1" style={{color:C.muted}}>Tags (comma separated)</label>
          <input value={form.tags} onChange={e=>setForm(f=>({...f,tags:e.target.value}))} placeholder="video, launch, community" style={inputStyle}/></div>

        <div className="flex gap-2 pt-2">
          <button onClick={()=>form.title&&onSave(form)} className="flex-1 py-2 text-sm font-semibold rounded-lg" style={{background:C.pink,color:"#fff"}}>
            {ticket?.id?"Save Changes":"Create Ticket"}
          </button>
          <button onClick={onClose} className="px-4 py-2 text-sm rounded-lg" style={{background:C.surface,color:C.muted}}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

function Projects() {
  const teamNames = useTeamNames();
  const [tickets, setTickets] = useCollection("marketing");
  const [view,        setView]        = useState("board");
  const [showModal,   setShowModal]   = useState(false);
  const [editTicket,  setEditTicket]  = useState(null);
  const [filterBy,    setFilterBy]    = useState({ assignee:"all", priority:"all", platform:"all" });
  const [search,      setSearch]      = useState("");

  function saveTicket(form) {
    const tags = typeof form.tags==="string"?form.tags.split(",").map(t=>t.trim()).filter(Boolean):form.tags;
    if(form.id) { setTickets(p=>p.map(t=>t.id===form.id?{...form,tags}:t)); }
    else { setTickets(p=>[...p,{...form,tags,id:Date.now()}]); }
    setShowModal(false); setEditTicket(null);
  }
  function deleteTicket(id){ setTickets(p=>p.filter(t=>t.id!==id)); }
  function moveTicket(id,status){ setTickets(p=>p.map(t=>t.id===id?{...t,status}:t)); }

  const filtered = tickets.filter(t=>{
    if(filterBy.assignee!=="all"&&t.assignee!==filterBy.assignee) return false;
    if(filterBy.priority!=="all"&&t.priority!==filterBy.priority) return false;
    if(filterBy.platform!=="all"&&!t.platforms.includes(filterBy.platform)) return false;
    if(search&&!t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const stats = { total:tickets.length, done:tickets.filter(t=>t.status==="done").length, inProgress:tickets.filter(t=>t.status==="in_progress").length };

  const inputStyle = {background:C.surface,border:`1px solid ${C.border}`,color:C.white,borderRadius:"8px",padding:"6px 10px",fontSize:"13px",outline:"none"};

  function TicketCard({ t }) {
    const pr   = getPr(t.priority);
    const st   = getTkSt(t.status);
    return (
      <div className="rounded-xl border p-4 space-y-3 hover:brightness-110 transition-all" style={{background:C.card,borderColor:C.border}}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold leading-tight flex-1" style={{color:C.white}}>{t.title}</p>
          <div className="flex gap-1 flex-shrink-0">
            <button onClick={()=>{setEditTicket(t);setShowModal(true);}} className="text-xs px-1.5 py-0.5 rounded transition-colors" style={{color:C.muted}} title="Edit">Edit</button>
            <button onClick={()=>deleteTicket(t.id)} className="text-xs px-1.5 py-0.5 rounded transition-colors" style={{color:C.muted}} title="Delete">✕</button>
          </div>
        </div>
        {t.description&&<p className="text-xs leading-relaxed line-clamp-2" style={{color:C.muted}}>{t.description}</p>}
        <div className="flex flex-wrap gap-1">
          {t.platforms.map(pid=>{const pl=getPl(pid);return<span key={pid} className="text-[10px] px-1.5 py-0.5 rounded-full font-medium" style={{background:pl?.color+"22",color:pl?.color}}>{pl?.label}</span>;})}
        </div>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full" style={{background:pr?.color+"22",color:pr?.color}}>{pr?.label}</span>
            {t.assignee&&<span className="text-[10px]" style={{color:C.muted}}>{t.assignee.split(" ")[0]}</span>}
          </div>
          {t.due&&<span className="text-[10px]" style={{color:C.muted}}>Due {t.due}</span>}
        </div>
        {view==="board"&&(
          <select value={t.status} onChange={e=>moveTicket(t.id,e.target.value)}
            className="w-full text-[11px] rounded-lg px-2 py-1 outline-none cursor-pointer font-medium"
            style={{background:C.surface,border:`1px solid ${C.border}`,color:st?.color}}>
            {TICKET_STATUSES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {showModal&&<TicketModal ticket={editTicket} onSave={saveTicket} onClose={()=>{setShowModal(false);setEditTicket(null);}}/>}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[{l:"Total",v:stats.total},{l:"In Progress",v:stats.inProgress},{l:"Done",v:stats.done}].map(s=>(
          <div key={s.l} className="rounded-xl border p-4 text-center" style={{background:C.card,borderColor:C.border}}>
            
            <p className="text-2xl font-bold" style={{color:C.white}}>{s.v}</p>
            <p className="text-xs" style={{color:C.muted}}>{s.l}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search tickets…" style={{...inputStyle,width:"160px"}}/>
        <select value={filterBy.assignee} onChange={e=>setFilterBy(f=>({...f,assignee:e.target.value}))} style={inputStyle}>
          <option value="all">All assignees</option>
          {teamNames.map(m=><option key={m}>{m}</option>)}
        </select>
        <select value={filterBy.priority} onChange={e=>setFilterBy(f=>({...f,priority:e.target.value}))} style={inputStyle}>
          <option value="all">All priorities</option>
          {PRIORITY_LEVELS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <select value={filterBy.platform} onChange={e=>setFilterBy(f=>({...f,platform:e.target.value}))} style={inputStyle}>
          <option value="all">All platforms</option>
          {PLATFORMS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}
        </select>
        <div className="flex gap-1 rounded-lg p-1" style={{background:C.surface}}>
          {["board","list"].map(v=><button key={v} onClick={()=>setView(v)} className="px-3 py-1 rounded-md text-xs font-medium transition-all" style={view===v?{background:C.purple,color:"#fff"}:{color:C.muted}}>{v[0].toUpperCase()+v.slice(1)}</button>)}
        </div>
        <button onClick={()=>{setEditTicket(null);setShowModal(true);}} className="ml-auto px-4 py-1.5 text-xs font-semibold rounded-lg" style={{background:C.pink,color:"#fff"}}>+ New Ticket</button>
      </div>

      {/* Board view */}
      {view==="board"&&(
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {TICKET_STATUSES.map(col=>{
            const colItems=filtered.filter(t=>t.status===col.id);
            return(
              <div key={col.id} className="rounded-xl border p-3 space-y-2 min-h-[200px]" style={{background:col.bg,borderColor:col.border}}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold" style={{color:col.color}}>{col.label}</span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white" style={{background:col.color}}>{colItems.length}</span>
                </div>
                {colItems.map(t=><TicketCard key={t.id} t={t}/>)}
                {colItems.length===0&&<p className="text-xs text-center py-6 opacity-30" style={{color:col.color}}>Empty</p>}
              </div>
            );
          })}
        </div>
      )}

      {/* List view */}
      {view==="list"&&(
        <div className="rounded-xl border overflow-hidden" style={{background:C.card,borderColor:C.border}}>
          <table className="w-full text-sm">
            <thead><tr style={{borderBottom:`1px solid ${C.border}`,background:C.surface}}>
              {["Title","Assignee","Priority","Status","Platforms","Due",""].map(h=><th key={h} className="text-left text-xs font-semibold px-4 py-3" style={{color:C.muted}}>{h}</th>)}
            </tr></thead>
            <tbody>{filtered.map((t,i)=>{
              const pr=getPr(t.priority); const st=getTkSt(t.status);
              return(
                <tr key={t.id} style={{borderBottom:`1px solid ${C.border}`,background:i%2===0?C.card:C.surface+"80"}}>
                  <td className="px-4 py-3"><p className="font-medium text-xs" style={{color:C.white}}>{t.title}</p>{t.description&&<p className="text-[11px] mt-0.5 truncate max-w-[220px]" style={{color:C.muted}}>{t.description}</p>}</td>
                  <td className="px-3 py-3 text-xs" style={{color:C.muted}}>{t.assignee||"—"}</td>
                  <td className="px-3 py-3"><span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{background:pr?.color+"22",color:pr?.color}}>{pr?.label}</span></td>
                  <td className="px-3 py-3"><select value={t.status} onChange={e=>moveTicket(t.id,e.target.value)} className="text-xs rounded-lg px-2 py-1 outline-none cursor-pointer font-medium" style={{background:C.surface,border:`1px solid ${C.border}`,color:st?.color}}>{TICKET_STATUSES.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></td>
                  <td className="px-3 py-3"><div className="flex flex-wrap gap-1">{t.platforms.map(pid=>{const pl=getPl(pid);return<span key={pid} className="text-[10px] px-1 rounded" style={{background:pl?.color+"22",color:pl?.color}}>{pl?.icon}</span>;})}</div></td>
                  <td className="px-3 py-3 text-xs" style={{color:C.muted}}>{t.due||"—"}</td>
                  <td className="px-3 py-3"><button onClick={()=>{setEditTicket(t);setShowModal(true);}} className="text-xs mr-2" style={{color:C.purple}}>Edit</button><button onClick={()=>deleteTicket(t.id)} className="text-xs" style={{color:C.muted}}>✕</button></td>
                </tr>
              );
            })}</tbody>
          </table>
          {filtered.length===0&&<div className="text-center py-12 text-sm" style={{color:C.muted}}>No tickets match your filter.</div>}
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// SCHEDULER
// ─────────────────────────────────────────────────────────────────────────────
function Scheduler() {
  const inputStyle={background:C.surface,border:`1px solid ${C.border}`,color:C.white,borderRadius:"8px",padding:"6px 10px",fontSize:"13px",outline:"none",width:"100%"};
  const [posts,setposts]=useCollection("posts");const[filter,setFilter]=useState("all");const[showForm,setShowForm]=useState(false);const[np,setNp]=useState({title:"",platform:"tiktok",date:"",time:"",type:"Post"});
  const filtered=filter==="all"?posts:posts.filter(p=>p.status===filter);
  function add(){if(!np.title||!np.date||!np.time)return;setposts(p=>[...p,{...np,id:`post-${Date.now()}`,status:"draft"}],`Planned “${np.title}”`);setNp({title:"",platform:"tiktok",date:"",time:"",type:"Post"});setShowForm(false);}
  return(
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-lg p-1" style={{background:C.surface}}>{["all","scheduled","review","draft"].map(f=><button key={f} onClick={()=>setFilter(f)} className="px-3 py-1 rounded-md text-xs font-medium transition-all" style={filter===f?{background:C.purple,color:"#fff"}:{color:C.muted}}>{f[0].toUpperCase()+f.slice(1)}</button>)}</div>
        <button onClick={()=>setShowForm(!showForm)} className="ml-auto px-3 py-1.5 text-xs font-semibold rounded-lg" style={{background:C.pink,color:"#fff"}}>+ Schedule Post</button>
      </div>
      {showForm&&<div className="rounded-xl border p-5 space-y-3" style={{background:C.card,borderColor:C.border}}><p className="text-sm font-semibold" style={{color:C.white}}>New Post</p><input value={np.title} onChange={e=>setNp(p=>({...p,title:e.target.value}))} placeholder="Post title" style={{...inputStyle,width:"100%"}}/><div className="grid grid-cols-2 md:grid-cols-4 gap-3"><select value={np.platform} onChange={e=>setNp(p=>({...p,platform:e.target.value}))} style={inputStyle}>{PLATFORMS.map(p=><option key={p.id} value={p.id}>{p.label}</option>)}</select><select value={np.type} onChange={e=>setNp(p=>({...p,type:e.target.value}))} style={inputStyle}>{["Post","Video","Story","Reel","Thread","Article","Carousel","Update"].map(t=><option key={t}>{t}</option>)}</select><input type="date" value={np.date} onChange={e=>setNp(p=>({...p,date:e.target.value}))} style={inputStyle}/><input type="time" value={np.time} onChange={e=>setNp(p=>({...p,time:e.target.value}))} style={inputStyle}/></div><div className="flex gap-2"><button onClick={add} className="px-4 py-1.5 text-xs font-semibold rounded-lg" style={{background:C.pink,color:"#fff"}}>Add</button><button onClick={()=>setShowForm(false)} className="px-4 py-1.5 text-xs rounded-lg" style={{color:C.muted}}>Cancel</button></div></div>}
      <div className="space-y-2">{filtered.map(post=>{const pl=getPl(post.platform);return(<div key={post.id} className="rounded-xl border px-4 py-3 flex items-center gap-4 transition-colors" style={{background:C.card,borderColor:C.border}}><div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg flex-shrink-0" style={{background:pl?.color+"22"}}>{pl?.icon}</div><div className="flex-1 min-w-0"><p className="text-sm font-medium truncate" style={{color:C.white}}>{post.title}</p><p className="text-xs" style={{color:C.muted}}>{pl?.label} · {post.type}</p></div><div className="text-right flex-shrink-0"><p className="text-xs font-medium" style={{color:C.white}}>{post.date}</p><p className="text-xs" style={{color:C.muted}}>{post.time}</p></div><ScBadge status={post.status}/></div>);})}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMMS
// ─────────────────────────────────────────────────────────────────────────────
function Comms(){
  const[msgs,setMsgs]=useState(MSGS_DATA);const[inp,setInp]=useState("");
  const send=()=>{if(!inp.trim())return;setMsgs(p=>[...p,{id:Date.now(),from:"You",time:"Now",text:inp}]);setInp("");};
  return(
    <div className="space-y-5">
      <div className="rounded-xl border overflow-hidden" style={{background:C.card,borderColor:C.border}}>
        <div className="px-5 py-3 flex items-center gap-3" style={{borderBottom:`1px solid ${C.border}`}}>
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold" style={{background:C.purple,color:"#fff"}}>K</div>
          <div><p className="text-sm font-semibold" style={{color:C.white}}>Priya, content manager</p><p className="text-xs text-green-800 font-medium">● Online</p></div>
        </div>
        <div className="p-5 space-y-3 h-72 overflow-y-auto" style={{background:C.dark}}>
          {msgs.map(m=><div key={m.id} className={`flex ${m.from==="You"?"justify-end":"justify-start"}`}><div className="max-w-xs px-4 py-2.5 rounded-2xl text-sm" style={m.from==="You"?{background:C.pink,color:"#fff",borderRadius:"16px 16px 4px 16px"}:{background:C.card,color:C.white,borderRadius:"4px 16px 16px 16px"}}>{m.text}<p className="text-xs mt-1 opacity-40">{m.time}</p></div></div>)}
        </div>
        <div className="p-3 flex gap-2" style={{borderTop:`1px solid ${C.border}`}}>
          <input value={inp} onChange={e=>setInp(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Message Priya…" className="flex-1 rounded-lg px-3 py-2 text-sm outline-none" style={{background:C.surface,border:`1px solid ${C.border}`,color:C.white}}/>
          <button onClick={send} className="px-4 py-2 text-xs font-medium rounded-lg" style={{background:C.pink,color:"#fff"}}>Send</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// COMMUNITY
// ─────────────────────────────────────────────────────────────────────────────
function Community(){
  const[filter,setFilter]=useState("all");
  const filtered=filter==="all"?COMMENTS_DATA:COMMENTS_DATA.filter(c=>c.sentiment===filter);
  const ss={positive:{bg:"#DDF1E3",border:"#A9D8B8",color:"#1C6B3A"},neutral:{bg:C.surface,border:C.border,color:C.muted},negative:{bg:"#FADFDC",border:"#EDB5B0",color:"#A3231F"}};
  return(
    <div className="space-y-5">
      <Card>
        <p className="text-sm font-semibold mb-4" style={{color:C.white}}>Sentiment Breakdown</p>
        <div className="flex items-center gap-8 flex-wrap">
          <ResponsiveContainer width={140} height={140}><PieChart><Pie data={SENTIMENT} dataKey="value" cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3}>{SENTIMENT.map((s,i)=><Cell key={i} fill={s.color}/>)}</Pie><Tooltip formatter={v=>`${v}%`} contentStyle={{borderRadius:10,background:C.card,border:`1px solid ${C.border}`,fontSize:12,color:C.white}}/></PieChart></ResponsiveContainer>
          <div className="space-y-2">{SENTIMENT.map(s=><div key={s.name} className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{background:s.color}}/><span className="text-sm" style={{color:C.mutedLight}}>{s.name}</span><span className="ml-6 text-sm font-bold" style={{color:C.white}}>{s.value}%</span></div>)}</div>
        </div>
      </Card>
      <div className="flex gap-1 rounded-lg p-1 w-fit" style={{background:C.surface}}>
        {["all","positive","neutral","negative"].map(f=><button key={f} onClick={()=>setFilter(f)} className="px-3 py-1 rounded-md text-xs font-medium transition-all" style={filter===f?{background:C.purple,color:"#fff"}:{color:C.muted}}>{f[0].toUpperCase()+f.slice(1)}</button>)}
      </div>
      <div className="space-y-2">{filtered.map(c=>{const pl=getPl(c.platform);const s=ss[c.sentiment];return(<div key={c.id} className="rounded-xl border p-4 flex gap-3 transition-colors" style={{background:C.card,borderColor:C.border}}><div className="w-8 h-8 rounded-full flex items-center justify-center text-base flex-shrink-0" style={{background:pl?.color+"22"}}>{pl?.icon}</div><div className="flex-1 min-w-0"><div className="flex items-center gap-2 mb-1 flex-wrap"><p className="text-xs font-semibold" style={{color:C.white}}>{c.user}</p><span style={{color:C.border}}>·</span><p className="text-xs" style={{color:C.muted}}>{pl?.label}</p><span style={{color:C.border}}>·</span><p className="text-xs" style={{color:C.muted}}>{c.time} ago</p><span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full border" style={{background:s.bg,borderColor:s.border,color:s.color}}>{c.sentiment}</span></div><p className="text-sm" style={{color:C.mutedLight}}>{c.text}</p><div className="flex gap-3 mt-2"><span className="text-xs" style={{color:C.muted}}>♥ {c.likes}</span><button className="text-xs" style={{color:C.muted}}>Reply</button><button className="text-xs" style={{color:C.muted}}>Flag</button></div></div></div>);})}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// CONNECT
// ─────────────────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────────────────
// ROOT DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
const NAV=[
  {id:"analytics",label:"Reach"},
  {id:"cms",      label:"Content"},
  {id:"scheduler",label:"Schedule"},
  {id:"projects", label:"Tasks"},
  {id:"agent",    label:"Ideas"},
  {id:"community",label:"Comments"},
  {id:"comms",    label:"Messages"},
];

export default function Dashboard(){
  const[tab,setTab]=useState("analytics");
  const[cmsItems]=useCollection("content");
  const ready=cmsItems.filter(i=>i.status==="needs_post").length;
  return(
    <div className="max-w-7xl mx-auto px-5 md:px-7 pb-12">
      <header className="pt-7 pb-3">
        <h1 className="page-title">Social</h1>
        <p className="text-base" style={{color:C.muted}}>{ready?`${ready} pieces are ready to post.`:"Nothing is waiting to be posted."} Audience numbers are sample data.</p>
      </header>
      <nav aria-label="Views" className="flex gap-1 overflow-x-auto mb-6" style={{borderBottom:`1px solid ${C.border}`}}>
        {NAV.map(n=>(
          <button key={n.id} onClick={()=>setTab(n.id)} aria-current={tab===n.id?"page":undefined}
            className="px-4 text-[15px] border-b-2 whitespace-nowrap" style={{minHeight:44,fontWeight:tab===n.id?600:400,borderBottomColor:tab===n.id?C.pink:"transparent",color:tab===n.id?C.pink:C.white}}>{n.label}</button>
        ))}
      </nav>
      <main>
        {tab==="analytics"  && <Analytics liveData={{}} available={{}}/>}
        {tab==="cms"        && <CMS/>}
        {tab==="agent"      && <AIAgent/>}
        {tab==="scheduler"  && <Scheduler/>}
        {tab==="projects"   && <Projects/>}
        {tab==="comms"      && <Comms/>}
        {tab==="community"  && <Community/>}
      </main>
    </div>
  );
}
