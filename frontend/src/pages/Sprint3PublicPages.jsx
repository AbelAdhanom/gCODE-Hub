import { useEffect, useMemo, useState } from 'react';
import { Bell, Calendar, CheckCheck, CheckCircle, Clock, MapPin, Send } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { isNetworkError, publicApi } from '../services/publicApi';
import './styles/sprint3-public.css';

// All data will be fetched from database
export const internships = [];
export const consultations = [];
export const events = [];
export const news = [];
const seedNotifications = [];

const fmt=d=>d?new Date(d).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'}):'';
const fmtTime=d=>d?new Date(d).toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit'}):'';
const fmtDateTime=d=>d?`${fmt(d)} · ${fmtTime(d)}`:'';
const localKey=(base,email)=>`${base}:${String(email||'guest').toLowerCase()}`;
const readLocal=(key,fallback=[])=>{try{const v=localStorage.getItem(key);const parsed=v?JSON.parse(v):fallback;return Array.isArray(parsed)?parsed:fallback}catch{return fallback}};
const writeLocal=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};

function useRemoteList(seed,loader,key){
  const[data,setData]=useState(seed);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    loader().then(v=>{
      if(!active)return;
      setData(Array.isArray(v)?v:[]);
      setError('')
    }).catch(e=>{
      if(active&&!isNetworkError(e))setError(e.message||'Unable to load this information.')
    }).finally(()=>active&&setLoading(false));
    return()=>{active=false}
  },[key]);
  return{data,loading,error}
}

function useRemoteItem(seed,loader,key){
  const [data,setData]=useState(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    loader().then(v=>{
      if(!active)return;
      setData(v||null);
      setError('')
    }).catch(e=>{
      if(active&&!isNetworkError(e))setError(e.message||'Unable to load this information.')
    }).finally(()=>active&&setLoading(false));
    return()=>{active=false}
  },[key]);
  return{data,loading,error}
}

const Card=({children,unread=false})=><article className={`s3-card${unread?' s3-unread':''}`}>{children}</article>;
const Pill=({children})=><span className="s3-pill">{children}</span>;
const Loading=()=> <Card><div className="s3-loading" aria-live="polite">Loading…</div></Card>;
const ErrorBox=({message})=><div className="s3-error" role="alert">{message}</div>;
const Empty=({children})=><Card><div className="s3-empty">{children}</div></Card>;

const Shell=({kicker,title,subtitle,children})=><main className="s3-page"><div className="s3-container"><header className="s3-hero"><div className="s3-kicker">{kicker}</div><h1 className="s3-title">{title}</h1>{subtitle&&<p className="s3-subtitle">{subtitle}</p>}</header>{children}</div></main>;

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
        <Link className="s3-btn" to={`/internships/${x.slug || x.id}`}>View internship</Link>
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
  const[form,setForm]=useState({firstName:'',lastName:'',email:user?.email||'',phone:'',coverLetter:''});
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
    });
  }, [data, search, categoryFilter]);

  return <Shell kicker="What's happening" title="Events" subtitle="Discover upcoming events, workshops and community activities">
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
          placeholder="Search events or locations…"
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
    {!loading&&!filtered.length?<Empty>No events match your filters</Empty>:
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
        <Pill>{x.category||'Event'}</Pill>
        <h2>{x.title}</h2>
        <p>{x.description}</p>
        <div className="s3-meta">
          <span><Calendar size={14}/> {x.startsAt||x.date?fmt(x.startsAt||x.date):'Date TBA'}</span>
          <span><Clock size={14}/> {x.startsAt?new Date(x.startsAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):(x.time||'Time TBA')}</span>
          <span><MapPin size={14}/> {x.location||'Location TBA'}</span>
        </div>
        <Link className="s3-btn" to={`/events/${x.id}`}>View Event</Link>
      </Card>)}
    </div>}
  </Shell>
}

