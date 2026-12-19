import { useEffect,useId,useRef } from 'react';
import { X } from 'lucide-react';

export default function RegistrationDetailsDialog({children,subtitle,onClose,busy,returnFocus}){
  const ref=useRef(null),titleId=useId();
  useEffect(()=>{
    const dialog=ref.current,previousOverflow=document.body.style.overflow;
    dialog.showModal();document.body.style.overflow='hidden';
    return()=>{dialog.close();document.body.style.overflow=previousOverflow;if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});};
  },[]);
  return <dialog ref={ref} className="talent-detail-dialog" aria-labelledby={titleId}
    onCancel={event=>{event.preventDefault();if(!busy)onClose();}}
    onClick={event=>{if(event.target!==event.currentTarget||busy)return;const rect=event.currentTarget.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)onClose();}}>
    <div className="talent-detail-layout"><header className="talent-detail-heading"><div><span className="eyebrow">BKG TALENT SEARCH</span><h2 id={titleId}>Student details</h2>{subtitle&&<p>{subtitle}</p>}</div><button type="button" className="button outline small" disabled={busy} onClick={onClose} aria-label="Close student details"><X size={18} aria-hidden="true"/>Close</button></header>
    <div className="talent-detail-body">{children}</div></div>
  </dialog>;
}
