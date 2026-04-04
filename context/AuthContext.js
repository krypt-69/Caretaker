import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { tenantsCollection } from '../lib/firebase';
import { query, where, getDocs } from 'firebase/firestore';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [tenant, setTenant] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredTenant();
  }, []);

  const loadStoredTenant = async () => {
    try {
      const stored = await AsyncStorage.getItem('tenantData');
      if (stored) setTenant(JSON.parse(stored));
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (phone, roomCode) => {
    try {
      console.log('=== LOGIN ATTEMPT ===');
      console.log('Phone:', phone);
      console.log('RoomCode:', roomCode);
      
      const q = query(
        tenantsCollection,
        where('phone', '==', phone),
        where('roomCode', '==', roomCode),
        where('status', '==', 'active')
      );
      
      console.log('Query created, fetching...');
      const snapshot = await getDocs(q);
      console.log('Snapshot size:', snapshot.size);
      console.log('Is empty?', snapshot.empty);
      
      if (!snapshot.empty) {
        snapshot.forEach(doc => {
          console.log('Document ID:', doc.id);
          console.log('Document data:', doc.data());
        });
        
        const docRef = snapshot.docs[0];
        const data = docRef.data();
        const tenantData = {
          id: docRef.id,
          name: data.name,
          phone: data.phone,
          room: data.room,
          roomCode: data.roomCode,
          monthlyRent: data.monthlyRent,
          balance: data.balance || 0,
          propertyId: data.propertyId,
          userId: data.userId,
        };
        console.log('Tenant data created:', tenantData);
        setTenant(tenantData);
        await AsyncStorage.setItem('tenantData', JSON.stringify(tenantData));
        return true;
      }
      
      console.log('No tenant found matching criteria');
      return false;
    } catch (error) {
      console.error('Login error details:', error);
      throw error;
    }
  };

  const logout = async () => {
    setTenant(null);
    await AsyncStorage.removeItem('tenantData');
  };

  return (
    <AuthContext.Provider value={{ tenant, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
