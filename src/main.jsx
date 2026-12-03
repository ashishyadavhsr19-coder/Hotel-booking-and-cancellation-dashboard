import React, {useEffect, useMemo, useState} from "react";
import {createRoot} from "react-dom/client";
import {ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, AreaChart, Area, Treemap} from "recharts";
import {Hotel, ChevronLeft, ChevronRight, Filter, RotateCcw, Globe2, Users, CalendarDays, ChartNoAxesCombined} from "lucide-react";
import "./style.css";

const COLORS=["#238b24","#9cdd7b","#b8d7ae","#4e9b43","#d5e9c9"];
const fmt=n=>new Intl.NumberFormat("en-IN",{maximumFractionDigits:0}).format(n||0);
const short=n=> n>=100000 ? (n/100000).toFixed(1)+"L" : n>=1000 ? (n/1000).toFixed(n>=10000?0:1)+"K" : fmt(n);
const avg=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
function App(){
 const [rows,setRows]=useState([]),[page,setPage]=useState(0),[hotel,setHotel]=useState("All"),[year,setYear]=useState("All"),[customer,setCustomer]=useState("All"),[deposit,setDeposit]=useState("All"),[loading,setLoading]=useState(true);
 useEffect(()=>{fetch("/bookings.json").then(r=>r.json()).then(d=>{setRows(d);setLoading(false)}).catch(()=>setLoading(false))},[]);
 const filtered=useMemo(()=>rows.filter(r=>(hotel==="All"||r[0]===hotel)&&(year==="All"||String(r[2])===year)&&(customer==="All"||r[6]===customer)&&(deposit==="All"||r[7]===deposit)),[rows,hotel,year,customer,deposit]);
 const total=filtered.length,cancel=filtered.reduce((s,r)=>s+Number(r[1]),0),success=total-cancel;
 const adults=filtered.reduce((s,r)=>s+Number(r[3]||0),0),children=filtered.reduce((s,r)=>s+Number(r[4]||0),0),babies=filtered.reduce((s,r)=>s+Number(r[5]||0),0);
 const special=filtered.reduce((s,r)=>s+Number(r[9]||0),0),parking=filtered.reduce((s,r)=>s+Number(r[8]||0),0),adr=avg(filtered.map(r=>Number(r[11]||0)));
 const years=[2018,2019,2020].map(y=>({year:String(y),cancellations:filtered.filter(r=>r[2]===y&&r[1]===1).length}));
 const byHotel=["City Hotel","Resort Hotel"].map(h=>({hotel:h,cancellations:filtered.filter(r=>r[0]===h&&r[1]===1).length}));
 const byCustomer=["Transient","Transient-Party","Contract","Group"].map(c=>({type:c,bookings:filtered.filter(r=>r[6]===c).length}));
 const byDeposit=["No Deposit","Non Refund","Refundable"].map(d=>({type:d,cancellations:filtered.filter(r=>r[7]===d&&r[1]===1).length}));
 const countries=Object.entries(filtered.reduce((a,r)=>{if(r[10]&&r[10]!=="Unknown")a[r[10]]=(a[r[10]]||0)+Number(r[1]);return a},{})).map(([country,cancellations])=>({country,cancellations})).sort((a,b)=>b.cancellations-a.cancellations).slice(0,12);
 const custMix=["Transient","Transient-Party","Contract","Group"].map(type=>({name:type,value:filtered.filter(r=>r[6]===type).length}));
 const guestRows=["Contract","Group","Transient","Transient-Party"].map(type=>{const a=filtered.filter(r=>r[6]===type);return {type,adults:a.reduce((s,r)=>s+Number(r[3]||0),0),children:a.reduce((s,r)=>s+Number(r[4]||0),0),babies:a.reduce((s,r)=>s+Number(r[5]||0),0)}})
 const clear=()=>{setHotel("All");setYear("All");setCustomer("All");setDeposit("All")};
 if(loading)return <div className="loading">Loading hotel booking data…</div>;
 return <div className="app">
  <header className="topbar"><div className="brand"><Hotel size={28}/><span>HOTEL INSIGHTS</span></div><div className="top-title">Hotel Booking & Cancellation Dashboard</div><div className="top-right"><span className="live-dot"/> Interactive report</div></header>
  <section className="toolbar">
   <div className="filter-title"><Filter size={17}/> Dashboard filters</div>
   <label>Hotel<select value={hotel} onChange={e=>setHotel(e.target.value)}><option>All</option><option>City Hotel</option><option>Resort Hotel</option></select></label>
   <label>Year<select value={year} onChange={e=>setYear(e.target.value)}><option>All</option><option>2018</option><option>2019</option><option>2020</option></select></label>
   <label>Customer type<select value={customer} onChange={e=>setCustomer(e.target.value)}><option>All</option>{["Transient","Transient-Party","Contract","Group"].map(x=><option key={x}>{x}</option>)}</select></label>
   <label>Deposit type<select value={deposit} onChange={e=>setDeposit(e.target.value)}><option>All</option>{["No Deposit","Non Refund","Refundable"].map(x=><option key={x}>{x}</option>)}</select></label>
   <button className="reset" onClick={clear}><RotateCcw size={15}/> Reset</button>
  </section>
  <main>
   <nav className="tabs">{["Overview","Cancellation analysis","Customer & country"].map((x,i)=><button className={page===i?"active":""} onClick={()=>setPage(i)} key={x}>{x}</button>)}</nav>
   {page===0&&<section className="page overview">
    <div className="hero-copy"><div className="eyebrow">HOSPITALITY PERFORMANCE</div><h1>Experience luxury<br/>and comfort in<br/>every stay</h1><p>Booking trends, guest insights and cancellation performance at a glance.</p></div>
    <div className="kpi-grid">
     <Kpi label="Total bookings" value={short(total)} note="All reservations"/>
     <Kpi label="Total cancellations" value={short(cancel)} note={`${total?(cancel/total*100).toFixed(1):0}% of bookings`}/>
     <Kpi label="Total special requests" value={short(special)} note="Guest requests"/>
     <Kpi label="Average daily room rate" value={adr.toFixed(2)} note="Average ADR"/>
     <Kpi label="Total adults" value={short(adults)} note="Adult guests"/>
     <Kpi label="Total children" value={short(children)} note="Child guests"/>
     <Kpi label="Total babies" value={short(babies)} note="Baby guests"/>
     <Kpi label="Successful bookings" value={short(success)} note={`${total?(success/total*100).toFixed(1):0}% confirmed`}/>
    </div>
    <div className="overview-bottom"><div className="insight-card"><span className="mini-label">BOOKING STATUS</span><div className="statusbar"><i style={{width:`${total?cancel/total*100:0}%`}}/></div><div className="legend-line"><span><b className="dot green"/>Successful {short(success)}</span><span><b className="dot lime"/>Cancelled {short(cancel)}</span></div></div><div className="insight-card"><span className="mini-label">GUEST SNAPSHOT</span><strong>{short(adults+children+babies)}</strong><span className="muted">Total guests across filtered bookings</span></div></div>
   </section>}
   {page===1&&<section className="chart-grid">
    <Panel title="Cancelled and successful bookings" className="span-1"><div className="donut-wrap"><ResponsiveContainer width="100%" height={250}><PieChart><Pie data={[{name:"Successful",value:success},{name:"Cancelled",value:cancel}]} dataKey="value" nameKey="name" innerRadius={70} outerRadius={100} paddingAngle={2}>{[0,1].map(i=><Cell key={i} fill={COLORS[i]}/>)}</Pie><Tooltip formatter={v=>fmt(v)}/><Legend/></PieChart></ResponsiveContainer><div className="donut-center"><b>{short(total)}</b><small>Total bookings</small></div></div></Panel>
    <Panel title="Total cancellations by year" className="span-2"><ResponsiveContainer width="100%" height={270}><LineChart data={years}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="year"/><YAxis tickFormatter={short}/><Tooltip formatter={v=>fmt(v)}/><Line type="monotone" dataKey="cancellations" stroke="#176c18" strokeWidth={3} dot={{r:5,fill:"#238b24"}}/></LineChart></ResponsiveContainer></Panel>
    <Panel title="Total cancellations by hotel type"><ResponsiveContainer width="100%" height={260}><BarChart data={byHotel} layout="vertical" margin={{left:12,right:18}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tickFormatter={short}/><YAxis type="category" dataKey="hotel" width={100}/><Tooltip formatter={v=>fmt(v)}/><Bar dataKey="cancellations" fill="#238b24" radius={[0,6,6,0]}/></BarChart></ResponsiveContainer></Panel>
    <Panel title="Total car parking spaces required"><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={[{name:"Parking required",value:parking},{name:"No parking",value:Math.max(0,total-parking)}]} dataKey="value" outerRadius={90} label={({value})=>short(value)}>{[0,1].map(i=><Cell key={i} fill={COLORS[i]}/>)}</Pie><Tooltip formatter={v=>fmt(v)}/><Legend/></PieChart></ResponsiveContainer></Panel>
    <Panel title="Special requests by customer type"><ResponsiveContainer width="100%" height={260}><BarChart data={["Transient","Transient-Party","Contract","Group"].map(type=>({type,requests:filtered.filter(r=>r[6]===type).reduce((s,r)=>s+Number(r[9]||0),0)}))}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="type" tick={{fontSize:10}}/><YAxis tickFormatter={short}/><Tooltip formatter={v=>fmt(v)}/><Bar dataKey="requests" fill="#238b24" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></Panel>
    <Panel title="Cancellations by deposit type"><ResponsiveContainer width="100%" height={250}><BarChart data={byDeposit}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="type" tick={{fontSize:11}}/><YAxis tickFormatter={short}/><Tooltip formatter={v=>fmt(v)}/><Bar dataKey="cancellations" fill="#238b24" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></Panel>
   </section>}
   {page===2&&<section className="chart-grid page-three">
    <Panel title="Classification of customers" className="span-1"><div className="table-wrap"><table><thead><tr><th>Customer type</th><th>Babies</th><th>Children</th><th>Adults</th></tr></thead><tbody>{guestRows.map(r=><tr key={r.type}><td>{r.type}</td><td>{fmt(r.babies)}</td><td>{fmt(r.children)}</td><td>{fmt(r.adults)}</td></tr>)}</tbody><tfoot><tr><th>Total</th><th>{fmt(babies)}</th><th>{fmt(children)}</th><th>{fmt(adults)}</th></tr></tfoot></table></div></Panel>
    <Panel title="Top countries by cancelled bookings" className="span-2"><ResponsiveContainer width="100%" height={300}><BarChart data={countries} layout="vertical" margin={{left:16,right:20}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tickFormatter={short}/><YAxis type="category" dataKey="country" width={65} tick={{fontSize:10}}/><Tooltip formatter={v=>fmt(v)}/><Bar dataKey="cancellations" fill="#238b24" radius={[0,5,5,0]}/></BarChart></ResponsiveContainer><p className="chart-note"><Globe2 size={14}/> Country ranking replaces the original map with a readable, filter-responsive view.</p></Panel>
    <Panel title="Total bookings by customer type"><ResponsiveContainer width="100%" height={290}><BarChart data={byCustomer} layout="vertical" margin={{left:14,right:20}}><CartesianGrid strokeDasharray="3 3" horizontal={false}/><XAxis type="number" tickFormatter={short}/><YAxis type="category" dataKey="type" width={110}/><Tooltip formatter={v=>fmt(v)}/><Bar dataKey="bookings" fill="#238b24" radius={[0,5,5,0]}/></BarChart></ResponsiveContainer></Panel>
    <Panel title="Cancellations by customer and deposit type"><ResponsiveContainer width="100%" height={290}><BarChart data={["Transient","Transient-Party","Contract","Group"].map(type=>({type,...Object.fromEntries(["No Deposit","Non Refund","Refundable"].map(d=>[d,filtered.filter(r=>r[6]===type&&r[7]===d&&r[1]===1).length]))}))}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="type" tick={{fontSize:10}}/><YAxis tickFormatter={short}/><Tooltip formatter={v=>fmt(v)}/><Legend/><Bar dataKey="No Deposit" stackId="a" fill="#238b24"/><Bar dataKey="Non Refund" stackId="a" fill="#9cdd7b"/><Bar dataKey="Refundable" stackId="a" fill="#444"/></BarChart></ResponsiveContainer></Panel>
    <Panel title="Guest mix by customer type"><ResponsiveContainer width="100%" height={260}><PieChart><Pie data={custMix} dataKey="value" nameKey="name" outerRadius={90} label={({name,value})=>`${name}: ${short(value)}`}>{custMix.map((x,i)=><Cell key={x.name} fill={COLORS[i%COLORS.length]}/>)}</Pie><Tooltip formatter={v=>fmt(v)}/></PieChart></ResponsiveContainer></Panel>
   </section>}
  </main>
  <footer><span>HOTEL BOOKING INSIGHTS</span><span>Built from the supplied Excel dataset · {fmt(total)} filtered records</span></footer>
 </div>
}
function Kpi({label,value,note}){return <div className="kpi"><span>{label}</span><strong>{value}</strong><small>{note}</small></div>}
function Panel({title,children,className=""}){return <section className={`panel ${className}`}><h3>{title}</h3>{children}</section>}
createRoot(document.getElementById("root")).render(<App/>);
