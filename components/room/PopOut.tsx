'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@/components/Icon';
import type { CallState } from '@/lib/call-client';
import { toast } from '@/lib/toast';
import { initial, remoteCam } from './Stage';
import { VideoView } from './VideoView';

/**
 * Chrome/Edge's Document Picture-in-Picture: a small always-on-top window that stays above every
 * app and every Space, including a movie playing full screen (QuickTime, VLC, a full-screen tab…).
 */
type DocumentPictureInPicture = {
  requestWindow(options?: { width?: number; height?: number }): Promise<Window>;
};
const pipApi = () =>
  typeof window === 'undefined' ? undefined : (window as unknown as { documentPictureInPicture?: DocumentPictureInPicture }).documentPictureInPicture;

/** The pop-out window shares this page's look: copy every stylesheet into it. */
function copyStyles(doc: Document) {
  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const style = doc.createElement('style');
      style.textContent = Array.from(sheet.cssRules, (r) => r.cssText).join('\n');
      doc.head.appendChild(style);
    } catch {
      // Cross-origin sheet: its rules can't be read, so link to it instead.
      if (!sheet.href) continue;
      const link = doc.createElement('link');
      link.rel = 'stylesheet';
      link.href = sheet.href;
      doc.head.appendChild(link);
    }
  }
}

/** Opens/closes the floating faces window. */
export function usePopOut() {
  const [win, setWin] = useState<Window | null>(null);
  const winRef = useRef<Window | null>(null);

  const close = useCallback(() => {
    const w = winRef.current;
    winRef.current = null;
    setWin(null);
    w?.close();
  }, []);

  /** Must be called from a click or key press (the browser requires a user gesture). */
  const open = useCallback(async () => {
    const api = pipApi();
    if (!api) {
      toast('Pop-out needs desktop Chrome or Edge (version 116 or newer).', 6000);
      return;
    }
    if (winRef.current) {
      winRef.current.focus();
      return;
    }
    try {
      const w = await api.requestWindow({ width: 300, height: 360 });
      copyStyles(w.document);
      w.document.title = 'Watch Together';
      w.document.body.classList.add('popout-body');
      // Fires when the person closes the window themselves.
      w.addEventListener(
        'pagehide',
        () => {
          if (winRef.current !== w) return;
          winRef.current = null;
          setWin(null);
        },
        { once: true },
      );
      winRef.current = w;
      setWin(w);
    } catch {
      toast('Could not open the pop-out window.');
    }
  }, []);

  const toggle = useCallback(() => (winRef.current ? close() : void open()), [open, close]);

  // Never leave the window floating after the page is gone.
  useEffect(() => close, [close]);

  return { win, open, close, toggle };
}

type Props = {
  win: Window;
  state: CallState;
  name: string;
  onMic: () => void;
  onCam: () => void;
  onClose: () => void;
};

/** Both faces, rendered into the pop-out window. Silent: the voice keeps playing from the main tab. */
export function PopOutFaces({ win, state, name, onMic, onCam, onClose }: Props) {
  const { peer, remoteMeta: m } = state;
  const { stream: camStream, visible: remoteCamVisible } = remoteCam(state);

  return createPortal(
    <div className="popout">
      <div className="popout-faces">
        <div className={`tile face remote${remoteCamVisible ? '' : ' cam-off'}`}>
          <VideoView stream={camStream} muted />
          <div className="avatar">
            <span>{initial(peer?.name)}</span>
          </div>
          <div className="name-tag">
            {peer && !m.micOn && <Icon name="micOff" size={12} strokeWidth={2} />}
            <span>{peer ? peer.name : 'Waiting'}</span>
          </div>
        </div>

        <div className={`tile face self${state.camOn ? '' : ' cam-off'}`}>
          <VideoView stream={state.localCam} version={state.localVersion} muted />
          <div className="avatar">
            <span>{initial(name)}</span>
          </div>
          <div className="name-tag">
            {!state.micOn && <Icon name="micOff" size={12} strokeWidth={2} />}
            <span>You</span>
          </div>
        </div>
      </div>

      <div className="popout-bar">
        <button className={`icon-btn sm${state.micOn ? '' : ' off'}`} onClick={onMic} title={state.micOn ? 'Mute' : 'Unmute'}>
          <Icon name={state.micOn ? 'mic' : 'micOff'} size={16} />
        </button>
        <button className={`icon-btn sm${state.camOn ? '' : ' off'}`} onClick={onCam} title={state.camOn ? 'Turn off camera' : 'Turn on camera'}>
          <Icon name={state.camOn ? 'video' : 'videoOff'} size={16} />
        </button>
        <button className="icon-btn sm" onClick={onClose} title="Close pop-out">
          <Icon name="x" size={16} />
        </button>
      </div>
    </div>,
    win.document.body,
  );
}
