import { useState } from 'react';
import api from '@/services/api';

export const usePredictions = () => {
  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState(null);

  const getPrediction = async (studentId) => {
    setLoading(true);
    try {
      const res = await api.post(`/predict/${studentId}`);
      setPrediction(res.data);
      return res.data;
    } catch {
      // Fallback
      return null;
    } finally {
      setLoading(false);
    }
  };

  return { getPrediction, prediction, loading };
};

export default usePredictions;
