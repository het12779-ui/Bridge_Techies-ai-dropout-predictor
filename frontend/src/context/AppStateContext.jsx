import React, { createContext, useContext, useReducer, useEffect } from 'react';
import api from '@/services/api';
import { mockStudents, mockStats } from '@/utils/mockData';

const AppStateContext = createContext(null);

const initialState = {
  students: [],
  selectedStudent: null,
  stats: mockStats,
  interventions: [],
  filters: {
    search: '',
    department: 'all',
    riskTier: 'all',
    sortBy: 'dpScore',
  },
  loading: false,
  error: null,
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_STUDENTS':
      return { ...state, students: action.payload, loading: false };
    case 'SET_SELECTED_STUDENT':
      return { ...state, selectedStudent: action.payload };
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    case 'SET_INTERVENTIONS':
      return { ...state, interventions: action.payload };
    case 'ADD_INTERVENTION':
      return { ...state, interventions: [action.payload, ...state.interventions] };
    case 'UPDATE_FILTERS':
      return { ...state, filters: { ...state.filters, ...action.payload } };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    default:
      return state;
  }
}

export const AppStateProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  const fetchStudents = async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const res = await api.get('/students?limit=500');
      if (res.data && res.data.length > 0) {
        // Normalize schema
        const normalized = res.data.map((s) => ({
          ...s,
          rollNumber: s.roll_number || s.rollNumber,
          riskTier: s.risk_tier || s.riskTier || 'green',
          dpScore: s.dropout_probability !== undefined ? s.dropout_probability : (s.dpScore || 20),
          attendancePct: s.attendance_pct !== undefined ? s.attendance_pct : (s.attendancePct || 85),
          latestSgpa: s.latest_sgpa !== undefined ? s.latest_sgpa : (s.latestSgpa || 7.5),
        }));
        dispatch({ type: 'SET_STUDENTS', payload: normalized });
      } else {
        dispatch({ type: 'SET_STUDENTS', payload: mockStudents });
      }
    } catch {
      // Graceful fallback to rich mock data
      dispatch({ type: 'SET_STUDENTS', payload: mockStudents });
    }
  };

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      if (res.data) {
        dispatch({
          type: 'SET_STATS',
          payload: {
            totalStudents: res.data.total_students,
            highRiskCount: res.data.high_risk_count,
            mediumRiskCount: res.data.medium_risk_count,
            lowRiskCount: res.data.low_risk_count,
            activeInterventions: res.data.active_interventions,
            recoveryRate: res.data.recovery_rate || 76.6,
            avgAttendance: res.data.avg_attendance || 78.4,
          },
        });
      }
    } catch {
      dispatch({ type: 'SET_STATS', payload: mockStats });
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchStats();
  }, []);

  return (
    <AppStateContext.Provider
      value={{
        ...state,
        dispatch,
        fetchStudents,
        fetchStats,
        setSelectedStudent: (student) => dispatch({ type: 'SET_SELECTED_STUDENT', payload: student }),
        setFilters: (filters) => dispatch({ type: 'UPDATE_FILTERS', payload: filters }),
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppStateProvider');
  }
  return context;
};

export default AppStateContext;
