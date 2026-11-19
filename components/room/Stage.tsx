'use client';

import { useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from 'react';
import { CopyButton } from '@/components/CopyButton';
import { Icon } from '@/components/Icon';
import type { CallState } from '@/lib/call-client';
import type { FloatPositions, Layout } from './prefs';
import { VideoView } from './VideoView';

type Props = {
  state: CallState;
  name: string;
  layout: Layout;
  /** Movie only: hide both faces. */
  facesHidden: boolean;
  floatPos: FloatPositions;
  setFloatPos: (update: (prev: FloatPositions) => FloatPositions) => void;
  movieVolume: number;
  voiceVolume: number;
  onBlocked: () => void;
  inviteLink: string;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const initial = (name?: string | null) => (name || '?').trim().charAt(0).toUpperCase() || '?';

/** The other person's camera stream, and whether its picture is actually on. */
export function remoteCam({ peer, remoteMeta: m, remoteStreams }: CallState) {
  let stream: MediaStream | null = null;
  if (peer) {
    stream = m.camera ? (remoteStreams[m.camera] ?? null) : (Object.values(remoteStreams).find((s) => s.id !== m.screen) ?? null);
  }
  return { stream, visible: !!stream && m.camOn && stream.getVideoTracks().length > 0 };
}

export function Stage({ state, name, layout, facesHidden, floatPos, setFloatPos, movieVolume, voiceVolume, onBlocked, inviteLink }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const { peer, remoteMeta: m, remoteStreams, localScreen } = state;
  const peerName = peer?.name || 'Them';

  const remoteSharing = !!(peer && m.screen);
  const hasScreen = remoteSharing || !!localScreen;
  // Their screen if they're sharing, otherwise a local preview of yours.
  const screenStream = remoteSharing ? (remoteStreams[m.screen!] ?? null) : localScreen;

  const { stream: camStream, visible: remoteCamVisible } = remoteCam(state);

  // In Cinema the faces float over the movie; in Faces the movie floats over the faces.
  const floating: 'faces' | 'screen' | null =
    !hasScreen || facesHidden ? null : layout === 'cinema' ? 'faces' : layout === 'faces' ? 'screen' : null;
  const pos = floating ? floatPos[layout] : undefined;
  const floatStyle: CSSProperties | undefined = pos
    ? { left: `${pos.left}%`, top: `${pos.top}%`, width: `${pos.width}%`, right: 'auto', bottom: 'auto' }
    : undefined;

  const startDrag = (which: 'faces' | 'screen') => (e: ReactPointerEvent<HTMLDivElement>) => {
    if (floating !== which || e.button !== 0) return;
    e.preventDefault();
    const el = e.currentTarget;
    const resizing = (e.target as HTMLElement).classList.contains('resize-grip');
    const s = stageRef.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const aspect = r.height / r.width;
    const left0 = r.left - s.left;
    const top0 = r.top - s.top;
    const { clientX: startX, clientY: startY, pointerId } = e;
    el.setPointerCapture(pointerId);
    el.classList.add('dragging');

    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      let next;
      if (resizing) {
        const maxW = Math.min(s.width - left0, (s.height - top0) / aspect);
        const w = clamp(r.width + dx, 140, maxW);
        next = { left: (left0 / s.width) * 100, top: (top0 / s.height) * 100, width: (w / s.width) * 100 };
      } else {
        const left = clamp(left0 + dx, 0, s.width - r.width);
        const top = clamp(top0 + dy, 0, s.height - r.height);
        next = { left: (left / s.width) * 100, top: (top / s.height) * 100, width: (r.width / s.width) * 100 };
      }
      setFloatPos((prev) => ({ ...prev, [layout]: next }));
    };
    const up = () => {
      el.classList.remove('dragging');
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  };

  // Double-click puts the floating element back in its default corner.
  const resetFloat = (which: 'faces' | 'screen') => () => {
    if (floating !== which) return;
    setFloatPos((prev) => {
      const next = { ...prev };
      delete next[layout];
      return next;
    });
  };

  const stageClass = ['stage', `layout-${layout}`, hasScreen ? 'has-screen' : 'no-screen', hasScreen && facesHidden && 'faces-hidden']
    .filter(Boolean)
    .join(' ');

  return (
    <div ref={stageRef} className={stageClass}>
      <div
        className="tile screen"
        style={floating === 'screen' ? floatStyle : undefined}
        onPointerDown={startDrag('screen')}
        onDoubleClick={resetFloat('screen')}
      >
        <VideoView stream={screenStream} muted={!remoteSharing} volume={movieVolume} onBlocked={onBlocked} />
        {hasScreen && !screenStream && <div className="screen-empty">Connecting to the shared screen…</div>}
      </div>

      <div
        className="faces"
        style={floating === 'faces' ? floatStyle : undefined}
        onPointerDown={startDrag('faces')}
        onDoubleClick={resetFloat('faces')}
      >
        <div className={`tile face remote${remoteCamVisible ? '' : ' cam-off'}${peer ? '' : ' empty'}`}>
          <VideoView stream={camStream} volume={voiceVolume} onBlocked={onBlocked} />
          <div className="avatar">
            <span>{initial(peer?.name)}</span>
          </div>
          {!peer && (
            <div className="waiting">
              <div className="spinner" />
              <p>Waiting for the other person to join</p>
              <span onPointerDown={(e) => e.stopPropagation()}>
                <CopyButton text={inviteLink} className="btn btn-sm" copiedContent={<><Icon name="check" size={14} /> Link copied</>}>
                  <Icon name="copy" size={14} /> Copy invite link
                </CopyButton>
              </span>
            </div>
          )}
          <div className="name-tag">
            {peer && !m.micOn && <Icon name="micOff" size={12} strokeWidth={2} />}
            <span>{peer ? peerName : 'Waiting'}</span>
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
        <div className="resize-grip" title="Drag to resize" />
      </div>

      <div className="reactions-layer">
        {state.reactions.map((r) => (
          <span key={r.id} className="reaction" style={{ left: `${r.left}%`, ['--drift' as string]: `${r.drift}px` }}>
            {r.emoji}
          </span>
        ))}
      </div>
    </div>
  );
}
