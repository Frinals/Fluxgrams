import { useState, useRef, useCallback, useEffect } from 'react';
import Peer from 'simple-peer';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export type CallState = 'idle' | 'calling' | 'incoming' | 'active';

export function useCall() {
  const { user } = useAuth();
  const [callState, setCallState] = useState<CallState>('idle');
  const [remotePeer, setRemotePeer] = useState<any>(null);
  const [isMuted, setIsMuted] = useState(false);
  
  const peerRef = useRef<Peer.Instance | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);
  const callIdRef = useRef<string | null>(null);
  const channelRef = useRef<any>(null);
  const incomingOfferRef = useRef<any>(null);

  // Создаем невидимый тег <audio> для звука собеседника
  useEffect(() => {
    const audio = new Audio();
    audio.autoplay = true;
    remoteAudioRef.current = audio;
    return () => { audio.pause(); audio.srcObject = null; };
  }, []);

  // Очистка всех ресурсов (микрофон, соединение, каналы)
  const cleanup = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
    }
    if (peerRef.current) {
      peerRef.current.removeAllListeners();
      peerRef.current.destroy();
      peerRef.current = null;
    }
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = null;
    }
    setCallState('idle');
    setRemotePeer(null);
    setIsMuted(false);
    callIdRef.current = null;
    incomingOfferRef.current = null;
  }, []);

  // Получение микрофона (высокое качество)
  const getMedia = async () => {
    if (localStreamRef.current) return localStreamRef.current;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, sampleRate: 48000 },
      video: false
    });
    localStreamRef.current = stream;
    return stream;
  };

  // 📞 ИСХОДЯЩИЙ ЗВОНОК
  const startCall = useCallback(async (peer: any) => {
    if (!user || callState !== 'idle') return;
    
    const newCallId = `${user.id}_${peer.id}_${Date.now()}`;
    callIdRef.current = newCallId;
    setRemotePeer(peer);
    setCallState('calling');

    try {
      const stream = await getMedia();
      const p = new Peer({ initiator: true, trickle: true, stream });
      peerRef.current = p;

      p.on('signal', (data) => {
        supabase.from('call_signals').insert({
          call_id: newCallId, sender_id: user.id, receiver_id: peer.id, type: 'offer', payload: data
        }).then();
      });

      p.on('stream', (remoteStream) => {
        if (remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream;
        setCallState('active');
      });

      p.on('error', () => cleanup());
      p.on('close', () => cleanup());

      // Слушаем ответные сигналы (answer/ice/end)
      subscribeToSignals(newCallId, peer.id, p);
    } catch (err) {
      console.error('Ошибка звонка:', err);
      cleanup();
    }
  }, [user, callState, cleanup]);

  // 📥 ВХОДЯЩИЙ ЗВОНОК (Принятие)
  const acceptCall = useCallback(async () => {
    if (!user || !remotePeer || !incomingOfferRef.current) return;
    setCallState('calling');

    try {
      const stream = await getMedia();
      const p = new Peer({ initiator: false, trickle: true, stream });
      peerRef.current = p;

      // Применяем offer от звонящего
      p.signal(incomingOfferRef.current);

      p.on('signal', (data) => {
        supabase.from('call_signals').insert({
          call_id: callIdRef.current, sender_id: user.id, receiver_id: remotePeer.id, type: 'answer', payload: data
        }).then();
      });

      p.on('stream', (remoteStream) => {
        if (remoteAudioRef.current) remoteAudioRef.current.srcObject = remoteStream;
        setCallState('active');
      });

      p.on('error', () => cleanup());
      p.on('close', () => cleanup());

      subscribeToSignals(callIdRef.current!, remotePeer.id, p);
    } catch (err) {
      console.error('Ошибка приема:', err);
      cleanup();
    }
  }, [user, remotePeer, cleanup]);

  // Подписка на Realtime-сигналы для конкретного звонка
  const subscribeToSignals = (callId: string, peerId: string, peerInstance: Peer.Instance) => {
    const ch = supabase.channel(`call_${callId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'call_signals', filter: `call_id=eq.${callId}` }, (payload) => {
        const sig = payload.new;
        if (sig.sender_id === user?.id) return; // Игнорируем свои же сигналы
        
        if (sig.type === 'end') { cleanup(); }
        else { peerInstance.signal(sig.payload); }
      }).subscribe();
    channelRef.current = ch;
  };

  // ❌ СБРОС ЗВОНКА
  const endCall = useCallback(async () => {
    if (user && remotePeer && callIdRef.current) {
      // Отправляем сигнал, чтобы у собеседника тоже сбросилось
      await supabase.from('call_signals').insert({
        call_id: callIdRef.current, sender_id: user.id, receiver_id: remotePeer.id, type: 'end'
      });
    }
    cleanup();
  }, [user, remotePeer, cleanup]);

  // 🔇 ВЫКЛЮЧЕНИЕ МИКРОФОНА
  const toggleMute = useCallback(() => {
    if (!localStreamRef.current) return;
    const nextMute = !isMuted;
    localStreamRef.current.getAudioTracks().forEach(t => { t.enabled = !nextMute; });
    setIsMuted(nextMute);
  }, [isMuted]);

  // Глобальный слушатель входящих звонков (когда мы в 'idle')
  useEffect(() => {
    if (!user) return;
    const ch = supabase.channel('global_incoming_calls')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'call_signals', filter: `receiver_id=eq.${user.id}` }, async (payload) => {
        const sig = payload.new;
        if (sig.type === 'offer' && callState === 'idle') {
          const { data: profile } = await supabase.from('profiles').select('*').eq('id', sig.sender_id).single();
          if (profile) {
            callIdRef.current = sig.call_id;
            incomingOfferRef.current = sig.payload;
            setRemotePeer(profile);
            setCallState('incoming');
          }
        }
      }).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, callState]);

  return { callState, remotePeer, isMuted, startCall, acceptCall, endCall, toggleMute };
}
 
