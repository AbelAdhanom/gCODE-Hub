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
    titleAm: 'የዲጂታል ለውጥ ወርክሾፕ 2026',
    category: 'Workshop',
    categoryAm: 'ወርክሾፕ',
    description: 'An intensive, hands-on workshop guiding technical leads and business executives through digital transformation roadmaps, enterprise cloud migration, DevOps workflows, and customer-centric software systems.',
    descriptionAm: 'የቴክኒክ መሪዎችንና የንግድ ኃላፊዎችን በዲጂታል ለውጥ ዕቅድ፣ በድርጅት ደመና ሽግግር፣ በDevOps የሥራ ሂደቶች እና በደንበኛ ላይ ባተኮሩ የሶፍትዌር ስርዓቶች ላይ የሚመራ ተግባራዊ ወርክሾፕ።',
    location: 'gCODE Innovation Hub, Bole Sub-City, Addis Ababa',
    locationAm: 'gCODE የፈጠራ ማዕከል፣ ቦሌ ክፍለ ከተማ፣ አዲስ አበባ',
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
    titleAm: 'የኢትዮጵያ የቴክኖሎጂ ትስስር ጉባኤ',
    category: 'Networking',
    categoryAm: 'የትስስር ጉባኤ',
    description: 'Connect with over 200 software engineers, tech founders, startup mentors, and enterprise partners across the Ethiopian digital ecosystem. Features panel talks, pitch showcases, and evening networking dinner.',
    descriptionAm: 'በኢትዮጵያ ዲጂታል ስነ-ምህዳር ውስጥ ከ200 በላይ የሶፍትዌር መሐንዲሶችን፣ የቴክኖሎጂ መስራቾችን፣ የጀማሪ ንግድ አማካሪዎችንና የድርጅት አጋሮችን ያገናኙ። የፓናል ውይይቶችን፣ የፕሮጀክት ማቅረቢያዎችን እና የምሽት የትስስር እራትን ያካትታል።',
    location: 'Skylight Hotel Grand Ballroom, Addis Ababa',
    locationAm: 'Skylight Hotel ታላቁ የዝግጅት አዳራሽ፣ አዲስ አበባ',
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
    titleAm: 'የድር እና የደመና ልማት ቡትካም የመረጃ ክፍለ ጊዜ',
    category: 'Information Session',
    categoryAm: 'የመረጃ ክፍለ ጊዜ',
    description: 'Meet the senior software engineers leading our full-stack training programs. Preview the 16-week curriculum covering React, TypeScript, NestJS, PostgreSQL, Docker, and modern system design.',
    descriptionAm: 'የሙሉ ስታክ ስልጠና ፕሮግራሞቻችንን ከሚመሩት ከፍተኛ የሶፍትዌር መሐንዲሶች ጋር ይገናኙ። React፣ TypeScript፣ NestJS፣ PostgreSQL፣ Docker እና ዘመናዊ የስርዓት ንድፍን የሚሸፍነውን የ16 ሳምንት ሥርዓተ ትምህርት ይመልከቱ።',
    location: 'gCODE Hub Lab 2 & Online Stream, Addis Ababa',
    locationAm: 'gCODE Hub ላብራቶሪ 2 እና የመስመር ላይ ስርጭት፣ አዲስ አበባ',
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
    titleAm: 'የምስራቅ አፍሪካ ሰው ሰራሽ አስተውሎት እና ማሽን ትምህርት ጉባኤ',
    category: 'Conference',
    categoryAm: 'ጉባኤ',
    description: 'The premier artificial intelligence conference in the Horn of Africa. Keynotes from industry pioneers, technical sessions on local language LLMs, computer vision, and applied machine learning architectures.',
    descriptionAm: 'በቀንድ አፍሪካ የሚካሄደው ዋና የሰው ሰራሽ አስተውሎት ጉባኤ። ከኢንዱስትሪ ፈር ቀዳጆች የዋና ንግግሮች፣ በአካባቢ ቋንቋ ትላልቅ የቋንቋ ሞዴሎች፣ የኮምፒውተር እይታ እና ተግባራዊ የማሽን ትምህርት ላይ ቴክኒካዊ ክፍለ ጊዜዎችን ያቀርባል።',
    location: 'United Nations Conference Center, Addis Ababa',
    locationAm: 'የተባበሩት መንግስታት የጉባኤ ማዕከል፣ አዲስ አበባ',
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
    titleAm: 'የዲጂታል ክህሎት እና ተሰጥኦ መድረክ 2026',
    category: 'Forum',
    categoryAm: 'መድረክ',
    description: 'Exploring youth employment, digital upskilling, and tech talent incubation for Ethiopia’s growing software and innovation sector.',
    descriptionAm: 'ለኢትዮጵያ እያደገ ላለው የሶፍትዌርና የፈጠራ ዘርፍ የወጣቶች ቅጥርን፣ የዲጂታል ክህሎት ማሻሻልን እና የቴክኖሎጂ ተሰጥኦ ማፍራትን የሚመረምር መድረክ።',
    location: 'gCODE Tech Academy Campus, Addis Ababa',
    locationAm: 'gCODE Tech Academy ካምፓስ፣ አዲስ አበባ',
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

const dateLocale=()=>localStorage.getItem('language')==='am'?'am-ET-u-ca-gregory':undefined;
const fmt=d=>d?new Date(d).toLocaleDateString(dateLocale(),{year:'numeric',month:'short',day:'numeric'}):'';
const fmtTime=d=>d?new Date(d).toLocaleTimeString(dateLocale(),{hour:'numeric',minute:'2-digit'}):'';
const fmtDateTime=d=>d?`${fmt(d)} · ${fmtTime(d)}`:'';
const localKey=(base,email)=>`${base}:${String(email||'guest').toLowerCase()}`;
const readLocal=(key,fallback=[])=>{try{const v=localStorage.getItem(key);const parsed=v?JSON.parse(v):fallback;return Array.isArray(parsed)?parsed:fallback}catch{return fallback}};
const writeLocal=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
const localizeContent=(value,language)=>{
  if(Array.isArray(value))return value.map(item=>localizeContent(item,language));
  if(!value||typeof value!=='object'||language!=='am')return value;
  return Object.entries(value).reduce((localized,[key,field])=>{
    if(key.endsWith('Am'))return localized;
    const amValue=value[`${key}Am`];
    localized[key]=amValue!==undefined&&amValue!==null&&amValue!==''?amValue:localizeContent(field,language);
    return localized;
  },{});
};

function useRemoteList(seed,loader,key){
  const {i18n}=useTranslation();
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
  return{data:localizeContent(data,i18n.language),loading,error}
}

