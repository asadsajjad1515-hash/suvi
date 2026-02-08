import { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function Dashboard() {
  const [user, setUser] = useState<any>(null);
  const [currentLoan, setCurrentLoan] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        await fetchCurrentLoan(parsedUser._id);
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentLoan = async (userId: string) => {
    try {
      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/loans/current/${userId}`
      );
      const data = await response.json();
      if (data.success) {
        setCurrentLoan(data.loan);
      }
    } catch (error) {
      console.error('Error fetching current loan:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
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
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello,</Text>
          <Text style={styles.userName}>{user?.name || 'User'}</Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="notifications-outline" size={24} color="#374151" />
        </View>
      </View>

      {currentLoan ? (
        <View style={styles.loanCard}>
          <View style={styles.loanHeader}>
            <Text style={styles.loanTitle}>Current Loan</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(currentLoan.status) },
              ]}
            >
              <Text style={styles.statusText}>
                {getStatusText(currentLoan.status)}
              </Text>
            </View>
          </View>

          <View style={styles.amountSection}>
            <Text style={styles.amountLabel}>Loan Amount</Text>
            <Text style={styles.amount}>₹{currentLoan.amount.toLocaleString('en-IN')}</Text>
          </View>

          <View style={styles.loanDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Tenure</Text>
              <Text style={styles.detailValue}>{currentLoan.tenure} days</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Interest Rate</Text>
              <Text style={styles.detailValue}>{currentLoan.interest_rate}% per month</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Interest Amount</Text>
              <Text style={styles.detailValue}>₹{currentLoan.interest_amount.toFixed(2)}</Text>
            </View>
            <View style={[styles.detailRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Repayment</Text>
              <Text style={styles.totalValue}>₹{currentLoan.total_amount.toFixed(2)}</Text>
            </View>
          </View>

          {currentLoan.status === 'pending' && (
            <View style={styles.infoBox}>
              <Ionicons name="information-circle" size={20} color="#7c3aed" />
              <Text style={styles.infoText}>
                Your loan application is under review. We'll notify you once it's processed.
              </Text>
            </View>
          )}

          {currentLoan.status === 'approved' && (
            <View style={styles.successBox}>
              <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              <Text style={styles.successText}>
                Congratulations! Your loan is approved. Funds will be disbursed soon.
              </Text>
            </View>
          )}

          {currentLoan.status === 'disbursed' && currentLoan.due_date && (
            <View style={styles.warningBox}>
              <Ionicons name="calendar" size={20} color="#f59e0b" />
              <Text style={styles.warningText}>
                Due Date: {new Date(currentLoan.due_date).toLocaleDateString('en-IN')}
              </Text>
            </View>
          )}
        </View>
      ) : (
        <View style={styles.noLoanCard}>
          <Ionicons name="wallet-outline" size={64} color="#d1d5db" />
          <Text style={styles.noLoanTitle}>No Active Loan</Text>
          <Text style={styles.noLoanText}>
            Apply for a loan to get instant financial assistance
          </Text>
        </View>
      )}

      <View style={styles.featuresSection}>
        <Text style={styles.sectionTitle}>Why Choose Suvidha?</Text>
        
        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <Ionicons name="flash" size={28} color="#7c3aed" />
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Quick Approval</Text>
            <Text style={styles.featureText}>Get your loan approved within 24 hours</Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <Ionicons name="shield-checkmark" size={28} color="#7c3aed" />
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Secure & Safe</Text>
            <Text style={styles.featureText}>Your data is protected with bank-grade security</Text>
          </View>
        </View>

        <View style={styles.featureCard}>
          <View style={styles.featureIcon}>
            <Ionicons name="percent" size={28} color="#7c3aed" />
          </View>
          <View style={styles.featureContent}>
            <Text style={styles.featureTitle}>Low Interest</Text>
            <Text style={styles.featureText}>Just 2% per month, 0% if repaid in 30 days</Text>
          </View>
        </View>
      </View>
    </ScrollView>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    backgroundColor: '#ffffff',
  },
  greeting: {
    fontSize: 14,
    color: '#6b7280',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 4,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loanCard: {
    margin: 24,
    padding: 24,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  loanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  loanTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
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
  amountSection: {
    alignItems: 'center',
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  amountLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  amount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  loanDetails: {
    paddingTop: 24,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  infoBox: {
    flexDirection: 'row',
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f5f3ff',
    borderRadius: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#7c3aed',
    marginLeft: 12,
  },
  successBox: {
    flexDirection: 'row',
    marginTop: 16,
    padding: 16,
    backgroundColor: '#ecfdf5',
    borderRadius: 12,
  },
  successText: {
    flex: 1,
    fontSize: 14,
    color: '#10b981',
    marginLeft: 12,
  },
  warningBox: {
    flexDirection: 'row',
    marginTop: 16,
    padding: 16,
    backgroundColor: '#fffbeb',
    borderRadius: 12,
  },
  warningText: {
    flex: 1,
    fontSize: 14,
    color: '#f59e0b',
    marginLeft: 12,
  },
  noLoanCard: {
    margin: 24,
    padding: 48,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  noLoanTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  noLoanText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
    textAlign: 'center',
  },
  featuresSection: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  featureCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  featureIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f5f3ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureContent: {
    flex: 1,
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  featureText: {
    fontSize: 14,
    color: '#6b7280',
  },
});
