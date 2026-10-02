import { useEffect, useMemo, useState } from 'react';
import {
  Bell, Calendar, CheckCheck, CheckCircle, Clock, MapPin, Send,
  Users, CreditCard, ShieldCheck, Ticket, ChevronRight, ArrowLeft,
  Download, QrCode, AlertCircle, Info, Sparkles, Building, Phone, Mail, User
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isNetworkError, publicApi } from '../services/publicApi';
import { useTranslation } from 'react-i18next';
import './styles/sprint3-public.css';

// All data will be fetched from database
export const internships = [];
export const consultations = [];
export const events = [
  {
    id: '676d1695-b1ca-42c0-84e5-0d9748c7ef5f',
    slug: 'digital-transformation-workshop-2026',
    title: 'Digital Transformation Workshop 2026',
    category: 'Workshop',
    description: 'An intensive, hands-on workshop guiding technical leads and business executives through digital transformation roadmaps, enterprise cloud migration, DevOps workflows, and customer-centric software systems.',
    location: 'gCODE Innovation Hub, Bole Sub-City, Addis Ababa',
    startsAt: new Date(Date.now() + 10 * 86400000).toISOString(),
    endsAt: new Date(Date.now() + 10 * 86400000 + 7 * 3600000).toISOString(),
    capacity: 50,
    registeredCount: 4,
    fee: 'ETB 500',
    feeAmount: 500,
    imageUrl: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=1200&q=80',
    isPublished: true,
  },
  {
    id: '88fc66b9-7fe2-42dd-a7b7-e1bb9d5c960d',
    slug: 'tech-networking-event',
    title: 'Ethiopian Tech Networking Summit',
    category: 'Networking',
    description: 'Connect with over 200 software engineers, tech founders, startup mentors, and enterprise partners across the Ethiopian digital ecosystem. Features panel talks, pitch showcases, and evening networking dinner.',
    location: 'Skylight Hotel Grand Ballroom, Addis Ababa',
    startsAt: new Date(Date.now() + 18 * 86400000).toISOString(),
    endsAt: new Date(Date.now() + 18 * 86400000 + 4 * 3600000).toISOString(),
    capacity: 100,
    registeredCount: 0,
    fee: 'Free',
    feeAmount: 0,
    imageUrl: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1200&q=80',
    isPublished: true,
  },
  {
    id: 'afcd14d7-7e7c-4604-a0cd-76d1b4fa83b2',
    slug: 'web-development-bootcamp-info-session',
    title: 'Web & Cloud Development Bootcamp Info Session',
    category: 'Information Session',
    description: 'Meet the senior software engineers leading our full-stack training programs. Preview the 16-week curriculum covering React, TypeScript, NestJS, PostgreSQL, Docker, and modern system design.',
    location: 'gCODE Hub Lab 2 & Online Stream, Addis Ababa',
    startsAt: new Date(Date.now() + 25 * 86400000).toISOString(),
    endsAt: new Date(Date.now() + 25 * 86400000 + 2 * 3600000).toISOString(),
    capacity: 150,
    registeredCount: 0,
    fee: 'Free',
    feeAmount: 0,
    imageUrl: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=1200&q=80',
    isPublished: true,
  },
  {
    id: '6feaf421-84d1-4a0c-8e4e-ea52b8fb0918',
    slug: 'ai-machine-learning-conference',
    title: 'East Africa AI & Machine Learning Conference',
    category: 'Conference',
    description: 'The premier artificial intelligence conference in the Horn of Africa. Keynotes from industry pioneers, technical sessions on local language LLMs, computer vision, and applied machine learning architectures.',
    location: 'United Nations Conference Center, Addis Ababa',
    startsAt: new Date(Date.now() + 35 * 86400000).toISOString(),
    endsAt: new Date(Date.now() + 36 * 86400000).toISOString(),
    capacity: 300,
    registeredCount: 0,
    fee: 'ETB 750',
    feeAmount: 750,
    imageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80',
    isPublished: true,
  },
  {
    id: 'db4d4ffa-e3aa-44e6-9729-336c0e5147db',
    slug: 'digital-skills-forum-2026',
    title: 'Digital Skills & Talent Forum 2026',
    category: 'Forum',
    description: 'Exploring youth employment, digital upskilling, and tech talent incubation for Ethiopia’s growing software and innovation sector.',
    location: 'gCODE Tech Academy Campus, Addis Ababa',
    startsAt: new Date(Date.now() + 45 * 86400000).toISOString(),
    endsAt: new Date(Date.now() + 45 * 86400000 + 6 * 3600000).toISOString(),
    capacity: 80,
    registeredCount: 0,
    fee: 'Free',
    feeAmount: 0,
    imageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&q=80',
    isPublished: true,
  }
];
export const news = [];
const seedNotifications = [];

const fmt=d=>d?new Date(d).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}):'';
const fmtTime=d=>d?new Date(d).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'';
const fmtDateTime=d=>d?`${fmt(d)} · ${fmtTime(d)}`:'';
const localKey=(base,email)=>`${base}:${String(email||'guest').toLowerCase()}`;
const readLocal=(key,fallback=[])=>{try{const v=localStorage.getItem(key);const parsed=v?JSON.parse(v):fallback;return Array.isArray(parsed)?parsed:fallback}catch{return fallback}};
const writeLocal=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};

function useRemoteList(seed,loader,key){
  const[data,setData]=useState(Array.isArray(seed) ? seed : []);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    loader().then(v=>{
      if(!active)return;
      if(Array.isArray(v) && v.length > 0) {
        setData(v);
      } else if(Array.isArray(seed) && seed.length > 0) {
        setData(seed);
      } else {
        setData(Array.isArray(v) ? v : []);
      }
      setError('');
    }).catch(e=>{
      if(!active)return;
      if(Array.isArray(seed) && seed.length > 0) {
        setData(seed);
      } else if(!isNetworkError(e)) {
        setError(e.message||'Unable to load this information.');
      }
    }).finally(()=>active&&setLoading(false));
    return()=>{active=false}
  },[key]);
  return{data,loading,error}
}

function useRemoteItem(seed,loader,key){
  const [data,setData]=useState(seed || null);
  const [loading,setLoading]=useState(!seed);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    loader().then(v=>{
      if(!active)return;
      if(v) {
        setData(v);
        setError('');
      } else if(seed) {
        setData(seed);
      } else {
        setData(null);
      }
    }).catch(e=>{
      if(!active)return;
      if(seed) {
        setData(seed);
      } else if(!isNetworkError(e)) {
        setError(e.message||'Unable to load this information.');
      }
    }).finally(()=>active&&setLoading(false));
    return()=>{active=false}
  },[key]);
  const current = data || seed || null;
  return{data: current, x: current, loading, error}
}

export const Card=({children,unread=false})=><article className={`s3-card${unread?' s3-unread':''}`}>{children}</article>;
export const Pill=({children})=><span className="s3-pill">{children}</span>;
export const Loading=()=> <Card><div className="s3-loading" aria-live="polite">Loading…</div></Card>;
export const ErrorBox=({message})=><div className="s3-error" role="alert">{message}</div>;
export const Empty=({children})=><Card><div className="s3-empty">{children}</div></Card>;

export const Shell=({kicker,title,subtitle,children})=><main className="s3-page"><div className="s3-container"><header className="s3-hero"><div className="s3-kicker">{kicker}</div><h1 className="s3-title">{title}</h1>{subtitle&&<p className="s3-subtitle">{subtitle}</p>}</header>{children}</div></main>;