export function EventDetailsPage(){
  const{id}=useParams();
  const seed=events.find(v=>String(v.id)===id);
  const{x,loading,error}=useRemoteItem(seed,()=>publicApi.getEvent(id),`event:${id}`);
  
  if(loading&&!x)return <Shell kicker="Event" title="Event"><Loading/></Shell>;
  if(!x)return <Shell kicker="Event" title="Event not found"><Empty>{error||'The requested event could not be found.'} <Link to="/events">View events</Link>.</Empty></Shell>;
  
  return <Shell kicker={x.category||'Event'} title={x.title} subtitle={`${x.startsAt||x.date?fmt(x.startsAt||x.date):'Date TBA'} • ${x.startsAt?new Date(x.startsAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):(x.time||'Time TBA')}`}>
    {error&&<ErrorBox message={error}/>}
    <div className="s3-detail">
      <Card>
        {x.imageUrl && (
          <div style={{ 
            width: '100%', 
            maxHeight: '300px', 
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
        <p>{x.description}</p>
        <p><strong>Start Date:</strong> {x.startsAt?fmt(x.startsAt):'TBA'}</p>
        {x.endsAt && <p><strong>End Date:</strong> {fmt(x.endsAt)}</p>}
        <p><strong>Location:</strong> {x.location||'TBA'}</p>
        <p><strong>Capacity:</strong> {x.capacity||'Open'}</p>
        <div className="s3-actions">
          <Link className="s3-btn" to={`/events/${id}/register`}>Register for event</Link>
          <Link className="s3-btn secondary" to="/events">All events</Link>
        </div>
      </Card>
    </div>
  </Shell>
}

export function EventRegistrationPage(){
  const{id}=useParams();
  const{user}=useAuth();
  const seed=events.find(v=>String(v.id)===id);
  const{x,loading,error:loadError}=useRemoteItem(seed,()=>publicApi.getEvent(id),`event-register:${id}`);
  const[form,setForm]=useState({name:user?.name||'',email:user?.email||'',phone:''});
  const[done,setDone]=useState(false);
  const[refNumber,setRefNumber]=useState('');
  const[error,setError]=useState('');
  const[submitting,setSubmitting]=useState(false);
  
  useEffect(()=>setForm(f=>({...f,name:f.name||user?.name||'',email:f.email||user?.email||''})),[user]);
  
  if(loading&&!x)return <Shell kicker="Event registration" title="Register"><Loading/></Shell>;
  if(!x)return <Shell kicker="Event registration" title="Event not found"><Empty>{loadError||'The requested event could not be found.'} <Link to="/events">View events</Link>.</Empty></Shell>;
  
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
    
    setSubmitting(true);
    try{
      await publicApi.registerEvent(id,form);
      setRefNumber(makeRef('EVT'));
      setDone(true)
    }catch(err){
      if(!isNetworkError(err)){
        setError(err.message||'We could not complete your registration. Please try again.');
        return
      }
      const key=localKey('gcode-event-registrations',user?.email||form.email);
      const referenceNumber=makeRef('EVT');
      if(!writeLocal(key,[{id:Date.now(),eventId:id,eventTitle:x.title,...form,referenceNumber,createdAt:new Date().toISOString()},...readLocal(key,[])])){
        setError('We could not save your registration locally. Please try again.');
        return
      }
      setRefNumber(referenceNumber);
      setDone(true)
    }finally{
      setSubmitting(false)
    }
  };
  
  return <Shell kicker="Event registration" title={`Register for ${x.title}`} subtitle={`${x.startsAt?fmt(x.startsAt):'Date TBA'} • ${x.startsAt?new Date(x.startsAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):(x.time||'Time TBA')}`}>
    <div className="s3-detail">
      <Card>
        {done?<Sprint3Success 
          title="Registration Confirmed!" 
          message={`Your registration for "${x.title}" has been received. We'll send any event updates through your available contact channel.`} 
          refNumber={refNumber} 
          links={[
            {label:"← All Events",to:"/events"},
            {label:"View Event",to:`/events/${id}`,primary:true}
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
            <input type="tel" name="phone" required inputMode="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/>
          </label>
          <button className="s3-btn" type="submit" disabled={submitting}>{submitting ? "Completing registration…" : "Complete registration"}</button>
        </form>}
      </Card>
    </div>
  </Shell>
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
    });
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
        <small>{x.date?fmt(x.date):''}</small>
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
            {label:"View Notifications",to:"/notifications",primary:true}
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