import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { attendanceService } from '../services/api';
import { useAuth } from './AuthContext';
import confetti from 'canvas-confetti';

const AttendanceContext = createContext(null);

export const AttendanceProvider = ({ children }) => {
  const { isAuthenticated, updateUser } = useAuth();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [currentStatus, setCurrentStatus] = useState('absent');
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const fetchTodayStatus = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await attendanceService.getTodayStatus();
      if (res.data.success) {
        setIsCheckedIn(res.data.isCheckedIn);
        setCurrentStatus(res.data.currentStatus);
        setTodayAttendance(res.data.attendance);

        if (res.data.isCheckedIn && res.data.attendance?.checkInTime) {
          const checkInDate = new Date(res.data.attendance.checkInTime).getTime();
          const now = Date.now();
          setElapsedSeconds(Math.max(0, Math.floor((now - checkInDate) / 1000)));
        } else {
          setElapsedSeconds(0);
        }
      }
    } catch (error) {
      console.error('Failed to fetch today attendance status:', error);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchTodayStatus();
  }, [fetchTodayStatus]);

  // Elapsed timer interval while checked in
  useEffect(() => {
    let timer;
    if (isCheckedIn) {
      timer = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isCheckedIn]);

  const handleCheckIn = async () => {
    setLoading(true);
    try {
      const res = await attendanceService.checkIn();
      if (res.data.success) {
        setIsCheckedIn(true);
        setCurrentStatus('present');
        setTodayAttendance(res.data.attendance);
        setElapsedSeconds(0);
        updateUser({ currentStatus: 'present' });

        // Trigger confetti glow celebration
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.85, x: 0.15 },
          colors: ['#00f0ff', '#10b981', '#a855f7'],
        });

        return res.data;
      }
    } catch (error) {
      console.error('Check in error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    try {
      const res = await attendanceService.checkOut();
      if (res.data.success) {
        setIsCheckedIn(false);
        setCurrentStatus('absent');
        setTodayAttendance(res.data.attendance);
        updateUser({ currentStatus: 'absent' });
        return res.data;
      }
    } catch (error) {
      console.error('Check out error:', error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return (
    <AttendanceContext.Provider
      value={{
        isCheckedIn,
        currentStatus,
        todayAttendance,
        loading,
        elapsedSeconds,
        checkIn: handleCheckIn,
        checkOut: handleCheckOut,
        fetchTodayStatus,
      }}
    >
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (!context) {
    throw new Error('useAttendance must be used within an AttendanceProvider');
  }
  return context;
};