function Sprint3Success({icon,title,message,refNumber,links=[]}){
  return <div className="s3-success" role="status" aria-live="polite">
    <div className="s3-success__icon">{icon||<CheckCircle size={34}/>}</div>
    <span className="s3-success__eyebrow">Submission successful</span>
    <h2>{title}</h2>
    <p className="s3-success__message">{message}</p>
    {refNumber&&<div className="s3-success__ref"><span>Your reference number</span><strong>{refNumber}</strong><small>Keep this number for your records. We'll be in touch soon.</small></div>}
    <div className="s3-success__actions">{links.map(({label,to,primary})=><Link key={to} className={`s3-btn ${primary?'':'secondary'}`} to={to}>{label}</Link>)}</div>
  </div>
}

function makeRef(prefix){
  return `${prefix}-${Math.random().toString(36).slice(2,10).toUpperCase()}`
}

export function InternshipsPage(){
  const{data,loading,error}=useRemoteList(internships,publicApi.getInternships,'internships');
  const internshipData=data.filter(x=>(x.type||'').toLowerCase()==='internship');
  const [search, setSearch] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [durationFilter, setDurationFilter] = useState('all');

  const departments = useMemo(() => {
    const depts = new Set(internshipData.map(i => i.department || 'Technology'));
    return ['all', ...Array.from(depts).sort()];
  }, [internshipData]);

  const durations = useMemo(() => {
    const durs = new Set(internshipData.map(i => i.duration || 'Flexible'));
    return ['all', ...Array.from(durs).sort()];
  }, [internshipData]);

  const filtered = useMemo(() => {
    return internshipData.filter(item => {
      const matchSearch = !search || item.title?.toLowerCase().includes(search.toLowerCase()) || item.location?.toLowerCase().includes(search.toLowerCase());
      const matchDept = departmentFilter === 'all' || item.department === departmentFilter;
      const matchDuration = durationFilter === 'all' || item.duration === durationFilter;
      return matchSearch && matchDept && matchDuration;
    });
  }, [internshipData, search, departmentFilter, durationFilter]);

  return <Shell kicker="Career opportunities" title="Internships" subtitle="Explore practical internship opportunities and start your application.">
    {error&&<ErrorBox message={error}/>}
    
    {/* Filters Section */}
    {!loading && internshipData.length > 0 && (
      <div style={{ 
        marginBottom: 24,
        padding: '16px 20px',
        backgroundColor: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center'
      }}>
        <input 
          type="text"
          placeholder="Search internships or locations…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            maxWidth: 280,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            fontFamily: 'inherit'
          }}
        />
        <select 
          value={departmentFilter}
          onChange={(e) => setDepartmentFilter(e.target.value)}
          style={{
            width: 'auto',
            minWidth: 200,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }}
        >
          {departments.map(dept => (
            <option key={dept} value={dept}>
              {dept === 'all' ? 'All Departments' : dept}
            </option>
          ))}
        </select>
        <select 
          value={durationFilter}
          onChange={(e) => setDurationFilter(e.target.value)}
          style={{
            width: 'auto',
            minWidth: 180,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }}
        >
          {durations.map(dur => (
            <option key={dur} value={dur}>
              {dur === 'all' ? 'All Durations' : dur}
            </option>
          ))}
        </select>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Showing {filtered.length} of {internshipData.length}
        </span>
      </div>
    )}

    {loading&&<Loading/>}
    {!loading&&!filtered.length?<Empty>No internships match your filters</Empty>:
    <div className="s3-grid">
      {filtered.map(x=><Card key={x.id}>
        {x.imageUrl && (
          <div className="s3-image">
            <img 
              src={x.imageUrl} 
              alt={x.title} 
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        <div className="s3-meta">
          <Pill>{x.type||'Internship'}</Pill>
          <Pill>{x.department||'Technology'}</Pill>
        </div>
        <h2>{x.title}</h2>
        <p>{x.description}</p>
        <div className="s3-meta">
          <span><MapPin size={14}/> {x.location||'Ethiopia'}</span>
          <span><Calendar size={14}/> {x.deadline?fmt(x.deadline):'Open'}</span>
        </div>
        <div className="s3-actions" style={{ marginTop: '14px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Link className="s3-btn secondary" to={`/internships/${x.slug || x.id}`}>View details</Link>
          <Link className="s3-btn" style={{ background: '#f27c22', color: '#fff' }} to={`/internships/${x.slug || x.id}/apply`}>Apply now</Link>
        </div>
      </Card>)}
    </div>}
  </Shell>
}

export function InternshipDetailsPage(){
  const{id}=useParams();
  const{x,loading,error}=useRemoteItem(null,()=>publicApi.getInternship(id),`internship:${id}`);
  
  if(loading&&!x)return <Shell kicker="Career opportunities" title="Internship"><Loading/></Shell>;
  if(!x)return <Shell kicker="Career opportunities" title="Internship not found"><Empty>{error||'The requested internship could not be found.'} <Link to="/internships">View internships</Link>.</Empty></Shell>;
  
  return <Shell kicker={x.department||'Internship'} title={x.title} subtitle={x.location||'gCODE Hub'}>
    {error&&<ErrorBox message={error}/>}
    <div className="s3-detail">
      <Card>
        <div className="s3-meta">
          <Pill>{x.type||'Internship'}</Pill>
          <Pill>{x.duration||'Flexible'}</Pill>
          <Pill>{x.deadline?`Deadline ${fmt(x.deadline)}`:'Applications open'}</Pill>
        </div>
        <h2>About this internship</h2>
        <p>{x.description}</p>
        <h3>Responsibilities</h3>
        <ul className="s3-list">{(x.responsibilities||[]).map((v,i)=><li key={`${v}-${i}`}>{v}</li>)}</ul>
        <h3>Requirements</h3>
        <ul className="s3-list">{(x.requirements||[]).map((v,i)=><li key={`${v}-${i}`}>{v}</li>)}</ul>
        <div className="s3-actions">
          <Link className="s3-btn" to={`/internships/${x.slug || x.id}/apply`}>Apply now</Link>
          <Link className="s3-btn secondary" to="/internships">All internships</Link>
        </div>
      </Card>
    </div>
  </Shell>
}

export function InternshipApplicationPage(){
  const{id}=useParams();
  const{user}=useAuth();
  const{x,loading,error:loadError}=useRemoteItem(null,()=>publicApi.getInternship(id),`internship-apply:${id}`);
  const[form,setForm]=useState({firstName:'',lastName:'',email:user?.email||'',phone:'',gender:'Female',coverLetter:''});
  const[cvFiles,setCvFiles]=useState([]);
  const[done,setDone]=useState(false);
  const[refNumber,setRefNumber]=useState('');
  const[error,setError]=useState('');
  const[submitting,setSubmitting]=useState(false);
  
  const nameParts=user?.name?.split(' ')||[];
  useEffect(()=>setForm(f=>({...f,firstName:f.firstName||nameParts[0]||'',lastName:f.lastName||nameParts.slice(1).join('')||'',email:f.email||user?.email||''})),[user]);
  
  if(loading&&!x)return <Shell kicker="Application" title="Apply"><Loading/></Shell>;
  if(!x)return <Shell kicker="Application" title="Internship not found"><Empty>{loadError||'The requested internship could not be found.'} <Link to="/internships">View internships</Link>.</Empty></Shell>;
  
  const submit=async e=>{
    e.preventDefault();
    if(submitting)return;
    setError('');
    
    if(!form.firstName.trim()){
      setError('First name is required.');
      return
    }
    if(!form.lastName.trim()){
      setError('Last name is required.');
      return
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())){
      setError('Please enter a valid email address.');
      return
    }
    if(!form.phone.trim()){
      setError('Phone number is required.');
      return
    }
    if(!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())){
      setError('Please enter a valid phone number.');
      return
    }
    if(cvFiles.length===0){
      setError('Please upload your CV.');
      return
    }
    if(form.coverLetter.trim().length<20){
      setError('Please write a cover letter with at least 20 characters.');
      return
    }
    
    setSubmitting(true);
    try{
      const cvFile=cvFiles[0];
      const cvUrl=cvFile?await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=()=>reject(new Error('Failed to read CV file'));
        reader.readAsDataURL(cvFile);
      }):'resume.pdf';
      
      await publicApi.applyInternship(id,{...form,cvUrl});
      setRefNumber(makeRef('INT'));
      setDone(true)
    }catch(err){
      if(!isNetworkError(err)){
        setError(err.message||'We could not submit your application. Please try again.');
        return
      }
      const key=localKey('gcode-my-applications',user?.email||form.email);
      const submittedAt=new Date().toISOString();
      const referenceNumber=makeRef('INT');
      if(!writeLocal(key,[{id:Date.now(),internshipId:id,internshipTitle:x.title,createdAt:submittedAt,submittedAt,referenceNumber,status:'Pending'},...readLocal(key,[])])){
        setError('We could not save your application locally. Please try again.');
        return
      }
      setRefNumber(referenceNumber);
      setDone(true)
    }finally{
      setSubmitting(false)
    }
  };
  
  return <Shell kicker="Application" title={`Apply for ${x.title}`} subtitle="Complete the form below to submit your internship application.">
    <div className="s3-detail">
      <Card>
        {done?<Sprint3Success 
          title="Application Submitted!" 
          message={`Your application for "${x.title}" has been received. We'll review it and update your application status in My Applications.`} 
          refNumber={refNumber} 
          links={[
            {label:"← All Internships",to:"/internships"},
            {label:"View My Applications",to:"/my-applications",primary:true}
          ]}
        />:
        <form className="s3-form" onSubmit={submit}>
          {error&&<ErrorBox message={error}/>}
          <label>First name *
            <input name="firstName" value={form.firstName} onChange={e=>setForm({...form,firstName:e.target.value})} required/>
          </label>
          <label>Last name *
            <input name="lastName" value={form.lastName} onChange={e=>setForm({...form,lastName:e.target.value})} required/>
          </label>
          <label>Email *
            <input type="email" name="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
          </label>
          <label>Phone *
            <input type="tel" required inputMode="tel" name="phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
          </label>
          <label>Gender *
            <select name="gender" value={form.gender} onChange={e=>setForm({...form,gender:e.target.value})} required style={{ padding: '10px', borderRadius: '6px', border: '1px solid #d1d5db', width: '100%', background: 'white' }}>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other / Prefer not to say</option>
            </select>
          </label>
          <label>CV / Résumé *
            <input type="file" accept=".pdf,.doc,.docx" onChange={e=>setCvFiles(Array.from(e.target.files))} required/>
          </label>
          <label>Cover letter *
            <textarea name="coverLetter" value={form.coverLetter} onChange={e=>setForm({...form,coverLetter:e.target.value})} required/>
          </label>
          <button className="s3-btn" type="submit" disabled={submitting}>{submitting ? "Submitting application…" : "Submit application"}</button>
        </form>}
      </Card>
    </div>
  </Shell>
}

