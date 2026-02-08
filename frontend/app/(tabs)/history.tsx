import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function History() {
  const [loans, setLoans] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadLoans();
  }, []);

  const loadLoans = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        const response = await fetch(
          `${EXPO_PUBLIC_BACKEND_URL}/api/loans/user/${user._id}`
        );
        const data = await response.json();
        if (data.success) {
          setLoans(data.loans);
        }
      }
    } catch (error) {
      console.error('Error loading loans:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLoans();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#f59e0b';
      case 'approved':
        return '#3b82f6';
      case 'disbursed':
        return '#10b981';
      case 'repaid':
        return '#6b7280';
      case 'rejected':
        return '#ef4444';
      case 'overdue':
        return '#dc2626';
      default:
        return '#9ca3af';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return 'time';
      case 'approved':
        return 'checkmark-circle';
      case 'disbursed':
        return 'cash';
      case 'repaid':
        return 'checkmark-done-circle';
      case 'rejected':
        return 'close-circle';
      case 'overdue':
        return 'alert-circle';
      default:
        return 'ellipse';
    }
  };

  const getStatusText = (status: string) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Loan History</Text>
        <Text style={styles.headerSubtitle}>{loans.length} total applications</Text>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {loans.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color="#d1d5db" />
            <Text style={styles.emptyTitle}>No Loan History</Text>
            <Text style={styles.emptyText}>
              You haven't applied for any loans yet
            </Text>
          </View>
        ) : (
          loans.map((loan) => (
            <View key={loan._id} style={styles.loanCard}>
              <View style={styles.loanHeader}>
                <View style={styles.loanHeaderLeft}>
                  <View
                    style={[
                      styles.statusIcon,
                      { backgroundColor: getStatusColor(loan.status) + '20' },
                    ]}
                  >
                    <Ionicons
                      name={getStatusIcon(loan.status) as any}
                      size={24}
                      color={getStatusColor(loan.status)}
                    />
                  </View>
                  <View style={styles.loanHeaderText}>
                    <Text style={styles.loanAmount}>
                      ₹{loan.amount.toLocaleString('en-IN')}
                    </Text>
                    <Text style={styles.loanDate}>
                      {new Date(loan.applied_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </Text>
                  </View>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(loan.status) },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {getStatusText(loan.status)}
                  </Text>
                </View>
              </View>

              <View style={styles.loanDetails}>
                <View style={styles.detailItem}>
                  <Ionicons name="calendar-outline" size={16} color="#6b7280" />
                  <Text style={styles.detailText}>{loan.tenure} days</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="trending-up-outline" size={16} color="#6b7280" />
                  <Text style={styles.detailText}>
                    {loan.interest_rate}% interest
                  </Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="calculator-outline" size={16} color="#6b7280" />
                  <Text style={styles.detailText}>
                    ₹{loan.total_amount.toFixed(2)} total
                  </Text>
                </View>
              </View>

              {loan.due_date && loan.status === 'disbursed' && (
                <View style={styles.dueBox}>
                  <Ionicons name="alarm-outline" size={16} color="#f59e0b" />
                  <Text style={styles.dueText}>
                    Due: {new Date(loan.due_date).toLocaleDateString('en-IN')}
                  </Text>
                </View>
              )}

              {loan.repaid_at && (
                <View style={styles.repaidBox}>
                  <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                  <Text style={styles.repaidText}>
                    Repaid: {new Date(loan.repaid_at).toLocaleDateString('en-IN')}
                  </Text>
                </View>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    backgroundColor: '#ffffff',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
  loanCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  loanHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  loanHeaderText: {
    flex: 1,
  },
  loanAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  loanDate: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  loanDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  detailText: {
    fontSize: 13,
    color: '#6b7280',
    marginLeft: 6,
  },
  dueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 12,
    backgroundColor: '#fffbeb',
    borderRadius: 8,
  },
  dueText: {
    fontSize: 13,
    color: '#f59e0b',
    marginLeft: 8,
    fontWeight: '600',
  },
  repaidBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 12,
    backgroundColor: '#ecfdf5',
    borderRadius: 8,
  },
  repaidText: {
    fontSize: 13,
    color: '#10b981',
    marginLeft: 8,
    fontWeight: '600',
  },
});
