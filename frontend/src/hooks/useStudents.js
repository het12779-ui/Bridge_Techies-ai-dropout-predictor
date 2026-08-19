import { useState, useEffect, useMemo } from 'react';
import { useAppState } from '@/context/AppStateContext';

export const useStudents = () => {
  const { students, loading, error, filters, setFilters, fetchStudents } = useAppState();

  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        !filters.search ||
        s.name.toLowerCase().includes(filters.search.toLowerCase()) ||
        s.rollNumber.toLowerCase().includes(filters.search.toLowerCase()) ||
        s.department.toLowerCase().includes(filters.search.toLowerCase());

      const matchDept = filters.department === 'all' || s.department === filters.department;
      const matchRisk = filters.riskTier === 'all' || s.riskTier === filters.riskTier;

      return matchSearch && matchDept && matchRisk;
    }).sort((a, b) => {
      if (filters.sortBy === 'dpScore') return (b.dpScore || 0) - (a.dpScore || 0);
      if (filters.sortBy === 'attendance') return (a.attendancePct || 0) - (b.attendancePct || 0);
      if (filters.sortBy === 'sgpa') return (a.latestSgpa || 0) - (b.latestSgpa || 0);
      return a.name.localeCompare(b.name);
    });
  }, [students, filters]);

  return {
    students: filteredStudents,
    rawStudents: students,
    loading,
    error,
    filters,
    setFilters,
    refetch: fetchStudents,
  };
};

export default useStudents;