function useRemoteItem(seed,loader,key){
  const {i18n}=useTranslation();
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
  const localized=localizeContent(current,i18n.language);
  return{data: localized, x: localized, loading, error}
}

export const Card=({children,unread=false})=><article className={`s3-card${unread?' s3-unread':''}`}>{children}</article>;
export const Pill=({children})=><span className="s3-pill">{children}</span>;
export const Loading=()=> <Card><div className="s3-loading" aria-live="polite">Loading…</div></Card>;
export const ErrorBox=({message})=><div className="s3-error" role="alert">{message}</div>;
export const Empty=({children})=><Card><div className="s3-empty">{children}</div></Card>;

export const Shell=({kicker,title,subtitle,children})=><main className="s3-page"><div className="s3-container"><header className="s3-hero"><div className="s3-kicker">{kicker}</div><h1 className="s3-title">{title}</h1>{subtitle&&<p className="s3-subtitle">{subtitle}</p>}</header>{children}</div></main>;

function Sprint3Success({icon,title,message,refNumber,links=[]}){
  const { t } = useTranslation();
  return <div className="s3-success" role="status" aria-live="polite">
    <div className="s3-success__icon">{icon||<CheckCircle size={34}/>}</div>
    <span className="s3-success__eyebrow">{t('publicFlow.success.eyebrow')}</span>
    <h2>{title}</h2>
    <p className="s3-success__message">{message}</p>
    {refNumber&&<div className="s3-success__ref"><span>{t('publicFlow.success.reference')}</span><strong>{refNumber}</strong><small>{t('publicFlow.success.keepReference')}</small></div>}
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
          {(x.status === 'closed' || (x.deadline && new Date(x.deadline) < new Date())) ? (
            <span className="s3-btn" style={{ background: '#e2e8f0', color: '#64748b', cursor: 'not-allowed', borderColor: '#cbd5e1' }}>Closed</span>
          ) : (
            <Link className="s3-btn" style={{ background: '#f27c22', color: '#fff' }} to={`/internships/${x.slug || x.id}/apply`}>Apply now</Link>
          )}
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
  
  const isClosed = x.status === 'closed' || (x.deadline && new Date(x.deadline) < new Date());

  return <Shell kicker={x.department||'Internship'} title={x.title} subtitle={x.location||'gCODE Hub'}>
    {error&&<ErrorBox message={error}/>}
    <div className="s3-detail">
      <Card>
        <div className="s3-meta">
          <Pill>{x.type||'Internship'}</Pill>
          <Pill>{x.duration||'Flexible'}</Pill>
          <Pill>{x.deadline ? (isClosed ? `Deadline passed (${fmt(x.deadline)})` : `Deadline ${fmt(x.deadline)}`) : 'Applications open'}</Pill>
        </div>
        <h2>About this internship</h2>
        <p>{x.description}</p>
        <h3>Responsibilities</h3>
        <ul className="s3-list">{(x.responsibilities||[]).map((v,i)=><li key={`${v}-${i}`}>{v}</li>)}</ul>
        <h3>Requirements</h3>
        <ul className="s3-list">{(x.requirements||[]).map((v,i)=><li key={`${v}-${i}`}>{v}</li>)}</ul>
        <div className="s3-actions">
          {isClosed ? (
            <span className="s3-btn" style={{ background: '#e2e8f0', color: '#64748b', cursor: 'not-allowed', borderColor: '#cbd5e1' }}>Applications Closed</span>
          ) : (
            <Link className="s3-btn" to={`/internships/${x.slug || x.id}/apply`}>Apply now</Link>
          )}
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
  
  const isClosed = x.status === 'closed' || (x.deadline && new Date(x.deadline) < new Date());
  if (isClosed) return <Shell kicker="Application" title="Applications Closed"><Empty>The application period for this internship has closed because the deadline has passed. <Link to="/internships">View other internships</Link>.</Empty></Shell>;
  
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
  const { t } = useTranslation();
  const{user}=useAuth();
  const[items,setItems]=useState([]);
  const[loading,setLoading]=useState(true);
  const[error,setError]=useState('');
  
  useEffect(()=>{
    let active=true;
    const key=localKey('gcode-my-applications',user?.email);
    publicApi.getMyApplications().then(v=>active&&setItems(v)).catch(err=>{
      if(!active)return;
      if(!isNetworkError(err))setError(err.message||t('myApplications.loadError'));
      setItems(readLocal(key,[]))
    }).finally(()=>active&&setLoading(false));
    return()=>{active=false}
  },[user?.email]);
  
  return <Shell kicker={t('myApplications.kicker')} title={t('myApplications.title')} subtitle={t('myApplications.subtitle')}>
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
                <span className="s3-card-kicker">{t('myApplications.cardTitle')}</span>
                <h3>{a.internshipTitle||a.internship?.title||t('myApplications.cardTitle')}</h3>
              </div>
              <span className={`s3-status s3-status--badge ${status.toLowerCase()}`}>{t(`myApplications.status.${status.toLowerCase()}`, { defaultValue: status })}</span>
            </div>
            <div className="s3-application-details">
              <div className="s3-application-detail">
                <Calendar size={17} aria-hidden="true"/>
                <div><span>{t('myApplications.submitted')}</span><strong>{fmt(submitted)||t('myApplications.recently')}</strong></div>
              </div>
              <div className="s3-application-detail">
                <Clock size={17} aria-hidden="true"/>
                <div><span>{t('myApplications.time')}</span><strong>{fmtTime(submitted)||'—'}</strong></div>
              </div>
              <div className="s3-application-detail">
                <CheckCircle size={17} aria-hidden="true"/>
                <div><span>{t('myApplications.currentStatus')}</span><strong>{t(`myApplications.status.${status.toLowerCase()}`, { defaultValue: status })}</strong></div>
              </div>
            </div>
            {submitted&&<div className="s3-application-timestamp">{t('myApplications.submittedOn', { date: fmtDateTime(submitted) })}</div>}
          </div>
        </Card>
      })}
    </div>:
    <Empty>{t('myApplications.empty')} <Link to="/internships">{t('myApplications.explore')}</Link>.</Empty>}
  </Shell>
}

