import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db, paymentsCollection } from '../lib/firebase';
import { query, where, getDocs } from 'firebase/firestore';

export default function HistoryScreen() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { tenant } = useAuth();

  const fetchPayments = async () => {
    if (!tenant?.id) return;
    
    try {
      // Remove orderBy to avoid needing index
      const q = query(
        paymentsCollection,
        where('tenantId', '==', tenant.id)
      );
      const snapshot = await getDocs(q);
      let paymentsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort manually on client side (newest first)
      paymentsList.sort((a, b) => {
        const dateA = a.date?.toDate ? a.date.toDate() : new Date(a.date);
        const dateB = b.date?.toDate ? b.date.toDate() : new Date(b.date);
        return dateB - dateA;
      });
      setPayments(paymentsList);
    } catch (error) {
      console.error('Error fetching payments:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [tenant]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchPayments();
  };

  const getSourceIcon = (source) => {
    switch(source) {
      case 'mpesa': return '📱 M-Pesa';
      case 'manual': return '✍️ Manual';
      case 'whatsapp': return '💬 WhatsApp';
      default: return '💰 Other';
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown date';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderPayment = ({ item }) => (
    <View style={styles.paymentCard}>
      <View style={styles.paymentHeader}>
        <Text style={styles.amount}>KES {item.amount?.toLocaleString()}</Text>
        <Text style={styles.source}>{getSourceIcon(item.source)}</Text>
      </View>
      <Text style={styles.date}>{formatDate(item.date)}</Text>
      {item.transactionCode && (
        <Text style={styles.transactionCode}>Code: {item.transactionCode}</Text>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#27ae60" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Payment History</Text>
      {payments.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No payment records found</Text>
        </View>
      ) : (
        <FlatList
          data={payments}
          renderItem={renderPayment}
          keyExtractor={item => item.id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#27ae60',
    padding: 20,
    paddingBottom: 10,
  },
  listContent: {
    padding: 16,
  },
  paymentCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#27ae60',
  },
  source: {
    fontSize: 14,
    color: '#7f8c8d',
  },
  date: {
    fontSize: 14,
    color: '#2c3e50',
    marginBottom: 4,
  },
  transactionCode: {
    fontSize: 12,
    color: '#95a5a6',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
  },
});
