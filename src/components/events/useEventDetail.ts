import { useAuth } from '@clerk/expo';
import { useEffect, useState } from 'react';
import { getEventById, joinEvent } from '@/services/api/eventService';
import type { Event } from '@/types/event.types';

export function useEventDetail(id: string) {
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const { getToken } = useAuth();
  const isAlreadyJoined = event?.isParticipant ?? false;

  useEffect(() => {
    async function fetchEvent() {
      const token = await getToken();
      const data = await getEventById(id, token);
      setEvent(data);
      setIsLoading(false);
    }
    fetchEvent();
  }, [id, getToken]);

  async function join() {
    const token = await getToken();
    if (!token) return;
    setIsJoining(true);
    await joinEvent(id, token);
    setEvent((prev) =>
      prev ? { ...prev, isParticipant: true, participantsCount: prev.participantsCount + 1 } : prev,
    );
    setIsJoining(false);
  }

  return { event, isLoading, join, isJoining, isAlreadyJoined };
}