export function ConsultationsPage(){
  const { t } = useTranslation();
  const{data,loading,error}=useRemoteList(consultations,publicApi.getConsultations,'consultations');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(() => {
    const cats = new Set(data.map(c => c.category || t('consultationFlow.defaultCategory')));
    return ['all', ...Array.from(cats).sort()];
  }, [data, t]);

  const filtered = useMemo(() => {
    return data.filter(item => {
      const matchSearch = !search || item.title?.toLowerCase().includes(search.toLowerCase()) || item.description?.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchSearch && matchCategory;
    });
  }, [data, search, categoryFilter]);

  return <Shell kicker={t('consultationFlow.kicker')} title={t('consultationFlow.title')} subtitle={t('consultationFlow.subtitle')}>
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
          placeholder={t('consultationFlow.searchPlaceholder')}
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
              {cat === 'all' ? t('consultationFlow.allCategories') : cat}
            </option>
          ))}
        </select>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
          {t('consultationFlow.showing', { count: filtered.length, total: data.length })}
        </span>
      </div>
    )}

    {loading&&<Loading/>}
    {!loading&&!filtered.length?<Empty>{t('consultationFlow.empty')}</Empty>:
    <div className="s3-grid">
      {filtered.map(x=><Card key={x.id}>
        <Pill>{x.category||t('consultationFlow.defaultCategory')}</Pill>
        <h2>{x.title}</h2>
        <p>{x.description}</p>
        <p><strong>{t('consultationFlow.duration')}:</strong> {x.duration||t('consultationFlow.defaultDuration')}</p>
        <Link className="s3-btn" to={`/consultations/${x.id}`}>{t('consultationFlow.view')}</Link>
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
  const { t } = useTranslation();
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
  
  if(loading&&!x)return <Shell kicker={t('consultationFlow.booking')} title={t('consultationFlow.title')}><Loading/></Shell>;
  if(!x)return <Shell kicker={t('consultationFlow.booking')} title={t('consultationFlow.notFound')}><Empty>{loadError||t('consultationFlow.notFoundText')} <Link to="/services?cat=consultations">{t('consultationFlow.view')}</Link>.</Empty></Shell>;
  
  const submit=async e=>{
    e.preventDefault();
    if(submitting)return;
    setError('');
    
    if(!form.name.trim()){
      setError(t('consultationFlow.errors.name'));
      return
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())){
      setError(t('consultationFlow.errors.email'));
      return
    }
    if(!form.phone.trim()){
      setError(t('consultationFlow.errors.phone'));
      return
    }
    if(!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())){
      setError(t('consultationFlow.errors.validPhone'));
      return
    }
    if(!form.date){
      setError(t('consultationFlow.errors.date'));
      return
    }
    if(form.date < new Date().toISOString().slice(0,10)){
      setError(t('consultationFlow.errors.futureDate'));
      return
    }
    if(!form.time){
      setError(t('consultationFlow.errors.time'));
      return
    }
    
    setSubmitting(true);
    try{
      await publicApi.bookConsultation(id,{...form,consultationTitle:x.title});
      setRefNumber(makeRef('CON'));
      setDone(true)
    }catch(err){
      if(!isNetworkError(err)){
        setError(err.message||t('consultationFlow.errors.submit'));
        return
      }
      const key=localKey('gcode-my-consultations',user?.email||form.email);
      const referenceNumber=makeRef('CON');
      if(!writeLocal(key,[{id:Date.now(),consultationId:id,consultationTitle:x.title,date:form.date,time:form.time,referenceNumber,status:'Pending'},...readLocal(key,[])])){
        setError(t('consultationFlow.errors.save'));
        return
      }
      setRefNumber(referenceNumber);
      setDone(true)
    }finally{
      setSubmitting(false)
    }
  };
  
  return <Shell kicker={t('consultationFlow.booking')} title={t('consultationFlow.bookTitle', { title: x.title })}>
    <div className="s3-detail">
      <Card>
        {done?<Sprint3Success 
          title={t('consultationFlow.success.title')} 
          message={t('consultationFlow.success.message', { title: x.title })} 
          refNumber={refNumber} 
          links={[
            {label:`← ${t('consultationFlow.allConsultations')}`,to:"/services?cat=consultations"},
            {label:t('consultationFlow.myConsultations'),to:"/my-consultations",primary:true}
          ]}
        />:
        <form className="s3-form" onSubmit={submit}>
          {error&&<ErrorBox message={error}/>}
          <label>{t('consultationFlow.fullName')} *
            <input name="name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/>
          </label>
          <label>{t('consultationFlow.email')} *
            <input type="email" name="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/>
          </label>
          <label>{t('consultationFlow.phone')} *
            <input type="tel" name="phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} required/>
          </label>
          <label>{t('consultationFlow.preferredDate')} *
            <input type="date" name="date" value={form.date} min={new Date().toISOString().slice(0,10)} onChange={e=>setForm({...form,date:e.target.value})} required/>
          </label>
          <label>{t('consultationFlow.preferredTime')} *
            <input type="time" name="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} required/>
          </label>
          <label>{t('consultationFlow.message')}
            <textarea name="message" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder={t('consultationFlow.messagePlaceholder')}/>
          </label>
          <button className="s3-btn" type="submit" disabled={submitting}>{submitting ? t('consultationFlow.submitting') : t('consultationFlow.request')}</button>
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
  const { t } = useTranslation();
  const{id}=useParams();
  const seed=events.find(v=>String(v.id)===id || String(v.slug)===id);
  const{x,loading,error}=useRemoteItem(seed,()=>publicApi.getEvent(id),`event:${id}`);
  
  if(loading&&!x)return(
    <main className="evt-page">
      <div className="evt-container">
        <div style={{textAlign:'center',padding:'80px 20px',color:'#64748b',fontWeight:700}}>{t('events.detail.loading')}</div>
      </div>
    </main>
  );
  if(!x)return(
    <main className="evt-page">
      <div className="evt-container">
        <div style={{textAlign:'center',padding:'60px 20px'}}>
          <p style={{color:'#64748b',marginBottom:16}}>{error||t('events.detail.notFound')}</p>
          <Link className="evt-btn" to="/events">← {t('events.detail.backToEvents')}</Link>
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
          <span className="evt-hero__badge">{x.category||t('events.defaultType')}</span>
          <h1 className="evt-hero__title">{x.title}</h1>
          <div className="evt-hero__meta">
            <span><Calendar size={15}/> {startDate?fmt(startDate):t('events.dateTBA')}</span>
            <span><Clock size={15}/> {timeStr}</span>
            <span><MapPin size={15}/> {x.location||t('events.locationTBA')}</span>
            <span>
              {isPast ? (
                <span className="evt-status-pill" style={{background: 'rgba(255,255,255,0.2)', color: '#fff'}}>{t('events.detail.pastEvent')}</span>
              ) : isSoldOut ? (
                <span className="evt-status-pill evt-status-pill--red">{t('events.detail.soldOut')}</span>
              ) : isFewLeft ? (
                <span className="evt-status-pill evt-status-pill--amber">{t('events.detail.seatsLeft', { count: remainingSeats })}</span>
              ) : (
                <span className="evt-status-pill evt-status-pill--green">{t('events.detail.seatsAvailable', { count: remainingSeats })}</span>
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
              <div className="evt-section-label">{t('events.detail.about')}</div>
              <p className="evt-description">{x.description||t('events.detail.noDescription')}</p>
              {x.agenda&&(
                <>
                  <div className="evt-section-label" style={{marginTop:24}}>{t('events.detail.agenda')}</div>
                  <p style={{color:'#475569',lineHeight:1.75,whiteSpace:'pre-line'}}>{x.agenda}</p>
                </>
              )}
              {x.speakers&&x.speakers.length>0&&(
                <>
                  <div className="evt-section-label" style={{marginTop:24}}>{t('events.detail.speakers')}</div>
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
                <span>{t('events.detail.seatAvailability')}</span>
                {isPast ? (
                  <span className="evt-status-pill" style={{background:'#e2e8f0', color:'#475569'}}>{t('events.detail.ended')}</span>
                ) : isSoldOut ? (
                  <span className="evt-status-pill evt-status-pill--red">{t('events.detail.fullyBooked')}</span>
                ) : isFewLeft ? (
                  <span className="evt-status-pill evt-status-pill--amber">{t('events.detail.sellingFast')}</span>
                ) : (
                  <span className="evt-status-pill evt-status-pill--green">{t('events.detail.open')}</span>
                )}
              </div>

              <div className="evt-seat-meter" style={{margin:'10px 0 14px',background:'#ffffff', opacity: isPast ? 0.7 : 1}}>
                <div className="evt-seat-meter__header">
                  <span>{t('events.detail.capacityFilled')}</span>
                  <span style={{color:isSoldOut?'#b91c1c':isFewLeft?'#b45309':'#15803d'}}>{fillPct}%</span>
                </div>
                <div className="evt-seat-meter__bar">
                  <div className="evt-seat-meter__fill" style={{
                    width:`${fillPct}%`,
                    background: isPast ? '#94a3b8' : isSoldOut?'#ef4444':isFewLeft?'#f59e0b':'#10b981'
                  }}/>
                </div>
                <div className="evt-seat-meter__stats">
                  <span>{t('events.detail.booked')}: <strong>{registeredCount}</strong></span>
                  <span>{t('events.detail.available')}: <strong style={{color:isPast?'#64748b':isSoldOut?'#b91c1c':'#ea580c'}}>{remainingSeats}</strong></span>
                  <span>{t('events.detail.total')}: <strong>{capacity}</strong></span>
                </div>
              </div>

              {isPast ? (
                <button className="evt-cta-btn" disabled style={{background:'#94a3b8',boxShadow:'none'}}>
                  {t('events.detail.registrationClosed')}
                </button>
              ) : isSoldOut ? (
                <button className="evt-cta-btn" disabled style={{background:'#94a3b8',boxShadow:'none'}}>
                  {t('events.detail.capacityReached')}
                </button>
              ) : (
                <Link className="evt-cta-btn" to={`/events/${id}/register`}>
                  {t('events.detail.checkSeatsBook')}
                </Link>
              )}
            </div>

            {/* Event Details Card */}
            <div className="evt-card evt-info-card">
              <div className="evt-info-item">
                <div className="evt-info-icon"><Calendar size={18}/></div>
                <div>
                  <div className="evt-info-label">{t('events.detail.date')}</div>
                  <div className="evt-info-val">{startDate?fmt(startDate):t('events.dateTBA')}</div>
                </div>
              </div>
              {endDate&&(
                <div className="evt-info-item">
                  <div className="evt-info-icon"><Calendar size={18}/></div>
                  <div>
                    <div className="evt-info-label">{t('events.detail.endDate')}</div>
                    <div className="evt-info-val">{fmt(endDate)}</div>
                  </div>
                </div>
              )}
              <div className="evt-info-item">
                <div className="evt-info-icon"><Clock size={18}/></div>
                <div>
                  <div className="evt-info-label">{t('events.detail.time')}</div>
                  <div className="evt-info-val">{timeStr}</div>
                </div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><MapPin size={18}/></div>
                <div>
                  <div className="evt-info-label">{t('events.detail.location')}</div>
                  <div className="evt-info-val">{x.location||t('events.timeTBA')}</div>
                </div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon" style={{background:'#f0fdf4',color:'#16a34a'}}><Ticket size={18}/></div>
                <div>
                  <div className="evt-info-label">{t('events.detail.admissionFee')}</div>
                  <div className="evt-info-val">{x.fee||t('events.detail.free')}</div>
                </div>
              </div>
            </div>

            <Link className="evt-back-link" to="/events">← {t('events.detail.allEvents')}</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

export function EventRegistrationPage(){
  const { t } = useTranslation();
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
        <div style={{textAlign:'center',padding:'80px 20px',color:'#64748b',fontWeight:700}}>{t('events.registration.loading')}</div>
      </div>
    </main>
  );
  if(!x)return(
    <main className="evt-page">
      <div className="evt-container">
        <div style={{textAlign:'center',padding:'60px 20px'}}>
          <p style={{color:'#64748b',marginBottom:16}}>{loadError||t('events.detail.notFound')}</p>
          <Link className="evt-btn" to="/events">← {t('events.detail.backToEvents')}</Link>
        </div>
      </div>
    </main>
  );

  const startDate=x.startsAt||x.date;
  const timeStr=x.startsAt?new Date(x.startsAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):(x.time||'TBA');
  
  const deadlineDate = x.deadline || x.endsAt || x.startsAt || x.date;
  const isPast = deadlineDate ? new Date(deadlineDate) < new Date() : false;
  const isClosed = isPast || x.status === 'completed' || x.status === 'cancelled';

  if (isClosed) return (
    <main className="evt-page">
      <div className="evt-container">
        <div style={{ textAlign: 'center', padding: '60px 20px', maxWidth: 540, margin: '40px auto', background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', background: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: '#dc2626', fontSize: '1.5rem' }}>
            🔒
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
            {t('events.detail.registrationClosed', 'Registration Closed')}
          </h2>
          <p style={{ color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
            {t('events.detail.eventEndedDesc', 'This event has concluded or registrations have officially closed.')}
          </p>
          <Link className="evt-btn" to="/events">← {t('events.detail.backToEvents', 'Back to Events')}</Link>
        </div>
      </div>
    </main>
  );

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
      setError(t('events.registration.errors.full'));
      return;
    }
    setStep(2);
  };

  // Step 2 Validation -> proceed to Step 3
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    setError('');
    if(!form.name.trim()){setError(t('events.registration.errors.name'));return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())){setError(t('events.registration.errors.email'));return;}
    if(!form.phone.trim()){setError(t('events.registration.errors.phone'));return;}
    if(!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())){setError(t('events.registration.errors.validPhone'));return;}
    setStep(3);
  };

  // Step 3 Submission
  const handleCompleteBooking = async (e) => {
    e.preventDefault();
    if(submitting)return;
    setError('');

    if(!isFree){
      if(paymentMethod === 'telebirr' && !transactionRef.trim()){
        setError(t('events.registration.errors.telebirrReference'));
        return;
      }
      if(paymentMethod === 'cbe' && !transactionRef.trim()){
        setError(t('events.registration.errors.cbeReference'));
        return;
      }
      if(paymentMethod === 'chapa' && (!chapaCard.number || !chapaCard.expiry || !chapaCard.cvv)){
        setError(t('events.registration.errors.cardDetails'));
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
        setError(err.message||t('events.registration.errors.booking'));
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
            <div className="evt-success__eyebrow">{t('events.registration.confirmed')}</div>
            <h1 className="evt-success__title" style={{marginBottom:6}}>{t('events.registration.youAreGoing')}</h1>
            <p className="evt-success__msg" style={{margin:'0 auto'}}>{t('events.registration.seatsConfirmed', { title: x.title })}</p>
          </div>

          {/* E-Ticket Pass Card */}
          <div className="evt-ticket">
            <div className="evt-ticket__header">
              <span className="evt-ticket__badge">{x.category||t('events.registration.eventPass')}</span>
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
                  <div className="evt-ticket__field-label">{t('events.registration.primaryAttendee')}</div>
                  <div className="evt-ticket__field-val">{form.name}</div>
                  <div style={{fontSize:'0.82rem',color:'#64748b'}}>{form.email}</div>
                </div>
                <div>
                  <div className="evt-ticket__field-label">{t('events.registration.reservedSeats')}</div>
                  <div className="evt-ticket__field-val">{t('events.registration.seatCount', { count: quantity })} ({t('events.registration.generalAdmission')})</div>
                  <div style={{fontSize:'0.82rem',color:'#16a34a',fontWeight:700}}>{t('events.registration.confirmedReserved')}</div>
                </div>
                <div>
                  <div className="evt-ticket__field-label">{t('events.registration.paymentStatus')}</div>
                  <div className="evt-ticket__field-val" style={{color:isFree?'#0f172a':'#ea580c'}}>
                    {isFree ? t('events.registration.freeAdmission') : t('events.registration.paidAmount', { amount: totalAmount })}
                  </div>
                  <div style={{fontSize:'0.78rem',color:'#64748b'}}>{t('events.registration.paymentMethod')}: {isFree ? t('events.registration.complimentary') : paymentMethod.toUpperCase()}</div>
                </div>
                <div>
                  <div className="evt-ticket__field-label">{t('events.registration.bookingReference')}</div>
                  <div className="evt-ticket__field-val" style={{color:'#c2410c',letterSpacing:'0.05em'}}>{refNumber}</div>
                  <div style={{fontSize:'0.78rem',color:'#64748b'}}>{t('events.registration.presentAtEntrance')}</div>
                </div>
              </div>

              {/* Barcode & Check-in info */}
              <div className="evt-ticket__qr-box">
                <div style={{fontSize:'0.72rem',fontWeight:800,letterSpacing:'0.1em',color:'#94a3b8',textTransform:'uppercase'}}>
                  {t('events.registration.digitalPass')}
                </div>
                <div className="evt-ticket__barcode">||| | |||| | ||||| || |||||| | |||</div>
                <div style={{fontSize:'0.78rem',color:'#64748b',marginTop:4}}>{t('events.registration.showCode')}</div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="evt-success__actions">
            <button className="evt-back-link" onClick={()=>window.print()} style={{cursor:'pointer',border:'1.5px solid #cbd5e1'}}>
              <Download size={15}/> {t('events.registration.printTicket')}
            </button>
            <Link className="evt-cta-btn" to={`/events/${id}`} style={{textDecoration:'none'}}>
              {t('events.registration.viewEvent')}
            </Link>
            <Link className="evt-back-link" to="/events">
              ← {t('events.detail.allEvents')}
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
          <span className="evt-hero__badge">{x.category||t('events.defaultType')}</span>
          <h1 className="evt-reg-hero__title">{t('events.registration.bookSeat')}</h1>
          <p className="evt-reg-hero__sub">{x.title}</p>
        </div>
      </div>

      <div className="evt-container">
        {/* Multi-Step Wizard Stepper */}
        <div className="evt-stepper">
          <div className={`evt-step-node ${step === 1 ? 'active' : step > 1 ? 'done' : ''}`}>
            <div className="evt-step-num">{step > 1 ? '✓' : '1'}</div>
            <span>{t('events.registration.stepSeats')}</span>
          </div>
          <div className={`evt-step-sep ${step > 1 ? 'done' : ''}`}/>
          <div className={`evt-step-node ${step === 2 ? 'active' : step > 2 ? 'done' : ''}`}>
            <div className="evt-step-num">{step > 2 ? '✓' : '2'}</div>
            <span>{t('events.registration.stepAttendee')}</span>
          </div>
          <div className={`evt-step-sep ${step > 2 ? 'done' : ''}`}/>
          <div className={`evt-step-node ${step === 3 ? 'active' : step > 3 ? 'done' : ''}`}>
            <div className="evt-step-num">{step > 3 ? '✓' : '3'}</div>
            <span>{t('events.registration.stepPayment')}</span>
          </div>
        </div>

        {error&&<div style={{background:'#fef2f2',border:'1px solid #fecaca',color:'#991b1b',padding:'12px 16px',borderRadius:10,marginBottom:20,fontSize:'0.9rem'}}>{error}</div>}

        <div className="evt-layout">
          {/* Main Wizard Step Panel */}
          <div className="evt-main">
            {/* STEP 1: Check Availability & Select Seats */}
            {step === 1 && (
              <div className="evt-card">
                <div className="evt-section-label">{t('events.registration.step1Title')}</div>
                
                {/* Live Capacity Meter */}
                <div className="evt-seat-meter" style={{marginTop:12,padding:18}}>
                  <div className="evt-seat-meter__header">
                    <span>{t('events.registration.currentCapacity')}</span>
                    {isSoldOut ? (
                      <span className="evt-status-pill evt-status-pill--red">{t('events.detail.fullyBooked')}</span>
                    ) : isFewLeft ? (
                      <span className="evt-status-pill evt-status-pill--amber">{t('events.detail.seatsLeft', { count: remainingSeats })}!</span>
                    ) : (
                      <span className="evt-status-pill evt-status-pill--green">{t('events.detail.seatsAvailable', { count: remainingSeats })}</span>
                    )}
                  </div>
                  <div className="evt-seat-meter__bar" style={{height:10}}>
                    <div className="evt-seat-meter__fill" style={{
                      width:`${fillPct}%`,
                      background:isSoldOut?'#ef4444':isFewLeft?'#f59e0b':'#10b981'
                    }}/>
                  </div>
                  <div className="evt-seat-meter__stats" style={{fontSize:'0.82rem'}}>
                    <span>{t('events.registration.totalSeats')}: <strong>{capacity}</strong></span>
                    <span>{t('events.detail.booked')}: <strong>{registeredCount}</strong></span>
                    <span>{t('events.registration.openForBooking')}: <strong style={{color:isSoldOut?'#b91c1c':'#ea580c'}}>{remainingSeats}</strong></span>
                  </div>
                </div>

                {isSoldOut ? (
                  <div style={{padding:'20px',background:'#fee2e2',borderRadius:12,textAlign:'center',color:'#991b1b',marginTop:16}}>
                    <AlertCircle size={28} style={{margin:'0 auto 8px'}}/>
                    <div style={{fontWeight:800,fontSize:'1.05rem'}}>{t('events.registration.soldOutTitle')}</div>
                    <p style={{fontSize:'0.88rem',margin:'6px 0 0'}}>{t('events.registration.soldOutText')}</p>
                  </div>
                ) : (
                  <>
                    <div style={{margin:'24px 0 16px'}}>
                      <label className="evt-label" style={{marginBottom:8}}>{t('events.registration.quantityLabel')}</label>
                      <div className="evt-qty-selector">
                        <button className="evt-qty-btn" type="button" onClick={()=>setQuantity(q=>Math.max(1,q-1))} disabled={quantity<=1}>−</button>
                        <span className="evt-qty-val">{quantity}</span>
                        <button className="evt-qty-btn" type="button" onClick={()=>setQuantity(q=>Math.min(maxSelectable,q+1))} disabled={quantity>=maxSelectable}>+</button>
                        <span style={{fontSize:'0.82rem',color:'#64748b',marginLeft:8}}>{t('events.registration.maxSeats', { count: maxSelectable })}</span>
                      </div>
                    </div>

                    {/* Price Breakdown Preview */}
                    <div className="evt-pay-panel" style={{marginTop:16}}>
                      <div className="evt-pay-panel__row">
                        <span className="evt-pay-panel__label">{t('events.registration.feePerSeat')}</span>
                        <span className="evt-pay-panel__val">{isFree ? t('events.registration.free') : `ETB ${feeAmount}`}</span>
                      </div>
                      <div className="evt-pay-panel__row">
                        <span className="evt-pay-panel__label">{t('events.registration.seatsSelected')}</span>
                        <span className="evt-pay-panel__val">{quantity}</span>
                      </div>
                      <div className="evt-pay-panel__row" style={{borderTop:'2px solid #e2e8f0',paddingTop:12}}>
                        <span className="evt-pay-panel__label" style={{fontSize:'1rem',color:'#0f172a'}}>{t('events.registration.totalAmount')}</span>
                        <span className="evt-pay-panel__val" style={{fontSize:'1.15rem',color:'#ea580c'}}>
                          {isFree ? t('events.registration.freeAdmission') : `ETB ${totalAmount}`}
                        </span>
                      </div>
                    </div>

                    <button className="evt-cta-btn" type="button" onClick={handleProceedToDetails} style={{marginTop:8,border:'none',cursor:'pointer'}}>
                      {t('events.registration.proceedAttendee')}
                    </button>
                  </>
                )}
              </div>
            )}

            {/* STEP 2: Attendee Details */}
            {step === 2 && (
              <div className="evt-card">
                <div className="evt-section-label">{t('events.registration.step2Title')}</div>
                <div style={{background:'#fff8f2',border:'1px solid #fed7aa',borderRadius:10,padding:'10px 14px',marginBottom:18,fontSize:'0.86rem',color:'#9a3412'}}>
                  {t('events.registration.reserving', { count: quantity })} · {t('events.registration.totalAmount')}: <strong>{isFree ? t('events.registration.free') : `ETB ${totalAmount}`}</strong>
                </div>

                <form className="evt-form" onSubmit={handleProceedToPayment}>
                  <div className="evt-form-grid">
                    <label className="evt-label">{t('events.registration.fullName')} *
                      <input className="evt-input" name="name" value={form.name}
                        onChange={e=>setForm({...form,name:e.target.value})} required placeholder={t('events.registration.namePlaceholder')}/>
                    </label>
                    <label className="evt-label">{t('events.registration.email')} *
                      <input className="evt-input" type="email" name="email" value={form.email}
                        onChange={e=>setForm({...form,email:e.target.value})} required placeholder="you@example.com"/>
                    </label>
                    <label className="evt-label">{t('events.registration.phone')} *
                      <input className="evt-input" type="tel" name="phone" inputMode="tel" value={form.phone}
                        onChange={e=>setForm({...form,phone:e.target.value})} required placeholder="+251 9xx xxx xxxx"/>
                    </label>
                    <label className="evt-label">{t('events.registration.organization')}
                      <input className="evt-input" name="organization" value={form.organization}
                        onChange={e=>setForm({...form,organization:e.target.value})} placeholder={t('events.registration.optional')}/>
                    </label>
                  </div>
                  <label className="evt-label" style={{marginTop:4}}>{t('events.registration.specialRequirements')}
                    <input className="evt-input" name="dietary" value={form.dietary}
                      onChange={e=>setForm({...form,dietary:e.target.value})} placeholder={t('events.registration.requirementsPlaceholder')}/>
                  </label>

                  <div style={{display:'flex',gap:12,marginTop:12}}>
                    <button className="evt-back-link" type="button" onClick={()=>setStep(1)} style={{cursor:'pointer',border:'1.5px solid #cbd5e1'}}>
                      ← {t('events.registration.backSeats')}
                    </button>
                    <button className="evt-cta-btn" type="submit" style={{border:'none',cursor:'pointer',flex:1}}>
                      {isFree ? t('events.registration.continueConfirmation') : t('events.registration.continuePayment')}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* STEP 3: Payment & Verification */}
            {step === 3 && (
              <div className="evt-card">
                <div className="evt-section-label">{t('events.registration.step3Title', { step: isFree ? t('events.registration.bookingConfirmation') : t('events.registration.paymentVerification') })}</div>

                {/* Order Summary Box */}
                <div className="evt-pay-panel" style={{marginBottom:18}}>
                  <div className="evt-pay-panel__row">
                    <span className="evt-pay-panel__label">{t('events.defaultType')}</span>
                    <span className="evt-pay-panel__val">{x.title}</span>
                  </div>
                  <div className="evt-pay-panel__row">
                    <span className="evt-pay-panel__label">{t('events.registration.attendee')}</span>
                    <span className="evt-pay-panel__val">{form.name} ({form.phone})</span>
                  </div>
                  <div className="evt-pay-panel__row">
                    <span className="evt-pay-panel__label">{t('events.registration.reservedSeats')}</span>
                    <span className="evt-pay-panel__val">{quantity}</span>
                  </div>
                  <div className="evt-pay-panel__row" style={{borderTop:'2px solid #e2e8f0',paddingTop:10}}>
                    <span className="evt-pay-panel__label" style={{fontSize:'1rem',color:'#0f172a'}}>{t('events.registration.totalPayable')}</span>
                    <span className="evt-pay-panel__val" style={{fontSize:'1.2rem',color:'#ea580c'}}>
                      {isFree ? t('events.registration.freeAmount') : `ETB ${totalAmount}`}
                    </span>
                  </div>
                </div>

                {isFree ? (
                  <div style={{background:'#f0fdf4',border:'1px solid #bbf7d0',borderRadius:12,padding:18,marginBottom:20}}>
                    <div style={{display:'flex',alignItems:'center',gap:8,color:'#15803d',fontWeight:700,marginBottom:6}}>
                      <CheckCircle size={18}/> {t('events.registration.freeRegistration')}
                    </div>
                    <p style={{fontSize:'0.88rem',color:'#166534',margin:0}}>
                      {t('events.registration.noAdvancePayment')}
                    </p>
                  </div>
                ) : (
                  <>
                    <label className="evt-label" style={{marginBottom:6}}>{t('events.registration.selectPayment')}</label>
                    <div className="evt-pay-grid">
                      <div className={`evt-pay-option ${paymentMethod==='telebirr'?'active':''}`} onClick={()=>setPaymentMethod('telebirr')}>
                        <div className="evt-pay-option__icon">📱</div>
                        <div className="evt-pay-option__name">Telebirr</div>
                        <span className="evt-pay-option__badge">{t('events.registration.popular')}</span>
                      </div>
                      <div className={`evt-pay-option ${paymentMethod==='cbe'?'active':''}`} onClick={()=>setPaymentMethod('cbe')}>
                        <div className="evt-pay-option__icon">🏦</div>
                        <div className="evt-pay-option__name">{t('events.registration.cbe')}</div>
                      </div>
                      <div className={`evt-pay-option ${paymentMethod==='chapa'?'active':''}`} onClick={()=>setPaymentMethod('chapa')}>
                        <div className="evt-pay-option__icon">💳</div>
                        <div className="evt-pay-option__name">{t('events.registration.chapa')}</div>
                      </div>
                    </div>

                    {/* Method Specific Payment Instructions */}
                    {paymentMethod === 'telebirr' && (
                      <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:12,padding:18,marginBottom:18}}>
                        <div style={{fontWeight:700,fontSize:'0.92rem',color:'#0f172a',marginBottom:6}}>{t('events.registration.telebirrInstructions')}</div>
                        <p style={{fontSize:'0.85rem',color:'#475569',margin:'0 0 10px'}}>
                          {t('events.registration.telebirrSteps', { amount: totalAmount })}
                        </p>
                        <label className="evt-label">{t('events.registration.telebirrRef')} *
                          <input className="evt-input" value={transactionRef} onChange={e=>setTransactionRef(e.target.value)}
                            placeholder="e.g. TB984210984" required/>
                        </label>
                      </div>
                    )}

                    {paymentMethod === 'cbe' && (
                      <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:12,padding:18,marginBottom:18}}>
                        <div style={{fontWeight:700,fontSize:'0.92rem',color:'#0f172a',marginBottom:6}}>{t('events.registration.cbeInstructions')}</div>
                        <p style={{fontSize:'0.85rem',color:'#475569',margin:'0 0 10px'}}>
                          {t('events.registration.accountName')}: <strong>gCODE Technologies PLC</strong><br/>
                          {t('events.registration.accountNumber')}: <strong>1000 4829 19283</strong><br/>
                          {t('events.registration.amount')}: <strong>ETB {totalAmount}</strong>
                        </p>
                        <label className="evt-label">{t('events.registration.cbeRef')} *
                          <input className="evt-input" value={transactionRef} onChange={e=>setTransactionRef(e.target.value)}
                            placeholder="e.g. FT2608492019" required/>
                        </label>
                      </div>
                    )}

                    {paymentMethod === 'chapa' && (
                      <div style={{background:'#f8fafc',border:'1px solid #e2e8f0',borderRadius:12,padding:18,marginBottom:18}}>
                        <div style={{fontWeight:700,fontSize:'0.92rem',color:'#0f172a',marginBottom:8}}>{t('events.registration.cardCheckout')}</div>
                        <div className="evt-form-grid">
                          <label className="evt-label" style={{gridColumn:'1 / -1'}}>{t('events.registration.cardNumber')} *
                            <input className="evt-input" placeholder="4111 2222 3333 4444" value={chapaCard.number}
                              onChange={e=>setChapaCard({...chapaCard,number:e.target.value})}/>
                          </label>
                          <label className="evt-label">{t('events.registration.expiry')} *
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
                    ← {t('events.registration.backDetails')}
                  </button>
                  <button className="evt-cta-btn" type="button" onClick={handleCompleteBooking} disabled={submitting} style={{border:'none',cursor:'pointer',flex:1}}>
                    {submitting ? t('events.registration.verifying') : isFree ? t('events.registration.confirmBooking') : t('events.registration.confirmPayment', { amount: totalAmount })}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Event Summary Sidebar */}
          <aside className="evt-sidebar">
            <div className="evt-card evt-info-card">
              <div className="evt-section-label">{t('events.registration.eventSummary')}</div>
              <div className="evt-reg-event-title">{x.title}</div>
              <div className="evt-info-item" style={{marginTop:14}}>
                <div className="evt-info-icon"><Calendar size={16}/></div>
                <div><div className="evt-info-label">{t('events.detail.date')}</div><div className="evt-info-val">{startDate?fmt(startDate):t('events.dateTBA')}</div></div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><Clock size={16}/></div>
                <div><div className="evt-info-label">{t('events.detail.time')}</div><div className="evt-info-val">{timeStr}</div></div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><MapPin size={16}/></div>
                <div><div className="evt-info-label">{t('events.detail.location')}</div><div className="evt-info-val">{x.location||t('events.timeTBA')}</div></div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><Ticket size={16}/></div>
                <div>
                  <div className="evt-info-label">{t('events.registration.feePerSeat')}</div>
                  <div className="evt-info-val">{isFree ? t('events.registration.free') : `ETB ${feeAmount}`}</div>
                </div>
              </div>
              <div className="evt-info-item">
                <div className="evt-info-icon"><Users size={16}/></div>
                <div>
                  <div className="evt-info-label">{t('events.detail.seatAvailability')}</div>
                  <div className="evt-info-val">{t('events.registration.availableOf', { available: remainingSeats, total: capacity })}</div>
                </div>
              </div>
            </div>
            <Link className="evt-back-link" to={`/events/${id}`}>← {t('events.registration.backToEvent')}</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

export function NewsPage(){
  const { t } = useTranslation();
  const{data,loading,error}=useRemoteList(news,publicApi.getNews,'news');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const categories = useMemo(() => {
    const cats = new Set(data.map(n => n.category || t('newsPage.category')));
    return ['all', ...Array.from(cats).sort()];
  }, [data, t]);

  const filtered = useMemo(() => {
    return data.filter(item => {
      const matchSearch = !search || item.title?.toLowerCase().includes(search.toLowerCase()) || item.excerpt?.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
      return matchSearch && matchCategory;
    }).sort((a, b) => new Date(b.date || b.createdAt || 0) - new Date(a.date || a.createdAt || 0));
  }, [data, search, categoryFilter]);

  return <Shell kicker={t('newsPage.kicker')} title={t('newsPage.title')} subtitle={t('newsPage.subtitle')}>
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
          placeholder={t('newsPage.searchPlaceholder')}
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
              {cat === 'all' ? t('newsPage.allCategories') : cat}
            </option>
          ))}
        </select>
        <span style={{ fontSize: '0.85rem', color: '#64748b' }}>
          {t('newsPage.showing', { count: filtered.length, total: data.length })}
        </span>
      </div>
    )}

    {loading&&<Loading/>}
    {!loading&&!filtered.length?<Empty>{t('newsPage.empty')}</Empty>:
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
        <Pill>{x.category||t('newsPage.category')}</Pill>
        <h2>{x.title}</h2>
        <p>{x.excerpt||x.description||''}</p>
        <div className="s3-meta">
          <span><Calendar size={14}/> {x.date?fmt(x.date):''}</span>
          <span><Clock size={14}/> {x.date?new Date(x.date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''}</span>
        </div>
        <div className="s3-actions">
          <Link className="s3-btn" to={`/news/${x.id}`}>{t('newsPage.readArticle')}</Link>
        </div>
      </Card>)}
    </div>}
  </Shell>
}

export function NewsDetailsPage(){
  const { t } = useTranslation();
  const{id}=useParams();
  const seed=news.find(v=>String(v.id)===id);
  const{x,loading,error}=useRemoteItem(seed,()=>publicApi.getNewsItem(id),`news:${id}`);
  
  if(loading&&!x)return <Shell kicker={t('newsPage.category')} title={t('newsPage.article')}><Loading/></Shell>;
  if(!x)return <Shell kicker={t('newsPage.category')} title={t('newsPage.articleNotFound')}><Empty>{error||t('newsPage.notFound')} <Link to="/news">{t('newsPage.viewNews')}</Link>.</Empty></Shell>;
  
  return <Shell kicker={x.category||t('newsPage.category')} title={x.title} subtitle={x.date?fmt(x.date):''}>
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
        <Link className="s3-btn secondary" to="/news">← {t('newsPage.allNews')}</Link>
      </Card>
    </div>
  </Shell>
}

export function NotificationsPage(){
  const { t } = useTranslation();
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
      if(!isNetworkError(err))setError(err.message||t('notificationsPage.loadError'));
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
        setError(err.message||t('notificationsPage.updateError'))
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
        setError(err.message||t('notificationsPage.updateError'))
      }
    }
  };
  
  return <Shell kicker={t('notificationsPage.kicker')} title={t('notificationsPage.title')} subtitle={t('notificationsPage.subtitle')}>
    {error&&<ErrorBox message={error}/>}
    {loading?<Loading/>:
    <>
      <div className="s3-toolbar">
        <strong>{t('notificationsPage.unread', { count: unread })}</strong>
        {unread>0&&<button className="s3-btn secondary" onClick={all}><CheckCheck size={16}/> {t('notificationsPage.markAllRead')}</button>}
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
            {!x.read&&<button className="s3-btn ghost" onClick={()=>read(x.id)}>{t('notificationsPage.markRead')}</button>}
          </div>
        </Card>)}
      </div>:
      <Empty>{t('notificationsPage.empty')}</Empty>}
    </>}
  </Shell>
}

