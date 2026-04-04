import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { db, complaintsCollection } from '../lib/firebase';
import { addDoc, query, where, getDocs, Timestamp } from 'firebase/firestore';

export default function ComplaintsScreen() {
  const [complaints, setComplaints] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const { tenant } = useAuth();

  const fetchComplaints = async () => {
    if (!tenant?.id) return;
    
    try {
      // Remove orderBy to avoid needing index
      const q = query(
        complaintsCollection,
        where('tenantId', '==', tenant.id)
      );
      const snapshot = await getDocs(q);
      let complaintsList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // Sort manually on client side (newest first)
      complaintsList.sort((a, b) => {
        const dateA = a.createdAt?.toDate ? a.createdAt.toDate() : new Date(a.createdAt);
        const dateB = b.createdAt?.toDate ? b.createdAt.toDate() : new Date(b.createdAt);
        return dateB - dateA;
      });
      setComplaints(complaintsList);
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [tenant]);

  const submitComplaint = async () => {
    if (!message.trim()) {
      Alert.alert('Error', 'Please enter your complaint message');
      return;
    }

    if (message.length > 500) {
      Alert.alert('Error', 'Complaint message cannot exceed 500 characters');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(complaintsCollection, {
        tenantId: tenant.id,
        tenantName: tenant.name,
        roomCode: tenant.roomCode,
        message: message.trim(),
        status: 'open',
        createdAt: Timestamp.now(),
        userId: tenant.userId || '',
        propertyId: tenant.propertyId,
      });
      setMessage('');
      Alert.alert('Success', 'Your complaint has been submitted');
      fetchComplaints(); // Refresh the list
    } catch (error) {
      console.error('Error submitting complaint:', error);
      Alert.alert('Error', 'Failed to submit complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchComplaints();
  };

  const getStatusBadge = (status) => {
    if (status === 'open') {
      return <Text style={[styles.statusBadge, styles.statusOpen]}>🟡 Open</Text>;
    } else {
      return <Text style={[styles.statusBadge, styles.statusResolved]}>🟢 Resolved</Text>;
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown date';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString('en-KE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const renderComplaint = ({ item }) => (
    <View style={styles.complaintCard}>
      <View style={styles.complaintHeader}>
        {getStatusBadge(item.status)}
        <Text style={styles.complaintDate}>{formatDate(item.createdAt)}</Text>
      </View>
      <Text style={styles.complaintMessage}>{item.message}</Text>
      {item.status === 'resolved' && item.resolvedAt && (
        <Text style={styles.resolvedText}>
          Resolved on: {formatDate(item.resolvedAt)}
        </Text>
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
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Complaints</Text>
        
        <View style={styles.submitSection}>
          <Text style={styles.sectionTitle}>Submit New Complaint</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Describe your issue here..."
            multiline
            numberOfLines={4}
            value={message}
            onChangeText={setMessage}
            maxLength={500}
          />
          <View style={styles.charCounter}>
            <Text style={styles.charCountText}>{message.length}/500</Text>
          </View>
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={submitComplaint}
            disabled={submitting}
          >
            {submitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Complaint</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.complaintsSection}>
          <Text style={styles.sectionTitle}>My Complaints</Text>
          {complaints.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No complaints submitted yet</Text>
            </View>
          ) : (
            <FlatList
              data={complaints}
              renderItem={renderComplaint}
              keyExtractor={item => item.id}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
              contentContainerStyle={styles.listContent}
            />
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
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
  submitSection: {
    backgroundColor: '#fff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  complaintsSection: {
    flex: 1,
    marginHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    textAlignVertical: 'top',
    minHeight: 100,
    backgroundColor: '#f9f9f9',
  },
  charCounter: {
    alignItems: 'flex-end',
    marginTop: 4,
  },
  charCountText: {
    fontSize: 12,
    color: '#7f8c8d',
  },
  submitButton: {
    backgroundColor: '#27ae60',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  submitButtonDisabled: {
    backgroundColor: '#95a5a6',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    paddingBottom: 20,
  },
  complaintCard: {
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
  complaintHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusBadge: {
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    overflow: 'hidden',
  },
  statusOpen: {
    backgroundColor: '#fff3e0',
    color: '#f39c12',
  },
  statusResolved: {
    backgroundColor: '#e8f8f5',
    color: '#27ae60',
  },
  complaintDate: {
    fontSize: 12,
    color: '#95a5a6',
  },
  complaintMessage: {
    fontSize: 16,
    color: '#2c3e50',
    lineHeight: 22,
  },
  resolvedText: {
    fontSize: 12,
    color: '#27ae60',
    marginTop: 8,
    fontStyle: 'italic',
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
    paddingTop: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#7f8c8d',
  },
});
