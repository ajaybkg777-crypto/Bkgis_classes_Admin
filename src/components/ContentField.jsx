import { publicSiteUrl } from '../config/publicSite';
import { useState } from 'react';
import { api } from '../services/api';
export function blankValue(value) {
  if (Array.isArray(value)) return [];
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k,v]) => [k, k === 'icon' ? v : blankValue(v)]));
  return typeof value === 'boolean' ? false : typeof value === 'number' ? 0 : '';
}
export default function ContentField({ label, value, sample = value, onChange, kind = '', path = '' }) {
  const [uploading,setUploading] = useState(false), [error,setError] = useState('');
  const isImage = kind === 'image' || /image|photo|src|logo/i.test(path);
  async function upload(event) {
    const file=event.target.files?.[0];if(!file)return;
    setError('');setUploading(true);
    try { const body=new FormData();body.append('image',file);const {data}=await api.post('/admin/cms/media/upload',body);onChange(data.data.url); }
    catch {setError('Image upload failed. Use PNG, JPEG or WebP, up to 5 MB.');}
    finally {setUploading(false);event.target.value='';}
  }
  if(Array.isArray(value)) return <fieldset className="cms-array"><legend>{label} <span className="muted">({value.length})</span></legend>{value.map((item,index)=><div className="cms-array-item" key={index}><div className="cms-item-actions"><strong>{item?.name||item?.title||item?.label||`Item ${index+1}`}</strong><button type="button" className="button small outline" disabled={index===0} onClick={()=>{const next=[...value];[next[index-1],next[index]]=[next[index],next[index-1]];onChange(next);}}>Move up</button><button type="button" className="button small outline" onClick={()=>onChange(value.filter((_,i)=>i!==index))}>Remove</button></div><ContentField label={`Item ${index+1}`} path={path} value={item} sample={sample?.[0]??item} onChange={next=>onChange(value.map((old,i)=>i===index?next:old))}/></div>)}<button type="button" className="button outline" disabled={value.length>=100} onClick={()=>onChange([...value,blankValue(sample?.[0]??value[0]??'')])}>+ Add item</button></fieldset>;
  if(value && typeof value==='object') return <div className="cms-object">{Object.entries(value).map(([key,item])=><ContentField key={key} path={key} label={key.replace(/([A-Z])/g,' $1')} value={item} sample={sample?.[key]??item} onChange={next=>onChange({...value,[key]:next})}/>)}</div>;
  if(typeof value==='boolean')return <label className="course-checkbox"><input type="checkbox" checked={value} onChange={e=>onChange(e.target.checked)}/>{label}</label>;
  return <div className="cms-field"><label>{label}{typeof value==='number'?<input type="number" value={value} onChange={e=>onChange(Number(e.target.value))}/>:<textarea rows={String(value||'').length>120?4:2} maxLength={10000} value={value??''} onChange={e=>onChange(e.target.value)}/>}</label>{isImage&&<div className="cms-image-control">{value&&<img loading="lazy" src={value.startsWith('/assets/')?publicSiteUrl+value:value} alt="Image preview"/>}<label className="button outline small">{uploading?'Uploading...':'Upload image'}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={uploading} onChange={upload}/></label><small>PNG, JPEG or WebP · Maximum 5 MB</small></div>}{error&&<p role="alert">{error}</p>}</div>;
}