export function CommunicationPage(){
  const { t } = useTranslation();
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
      setError(t('communicationPage.required'));
      return
    }
    
    setSubmitting(true);
    try{
      await publicApi.sendCommunication(f);
      setRefNumber(makeRef('MSG'));
      setDone(true)
    }catch(err){
      if(!isNetworkError(err)){
        setError(err.message||t('communicationPage.sendError'));
        return
      }
      const key=localKey('gcode-communications',user?.email);
      if(!writeLocal(key,[{id:Date.now(),...f,createdAt:new Date().toISOString(),status:'Submitted'},...readLocal(key,[])])){
        setError(t('communicationPage.saveError'));
        return
      }
      setRefNumber(makeRef('MSG'));
      setDone(true)
    }finally{
      setSubmitting(false)
    }
  };
  
  return <Shell kicker={t('communicationPage.kicker')} title={t('communicationPage.title')} subtitle={t('communicationPage.subtitle')}>
    <div className="s3-detail">
      <Card>
        {done?<Sprint3Success 
          title={t('communicationPage.successTitle')} 
          message={t('communicationPage.successMessage')} 
          refNumber={refNumber} 
          links={[
            {label:`← ${t('communicationPage.home')}`,to:"/"},
            {label:t('communicationPage.myMessages'),to:"/my-communications",primary:true}
          ]}
        />:
        <form className="s3-form" onSubmit={submit}>
          {error&&<ErrorBox message={error}/>}
          <label>{t('communicationPage.subject')} *
            <input name="subject" value={f.subject} onChange={e=>setF({...f,subject:e.target.value})} required/>
          </label>
          <label>{t('communicationPage.message')} *
            <textarea name="message" value={f.message} onChange={e=>setF({...f,message:e.target.value})} required placeholder={t('communicationPage.messagePlaceholder')}/>
          </label>
          <button className="s3-btn" type="submit" disabled={submitting}><Send size={16}/> {submitting ? t('communicationPage.sending') : t('communicationPage.send')}</button>
        </form>}
      </Card>
    </div>
  </Shell>
}