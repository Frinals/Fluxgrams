import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';

export function useCall() {
  const { user } = useAuth();
  const [callState, setCallState] = useState<'idle' | 'calling' | 'incoming' | 'active'>('idle');
  const [remotePeer, setRemotePeer] = useState<any>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const channelRef = useRef<any>(null);
  const remoteOfferRef = useRef<any>(null);

  useEffect(() => {
    if (!user) return;
    const channel = supabase.channel(`calls:${user.id}`);
    
    channel.on('broadcast', { event: 'incoming_call' }, async (payload) => {
      remoteOfferRef.current = payload.payload.sdp;
      const { data } = await supabase.from('profiles').select('*').eq('id', payload.payload.from).single();
      setRemotePeer(data || { id: payload.payload.from });
      setCallState('incoming');
    });

    channel.on('broadcast', { event: 'call_accepted' }, async (payload) => {
      setCallState('active');
      if (pcRef.current) await pcRef.current.setRemoteDescription(new RTCSessionDescription(payload.payload.sdp));
    });

    channel.on('broadcast', { event: 'ice_candidate' }, async (payload) => {
      if (pcRef.current) {
        try { await pcRef.current.addIceCandidate(new RTCIceCandidate(payload.payload.candidate)); } catch (e) {}
      }
    });

    channel.on('broadcast', { event: 'call_ended' }, () => { endCallLocal(); });

    channel.subscribe();
    channelRef.current = channel;
    return () => { supabase.removeChannel(channel); };
  }, [user]);

  const startCall = useCallback(async (peer: any) => {
    if (!user) return; // <-- ИСПРАВЛЕНИЕ ОШИБКИ
    setCallState('calling'); setRemotePeer(peer);
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    setLocalStream(stream);
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] });
    pcRef.current = pc;
    
    stream.getTracks().forEach(track => pc.addTrack(track, stream));
    pc.ontrack = (event) => { const audio = new Audio(); audio.srcObject = event.streams[0]; audio.play().catch(e => console.log('Audio error:', e)); };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        const peerChannel = supabase.channel(`calls:${peer.id}`);
        peerChannel.subscribe(s => s === 'SUBSCRIBED' && peerChannel.send({ type: 'broadcast', event: 'ice_candidate', payload: { candidate: event.candidate } }));
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    
    const peerChannel = supabase.channel(`calls:${peer.id}`);
    peerChannel.subscribe(s => s === 'SUBSCRIBED' && peerChannel.send({ type: 'broadcast', event: 'incoming_call', payload: { from: user.id, sdp: offer } }));
  }, [user]);

  const acceptCall = useCallback(async () => {
    if (!remotePeer || !remoteOfferRef.current) return;
    setCallState('active');
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    setLocalStream(stream);
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, { urls: 'stun:stun1.l.google.com:19302' }] });
    pcRef.current = pc;
    
    stream.getTracks().forEach(track => pc.addTrack(track, stream));
    pc.ontrack = (event) => { const audio = new Audio(); audio.srcObject = event.streams[0]; audio.play().catch(e => console.log('Audio error:', e)); };

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        const callerChannel = supabase.channel(`calls:${remotePeer.id}`);
        callerChannel.subscribe(s => s === 'SUBSCRIBED' && callerChannel.send({ type: 'broadcast', event: 'ice_candidate', payload: { candidate: event.candidate } }));
      }
    };

    await pc.setRemoteDescription(new RTCSessionDescription(remoteOfferRef.current));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    
    const callerChannel = supabase.channel(`calls:${remotePeer.id}`);
    callerChannel.subscribe(s => s === 'SUBSCRIBED' && callerChannel.send({ type: 'broadcast', event: 'call_accepted', payload: { sdp: answer } }));
  }, [remotePeer]);

  const endCallLocal = () => {
    pcRef.current?.close();
    localStream?.getTracks().forEach(t => t.stop());
    setCallState('idle'); setLocalStream(null); setRemotePeer(null); setIsMuted(false);
  };

  const endCall = useCallback(() => {
    if (remotePeer) {
      const peerChannel = supabase.channel(`calls:${remotePeer.id}`);
      peerChannel.subscribe(s => s === 'SUBSCRIBED' && peerChannel.send({ type: 'broadcast', event: 'call_ended' }));
    }
    endCallLocal();
  }, [remotePeer, localStream]);

  const toggleMute = useCallback(() => {
    localStream?.getAudioTracks().forEach(track => { track.enabled = !track.enabled; });
    setIsMuted(!isMuted);
  }, [localStream, isMuted]);

  return { callState, remotePeer, isMuted, startCall, acceptCall, endCall, toggleMute };
}
