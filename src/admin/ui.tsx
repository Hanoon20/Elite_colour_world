import { createContext, useCallback, useContext, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useBlocker, useLocation, useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, Camera, Plus, Star, Trash2, X } from 'lucide-react';
import { repo, shrink } from './repo.ts';
import type { Doc, Kind } from '../lib/docs.ts';

export const AdminData = createContext<{ docs: Doc[]; save(doc: Doc, message?: string): Promise<void>; remove(kind: Kind, id: string): Promise<void> }>(null!);
export const useAdmin = () => useContext(AdminData);

/** The open editor lives in the address (?edit=), so the phone's back button closes it. */
export function useEditor() {
  const [params] = useSearchParams();
  const location = useLocation(), navigate = useNavigate();
  return {
    id: params.get('edit'),
    open: (id: string) => navigate(`?edit=${encodeURIComponent(id)}`, { state: { sheet: true } }),
    close: () => (location.state?.sheet ? navigate(-1) : navigate(location.pathname, { replace: true })),
  };
}

export function Form({ title, onSave, onDelete, onClose, deleteLabel = 'Delete', children }: { title: string; onSave(): Promise<void>; onDelete?: () => Promise<void>; onClose?: () => void; deleteLabel?: string; children: ReactNode }) {
  const dirty = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const blocker = useBlocker(useCallback(() => dirty.current, []));
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    if (window.confirm('Leave without saving your changes?')) { dirty.current = false; blocker.proceed(); } else blocker.reset();
  }, [blocker]);
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty.current) e.preventDefault(); };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);
  const run = async (task: () => Promise<void>) => {
    setBusy(true); setError('');
    const was = dirty.current; dirty.current = false;
    try { await task(); onClose?.(); } catch (e) { dirty.current = was; setError((e as Error).message); }
    setBusy(false);
  };
  const touch = () => { dirty.current = true; };
  return (
    <form className={onClose ? 'a-sheet' : 'a-page'} noValidate onChange={touch} onClick={(e) => { if ((e.target as HTMLElement).closest('[data-edit]')) touch(); }}
      onSubmit={(e: FormEvent) => { e.preventDefault(); run(onSave); }}>
      {onClose ? <header className="a-bar"><button type="button" className="a-icon" onClick={onClose} aria-label="Back"><ArrowLeft /></button><h1>{title}</h1></header> : null}
      <div className="a-fields">
        {children}
        {onDelete && <button type="button" className="a-btn danger" disabled={busy} onClick={() => { if (window.confirm(`${deleteLabel}? This cannot be undone.`)) run(onDelete); }}><Trash2 size={18} aria-hidden />{deleteLabel}</button>}
      </div>
      <div className="a-save">
        {error && <p role="alert">{error}</p>}
        <button className="a-btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </div>
    </form>
  );
}

export const Field = ({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) => (
  <label className="a-field"><span>{label}</span>{children}{hint && <small>{hint}</small>}</label>
);

export const Toggle = ({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange(v: boolean): void }) => (
  <label className="a-toggle"><span>{label}{hint && <small>{hint}</small>}</span><input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} /></label>
);

export function Photos({ label, hint, value, onChange, max = 1, size = 1400 }: { label: string; hint?: string; value: string[]; onChange(v: string[]): void; max?: number; size?: number }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const add = async (files: File[], input: HTMLInputElement) => {
    setBusy(true); setError('');
    const urls: string[] = [];
    try { for (const file of files.slice(0, max - value.length)) urls.push(await repo.upload(await shrink(file, repo.live ? size : Math.min(size, 900)))); }
    catch (e) { setError((e as Error).message); }
    if (urls.length) { onChange([...value, ...urls]); input.closest('form')?.dispatchEvent(new Event('change', { bubbles: true })); }
    input.value = ''; setBusy(false);
  };
  return (
    <fieldset className="a-photos"><legend>{label}</legend>
      <ul>
        {value.map((src, i) => (
          <li key={src.slice(-60) + i}>
            <img src={src} alt={`${label} ${i + 1}`} />
            <button type="button" data-edit className="x" onClick={() => onChange(value.filter((_, n) => n !== i))} aria-label={`Remove photo ${i + 1}`}><X size={16} /></button>
            {max > 1 && (i === 0 ? <span className="main-tag">Main</span>
              : <button type="button" data-edit className="main-btn" onClick={() => onChange([src, ...value.filter((_, n) => n !== i)])} aria-label={`Make photo ${i + 1} the main photo`}><Star size={16} /></button>)}
          </li>
        ))}
        {value.length < max && (
          <li><label className="add">{busy ? <span>Uploading…</span> : <>{value.length ? <Plus aria-hidden /> : <Camera aria-hidden />}<span>Add photo</span></>}
            <input type="file" accept="image/*" multiple={max > 1} disabled={busy} onChange={(e) => add([...(e.target.files ?? [])], e.target)} /></label></li>
        )}
      </ul>
      {hint && <small>{hint}</small>}
      {error && <p role="alert" className="a-error">{error}</p>}
    </fieldset>
  );
}