export function MyApplicationsPage(){
  const{user}=useAuth();
  const[items,setItems]=useState([]);
  const[loading,setLoading]=useState(true);
  const[error,setError]=useState('');
  
  useEffect(()=>{
    let active=true;
    const key=localKey('gcode-my-applications',user?.email);
    publicApi.getMyApplications().then(v=>active&&setItems(v)).catch(err=>{
      if(!active)return;
      if(!isNetworkError(err))setError(err.message||'Unable to load applications.');
      setItems(readLocal(key,[]))
    }).finally(()=>active&&setLoading(false));
    return()=>{active=false}
  },[user?.email]);
  
  return <Shell kicker="My area" title="My Applications" subtitle="Track your internship applications, submission details and current status.">
    {error&&<ErrorBox message={error}/>}
    {loading?<Loading/>:
    items.length?<div className="s3-stack s3-applications">
      {items.map((a,i)=>{
        const submitted=a.createdAt||a.submittedAt||a.date;
        const status=String(a.status||'Pending');
        return <Card key={a.id||i}>
          <div className="s3-application-card">
            <div className="s3-application-card__top">
              <div>
                <span className="s3-card-kicker">Internship application</span>
                <h3>{a.internshipTitle||a.internship?.title||'Internship application'}</h3>
              </div>
              <span className={`s3-status s3-status--badge ${status.toLowerCase()}`}>{status}</span>
            </div>
            <div className="s3-application-details">
              <div className="s3-application-detail">
                <Calendar size={17} aria-hidden="true"/>
                <div><span>Submitted</span><strong>{fmt(submitted)||'Recently'}</strong></div>
              </div>
              <div className="s3-application-detail">
                <Clock size={17} aria-hidden="true"/>
                <div><span>Time</span><strong>{fmtTime(submitted)||'—'}</strong></div>
              </div>
              <div className="s3-application-detail">
                <CheckCircle size={17} aria-hidden="true"/>
                <div><span>Current status</span><strong>{status}</strong></div>
              </div>
            </div>
            {submitted&&<div className="s3-application-timestamp">Submitted on {fmtDateTime(submitted)}</div>}
          </div>
        </Card>
      })}
    </div>:
    <Empty>No applications are available yet. <Link to="/internships">Explore internships</Link>.</Empty>}
  </Shell>
}

export function ConsultationsPage(){
  const{data,loading,error}=useRemoteList(consultations,publicApi.getConsultations,'consultations');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(() => {
    const cats = new Set(data.map(c => c.category || 'Consultation'));
    return ['all', ...Array.from(cats).sort()];
  }, [data]);

  const filtered = useMemo(() => {
    return data.filter(item => {
      const matchSearch = !search || item.title?.toLowerCase().includes(search.toLowerCase()) || item.description?.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [data, search, categoryFilter]);

  return <Shell kicker="Expert guidance" title="Consultations" subtitle="Choose a consultation and request a session with our advisory team.">
    {error&&<ErrorBox message={error}/>}
    
    {/* Filters Section */}
    {!loading && data.length > 0 && (
      <div style={{ 
        marginBottom: 24,
        padding: '16px 20px',
        backgroundColor: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center'
      }}>
        <input 
          type="text"
          placeholder="Search consultations…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            maxWidth: 280,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            fontFamily: 'inherit'
          }}
        />
        <select 
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{
            width: 'auto',
            minWidth: 200,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Showing {filtered.length} of {data.length}
        </span>
      </div>
    )}

    {loading&&<Loading/>}
    {!loading&&!filtered.length?<Empty>No consultations match your filters</Empty>:
    <div className="s3-grid">
      {filtered.map(x=><Card key={x.id}>
        <Pill>{x.category||'Consultation'}</Pill>
        <h2>{x.title}</h2>
        <p>{x.description}</p>
        <p><strong>Duration:</strong> {x.duration||'60 minutes'}</p>
        <Link className="s3-btn" to={`/consultations/${x.id}`}>View consultation</Link>
      </Card>)}
    </div>}
  </Shell>
}

export function ConsultationDetailsPage(){
  const{id}=useParams();
  const seed=consultations.find(v=>String(v.id)===id);
  const{x,loading,error}=useRemoteItem(seed,()=>publicApi.getConsultation(id),`consultation:${id}`);
  
  if(loading&&!x)return <Shell kicker="Expert guidance" title="Consultation"><Loading/></Shell>;
  if(!x)return <Shell kicker="Expert guidance" title="Consultation not found">
    <Empty>
      <div className="s3-error-message">
        <h3>Consultation Not Found</h3>
        <p>{error||'The requested consultation could not be found. It may have been removed or the link is incorrect.'}</p>
        <div className="s3-actions">
          <Link className="s3-btn" to="/services?cat=consultations">Browse Available Consultations</Link>
          <Link className="s3-btn secondary" to="/">Return Home</Link>
        </div>
      </div>
    </Empty>
  </Shell>;
  
  return <Shell kicker={x.category||'Consultation'} title={x.title} subtitle={x.duration||'60 minutes'}>
    {error&&<ErrorBox message={error}/>}
    <div className="s3-detail">
      <Card>
        <div className="s3-consultation-header">
          <Pill>{x.category||'Consultation'}</Pill>
          <span className="s3-consultation-duration">{x.duration||'60 minutes'}</span>
        </div>
        
        <h2>About This Consultation</h2>
        <p className="s3-consultation-description">{x.description}</p>
        
        <div className="s3-consultation-meta">
          <div className="s3-consultation-meta-item">
            <strong>Consultant:</strong>
            <span>{x.consultant||'gCODE Hub Advisory Team'}</span>
          </div>
          {x.preferredDate && (
            <div className="s3-consultation-meta-item">
              <strong>Available From:</strong>
              <span>{fmt(x.preferredDate)}</span>
            </div>
          )}
          {x.status && (
            <div className="s3-consultation-meta-item">
              <strong>Status:</strong>
              <span className={`s3-status s3-status--badge ${x.status.toLowerCase()}`}>{x.status}</span>
            </div>
          )}
        </div>
        
        <div className="s3-consultation-features">
          <h3>What You'll Get</h3>
          <ul className="s3-list">
            <li>Expert guidance from experienced consultants</li>
            <li>Personalized advice tailored to your needs</li>
            <li>Actionable recommendations and next steps</li>
            <li>Follow-up support and resources</li>
          </ul>
        </div>
        
        <div className="s3-actions">
          <Link className="s3-btn" to={`/consultations/${x.id}/book`}>Book This Consultation</Link>
          <Link className="s3-btn secondary" to="/services?cat=consultations">View All Consultations</Link>
        </div>
      </Card>
    </div>
  </Shell>
}

export function ConsultationBookingPage(){
  const{id}=useParams();
  const{user}=useAuth();
  const seed=consultations.find(v=>String(v.id)===id);
  const{x,loading,error:loadError}=useRemoteItem(seed,()=>publicApi.getConsultation(id),`consultation-book:${id}`);
  const[form,setForm]=useState({name:user?.name||'',email:user?.email||'',phone:'',date:'',time:'',message:''});
  const[done,setDone]=useState(false);
  const[refNumber,setRefNumber]=useState('');
  const[error,setError]=useState('');
  const[submitting,setSubmitting]=useState(false);
  
  useEffect(()=>setForm(f=>({...f,name:f.name||user?.name||'',email:f.email||user?.email||''})),[user]);
  
  if(loading&&!x)return <Shell kicker="Booking" title="Consultation"><Loading/></Shell>;
  if(!x)return <Shell kicker="Booking" title="Consultation not found"><Empty>{loadError||'The requested consultation could not be found.'} <Link to="/services?cat=consultations">View consultations</Link>.</Empty></Shell>;
  
  const submit=async e=>{
    e.preventDefault();
    if(submitting)return;
    setError('');
    
    if(!form.name.trim()){
      setError('Full name is required.');
      return
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())){
      setError('Please enter a valid email address.');
      return
    }
    if(!form.phone.trim()){
      setError('Phone number is required.');
      return
    }
    if(!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())){
      setError('Please enter a valid phone number.');
      return
    }
    if(!form.date){
      setError('Please select a preferred date.');
      return
    }
    if(form.date < new Date().toISOString().slice(0,10)){
      setError('Please select a future date.');
      return
    }
    if(!form.time){
      setError('Please select a preferred time.');
      return
    }
    
    setSubmitting(true);
    try{
      await publicApi.bookConsultation(id,{...form,consultationTitle:x.title});
      setRefNumber(makeRef('CON'));
      setDone(true)
    }catch(err){
      if(!isNetworkError(err)){
        setError(err.message||'We could not submit your consultation request. Please try again.');
        return
      }
      const key=localKey('gcode-my-consultations',user?.email||form.email);
      const referenceNumber=makeRef('CON');
      if(!writeLocal(key,[{id:Date.now(),consultationId:id,consultationTitle:x.title,date:form.date,time:form.time,referenceNumber,status:'Pending'},...readLocal(key,[])])){
        setError('We could not save your consultation request locally. Please try again.');
        return
      }
      setRefNumber(referenceNumber);
      setDone(true)
    }finally{
      setSubmitting(false)
    }
  };
  
  return <Shell kicker="Booking" title={`Book consultation: ${x.title}`}>
    <div className="s3-detail">
      <Card>
        {done?<Sprint3Success 
          title="Request Received!" 
          message={`Your consultation request for "${x.title}" has been received. We'll review it and update your consultation status in My Consultations.`} 
          refNumber={refNumber} 
          links={[
            {label:"← All Consultations",to:"/services?cat=consultations"},
            {label:"View My Consultations",to:"/my-consultations",primary:true}
          ]}
        />:
        <form className="s3-form" onSubmit={submit}>
          {error&&<ErrorBox message={error}/>}
          <label>Full name *
            <input name="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
          </label>
          <label>Email *
            <input type="email" name="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
          </label>
          <label>Phone *
            <input type="tel" name="phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} required/>
          </label>
          <label>Preferred date *
            <input type="date" name="date" value={form.date} min={new Date().toISOString().slice(0,10)} onChange={e=>setForm({...form,date:e.target.value})} required/>
          </label>
          <label>Preferred time *
            <input type="time" name="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} required/>
          </label>
          <label>Message
            <textarea name="message" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell us what you would like to discuss"/>
          </label>
          <button className="s3-btn" type="submit" disabled={submitting}>{submitting ? "Submitting request…" : "Request consultation"}</button>
        </form>}
      </Card>
    </div>
  </Shell>
}

