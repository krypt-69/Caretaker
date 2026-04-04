import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

export default function DashboardScreen({ navigation }) {
  const { tenant, logout } = useAuth();
  const [balance, setBalance] = useState(tenant?.balance || 0);
  const [loading, setLoading] = useState(true);

  // Real-time balance listener
  useEffect(() => {
    if (!tenant?.id) return;

    setLoading(true);
    // Listen for real-time updates to tenant's balance
    const unsubscribe = onSnapshot(doc(db, 'tenants', tenant.id), (docSnapshot) => {
      if (docSnapshot.exists()) {
        const updatedData = docSnapshot.data();
        setBalance(updatedData.balance || 0);
      }
      setLoading(false);
    }, (error) => {
      console.error('Error listening to balance updates:', error);
      setLoading(false);
    });

    // Cleanup listener on component unmount
    return () => unsubscribe();
  }, [tenant?.id]);

  const handleLogout = async () => {
    await logout();
    navigation.replace('Login');
  };

  // Calculate next due date (1st of next month)
  const getNextDueDate = () => {
    const today = new Date();
    let nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    
    // If today is after the 1st, show next month's 1st
    if (today.getDate() > 1) {
      nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
    }
    
    return nextMonth.toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Check if payment is overdue
  const isOverdue = () => {
    if (balance <= 0) return false;
    const today = new Date();
    const dueDate = new Date(today.getFullYear(), today.getMonth(), 1);
    return today > dueDate;
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      
      <View style={styles.welcomeCard}>
        <Text style={styles.welcome}>Welcome, {tenant?.name}!</Text>
        <Text style={styles.room}>Room: {tenant?.roomCode}</Text>
      </View>

      <View style={styles.balanceCard}>
        {loading ? (
          <ActivityIndicator size="large" color="#27ae60" />
        ) : (
          <>
            <Text style={styles.balanceLabel}>Current Balance</Text>
            <Text style={[styles.balanceAmount, balance === 0 ? styles.balancePaid : styles.balanceDue]}>
              KES {balance?.toLocaleString()}
            </Text>
            {balance === 0 ? (
              <Text style={styles.paidText}>✅ Fully Paid!</Text>
            ) : (
              <Text style={styles.dueText}>⚠️ Amount Due</Text>
            )}
            {isOverdue() && balance > 0 && (
              <Text style={styles.overdueText}>❗ OVERDUE - Please pay immediately</Text>
            )}
          </>
        )}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoLabel}>Monthly Rent</Text>
        <Text style={styles.infoValue}>KES {tenant?.monthlyRent?.toLocaleString()}</Text>
        
        <Text style={styles.infoLabel}>Next Due Date</Text>
        <Text style={styles.infoValue}>{getNextDueDate()}</Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#27ae60',
    marginBottom: 20,
  },
  welcomeCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  welcome: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  room: {
    fontSize: 16,
    color: '#7f8c8d',
  },
  balanceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#7f8c8d',
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  balancePaid: {
    color: '#27ae60',
  },
  balanceDue: {
    color: '#e74c3c',
  },
  paidText: {
    fontSize: 16,
    color: '#27ae60',
    fontWeight: '600',
  },
  dueText: {
    fontSize: 16,
    color: '#e74c3c',
    fontWeight: '600',
  },
  overdueText: {
    fontSize: 14,
    color: '#fff',
    backgroundColor: '#e74c3c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginTop: 8,
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoLabel: {
    fontSize: 14,
    color: '#7f8c8d',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  logoutButton: {
    backgroundColor: '#e74c3c',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 'auto',
  },
  logoutText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
