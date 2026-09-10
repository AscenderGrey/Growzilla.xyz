import { DragEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  expressInterest, getBatch, getLibrary, getSession, reelsRequest, requestMagicLink,
  requestUploadTicket, startBatch, trackReelEvent, updateBrief,
} from '@/lib/reels';
import { GrowzillaBot } from './GrowzillaBot';

type Stage = 'idle' | 'uploading' | 'processing' | 'ready' | 'locked' | 'error';
type Clip = { id: string; title?: string; preview_url?: string; download_url?: string; url?: string; duration_ms?: number };
type Batch = { id: string; status: string; stage?: string; clips?: Clip[]; total_clips?: number; error?: string };
type Session = { authenticated?: boolean; allowance?: { remaining?: number; resets_at?: string }; brief?: { goal?: string; audience?: string; desired_result?: string; platforms?: string[] } };

const channels = ['Instagram', 'TikTok', 'YouTube', 'LinkedIn', 'X'];
const goals = ['Grow audience', 'Drive sales', 'Build trust'];
const MAX_BYTES = 1024 * 1024 * 1024;
const ACCEPT = 'video/mp4,video/quicktime,video/webm';

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

function uploadDirectly(url: string, file: File, onProgress: (loaded: number, total: number) => void) {
  return new Promise<Batch>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', url);
    request.responseType = 'json';
    request.upload.onprogress = (event) => onProgress(event.loaded, event.lengthComputable ? event.total : file.size);
    request.onerror = () => reject(new Error('The upload connection was interrupted. Try again.'));
    request.onabort = () => reject(new Error('The upload was cancelled.'));
    request.onload = () => {
      let payload: Batch & { error?: string };
      try { payload = request.response || JSON.parse(request.responseText || '{}'); }
      catch { reject(new Error('The upload service returned an unreadable response.')); return; }
      if (request.status < 200 || request.status >= 300) { reject(new Error(payload.error || 'The upload could not be completed.')); return; }
      resolve(payload);
    };
    const body = new FormData(); body.append('file', file); request.send(body);
  });
}

