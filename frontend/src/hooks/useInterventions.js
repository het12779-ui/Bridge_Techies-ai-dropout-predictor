import { useState, useEffect } from 'react';
import api from '@/services/api';
import { useAppState } from '@/context/AppStateContext';

export const useInterventions = () => {
  const { interventions, dispatch } = useAppState();
  const [loading, setLoading] = useState(false);

  const fetchInterventions = async () => {
    setLoading(true);
    try {
      const res = await api.get('/interventions/active');
      if (res.data) {
        dispatch({ type: 'SET_INTERVENTIONS', payload: res.data });
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  const createIntervention = async (interventionData) => {
    try {
      const res = await api.post('/interventions', interventionData);
      dispatch({ type: 'ADD_INTERVENTION', payload: res.data });
      return res.data;
    } catch {
      // Offline fallback
      const mockNew = {
        id: `int-${Date.now()}`,
        ...interventionData,
        created_at: new Date().toISOString(),
        status: 'pending',
      };
      dispatch({ type: 'ADD_INTERVENTION', payload: mockNew });
      return mockNew;
    }
  };

  useEffect(() => {
    fetchInterventions();
  }, []);

  return { interventions, loading, fetchInterventions, createIntervention };
};

export default useInterventions;
