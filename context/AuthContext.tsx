import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db, tenantsCollection } from '../lib/firebase';
import { query, where, getDocs } from 'firebase/firestore';

export type TenantData = {
  id: string;
  name: string;
  phone: string;
  room: string;
  roomCode: string;
  monthlyRent: number;
  balance: number;
  propertyId: string;
  userId: string;
  status: string;
};

type AuthContextType = {
  tenant: TenantData | null;
  isLoading: boolean;
  login: (phone: string, room: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check for stored tenant data on app start
  useEffect(() => {
    loadStoredTenant();
  }, []);

  const loadStoredTenant = async () => {
    try {
      const storedTenant = await AsyncStorage.getItem('tenantData');
      if (storedTenant) {
        setTenant(JSON.parse(storedTenant));
      }
    } catch (error) {
      console.error('Error loading stored tenant:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (phone: string, room: string): Promise<{ success: boolean; error?: string }> => {
    try {
      // Query tenants collection
      const q = query(
        tenantsCollection,
        where('phone', '==', phone),
        where('room', '==', room.toUpperCase()),
        where('status', '==', 'active')
      );
      
      const snapshot = await getDocs(q);
      
      if (!snapshot.empty) {
        const docRef = snapshot.docs[0];
        const tenantData = docRef.data();
        const tenantId = docRef.id;
        
        const tenantInfo: TenantData = {
          id: tenantId,
          name: tenantData.name,
          phone: tenantData.phone,
          room: tenantData.room,
          roomCode: tenantData.roomCode,
          monthlyRent: tenantData.monthlyRent,
          balance: tenantData.balance || 0,
          propertyId: tenantData.propertyId,
          userId: tenantData.userId,
          status: tenantData.status,
        };
        
        setTenant(tenantInfo);
        await AsyncStorage.setItem('tenantData', JSON.stringify(tenantInfo));
        return { success: true };
      } else {
        return { success: false, error: 'No active tenant found with these details' };
      }
    } catch (error: any) {
      console.error('Login error:', error);
      return { success: false, error: 'Network error, please try again' };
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