export function MyConsultationsPage(){
  const{user}=useAuth();
  const[items,setItems]=useState([]);
  const[loading,setLoading]=useState(true);
  const[error,setError]=useState('');
  
  useEffect(()=>{
    let active=true;
    const key=localKey('gcode-my-consultations',user?.email);
    publicApi.getMyConsultations().then(v=>active&&setItems(v)).catch(err=>{
      if(!active)return;
      if(!isNetworkError(err))setError(err.message||'Unable to load consultations.');
      setItems(readLocal(key,[]))
    }).finally(()=>active&&setLoading(false));
    return()=>{active=false}
  },[user?.email]);
  
  return <Shell kicker="My area" title="My Consultations" subtitle="Track your consultation requests, scheduled time and current status.">
    {error&&<ErrorBox message={error}/>}
    {loading?<Loading/>:
    items.length?<div className="s3-consultations-list">
      {items.map((x,i)=>{
        const title=x.consultationTitle||x.consultation?.title||'Consultation request';
        const status=String(x.status||'Pending');
        const submitted=x.createdAt||x.submittedAt||x.date;
        return <Card key={x.id||i}>
          <div className="s3-consultation-card">
            <div className="s3-consultation-card__top">
              <div>
                <span className="s3-consultation-card__kicker">Consultation request</span>
                <h3 className="s3-consultation-card__title">{title}</h3>
              </div>
              <span className={`s3-status s3-status--badge ${status.toLowerCase()}`}>{status}</span>
            </div>
            <div className="s3-consultation-card__meta">
              <div className="s3-consultation-card__meta-item"><span>Requested date</span><strong>{x.date?fmt(x.date):'Not set'}</strong></div>
              <div className="s3-consultation-card__meta-item"><span>Preferred time</span><strong>{x.time||'Not set'}</strong></div>
              <div className="s3-consultation-card__meta-item"><span>Submitted</span><strong>{submitted?fmtDateTime(submitted):'Recently'}</strong></div>
            </div>
            <div className="s3-consultation-card__footer">
              <span className="s3-consultation-reference">{x.referenceNumber?`Reference: ${x.referenceNumber}`:'Your consultation request'}</span>
              <Link className="s3-btn" to={`/consultations/${x.consultationId||x.consultation?.id||''}`}>View consultation</Link>
            </div>
          </div>
        </Card>
      })}
    </div>:
    <Empty>No consultation requests are available yet. <Link to="/services?cat=consultations">Book a consultation</Link>.</Empty>}
  </Shell>
}

export function EventsPage(){
  const { t } = useTranslation();
  const{data,loading,error}=useRemoteList(events,publicApi.getEvents,'events');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(() => {
    const cats = new Set(data.map(e => e.category || 'Event'));
    return ['all', ...Array.from(cats).sort()];
  }, [data]);

  const filtered = useMemo(() => {
    return data.filter(item => {
      const matchSearch = !search || item.title?.toLowerCase().includes(search.toLowerCase()) || item.location?.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchSearch && matchCategory;
    }).sort((a, b) => new Date(b.startsAt || b.date || b.createdAt || 0) - new Date(a.startsAt || a.date || a.createdAt || 0));
  }, [data, search, categoryFilter]);

  return <Shell kicker={t('events.kicker', "What's happening")} title={t('events.title', 'Events')} subtitle={t('events.subtitle', 'Discover upcoming events, workshops and community activities')}>
    {error&&<ErrorBox message={error}/>}
    
    {/* Filters Section */}
    {!loading && data.length > 0 && (
      <div style={{ 
        marginBottom: 24,
        padding: '16px 20px',
        backgroundColor: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center'
      }}>
        <input 
          type="text"
          placeholder={t('events.searchPlaceholder', 'Search events or locations…')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            maxWidth: 280,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            fontFamily: 'inherit'
          }}
        />
        <select 
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{
            width: 'auto',
            minWidth: 200,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'all' ? t('events.allCategories', 'All Categories') : cat}
            </option>
          ))}
        </select>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
          {t('events.showing', { count: filtered.length, total: data.length, defaultValue: `Showing ${filtered.length} of ${data.length}` })}
        </span>
      </div>
    )}

    {loading&&<Loading/>}
    {!loading&&!filtered.length?<Empty>{t('events.emptyTitle', 'No events match your filters')}</Empty>:
    <div className="s3-grid">
      {filtered.map(x => {
        const deadlineDate = x.deadline || x.endsAt || x.startsAt || x.date;
        const isPast = deadlineDate ? new Date(deadlineDate) < new Date() : false;
        return (
          <Card key={x.id} style={{ opacity: isPast ? 0.8 : 1 }}>
            {x.imageUrl && (
              <div style={{ 
                width: '100%', 
                height: '180px', 
                marginBottom: 16, 
                borderRadius: '8px', 
                overflow: 'hidden',
                background: '#f1f5f9',
                position: 'relative'
              }}>
                {isPast && (
                  <div style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.7)', color: 'white', padding: '4px 10px', borderRadius: '4px', fontSize: '0.75rem', fontWeight: 600, zIndex: 1 }}>
                    Past Event
                  </div>
                )}
                <img 
                  src={x.imageUrl} 
                  alt={x.title}
                  style={{ 
                    width: '100%', 
                    height: '100%', 
                    objectFit: 'cover',
                    filter: isPast ? 'grayscale(0.8)' : 'none'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              </div>
            )}
            <Pill>{x.category||t('events.defaultType', 'Event')}</Pill>
            <h2>{x.title}</h2>
            <p>{x.description}</p>
            <div className="s3-meta">
              <span><Calendar size={14}/> {x.startsAt||x.date?fmt(x.startsAt||x.date):t('events.dateTBA', 'Date TBA')}</span>
              <span><Clock size={14}/> {x.startsAt?new Date(x.startsAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):(x.time||t('events.timeTBA', 'Time TBA'))}</span>
              <span><MapPin size={14}/> {x.location||t('events.locationTBA', 'Location TBA')}</span>
            </div>
            <Link className="s3-btn" style={isPast ? { background: '#e2e8f0', color: '#475569', borderColor: '#e2e8f0' } : {}} to={`/events/${x.id}`}>
              {t('events.viewEvent', 'View Event')}
            </Link>
          </Card>
        );
      })}
    </div>}
  </Shell>
}

