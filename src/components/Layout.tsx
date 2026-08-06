import Link from 'next/link';
import { useRouter } from 'next/router';
import { ReactNode, useEffect, useState } from 'react';

const menu = [['/','Dashboard'],['/products','Products'],['/categories','Categories'],['/brands','Brands'],['/sellers','Sellers'],['/tags','Tags'],['/users','Users'],['/orders','Orders'],['/relationships','Relationships'],['/analytics','Analytics'],['/settings','Settings']];
export default function Layout({children}:{children:ReactNode}) {
 const router=useRouter(); const [dark,setDark]=useState(false); const [open,setOpen]=useState(false);
 useEffect(()=>{document.documentElement.classList.toggle('dark',dark)},[dark]);
 return <div className="min-h-screen bg-[#f4efe4] text-stone-900 dark:bg-stone-950 dark:text-stone-100">
  <aside className={`fixed inset-y-0 z-30 w-64 bg-[#3d2b1f] px-4 py-6 text-stone-300 transition-transform md:translate-x-0 ${open?'translate-x-0':'-translate-x-full'}`}>
   <div className="mb-10 flex items-center gap-3 px-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 font-black text-white">G</span><div><p className="font-bold text-white">GraphCart</p><p className="text-xs text-slate-500">AI Commerce</p></div></div>
   <nav className="space-y-1">{menu.map(([href,label])=><Link onClick={()=>setOpen(false)} href={href} key={href} className={`block rounded-xl px-4 py-2.5 text-sm transition ${router.pathname===href?'bg-violet-500 text-white shadow-lg shadow-violet-500/20':'hover:bg-white/8 hover:text-white'}`}>{label}</Link>)}</nav>
   <div className="absolute bottom-6 left-7 text-xs text-slate-500">Graph-native operations</div>
  </aside>
  <div className="md:ml-64"><header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-slate-200/70 bg-white/80 px-5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80 md:px-8"><div className="flex items-center gap-4"><button onClick={()=>setOpen(!open)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden">☰</button><div><p className="text-xs font-medium uppercase tracking-widest text-slate-400">GraphCart AI</p><p className="font-semibold">{menu.find(x=>x[0]===router.pathname)?.[1] || 'Admin'}</p></div></div><div className="flex items-center gap-3"><button onClick={()=>setDark(!dark)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-700">{dark?'☀ Light':'◐ Dark'}</button><button className="rounded-lg p-2 text-lg hover:bg-slate-100 dark:hover:bg-slate-800">♟</button><div className="hidden text-right sm:block"><p className="text-sm font-semibold">Admin</p><p className="text-xs text-slate-400">System owner</p></div><span className="grid h-9 w-9 place-items-center rounded-full bg-violet-100 font-semibold text-violet-700">A</span></div></header><main className="p-5 md:p-8">{children}</main></div>
 </div>
}
