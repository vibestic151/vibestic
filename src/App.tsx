import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useParams } from "react-router-dom";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import type { User } from "firebase/auth";
import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc, updateDoc, deleteDoc, where } from "firebase/firestore";
import { ArrowUpRight, Heart, Search, ShieldCheck, Sparkles, Menu, X, LogIn, LogOut, Trash2, Eye, EyeOff } from "lucide-react";
import { auth, db, googleProvider, OWNER_EMAIL } from "./firebase";
import { CATEGORIES, money } from "./types";
import type { Product } from "./types";
type SiteContent = { heroHeading?: string; heroSubtitle?: string; heroImage?: string; announcement?: string; announcementVisible?: boolean };
function App() {
  const [user, setUser] = useState<User|null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [site, setSite] = useState<SiteContent>({});
  const [menu, setMenu] = useState(false);
  const isOwner = user?.email?.toLowerCase() === OWNER_EMAIL;
  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => onSnapshot(query(collection(db,"products"), ...(isOwner ? [] : [where("published","==",true), where("visible","==",true)]), orderBy("createdAt","desc")), s => {
    setProducts(s.docs.map(d => ({ id:d.id, ...d.data() } as Product)));
  }), [isOwner]);
  useEffect(() => onSnapshot(doc(db,"siteContent","home"), s => setSite(s.exists() ? s.data() as SiteContent : {})), []);
  const visible = products.filter(p => p.published && p.visible !== false);
  const login = async () => { await signInWithPopup(auth, googleProvider); };
  return <div className="min-h-screen bg-paper text-ink">
    {site.announcementVisible && site.announcement && <div className="announcement">{site.announcement}</div>}
    <header className="nav-wrap"><nav className="nav">
      <Link to="/" className="brand">VIBE<span>STIC</span><i>.</i></Link>
      <div className={`nav-links ${menu?"open":""}`}>
        <Link onClick={()=>setMenu(false)} to="/shop">Shop</Link><Link onClick={()=>setMenu(false)} to="/collection-2">COLLECTION 2</Link>
        <a href="/#categories" onClick={()=>setMenu(false)}>Collections</a><Link onClick={()=>setMenu(false)} to="/about">About</Link><Link onClick={()=>setMenu(false)} to="/contact">Contact</Link>
      </div>
      <div className="nav-actions"><Link aria-label="Wishlist" to="/wishlist"><Heart size={19}/></Link>
        {user ? <button className="icon-btn" onClick={()=>signOut(auth)} title="Sign out"><LogOut size={18}/></button> : <button className="icon-btn" onClick={login} title="Sign in"><LogIn size={18}/></button>}
        {isOwner && <Link className="admin-link" to="/admin">Admin</Link>}
        <button className="icon-btn mobile-menu" onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
      </div>
    </nav></header>
    <Routes>
      <Route path="/" element={<Home products={visible} site={site}/>}/>
      <Route path="/shop" element={<Shop products={visible}/>}/>
      <Route path="/product/:id" element={<ProductPage products={visible} user={user}/>}/>
      <Route path="/collection-2" element={<Collection2/>}/>
      <Route path="/wishlist" element={<Wishlist user={user}/>}/>
      <Route path="/account" element={<Account user={user} login={login}/>}/>
      <Route path="/admin" element={<Admin user={user} products={products}/>}/>
      <Route path="/about" element={<Info title="About VIBESTIC" body="VIBESTIC is a sticker catalog built for self-expression. Stick Your Vibe."/>}/>
      <Route path="/contact" element={<Contact/>}/>
      <Route path="*" element={<Info title="Page not found" body="This page is not available."/>}/>
    </Routes>
    <footer><Link to="/" className="brand">VIBE<span>STIC</span><i>.</i></Link><p>Stick Your Vibe.</p><div><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/account">Account</Link></div><small>© {new Date().getFullYear()} VIBESTIC. All rights reserved.</small></footer>
  </div>;
}
function Home({products,site}:{products:Product[];site:SiteContent}) {
  const [tab,setTab] = useState("New Arrivals");
  const list = products.filter(p => tab==="New Arrivals" ? p.tags.includes("New Arrival") : tab==="Best Sellers" ? p.tags.includes("Best Seller") : p.tags.includes("Trending"));
  return <><section className="hero"><div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> YOUR VIBE, YOUR RULES</div><h1>{site.heroHeading || "STICK YOUR VIBE."}</h1><p>{site.heroSubtitle || "Express yourself, one sticker at a time."}</p><div className="hero-cta"><Link className="btn primary" to="/shop">SHOP ALL STICKERS <ArrowUpRight size={17}/></Link><a className="btn secondary" href="#categories">EXPLORE COLLECTIONS</a></div></div>
    {site.heroImage ? <img className="hero-image" src={site.heroImage} alt="VIBESTIC hero"/> : <div className="hero-art"><span>VIBE</span><b>STICK</b><i>IT.</i><div className="art-spark">✳</div></div>}</section>
    <section className="section" id="featured"><div className="section-head"><div><div className="eyebrow">THE GOOD STUFF</div><h2>Find your <em>vibe.</em></h2></div><Link className="text-link" to="/shop">VIEW ALL <ArrowUpRight size={16}/></Link></div>
      <div className="tabs">{["New Arrivals","Best Sellers","Trending"].map(t=><button className={tab===t?"active":""} onClick={()=>setTab(t)} key={t}>{t}</button>)}</div>
      {list.length ? <ProductGrid products={list.slice(0,8)}/> : <Empty text="Nothing here yet. Check back when new stickers drop."/>}
    </section>
    <section className="section categories" id="categories"><div className="eyebrow">PICK YOUR LANE</div><h2>Shop by <em>category.</em></h2><div className="category-grid">{CATEGORIES.map((c,i)=><Link to={`/shop?category=${encodeURIComponent(c)}`} key={c}><span>0{i+1}</span><b>{c}</b><ArrowUpRight size={18}/></Link>)}</div></section>
    <section className="why"><div><div className="eyebrow">WHY VIBESTIC?</div><h2>Small details.<br/><em>Big personality.</em></h2></div><div className="why-points"><p><b>01 / Real drops</b><br/>Only products published by the VIBESTIC owner appear here.</p><p><b>02 / Your style, your space</b><br/>Find a sticker that feels like you.</p><p><b>03 / Made to be seen</b><br/>Discover designs for the things you carry every day.</p></div></section>
    <section className="section review-note"><h2>Real people.<br/><em>Real words.</em></h2><p>Customer reviews will appear here after verified customers submit them. No made-up reviews.</p></section>
  </>;
}
function ProductGrid({products}:{products:Product[]}) { return <div className="product-grid">{products.map(p=><Link to={`/product/${p.id}`} className="product-card" key={p.id}><div className="product-photo">{p.images?.[0]?<img src={p.images[0]} alt={p.title}/>:<div className="no-photo">IMAGE NOT ADDED</div>}{p.stock<=0&&<span className="stock-tag">OUT OF STOCK</span>}</div><div className="product-meta"><span>{p.category}</span><b>{p.title}</b><div className="price">{p.sellingPrice && p.sellingPrice<p.mrp ? <><strong>{money(p.sellingPrice)}</strong><del>{money(p.mrp)}</del></>:<strong>{money(p.mrp)}</strong>}</div></div></Link>)}</div> }
function Empty({text}:{text:string}) { return <div className="empty"><span>✳</span><h3>It's a blank canvas.</h3><p>{text}</p></div>; }
function Shop({products}:{products:Product[]}) {
 const [search,setSearch]=useState(""); const [cat,setCat]=useState("All"); const [sort,setSort]=useState("Featured"); const [stock,setStock]=useState(false);
 const filtered=useMemo(()=>products.filter(p=>(cat==="All"||p.category===cat)&&(!stock||p.stock>0)&&p.title.toLowerCase().includes(search.toLowerCase())).sort((a,b)=>sort==="Price Low–High"?(a.sellingPrice??a.mrp)-(b.sellingPrice??b.mrp):sort==="Price High–Low"?(b.sellingPrice??b.mrp)-(a.sellingPrice??a.mrp):sort==="Newest"?(b.createdAt??0)-(a.createdAt??0):0),[products,search,cat,sort,stock]);
 return <main className="page"><div className="eyebrow">THE FULL LINEUP</div><h1 className="page-title">Sticker <em>catalog.</em></h1><div className="shop-controls"><label className="searchbox"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search stickers..."/></label><select value={cat} onChange={e=>setCat(e.target.value)}><option>All</option>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select><select value={sort} onChange={e=>setSort(e.target.value)}>{["Featured","Newest","Price Low–High","Price High–Low"].map(x=><option key={x}>{x}</option>)}</select><label className="stock-check"><input type="checkbox" checked={stock} onChange={e=>setStock(e.target.checked)}/> In stock</label></div>{filtered.length?<ProductGrid products={filtered}/>:<Empty text="No published stickers match your filters. The catalog starts empty until the owner publishes real products."/>}</main>;
}
function ProductPage({products,user}:{products:Product[];user:User|null}) {
 const {id}=useParams(); const p=products.find(x=>x.id===id); const [wish,setWish]=useState(false); const [review,setReview]=useState(""); const [rating,setRating]=useState(5);
 if(!p)return <main className="page"><Empty text="This sticker is not published or no longer available."/></main>;
 const saveReview=async()=>{if(!user||!review.trim())return;await addDoc(collection(db,"products",p.id,"reviews"),{uid:user.uid,displayName:user.displayName||"VIBESTIC user",rating,body:review.trim(),createdAt:serverTimestamp()});setReview("");};
 return <main className="page detail"><div className="detail-gallery">{p.images?.length?p.images.map((src,i)=><img key={src+i} src={src} alt={`${p.title} ${i+1}`}/>):<div className="no-photo">NO IMAGE</div>}</div><div className="detail-copy"><div className="eyebrow">{p.category}</div><h1>{p.title}</h1><div className="price detail-price"><strong>{money(p.sellingPrice??p.mrp)}</strong>{p.sellingPrice!==undefined&&p.sellingPrice<p.mrp&&<><del>{money(p.mrp)}</del><span className="discount">{Math.round((1-p.sellingPrice/p.mrp)*100)}% OFF</span></>}</div><p>{p.description}</p><p><b>Material:</b> {p.material||"Not specified"}<br/><b>Size:</b> {p.sizeInfo||"See product photos"}</p><span className={`availability ${p.stock>0?"available":""}`}>{p.stock>0?"IN STOCK":"OUT OF STOCK"}</span><button className="btn primary" onClick={()=>setWish(!wish)}><Heart size={17}/>{wish?"SAVED IN SESSION":"SAVE TO WISHLIST"}</button><a className="btn secondary" href="/contact">CONTACT / ENQUIRY <ArrowUpRight size={16}/></a><div className="reviews"><h3>Customer reviews</h3><ReviewList productId={p.id}/>{user?<div className="review-form"><select value={rating} onChange={e=>setRating(Number(e.target.value))}>{[5,4,3,2,1].map(n=><option value={n} key={n}>{n} stars</option>)}</select><textarea value={review} onChange={e=>setReview(e.target.value)} placeholder="Share your honest experience"/><button className="btn primary" onClick={saveReview}>SUBMIT REVIEW</button></div>:<p>Sign in to submit a review.</p>}</div></div></main>;
}
function ReviewList({productId}:{productId:string}) {
 const [rows,setRows]=useState<any[]>([]);
 useEffect(()=>onSnapshot(collection(db,"products",productId,"reviews"),s=>setRows(s.docs.map(d=>({id:d.id,...d.data()})))),[productId]);
 return rows.length?<div className="review-list">{rows.map(r=><article key={r.id}><b>{r.displayName}</b><span>{"★".repeat(Math.max(0,Math.min(5,r.rating||0)))}</span><p>{r.body}</p></article>)}</div>:<p>No reviews yet.</p>;
}
function Collection2(){const [items,setItems]=useState<Product[]>([]);const [meta,setMeta]=useState<any>({});useEffect(()=>onSnapshot(doc(db,"storeCollections","collection2"),s=>setMeta(s.data()||{})),[]);useEffect(()=>onSnapshot(query(collection(db,"collection2Products"),where("published","==",true),where("visible","==",true)),s=>setItems(s.docs.map(d=>({id:d.id,...d.data()} as Product)))),[]);if(meta.published===false||meta.visible===false)return <main className="page"><Empty text="This collection is currently hidden."/></main>;return <main className="page"><div className="eyebrow">A DIFFERENT KIND OF DROP</div><h1 className="page-title">{meta.name||"COLLECTION 2"}</h1><p>{meta.description||""}</p>{meta.bannerImage&&<img className="collection-banner" src={meta.bannerImage} alt={meta.name||"Collection banner"}/ >}{items.length?<ProductGrid products={items}/>:<Empty text="Collection 2 has no published items yet."/>}</main>}
function Wishlist({user}:{user:User|null}){const [ids,setIds]=useState<string[]>([]);useEffect(()=>{if(!user)return;return onSnapshot(collection(db,"users",user.uid,"wishlist"),s=>setIds(s.docs.map(d=>d.id)))},[user]);return <main className="page"><h1 className="page-title">Your <em>wishlist.</em></h1>{user?<p>{ids.length} saved items. Wishlist syncing is enabled for your account.</p>:<p>Sign in to view your saved stickers.</p>}</main>}
function Account({user,login}:{user:User|null;login:()=>void}){const [phone,setPhone]=useState("");const [name,setName]=useState(user?.displayName||"");useEffect(()=>setName(user?.displayName||""),[user]);const save=async()=>{if(user)await setDoc(doc(db,"users",user.uid),{displayName:name,phone,email:user.email},{merge:true})};return <main className="page narrow"><h1 className="page-title">Your <em>account.</em></h1>{user?<><p>Signed in as {user.email}</p><label>Display name<input value={name} onChange={e=>setName(e.target.value)}/></label><label>Mobile number<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Mobile number"/></label><button className="btn primary" onClick={save}>SAVE PROFILE</button></>:<button className="btn primary" onClick={login}>CONTINUE WITH GOOGLE</button>}</main>}
function Admin({user,products}:{user:User|null;products:Product[]}) {
 const [form,setForm]=useState({title:"",description:"",category:CATEGORIES[0] as string,mrp:"",sellingPrice:"",stock:"",material:"",sizeInfo:"",tags:""});
 const [files,setFiles]=useState<File[]>([]);const [busy,setBusy]=useState(false);const [error,setError]=useState("");
 if(!user||user.email?.toLowerCase()!==OWNER_EMAIL)return <main className="page"><div className="locked"><ShieldCheck size={35}/><h1>Owner access only.</h1><p>This dashboard is restricted to the verified VIBESTIC owner account.</p></div></main>;
 const create=async()=>{setError("");if(!form.title.trim()||!form.mrp||!files.length){setError("Add a product name, MRP and at least one real photo.");return;}setBusy(true);try{const token=await user.getIdToken();const images:string[]=[];for(const f of files){const data=new FormData();data.append("image",f);const r=await fetch("/api/uploads",{method:"POST",headers:{Authorization:`Bearer ${token}`},body:data});if(!r.ok)throw new Error(await r.text());images.push((await r.json()).url);}await addDoc(collection(db,"products"),{...form,title:form.title.trim(),mrp:Number(form.mrp),sellingPrice:form.sellingPrice?Number(form.sellingPrice):null,stock:Number(form.stock||0),images,tags:form.tags.split(",").map(t=>t.trim()).filter(Boolean),published:false,visible:true,collection:1,createdAt:Date.now()});setForm({...form,title:"",description:"",mrp:"",sellingPrice:"",stock:"",tags:""});setFiles([]);}catch(e){setError(e instanceof Error?e.message:"Unable to save product");}finally{setBusy(false);}};
 return <main className="page admin-page"><div className="admin-head"><div><div className="eyebrow">PRIVATE OWNER WORKSPACE</div><h1 className="page-title">Admin <em>studio.</em></h1></div><span className="owner-pill"><ShieldCheck size={15}/> VERIFIED OWNER</span></div><div className="kpis"><div><b>{products.length}</b><span>Total products</span></div><div><b>{products.filter(p=>p.published).length}</b><span>Published</span></div><div><b>{products.filter(p=>p.collection===2).length}</b><span>Collection 2</span></div></div>
 <section className="admin-panel"><h2>Add a real sticker</h2><p>New products are saved as drafts. Publish only after checking the photos and details.</p><div className="admin-form"><label>Product name<input value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></label><label className="wide">Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label>MRP (₹)<input type="number" min="0" value={form.mrp} onChange={e=>setForm({...form,mrp:e.target.value})}/></label><label>Selling price (₹)<input type="number" min="0" value={form.sellingPrice} onChange={e=>setForm({...form,sellingPrice:e.target.value})}/></label><label>Stock quantity<input type="number" min="0" value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label><label>Material<input value={form.material} onChange={e=>setForm({...form,material:e.target.value})}/></label><label>Size info<input value={form.sizeInfo} onChange={e=>setForm({...form,sizeInfo:e.target.value})}/></label><label>Tags (comma separated)<input value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} placeholder="New Arrival, Trending"/></label><label className="wide">Real product photos (JPG, PNG, WebP; max 5 MB each)<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={e=>setFiles(Array.from(e.target.files||[]))}/></label></div><div className="preview-row">{files.map(f=><img key={f.name} src={URL.createObjectURL(f)} alt={f.name}/>)}</div>{error&&<p className="error">{error}</p>}<button className="btn primary" disabled={busy} onClick={create}>{busy?"UPLOADING…":"SAVE AS DRAFT"}</button></section>
 <section className="admin-panel"><h2>Published catalog control</h2>{products.length?products.map(p=><div className="admin-product" key={p.id}><span>{p.title}</span><span>{money(p.sellingPrice??p.mrp)}</span><button onClick={()=>updateDoc(doc(db,"products",p.id),{published:!p.published})}>{p.published?<><EyeOff size={15}/> Unpublish</>:<><Eye size={15}/> Publish</>}</button><button onClick={()=>{if(confirm(`Delete ${p.title}?`))deleteDoc(doc(db,"products",p.id));}}><Trash2 size={15}/></button></div>):<Empty text="No products have been added yet."/>}</section>
 </main>;
}
function Contact(){const [name,setName]=useState("");const [email,setEmail]=useState("");const [message,setMessage]=useState("");const [done,setDone]=useState(false);const send=async()=>{if(!name.trim()||!email.includes("@")||message.trim().length<10)return;await addDoc(collection(db,"contactMessages"),{name,email,message,createdAt:serverTimestamp(),status:"open"});setDone(true)};return <main className="page narrow"><div className="eyebrow">SAY HELLO</div><h1 className="page-title">Let's <em>talk.</em></h1>{done?<p>Thanks — your message has been sent.</p>:<div className="contact-form"><label>Name<input value={name} onChange={e=>setName(e.target.value)}/></label><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Message<textarea value={message} onChange={e=>setMessage(e.target.value)}/></label><button className="btn primary" onClick={send}>SEND MESSAGE</button></div>}</main>}
function Info({title,body}:{title:string;body:string}){return <main className="page narrow"><div className="eyebrow">VIBESTIC</div><h1 className="page-title">{title}</h1><p>{body}</p></main>}
export default App;