export function EventDetailsPage(){
  const{id}=useParams();
  const seed=events.find(v=>String(v.id)===id || String(v.slug)===id);
  const{x,loading,error}=useRemoteItem(seed,()=>publicApi.getEvent(id),`event:${id}`);
  
  if(loading&&!x)return(
    <main className="evt-page">
      <div className="evt-container">
        <div style={{textAlign:'center',padding:'80px 20px',color:'#64748b',fontWeight:700}}>Loading event…</div>
      </div>
    </main>
  );
  if(!x)return(
    <main className="evt-page">
      <div className="evt-container">
        <div style={{textAlign:'center',padding:'60px 20px'}}>
          <p style={{color:'#64748b',marginBottom:16}}>{error||'The requested event could not be found.'}</p>
          <Link className="evt-btn" to="/events">← Back to Events</Link>
        </div>
      </div>
    </main>
  );

  const startDate = x.startsAt||x.date;
  const endDate   = x.endsAt;
  const timeStr   = x.startsAt ? new Date(x.startsAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}) : (x.time||'TBA');

  const capacity = typeof x.capacity === 'number' ? x.capacity : 100;
  const registeredCount = typeof x.registeredCount === 'number' ? x.registeredCount : 0;
  const remainingSeats = Math.max(0, capacity - registeredCount);
  
  const deadlineDate = x.deadline || x.endsAt || x.startsAt || x.date;
  const isPast = deadlineDate ? new Date(deadlineDate) < new Date() : false;

  const isSoldOut = remainingSeats <= 0;
  const isFewLeft = !isSoldOut && remainingSeats <= 10;
  const fillPct = Math.min(100, Math.round((registeredCount / capacity) * 100));

  return(
    <main className="evt-page">
      {/* Hero Banner */}
      <div className="evt-hero" style={{ filter: isPast ? 'grayscale(0.6)' : 'none' }}>
        {x.imageUrl&&(
          <img src={x.imageUrl} alt={x.title} className="evt-hero__img"
            onError={e=>e.target.style.display='none'}/>
        )}
        <div className="evt-hero__overlay"/>
        <div className="evt-hero__content">
          <span className="evt-hero__badge">{x.category||'Event'}</span>
          <h1 className="evt-hero__title">{x.title}</h1>
          <div className="evt-hero__meta">
            <span><Calendar size={15}/> {startDate?fmt(startDate):'Date TBA'}</span>
            <span><Clock size={15}/> {timeStr}</span>
            <span><MapPin size={15}/> {x.location||'Location TBA'}</span>
            <span>
              {isPast ? (
                <span className="evt-status-pill" style={{background: 'rgba(255,255,255,0.2)', color: '#fff'}}>Past Event</span>
              ) : isSoldOut ? (
                <span className="evt-status-pill evt-status-pill--red">Sold Out</span>
              ) : isFewLeft ? (
                <span className="evt-status-pill evt-status-pill--amber">Only {remainingSeats} Seats Left</span>
              ) : (
                <span className="evt-status-pill evt-status-pill--green">{remainingSeats} Seats Available</span>
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="evt-container">
        {error&&<div style={{background:'#fef2f2',border:'1px solid #fecaca',color:'#991b1b',padding:'12px 16px',borderRadius:10,marginBottom:20}}>{error}</div>}

        <div className="evt-layout">
          {/* Main content */}
          <div className="evt-main">
            <div className="evt-card">
              <div className="evt-section-label">About This Event</div>
              <p className="evt-description">{x.description||'No description available.'}</p>
              {x.agenda&&(
                <>
                  <div className="evt-section-label" style={{marginTop:24}}>Agenda & Schedule</div>
                  <p style={{color:'#475569',lineHeight:1.75,whiteSpace:'pre-line'}}>{x.agenda}</p>
                </>
              )}
              {x.speakers&&x.speakers.length>0&&(
                <>
                  <div className="evt-section-label" style={{marginTop:24}}>Featured Speakers</div>
                  <ul style={{paddingLeft:20,color:'#475569',lineHeight:1.9}}>
                    {x.speakers.map((s,i)=><li key={i}>{s}</li>)}
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="evt-sidebar">
            {/* Live Seat Availability Card */}
            <div className="evt-card" style={{border: isPast ? '1px solid #e2e8f0' : '1.5px solid #fed7aa',background: isPast ? '#f8fafc' : '#fffaf5'}}>
              <div className="evt-section-label" style={{display:'flex',justifyContent:'space-between',alignItems:'center', color: isPast ? '#64748b' : undefined}}>
                <span>Seat Availability</span>
                {isPast ? (
                  <span className="evt-status-pill" style={{background:'#e2e8f0', color:'#475569'}}>Ended</span>
                ) : isSoldOut ? (
                  <span className="evt-status-pill evt-status-pill--red">Fully Booked</span>
                ) : isFewLeft ? (
                  <span className="evt-status-pill evt-status-pill--amber">Selling Fast</span>
                ) : (
                  <span className="evt-status-pill evt-status-pill--green">Open</span>
                )}
              </div>

              <div className="evt-seat-meter" style={{margin:'10px 0 14px',background:'#ffffff', opacity: isPast ? 0.7 : 1}}>
                <div className="evt-seat-meter__header">
                  <span>Capacity Filled</span>
                  <span style={{color:isSoldOut?'#b91c1c':isFewLeft?'#b45309':'#15803d'}}>{fillPct}%</span>
                </div>
                <div className="evt-seat-meter__bar">
                  <div className="evt-seat-meter__fill" style={{
                    width:`${fillPct}%`,
                    background: isPast ? '#94a3b8' : isSoldOut?'#ef4444':isFewLeft?'#f59e0b':'#10b981'
                  }}/>
                </div>
                <div className="evt-seat-meter__stats">
                  <span>Booked: <strong>{registeredCount}</strong></span>
                  <span>Available: <strong style={{color:isPast?'#64748b':isSoldOut?'#b91c1c':'#ea580c'}}>{remainingSeats}</strong></span>
                  <span>Total: <strong>{capacity}</strong></span>
                </div>
              </div>

              {isPast ? (
                <button className="evt-cta-btn" disabled style={{background:'#94a3b8',boxShadow:'none'}}>
                  Registration Closed
                </button>
              ) : isSoldOut ? (
                <button className="evt-cta-btn" disabled style={{background:'#94a3b8',boxShadow:'none'}}>
                  Capacity Reached (Sold Out)
                </button>
              ) : (
                <Link className="evt-cta-btn" to={`/events/${id}/register`}>
                  Check Seats & Book Now →
                </Link>
              )}
            </div>

            {/* Event Details Card */}
            <div className="evt-card evt-info-card">
              <div className="evt-info-item">
                <div className="evt-info-icon"><Calendar size={18}/></div>
                <div>
                  <div className="evt-info-label">Date</div>
                  <div className="evt-info-val">{startDate?fmt(startDate):'TBA'}</div>
                </div>
              </div>
              {endDate&&(
                <div className="evt-info-item">
                  <div className="evt-info-icon"><Calendar size={18}/></div>
                  <div>
                    <div className="evt-info-label">End Date</div>
                    <div className="evt-info-val">{fmt(endDate)}</div>
                  </div>
                </div>
              )}
              <div className="evt-info-item">
                <div className="evt-info-icon"><Clock size={18}/></div>
                <div>
                  <div className="evt-info-label">Time</div>
                  <div className="evt-info-val">{timeStr}</div>
                </div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><MapPin size={18}/></div>
                <div>
                  <div className="evt-info-label">Location</div>
                  <div className="evt-info-val">{x.location||'TBA'}</div>
                </div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon" style={{background:'#f0fdf4',color:'#16a34a'}}><Ticket size={18}/></div>
                <div>
                  <div className="evt-info-label">Admission Fee</div>
                  <div className="evt-info-val">{x.fee||'Free'}</div>
                </div>
              </div>
            </div>

            <Link className="evt-back-link" to="/events">← All Events</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

export function EventRegistrationPage(){
  const{id}=useParams();
  const{user}=useAuth();
  const seed=events.find(v=>String(v.id)===id || String(v.slug)===id);
  const{x,loading,error:loadError}=useRemoteItem(seed,()=>publicApi.getEvent(id),`event-register:${id}`);

  // Booking Flow State: 1 = Seat Availability, 2 = Attendee Info, 3 = Payment & Verification, 4 = Ticket Confirmed
  const[step,setStep]=useState(1);
  const[quantity,setQuantity]=useState(1);
  const[form,setForm]=useState({name:user?.name||'',email:user?.email||'',phone:'',organization:'',dietary:''});
  const[paymentMethod,setPaymentMethod]=useState('telebirr');
  const[transactionRef,setTransactionRef]=useState('');
  const[chapaCard,setChapaCard]=useState({number:'',expiry:'',cvv:''});
  const[refNumber,setRefNumber]=useState('');
  const[error,setError]=useState('');
  const[submitting,setSubmitting]=useState(false);
  
  useEffect(()=>setForm(f=>({...f,name:f.name||user?.name||'',email:f.email||user?.email||''})),[user]);
  
  if(loading&&!x)return(
    <main className="evt-page">
      <div className="evt-container">
        <div style={{textAlign:'center',padding:'80px 20px',color:'#64748b',fontWeight:700}}>Loading event…</div>
      </div>
    </main>
  );
  if(!x)return(
    <main className="evt-page">
      <div className="evt-container">
        <div style={{textAlign:'center',padding:'60px 20px'}}>
          <p style={{color:'#64748b',marginBottom:16}}>{loadError||'The requested event could not be found.'}</p>
          <Link className="evt-btn" to="/events">← Back to Events</Link>
        </div>
      </div>
    </main>
  );

  const startDate=x.startsAt||x.date;
  const timeStr=x.startsAt?new Date(x.startsAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):(x.time||'TBA');
  
  const capacity = typeof x.capacity === 'number' ? x.capacity : 100;
  const registeredCount = typeof x.registeredCount === 'number' ? x.registeredCount : 0;
  const remainingSeats = Math.max(0, capacity - registeredCount);
  const isSoldOut = remainingSeats <= 0;
  const isFewLeft = !isSoldOut && remainingSeats <= 10;
  const fillPct = Math.min(100, Math.round((registeredCount / capacity) * 100));

  const feeAmount = typeof x.feeAmount === 'number' ? x.feeAmount : (x.fee && x.fee.toLowerCase().includes('etb') ? parseInt(x.fee.replace(/\D/g,''),10)||0 : 0);
  const isFree = feeAmount === 0;
  const totalAmount = feeAmount * quantity;

  const maxSelectable = Math.max(1, Math.min(5, remainingSeats));

  // Step 1 Validation -> proceed to Step 2
  const handleProceedToDetails = () => {
    setError('');
    if(remainingSeats <= 0){
      setError('Sorry, this event is already fully booked.');
      return;
    }
    setStep(2);
  };

  // Step 2 Validation -> proceed to Step 3
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setError('');
    if(!form.name.trim()){setError('Full name is required.');return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())){setError('Please enter a valid email address.');return;}
    if(!form.phone.trim()){setError('Phone number is required.');return;}
    if(!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())){setError('Please enter a valid phone number.');return;}
    setStep(3);
  };

  // Step 3 Submission
  const handleCompleteBooking = async (e) => {
    e.preventDefault();
    if(submitting)return;
    setError('');

    if(!isFree){
      if(paymentMethod === 'telebirr' && !transactionRef.trim()){
        setError('Please enter your Telebirr Transaction Reference ID.');
        return;
      }
      if(paymentMethod === 'cbe' && !transactionRef.trim()){
        setError('Please enter your CBE Bank Transaction / Slip Reference.');
        return;
      }
      if(paymentMethod === 'chapa' && (!chapaCard.number || !chapaCard.expiry || !chapaCard.cvv)){
        setError('Please fill in complete payment card details.');
        return;
      }
    }

    setSubmitting(true);
    const reference = makeRef('EVT');
    const bookingPayload = {
      ...form,
      seats: quantity,
      paymentMethod: isFree ? 'free' : paymentMethod,
      transactionRef: isFree ? 'FREE-ADMISSION' : (paymentMethod === 'chapa' ? `CHP-${Date.now().toString(36).toUpperCase()}` : transactionRef),
      totalAmount,
      referenceNumber: reference,
      message: `Seats: ${quantity} | Payment: ${isFree ? 'Free' : paymentMethod.toUpperCase()} | Ref: ${transactionRef || 'N/A'}${form.dietary ? ' | Notes: ' + form.dietary : ''}`
    };

    try{
      await publicApi.registerEvent(id, bookingPayload);
      setRefNumber(reference);
      setStep(4);
    }catch(err){
      if(!isNetworkError(err)){
        setError(err.message||'We could not complete your booking. Please try again.');
        setSubmitting(false);
        return;
      }
      // Offline fallback
      const key=localKey('gcode-event-registrations',user?.email||form.email);
      writeLocal(key,[{id:Date.now(),eventId:id,eventTitle:x.title,...bookingPayload,createdAt:new Date().toISOString()},...readLocal(key,[])]);
      setRefNumber(reference);
      setStep(4);
    }finally{
      setSubmitting(false);
    }
  };

  // Step 4: Digital E-Ticket Pass View
  if(step === 4){
    return(
      <main className="evt-page">
        <div className="evt-container" style={{maxWidth:680,margin:'0 auto',padding:'40px 20px'}}>
          <div style={{textAlign:'center',marginBottom:24}}>
            <div className="evt-success__icon" style={{margin:'0 auto 14px'}}><CheckCircle size={36}/></div>
            <div className="evt-success__eyebrow">Booking Confirmed</div>
            <h1 className="evt-success__title" style={{marginBottom:6}}>You're Going!</h1>
            <p className="evt-success__msg" style={{margin:'0 auto'}}>Your seats for <strong>{x.title}</strong> have been confirmed.</p>
          </div>

          {/* E-Ticket Pass Card */}
          <div className="evt-ticket">
            <div className="evt-ticket__header">
              <span className="evt-ticket__badge">{x.category||'Event Pass'}</span>
              <div className="evt-ticket__title">{x.title}</div>
              <div className="evt-ticket__sub">
                <span><Calendar size={14}/> {startDate?fmt(startDate):'TBA'}</span>
                <span><Clock size={14}/> {timeStr}</span>
                <span><MapPin size={14}/> {x.location||'TBA'}</span>
              </div>
            </div>

            <div className="evt-ticket__notch-row"/>

            <div className="evt-ticket__body">
              <div className="evt-ticket__grid">
                <div>
                  <div className="evt-ticket__field-label">Primary Attendee</div>
                  <div className="evt-ticket__field-val">{form.name}</div>
                  <div style={{fontSize:'0.82rem',color:'#64748b'}}>{form.email}</div>
                </div>
                <div>
                  <div className="evt-ticket__field-label">Reserved Seats</div>
                  <div className="evt-ticket__field-val">{quantity} {quantity === 1 ? 'Seat' : 'Seats'} (General)</div>
                  <div style={{fontSize:'0.82rem',color:'#16a34a',fontWeight:700}}>Confirmed & Reserved</div>
                </div>
                <div>
                  <div className="evt-ticket__field-label">Payment Status</div>
                  <div className="evt-ticket__field-val" style={{color:isFree?'#0f172a':'#ea580c'}}>
                    {isFree ? 'Free Admission' : `Paid: ETB ${totalAmount}`}
                  </div>
                  <div style={{fontSize:'0.78rem',color:'#64748b'}}>Method: {isFree ? 'Complimentary' : paymentMethod.toUpperCase()}</div>
                </div>
                <div>
                  <div className="evt-ticket__field-label">Booking Reference</div>
                  <div className="evt-ticket__field-val" style={{color:'#c2410c',letterSpacing:'0.05em'}}>{refNumber}</div>
                  <div style={{fontSize:'0.78rem',color:'#64748b'}}>Present at Entrance</div>
                </div>
              </div>

              {/* Barcode & Check-in info */}
              <div className="evt-ticket__qr-box">
                <div style={{fontSize:'0.72rem',fontWeight:800,letterSpacing:'0.1em',color:'#94a3b8',textTransform:'uppercase'}}>
                  Digital Check-in Pass
                </div>
                <div className="evt-ticket__barcode">||| | |||| | ||||| || |||||| | |||</div>
                <div style={{fontSize:'0.78rem',color:'#64748b',marginTop:4}}>Show this barcode or reference code upon arrival</div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="evt-success__actions">
            <button className="evt-back-link" onClick={()=>window.print()} style={{cursor:'pointer',border:'1.5px solid #cbd5e1'}}>
              <Download size={15}/> Print / Save Ticket
            </button>
            <Link className="evt-cta-btn" to={`/events/${id}`} style={{textDecoration:'none'}}>
              View Event Page
            </Link>
            <Link className="evt-back-link" to="/events">
              ← Return to All Events
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return(
    <main className="evt-page">
      {/* Compact hero strip */}
      <div className="evt-reg-hero">
        <div className="evt-container">
          <span className="evt-hero__badge">{x.category||'Event'}</span>
          <h1 className="evt-reg-hero__title">Book Your Event Seat</h1>
          <p className="evt-reg-hero__sub">{x.title}</p>
        </div>
      </div>

      <div className="evt-container">
        {/* Multi-Step Wizard Stepper */}
        <div className="evt-stepper">
          <div className={`evt-step-node ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`}>
            <div className="evt-step-num">{step > 1 ? '✓' : '1'}</div>
            <span>1. Seat Availability</span>
          </div>
          <div className={`evt-step-sep ${step > 1 ? 'done' : ''}`}/>
          <div className={`evt-step-node ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>
            <div className="evt-step-num">{step > 2 ? '✓' : '2'}</div>
            <span>2. Attendee Details</span>
          </div>
          <div className={`evt-step-sep ${step > 2 ? 'done' : ''}`}/>
          <div className={`evt-step-node ${step === 3 ? 'active' : step > 3 ? 'done' : ''}`}>
            <div className="evt-step-num">{step > 3 ? '✓' : '3'}</div>
            <span>3. Payment & Confirmation</span>
          </div>
        </div>

        {error&&<div style={{background:'#fef2f2',border:'1px solid #fecaca',color:'#991b1b',padding:'12px 16px',borderRadius:10,marginBottom:20,fontSize:'0.9rem'}}>{error}</div>}

        <div className="evt-layout">
          {/* Main Wizard Step Panel */}
          <div className="evt-main">
            {/* STEP 1: Check Availability & Select Seats */}
            {step === 1 && (
              <div className="evt-card">
                <div className="evt-section-label">Step 1: Check Availability & Select Seats</div>
                
                {/* Live Capacity Meter */}
                <div className="evt-seat-meter" style={{marginTop:12,padding:18}}>
                  <div className="evt-seat-meter__header">
                    <span>Current Event Capacity</span>
                    {isSoldOut ? (
                      <span className="evt-status-pill evt-status-pill--red">Fully Booked</span>
                    ) : isFewLeft ? (
                      <span className="evt-status-pill evt-status-pill--amber">Only {remainingSeats} Seats Left!</span>
                    ) : (
                      <span className="evt-status-pill evt-status-pill--green">{remainingSeats} Available Seats</span>
                    )}
                  </div>
                  <div className="evt-seat-meter__bar" style={{height:10}}>
                    <div className="evt-seat-meter__fill" style={{
                      width:`${fillPct}%`,
                      background:isSoldOut?'#ef4444':isFewLeft?'#f59e0b':'#10b981'
                    }}/>
                  </div>
                  <div className="evt-seat-meter__stats" style={{fontSize:'0.82rem'}}>
                    <span>Total Seats: <strong>{capacity}</strong></span>
                    <span>Booked: <strong>{registeredCount}</strong></span>
                    <span>Open for Booking: <strong style={{color:isSoldOut?'#b91c1c':'#ea580c'}}>{remainingSeats}</strong></span>
                  </div>
                </div>

                {isSoldOut ? (
                  <div style={{padding:'20px',background:'#fee2e2',borderRadius:12,textAlign:'center',color:'#991b1b',marginTop:16}}>
                    <AlertCircle size={28} style={{margin:'0 auto 8px'}}/>
                    <div style={{fontWeight:800,fontSize:'1.05rem'}}>Event Full / Sold Out</div>
                    <p style={{fontSize:'0.88rem',margin:'6px 0 0'}}>All seats for this event have been reserved. Please check back later or explore other upcoming events.</p>
                  </div>
                ) : (
                  <>
                    <div style={{margin:'24px 0 16px'}}>
                      <label className="evt-label" style={{marginBottom:8}}>How many seats would you like to reserve?</label>
                      <div className="evt-qty-selector">
                        <button className="evt-qty-btn" type="button" onClick={()=>setQuantity(q=>Math.max(1,q-1))} disabled={quantity<=1}>−</button>
                        <span className="evt-qty-val">{quantity}</span>
                        <button className="evt-qty-btn" type="button" onClick={()=>setQuantity(q=>Math.min(maxSelectable,q+1))} disabled={quantity>=maxSelectable}>+</button>
                        <span style={{fontSize:'0.82rem',color:'#64748b',marginLeft:8}}>Max {maxSelectable} seats per booking</span>
                      </div>
                    </div>

                    {/* Price Breakdown Preview */}
                    <div className="evt-pay-panel" style={{marginTop:16}}>
                      <div className="evt-pay-panel__row">
                        <span className="evt-pay-panel__label">Admission Fee per Seat</span>
                        <span className="evt-pay-panel__val">{isFree ? 'Free' : `ETB ${feeAmount}`}</span>
                      </div>
                      <div className="evt-pay-panel__row">
                        <span className="evt-pay-panel__label">Seats Selected</span>
                        <span className="evt-pay-panel__val">{quantity}</span>
                      </div>
                      <div className="evt-pay-panel__row" style={{borderTop:'2px solid #e2e8f0',paddingTop:12}}>
                        <span className="evt-pay-panel__label" style={{fontSize:'1rem',color:'#0f172a'}}>Total Amount</span>
                        <span className="evt-pay-panel__val" style={{fontSize:'1.15rem',color:'#ea580c'}}>
                          {isFree ? 'Free Admission' : `ETB ${totalAmount}`}
                        </span>
                      </div>
                    </div>

                    <button className="evt-cta-btn" type="button" onClick={handleProceedToDetails} style={{marginTop:8,border:'none',cursor:'pointer'}}>
                      Proceed to Attendee Details →
                    </button>
                  </>
                )}
              </div>
            )}

            {/* STEP 2: Attendee Details */}
            {step === 2 && (
              <div className="evt-card">
                <div className="evt-section-label">Step 2: Attendee Details</div>
                <div style={{background:'#fff8f2',border:'1px solid #fed7aa',borderRadius:10,padding:'10px 14px',marginBottom:18,fontSize:'0.86rem',color:'#9a3412'}}>
                  Reserving <strong>{quantity} {quantity === 1 ? 'seat' : 'seats'}</strong> · Total: <strong>{isFree ? 'Free' : `ETB ${totalAmount}`}</strong>
                </div>

                <form className="evt-form" onSubmit={handleProceedToPayment}>
                  <div className="evt-form-grid">
                    <label className="evt-label">Full Name *
                      <input className="evt-input" name="name" value={form.name}
                        onChange={e=>setForm({...form,name:e.target.value})} required placeholder="e.g. Abebe Bekele"/>
                    </label>
                    <label className="evt-label">Email Address *
                      <input className="evt-input" type="email" name="email" value={form.email}
                        onChange={e=>setForm({...form,email:e.target.value})} required placeholder="you@example.com"/>
                    </label>
                    <label className="evt-label">Phone Number *
                      <input className="evt-input" type="tel" name="phone" inputMode="tel" value={form.phone}
                        onChange={e=>setForm({...form,phone:e.target.value})} required placeholder="+251 9xx xxx xxxx"/>
                    </label>
                    <label className="evt-label">Organization / Company
                      <input className="evt-input" name="organization" value={form.organization}
                        onChange={e=>setForm({...form,organization:e.target.value})} placeholder="Optional"/>
                    </label>
                  </div>
                  <label className="evt-label" style={{marginTop:4}}>Special Requirements / Dietary Preferences
                    <input className="evt-input" name="dietary" value={form.dietary}
                      onChange={e=>setForm({...form,dietary:e.target.value})} placeholder="Optional — e.g. wheelchair access, vegetarian"/>
                  </label>

                  <div style={{display:'flex',gap:12,marginTop:12}}>
                    <button className="evt-back-link" type="button" onClick={()=>setStep(1)} style={{cursor:'pointer',border:'1.5px solid #cbd5e1'}}>
                      ← Back to Seats
                    </button>
                    <button className="evt-cta-btn" type="submit" style={{border:'none',cursor:'pointer',flex:1}}>
                      {isFree ? 'Continue to Confirmation →' : 'Continue to Payment →'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* STEP 3: Payment & Verification */}
            {step === 3 && (
              <div className="evt-card">
                <div className="evt-section-label">Step 3: {isFree ? 'Booking Confirmation' : 'Payment & Verification'}</div>

                {/* Order Summary Box */}
                <div className="evt-pay-panel" style={{marginBottom:18}}>
                  <div className="evt-pay-panel__row">
                    <span className="evt-pay-panel__label">Event</span>
                    <span className="evt-pay-panel__val">{x.title}</span>
                  </div>
                  <div className="evt-pay-panel__row">
                    <span className="evt-pay-panel__label">Attendee</span>
                    <span className="evt-pay-panel__val">{form.name} ({form.phone})</span>
                  </div>
                  <div className="evt-pay-panel__row">
                    <span className="evt-pay-panel__label">Reserved Seats</span>
                    <span className="evt-pay-panel__val">{quantity}</span>
                  </div>
                  <div className="evt-pay-panel__row" style={{borderTop:'2px solid #e2e8f0',paddingTop:10}}>
                    <span className="evt-pay-panel__label" style={{fontSize:'1rem',color:'#0f172a'}}>Total Payable</span>
                    <span className="evt-pay-panel__val" style={{fontSize:'1.2rem',color:'#ea580c'}}>
                      {isFree ? 'Free (ETB 0)' : `ETB ${totalAmount}`}
                    </span>
                  </div>
                </div>

                {isFree ? (
                  <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:12,padding:18,marginBottom:20}}>
                    <div style={{display:'flex',alignItems:'center',gap:8,color:'#15803d',fontWeight:700,marginBottom:6}}>
                      <CheckCircle size={18}/> Free Event Registration
                    </div>
                    <p style={{fontSize:'0.88rem',color:'#166534',margin:0}}>
                      No advance payment is required for this event. Click below to lock in your seats and receive your digital e-ticket pass immediately.
                    </p>
                  </div>
                ) : (
                  <>
                    <label className="evt-label" style={{marginBottom:6}}>Select Payment Method:</label>
                    <div className="evt-pay-grid">
                      <div className={`evt-pay-option ${paymentMethod==='telebirr'?'active':''}`} onClick={()=>setPaymentMethod('telebirr')}>
                        <div className="evt-pay-option__icon">📱</div>
                        <div className="evt-pay-option__name">Telebirr</div>
                        <span className="evt-pay-option__badge">Popular</span>
                      </div>
                      <div className={`evt-pay-option ${paymentMethod==='cbe'?'active':''}`} onClick={()=>setPaymentMethod('cbe')}>
                        <div className="evt-pay-option__icon">🏦</div>
                        <div className="evt-pay-option__name">CBE Birr / Bank</div>
                      </div>
                      <div className={`evt-pay-option ${paymentMethod==='chapa'?'active':''}`} onClick={()=>setPaymentMethod('chapa')}>
                        <div className="evt-pay-option__icon">💳</div>
                        <div className="evt-pay-option__name">Chapa / Card</div>
                      </div>
                    </div>

                    {/* Method Specific Payment Instructions */}
                    {paymentMethod === 'telebirr' && (
                      <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:12,padding:18,marginBottom:18}}>
                        <div style={{fontWeight:700,fontSize:'0.92rem',color:'#0f172a',marginBottom:6}}>Telebirr Payment Instructions:</div>
                        <p style={{fontSize:'0.85rem',color:'#475569',margin:'0 0 10px'}}>
                          1. Open your Telebirr app or dial <strong>*127#</strong><br/>
                          2. Send <strong>ETB {totalAmount}</strong> to merchant phone: <strong>0911 234 567</strong> (gCODE Tech Hub)<br/>
                          3. Enter the transaction reference code received via SMS below:
                        </p>
                        <label className="evt-label">Telebirr Transaction Reference ID *
                          <input className="evt-input" value={transactionRef} onChange={e=>setTransactionRef(e.target.value)}
                            placeholder="e.g. TB984210984" required/>
                        </label>
                      </div>
                    )}

                    {paymentMethod === 'cbe' && (
                      <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:12,padding:18,marginBottom:18}}>
                        <div style={{fontWeight:700,fontSize:'0.92rem',color:'#0f172a',marginBottom:6}}>Commercial Bank of Ethiopia (CBE) Transfer:</div>
                        <p style={{fontSize:'0.85rem',color:'#475569',margin:'0 0 10px'}}>
                          Account Name: <strong>gCODE Technologies PLC</strong><br/>
                          Account Number: <strong>1000 4829 19283</strong><br/>
                          Amount: <strong>ETB {totalAmount}</strong>
                        </p>
                        <label className="evt-label">CBE Deposit Slip / Transaction Reference *
                          <input className="evt-input" value={transactionRef} onChange={e=>setTransactionRef(e.target.value)}
                            placeholder="e.g. FT2608492019" required/>
                        </label>
                      </div>
                    )}

                    {paymentMethod === 'chapa' && (
                      <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:12,padding:18,marginBottom:18}}>
                        <div style={{fontWeight:700,fontSize:'0.92rem',color:'#0f172a',marginBottom:8}}>Debit / Credit Card Checkout:</div>
                        <div className="evt-form-grid">
                          <label className="evt-label" style={{gridColumn:'1 / -1'}}>Card Number *
                            <input className="evt-input" placeholder="4111 2222 3333 4444" value={chapaCard.number}
                              onChange={e=>setChapaCard({...chapaCard,number:e.target.value})}/>
                          </label>
                          <label className="evt-label">Expiry (MM/YY) *
                            <input className="evt-input" placeholder="12/28" value={chapaCard.expiry}
                              onChange={e=>setChapaCard({...chapaCard,expiry:e.target.value})}/>
                          </label>
                          <label className="evt-label">CVV *
                            <input className="evt-input" placeholder="123" maxLength={4} value={chapaCard.cvv}
                              onChange={e=>setChapaCard({...chapaCard,cvv:e.target.value})}/>
                          </label>
                        </div>
                      </div>
                    )}
                  </>
                )}

                <div style={{display:'flex',gap:12,marginTop:16}}>
                  <button className="evt-back-link" type="button" onClick={()=>setStep(2)} style={{cursor:'pointer',border:'1.5px solid #cbd5e1'}}>
                    ← Back to Details
                  </button>
                  <button className="evt-cta-btn" type="button" onClick={handleCompleteBooking} disabled={submitting} style={{border:'none',cursor:'pointer',flex:1}}>
                    {submitting ? 'Verifying & Reserving Seats…' : isFree ? 'Confirm Booking & Get Ticket →' : `Confirm Payment (ETB ${totalAmount}) & Book →`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Event Summary Sidebar */}
          <aside className="evt-sidebar">
            <div className="evt-card evt-info-card">
              <div className="evt-section-label">Event Summary</div>
              <div className="evt-reg-event-title">{x.title}</div>
              <div className="evt-info-item" style={{marginTop:14}}>
                <div className="evt-info-icon"><Calendar size={16}/></div>
                <div><div className="evt-info-label">Date</div><div className="evt-info-val">{startDate?fmt(startDate):'TBA'}</div></div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><Clock size={16}/></div>
                <div><div className="evt-info-label">Time</div><div className="evt-info-val">{timeStr}</div></div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><MapPin size={16}/></div>
                <div><div className="evt-info-label">Location</div><div className="evt-info-val">{x.location||'TBA'}</div></div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><Ticket size={16}/></div>
                <div>
                  <div className="evt-info-label">Fee per Seat</div>
                  <div className="evt-info-val">{isFree ? 'Free' : `ETB ${feeAmount}`}</div>
                </div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><Users size={16}/></div>
                <div>
                  <div className="evt-info-label">Seat Availability</div>
                  <div className="evt-info-val">{remainingSeats} / {capacity} seats</div>
                </div>
              </div>
            </div>
            <Link className="evt-back-link" to={`/events/${id}`}>← Back to Event Page</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

export function NewsPage(){
  const{data,loading,error}=useRemoteList(news,publicApi.getNews,'news');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(() => {
    const cats = new Set(data.map(n => n.category || 'News'));
    return ['all', ...Array.from(cats).sort()];
  }, [data]);

  const filtered = useMemo(() => {
    return data.filter(item => {
      const matchSearch = !search || item.title?.toLowerCase().includes(search.toLowerCase()) || item.excerpt?.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchSearch && matchCategory;
    }).sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
  }, [data, search, categoryFilter]);

  return <Shell kicker="Updates & insights" title="News" subtitle="Read the latest stories, announcements and technology insights from gCODE Hub">
    {error&&<ErrorBox message={error}/>}
    
    {/* Filters Section */}
    {!loading && data.length > 0 && (
      <div style={{ 
        marginBottom: 24,
        padding: '16px 20px',
        backgroundColor: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexWrap: 'wrap',
        gap: '12px',
        alignItems: 'center'
      }}>
        <input 
          type="text"
          placeholder="Search articles…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            maxWidth: 280,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            fontFamily: 'inherit'
          }}
        />
        <select 
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{
            width: 'auto',
            minWidth: 200,
            padding: '8px 12px',
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: 'white',
            fontSize: '0.9rem',
            cursor: 'pointer'
          }}
        >
          {categories.map(cat => (
            <option key={cat} value={cat}>
              {cat === 'all' ? 'All Categories' : cat}
            </option>
          ))}
        </select>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
          Showing {filtered.length} of {data.length}
        </span>
      </div>
    )}

    {loading&&<Loading/>}
    {!loading&&!filtered.length?<Empty>No articles match your filters</Empty>:
    <div className="s3-grid">
      {filtered.map(x=><Card key={x.id}>
        {x.imageUrl && (
          <div style={{ 
            width: '100%', 
            height: '180px', 
            marginBottom: 16, 
            borderRadius: '8px', 
            overflow: 'hidden',
            background: '#f1f5f9'
          }}>
            <img 
              src={x.imageUrl} 
              alt={x.title}
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
              }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        <Pill>{x.category||'News'}</Pill>
        <h2>{x.title}</h2>
        <p>{x.excerpt||x.description||''}</p>
        <div className="s3-meta">
          <span><Calendar size={14}/> {x.date?fmt(x.date):''}</span>
          <span><Clock size={14}/> {x.date?new Date(x.date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''}</span>
        </div>
        <div className="s3-actions">
          <Link className="s3-btn" to={`/news/${x.id}`}>Read Article</Link>
        </div>
      </Card>)}
    </div>}
  </Shell>
}

export function NewsDetailsPage(){
  const{id}=useParams();
  const seed=news.find(v=>String(v.id)===id);
  const{x,loading,error}=useRemoteItem(seed,()=>publicApi.getNewsItem(id),`news:${id}`);
  
  if(loading&&!x)return <Shell kicker="News" title="Article"><Loading/></Shell>;
  if(!x)return <Shell kicker="News" title="Article not found"><Empty>{error||'The requested article could not be found.'} <Link to="/news">View news</Link>.</Empty></Shell>;
  
  return <Shell kicker={x.category||'News'} title={x.title} subtitle={x.date?fmt(x.date):''}>
    {error&&<ErrorBox message={error}/>}
    <div className="s3-detail">
      <Card>
        {x.imageUrl && (
          <div style={{ 
            width: '100%', 
            maxHeight: '400px', 
            marginBottom: 20, 
            borderRadius: '8px', 
            overflow: 'hidden',
            background: '#f1f5f9'
          }}>
            <img 
              src={x.imageUrl} 
              alt={x.title}
              style={{ 
                width: '100%', 
                height: '100%', 
                objectFit: 'cover',
              }}
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}
        <p className="s3-article">{x.content||x.body||x.description||x.excerpt}</p>
        <Link className="s3-btn secondary" to="/news">← All news</Link>
      </Card>
    </div>
  </Shell>
}

export function NotificationsPage(){
  const{user}=useAuth();
  const[items,setItems]=useState([]);
  const[loading,setLoading]=useState(true);
  const[error,setError]=useState('');
  const unread=useMemo(()=>items.filter(x=>!x.read).length,[items]);
  
  const persist=next=>{
    setItems(next);
    writeLocal(localKey('gcode-sprint3-notifications',user?.email),next);
    window.dispatchEvent(new CustomEvent('gcode:notifications-updated',{detail:{unread:next.filter(x=>!x.read).length}}))
  };
  
  useEffect(()=>{
    let active=true;
    const key=localKey('gcode-sprint3-notifications',user?.email);
    publicApi.getNotifications().then(v=>{
      if(active){
        setItems(v);
        writeLocal(key,v)
      }
    }).catch(err=>{
      if(!active)return;
      if(!isNetworkError(err))setError(err.message||'Unable to load notifications.');
      setItems(readLocal(key,seedNotifications))
    }).finally(()=>active&&setLoading(false));
    return()=>{active=false}
  },[user?.email]);
  
  const read=async id=>{
    const previous=items;
    const next=items.map(x=>x.id===id?{...x,read:true}:x);
    persist(next);
    try{
      await publicApi.markNotificationRead(id)
    }catch(err){
      if(!isNetworkError(err)){
        setItems(previous);
        writeLocal(localKey('gcode-sprint3-notifications',user?.email),previous);
        window.dispatchEvent(new CustomEvent('gcode:notifications-updated',{detail:{unread:previous.filter(x=>!x.read).length}}));
        setError(err.message||'Unable to update notification status.')
      }
    }
  };
  
  const all=async ()=>{
    const previous=items;
    const next=items.map(x=>({...x,read:true}));
    persist(next);
    try{
      await publicApi.markAllNotificationsRead()
    }catch(err){
      if(!isNetworkError(err)){
        setItems(previous);
        writeLocal(localKey('gcode-sprint3-notifications',user?.email),previous);
        window.dispatchEvent(new CustomEvent('gcode:notifications-updated',{detail:{unread:previous.filter(x=>!x.read).length}}));
        setError(err.message||'Unable to update notification status.')
      }
    }
  };
  
  return <Shell kicker="My area" title="Notifications" subtitle="Stay up to date with your applications, bookings and gCODE Hub updates.">
    {error&&<ErrorBox message={error}/>}
    {loading?<Loading/>:
    <>
      <div className="s3-toolbar">
        <strong>{unread} unread</strong>
        {unread>0&&<button className="s3-btn secondary" onClick={all}><CheckCheck size={16}/> Mark all as read</button>}
      </div>
      {items.length?<div className="s3-stack">
        {items.map(x=><Card key={x.id} unread={!x.read}>
          <div className="s3-notification">
            <Bell size={20} aria-hidden="true"/>
            <div className="s3-notification__content">
              <h3>{x.title}</h3>
              <p>{x.message}</p>
              <small>{fmt(x.date||x.createdAt)}</small>
            </div>
            {!x.read&&<button className="s3-btn ghost" onClick={()=>read(x.id)}>Mark read</button>}
          </div>
        </Card>)}
      </div>:
      <Empty>You have no notifications.</Empty>}
    </>}
  </Shell>
}

export function CommunicationPage(){
  const{user}=useAuth();
  const[f,setF]=useState({subject:'',message:''});
  const[done,setDone]=useState(false);
  const[refNumber,setRefNumber]=useState('');
  const[error,setError]=useState('');
  const[submitting,setSubmitting]=useState(false);
  
  const submit=async e=>{
    e.preventDefault();
    if(submitting)return;
    setError('');
    
    if(!f.subject.trim()||!f.message.trim()){
      setError('Please enter a subject and message.');
      return
    }
    
    setSubmitting(true);
    try{
      await publicApi.sendCommunication(f);
      setRefNumber(makeRef('MSG'));
      setDone(true)
    }catch(err){
      if(!isNetworkError(err)){
        setError(err.message||'We could not send your message. Please try again.');
        return
      }
      const key=localKey('gcode-communications',user?.email);
      if(!writeLocal(key,[{id:Date.now(),...f,createdAt:new Date().toISOString(),status:'Submitted'},...readLocal(key,[])])){
        setError('We could not save your message locally. Please try again.');
        return
      }
      setRefNumber(makeRef('MSG'));
      setDone(true)
    }finally{
      setSubmitting(false)
    }
  };
  
  return <Shell kicker="Support" title="Communication" subtitle="Send a message to the gCODE Hub team and we will respond through the available contact channel.">
    <div className="s3-detail">
      <Card>
        {done?<Sprint3Success 
          title="Message Sent!" 
          message="Thank you for reaching out. Your message has been submitted successfully. Our team will review it and respond through the available contact channel." 
          refNumber={refNumber} 
          links={[
            {label:"← Back to Home",to:"/"},
            {label:"View My Messages",to:"/my-communications",primary:true}
          ]}
        />:
        <form className="s3-form" onSubmit={submit}>
          {error&&<ErrorBox message={error}/>}
          <label>Subject *
            <input name="subject" value={f.subject} onChange={e=>setF({...f,subject:e.target.value})} required/>
          </label>
          <label>Message *
            <textarea name="message" value={f.message} onChange={e=>setF({...f,message:e.target.value})} required placeholder="How can we help?"/>
          </label>
          <button className="s3-btn" type="submit" disabled={submitting}><Send size={16}/> {submitting ? "Sending message…" : "Send message"}</button>
        </form>}
      </Card>
    </div>
  </Shell>
}