export function ReelsLanding() {
  const [stage, setStage] = useState<Stage>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [uploadLoaded, setUploadLoaded] = useState(0);
  const [uploadTotal, setUploadTotal] = useState(0);
  const [goal, setGoal] = useState('Grow audience');
  const [audience, setAudience] = useState('');
  const [desiredResult, setDesiredResult] = useState('');
  const [selected, setSelected] = useState(['Instagram', 'TikTok']);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [allowance, setAllowance] = useState<Session['allowance']>();
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [interestSent, setInterestSent] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const briefRef = useRef({ goal, audience, desired_result: desiredResult, platforms: selected });
  const uploadRunRef = useRef(0);
  const brief = { goal, audience, desired_result: desiredResult, platforms: selected };
  useEffect(() => { briefRef.current = brief; }, [goal, audience, desiredResult, selected]);

  const loadSession = async () => {
    try {
      await reelsRequest('sessions', { method: 'POST' });
      const session = await getSession();
      setAuthenticated(Boolean(session.authenticated)); setAllowance(session.allowance);
      if (session.brief?.goal) setGoal(session.brief.goal);
      if (session.brief?.audience) setAudience(session.brief.audience);
      if (session.brief?.desired_result) setDesiredResult(session.brief.desired_result);
      if (session.brief?.platforms?.length) setSelected(session.brief.platforms);
      if (typeof window === 'undefined') return;
      const token = new URLSearchParams(window.location.search).get('claim');
      if (token) { await reelsRequest('auth/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) }); window.history.replaceState({}, '', window.location.pathname); setAuthenticated(true); }
      const saved = window.localStorage.getItem('growzilla:last-batch');
      const library = session.authenticated || token ? await getLibrary() : null;
      const latest = saved ? await getBatch(saved).catch(() => library?.batches?.[0]) : library?.batches?.[0];
      if (latest) { setBatch(latest as Batch); const ready = latest.status === 'ready'; setStage(ready && (session.authenticated || token) ? 'ready' : ready ? 'locked' : latest.status === 'failed' ? 'error' : 'processing'); }
    } catch { /* anonymous session remains usable if the service is temporarily unavailable */ }
    finally { setSessionLoaded(true); }
  };
  useEffect(() => { void loadSession(); }, []);

  useEffect(() => {
    if (!batch?.id || stage !== 'processing') return;
    let cancelled = false;
    const poll = async () => {
      try {
        const current = await getBatch(batch.id); if (cancelled) return; setBatch(current as Batch);
        if (current.status === 'ready') { setStage(authenticated ? 'ready' : 'locked'); trackReelEvent('first_clip_ready', { batch_id: current.id }); }
        else if (current.status === 'failed') { setError(current.error || 'This recording could not be processed.'); setStage('error'); }
        else window.setTimeout(poll, 2200);
      } catch { if (!cancelled) { setError('We lost the processing connection. Refresh to check your batch.'); setStage('error'); } }
    };
    void poll(); return () => { cancelled = true; };
  }, [batch?.id, stage, authenticated]);

  const validateFile = async (candidate: File) => {
    if (!['video/mp4', 'video/quicktime', 'video/webm'].includes(candidate.type)) throw new Error('Use an MP4, MOV, or WebM recording.');
    if (candidate.size > MAX_BYTES) throw new Error('Keep recordings under 1 GiB.');
    const probe = document.createElement('video'); probe.preload = 'metadata'; const url = URL.createObjectURL(candidate); probe.src = url;
    const duration = await new Promise<number>((resolve) => { probe.onloadedmetadata = () => resolve(probe.duration); probe.onerror = () => resolve(0); });
    URL.revokeObjectURL(url); if (duration > 900) throw new Error('Keep recordings to 15 minutes or less.');
  };

  const startUpload = async (candidate: File) => {
    const run = ++uploadRunRef.current; setError(''); setFile(candidate); setUploadLoaded(0); setUploadTotal(candidate.size); setQuestionIndex(0); setStage('uploading');
    trackReelEvent('upload_started', { filename: candidate.name, bytes: candidate.size });
    try {
      const ticket = await requestUploadTicket({ filename: candidate.name, size: candidate.size, mime: candidate.type, brief: briefRef.current });
      const created = await uploadDirectly(ticket.upload_url, candidate, (loaded, total) => { if (run === uploadRunRef.current) { setUploadLoaded(loaded); setUploadTotal(total); } });
      if (run !== uploadRunRef.current) return;
      setBatch(created); if (typeof window !== 'undefined') window.localStorage.setItem('growzilla:last-batch', created.id);
      await updateBrief(created.id, briefRef.current).catch(() => undefined);
      const started = await startBatch(created.id); setBatch((started || created) as Batch); setStage('processing');
      trackReelEvent('upload_completed', { batch_id: created.id }); trackReelEvent('processing_started', { batch_id: created.id });
    } catch (cause) { if (run !== uploadRunRef.current) return; setError(cause instanceof Error ? cause.message : 'Upload failed. Try another recording.'); setStage('error'); }
  };
  const chooseFile = async (candidate: File | undefined) => {
    if (!candidate) return;
    try { await validateFile(candidate); void startUpload(candidate); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'That recording cannot be used.'); setStage('error'); }
  };
  const onDrop = (event: DragEvent<HTMLButtonElement>) => { event.preventDefault(); void chooseFile(event.dataTransfer.files[0]); };
  const saveBrief = (next: Partial<typeof brief>) => { const nextBrief = { ...briefRef.current, ...next }; briefRef.current = nextBrief; if (batch?.id) void updateBrief(batch.id, nextBrief).catch(() => undefined); };
  const advanceQuestion = () => setQuestionIndex((current) => Math.min(current + 1, 4));
  const requestLink = async (event: FormEvent) => { event.preventDefault(); if (!email || !batch?.id) return; try { await requestMagicLink(email, batch.id); setLinkSent(true); setError(''); } catch { setError('We could not send that link. Try again.'); } };
  const reset = () => { uploadRunRef.current += 1; setFile(null); setBatch(null); setStage('idle'); setError(''); setQuestionIndex(0); setUploadLoaded(0); setUploadTotal(0); setLinkSent(false); if (inputRef.current) inputRef.current.value = ''; };

  const clips = batch?.clips || []; const firstClip = clips[0]; const previewUrl = firstClip?.preview_url || firstClip?.url;
  const uploadPercent = uploadTotal ? Math.min(100, Math.round((uploadLoaded / uploadTotal) * 100)) : 0;
  const working = stage === 'uploading' || stage === 'processing'; const renderQuestion = working && questionIndex < 4;

  return <div className="reels-page">
    <header className="reels-nav"><a href="/" className="reels-wordmark" aria-label="Growzilla home">Growzill<span>a</span><i /></a><nav aria-label="Primary navigation"><a href="#how">How it works</a><a href="#proof">Proof</a><a href="https://discord.gg/dFgyfdW8" target="_blank" rel="noreferrer">Community</a></nav><div className="reels-nav-actions"><GrowzillaBot pose="head" className="reels-nav-bot" alt="" /><a href="#start" className="reels-nav-cta">Start free <span>↗</span></a></div></header>
    <main>
      <section className="reels-hero" id="start">
        <div className="reels-hero-copy"><div className="reels-hero-message"><p className="reels-kicker"><span className="reels-kicker-dot" /> ONE SOURCE / MANY CUTS</p><h1>One recording.<br /><em>Five ways to be seen.</em></h1><p className="reels-lede">Turn your recordings into content people can watch. Upload the conversation, demo, or interview you already made and get your first five reels shaped for the places your audience watches.</p><p className="reels-bot-line">Small bot. Serious output.</p><div className="reels-trust"><span>No card</span><span>15 min max</span><span>First 5 free</span></div></div><GrowzillaBot pose="front" className="reels-hero-bot" priority alt="Growzilla bot, your social content operator" /></div>
        <div className="reels-workbench">
          <div className="reels-console" aria-label="Create your first five reels">
            <div className="reels-console-head"><span>{working ? '02 / SHAPING' : stage === 'ready' || stage === 'locked' ? '03 / LIBRARY' : '01 / SOURCE'}</span><span>{allowance?.remaining === 0 ? 'NEXT MONTH' : working ? (stage === 'uploading' ? 'UPLOADING' : (batch?.stage || 'PROCESSING').toUpperCase()) : 'READY'}</span></div>
            {(stage === 'idle' || stage === 'error') && <div className="reels-source-view"><button type="button" className={`reels-dropzone ${file ? 'has-file' : ''}`} onClick={() => inputRef.current?.click()} onDrop={onDrop} onDragOver={(event) => event.preventDefault()}><input ref={inputRef} type="file" accept={ACCEPT} onChange={(event) => void chooseFile(event.target.files?.[0])} hidden /><span className="reels-upload-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 15.5v2.25A2.25 2.25 0 0 0 7.25 20h9.5A2.25 2.25 0 0 0 19 17.75V15.5" /></svg></span><strong>{file ? file.name : 'Drop a recording here'}</strong><small>{file ? `${formatBytes(file.size)} selected` : 'MP4, MOV, or WebM · 15 min max'}</small></button><div className="reels-source-meta"><span>MP4 · MOV · WebM</span><span>Up to 1GB</span><span>15 min max</span></div><button className="reels-primary" type="button" onClick={() => file && error ? void startUpload(file) : inputRef.current?.click()} disabled={allowance?.remaining === 0}>{file && error ? 'RETRY UPLOAD' : 'GET YOUR FIRST 5 REELS FREE'} <span>↗</span></button><p className="reels-under-cta">No card required · One recording per month · Keep the clips you like</p>{allowance?.resets_at && <p className="reels-note">Allowance renews {new Date(allowance.resets_at).toLocaleDateString()}</p>}{error && <p className="reels-error" role="alert">{error}</p>}</div>}
            {working && <div className="reels-working" role="status" aria-live="polite"><div className="reels-file-row"><span className="reels-file-icon">MP4</span><div><strong>{file?.name || 'Your recording'}</strong><small>{file ? formatBytes(file.size) : 'Preparing upload'}</small></div><span className="reels-file-state">{stage === 'uploading' ? `${uploadPercent}%` : 'SENT'}</span></div>{stage === 'uploading' ? <><div className="reels-progress-track" aria-label={`Uploaded ${uploadPercent}%`}><span style={{ width: `${uploadPercent}%` }} /></div><div className="reels-progress-label"><span>Uploading your source</span><span>{formatBytes(uploadLoaded)} / {formatBytes(uploadTotal || file?.size || 0)}</span></div></> : <div className="reels-processing-line"><span /><span /><span /><span /><span /></div>}{stage === 'processing' && previewUrl && <div className="reels-early-preview"><span>FIRST CUT READY · MORE ARE SHAPING</span><video className="reels-preview" controls playsInline preload="metadata" src={previewUrl} onPlay={() => trackReelEvent('clip_previewed', { batch_id: batch?.id, clip_id: firstClip?.id })} /></div>}<h2>{stage === 'uploading' ? 'Your source is on its way.' : 'Finding the moments worth keeping.'}</h2><p>{stage === 'uploading' ? 'Answer a few optional prompts below while the file travels directly to the processing service.' : 'The first clip is already available above. The rest appear as soon as each one is ready.'}</p>{renderQuestion ? <div className="reels-question"><div className="reels-question-top"><span>PERSONALIZE · {questionIndex + 1} / 4</span><button type="button" onClick={advanceQuestion}>Skip</button></div>{questionIndex === 0 && <><h3>What should this recording do?</h3><div className="reels-choice-list">{goals.map((item) => <button key={item} type="button" className={goal === item ? 'selected' : ''} onClick={() => { setGoal(item); saveBrief({ goal: item }); advanceQuestion(); }}>{item}<span>{goal === item ? '✓' : '↗'}</span></button>)}</div></>}{questionIndex === 1 && <form onSubmit={(event) => { event.preventDefault(); saveBrief({ audience }); advanceQuestion(); }}><h3>Who should recognize themselves in it?</h3><input autoFocus value={audience} onChange={(event) => { setAudience(event.target.value); saveBrief({ audience: event.target.value }); }} placeholder="e.g. independent store owners" /><button className="reels-question-next" type="submit">Continue <span>↗</span></button></form>}{questionIndex === 2 && <form onSubmit={(event) => { event.preventDefault(); saveBrief({ desired_result: desiredResult }); advanceQuestion(); }}><h3>What would make it useful?</h3><input autoFocus value={desiredResult} onChange={(event) => { setDesiredResult(event.target.value); saveBrief({ desired_result: event.target.value }); }} placeholder="e.g. book three qualified calls" /><button className="reels-question-next" type="submit">Continue <span>↗</span></button></form>}{questionIndex === 3 && <><h3>Where should the cuts travel?</h3><div className="reels-channel-row">{channels.map((channel) => <button type="button" key={channel} className={selected.includes(channel) ? 'selected' : ''} onClick={() => { const next = selected.includes(channel) ? selected.filter((item) => item !== channel) : [...selected, channel]; setSelected(next); saveBrief({ platforms: next }); }} aria-pressed={selected.includes(channel)}>{channel}</button>)}</div><button className="reels-question-next" type="button" onClick={advanceQuestion}>Save priorities <span>↗</span></button></>}</div> : <p className="reels-question-done">Personalization saved <span>✓</span></p>}{error && <p className="reels-error" role="alert">{error}</p>}</div>}
            {(stage === 'ready' || stage === 'locked') && <div className="reels-results"><div className="reels-ready-banner"><span className="reels-ready-dot" /> FIRST CLIP READY <span className="reels-ready-count">{batch?.total_clips || clips.length} total</span></div><h2>{stage === 'locked' ? 'Your first clip is ready.' : `${batch?.total_clips || clips.length} clips are ready.`}</h2><p>{stage === 'locked' ? 'Preview the first cut now. Verify your email to unlock the rest and keep this branch in your library.' : 'Preview the cuts, then download the ones you want to publish.'}</p>{previewUrl && <video className="reels-preview" controls playsInline preload="metadata" src={previewUrl} onPlay={() => trackReelEvent('clip_previewed', { batch_id: batch?.id, clip_id: firstClip?.id })} />}{stage === 'locked' && <form className="reels-email" onSubmit={requestLink}><label>Email to unlock<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" /></label><button className="reels-primary" type="submit">{linkSent ? 'LINK SENT · CHECK YOUR INBOX' : 'SEND UNLOCK LINK'} <span>↗</span></button></form>}<div className="reels-clip-list">{clips.map((clip, index) => <div className={`reels-clip ${index === 0 ? 'is-ready' : ''}`} key={clip.id}><span>{String(index + 1).padStart(2, '0')}</span><strong>{clip.title || `Reel ${index + 1}`}</strong>{clip.download_url ? <a href={clip.download_url} download onClick={() => trackReelEvent('download_started', { batch_id: batch?.id, clip_id: clip.id })}>Download <span>↗</span></a> : <small>{index === 0 ? 'Preview above' : 'Unlock to download'}</small>}</div>)}</div><button type="button" className="reels-another" onClick={reset}>GOT ANOTHER RECORDING? <span>↑</span></button></div>}
          </div>
          <div className="reels-branch-proof" aria-label="One recording branches into five reels"><div className="reels-branch-label"><span>THE BRANCH</span><small>one source → five cuts</small></div><svg viewBox="0 0 560 244" role="img" aria-label="A recording branches into five reels"><path className="reels-branch-line" d="M112 122H190M190 122C230 122 227 26 278 26H330M190 122C238 122 241 74 278 74H330M190 122H330M190 122C238 122 241 170 278 170H330M190 122C230 122 227 218 278 218H330" /><circle className="reels-branch-source" cx="92" cy="122" r="20" /><circle className="reels-branch-node" cx="190" cy="122" r="5" /><g className="reels-branch-leaf"><rect x="330" y="7" width="196" height="38" rx="7" /><text x="346" y="31">01  HOOK</text></g><g className="reels-branch-leaf"><rect x="330" y="55" width="196" height="38" rx="7" /><text x="346" y="79">02  STORY</text></g><g className="reels-branch-leaf"><rect x="330" y="103" width="196" height="38" rx="7" /><text x="346" y="127">03  PROOF</text></g><g className="reels-branch-leaf"><rect x="330" y="151" width="196" height="38" rx="7" /><text x="346" y="175">04  LESSON</text></g><g className="reels-branch-leaf"><rect x="330" y="199" width="196" height="38" rx="7" /><text x="346" y="223">05  TAKEAWAY</text></g><text className="reels-branch-source-label" x="68" y="165">RECORDING</text></svg></div>
        </div>
      </section>
      <section className="reels-proof-strip" aria-label="Product facts"><span><b>01</b> ONE RECORDING</span><i /> <span><b>05</b> DISTINCT CUTS</span><i /> <span><b>0</b> CARD DETAILS</span><i /> <span><b>∞</b> PLACES TO PUBLISH</span></section>
      <section className="reels-flow" id="how"><div className="reels-section-intro"><p className="reels-kicker">THE MECHANISM</p><h2>One signal.<br /><em>Many entry points.</em></h2><p>Every cut starts from the same source, but earns its own reason to stop the scroll.</p></div><div className="reels-flow-map"><div className="reels-flow-origin"><span>01</span><strong>Your recording</strong><small>the raw signal</small></div><div className="reels-flow-connector" /><div className="reels-flow-leaves"><div><span>02</span><strong>Hook</strong><small>earn attention</small></div><div><span>03</span><strong>Story</strong><small>hold the thread</small></div><div><span>04</span><strong>Proof</strong><small>make it credible</small></div><div><span>05</span><strong>Lesson</strong><small>leave a takeaway</small></div><div><span>06</span><strong>Next step</strong><small>move the right person</small></div></div></div></section>
      <section className="reels-proof" id="proof"><div><p className="reels-kicker">HISTORICAL EXAMPLE</p><h2>893,479<br /><em>views.</em></h2><p>An audience snapshot from a Longsword Digital reel. The source image records 893,479 views and 350,239 accounts reached.</p></div><img src="/content/larp-views.jpg" alt="Longsword Digital audience snapshot showing 893,479 views" loading="eager" /></section>
      <section className="reels-library"><div><p className="reels-kicker">THE LIBRARY</p><h2>Keep the whole branch.</h2><p>Your cuts stay together in one workspace. Your monthly allowance is visible before you upload again.</p></div><div className="reels-library-sample">{!sessionLoaded && <div><span>YOUR ALLOWANCE</span><strong>Checking…</strong></div>}{sessionLoaded && allowance?.remaining !== undefined && <div><span>YOUR ALLOWANCE</span><strong>{allowance.remaining} <small>recordings remaining</small></strong></div>}{sessionLoaded && allowance?.remaining === undefined && <div><span>FREE START</span><strong>1 <small>recording per month</small></strong><p className="reels-library-note">Up to 5 clips from every recording. No card required.</p></div>}<div className="reels-library-foot"><span>Recent batch</span><span>{batch ? 'Last upload saved' : 'Nothing uploaded yet'}</span></div></div></section>
      <section className="reels-paid"><div><p className="reels-kicker">COMING SOON</p><h2>Distribution when you want it.</h2><p>Direct publishing and channel scheduling are on the way. Tell us where your finished cuts should go.</p></div><GrowzillaBot pose="left" className="reels-distribution-bot" alt="" /><button className="reels-secondary" type="button" onClick={async () => { try { await expressInterest('distribution'); setInterestSent(true); trackReelEvent('paid_interest', { feature: 'distribution' }); } catch { setError('Interest could not be saved. Try again.'); } }}>{interestSent ? 'INTEREST SAVED' : 'I’M INTERESTED'} <span>↗</span></button></section>
      <section className="reels-community"><div><p className="reels-kicker">THE HERD</p><h2>Build in public<br />with people shipping.</h2></div><GrowzillaBot pose="sitting" className="reels-community-bot" alt="" /><a className="reels-secondary" href="https://discord.gg/dFgyfdW8" target="_blank" rel="noreferrer" onClick={() => trackReelEvent('community_clicked')}>JOIN THE COMMUNITY <span>↗</span></a></section>
    </main>
    <footer className="reels-footer"><span>Growzill<span>a</span></span><span>Five clips. One recording. No card.</span><span>© {new Date().getFullYear()}</span></footer>
  </div>;
}

export default ReelsLanding;
