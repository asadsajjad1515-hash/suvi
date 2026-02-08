import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

const LOAN_AMOUNTS = [5000, 10000, 15000, 20000, 30000, 40000, 50000];
const TENURES = [
  { value: 30, label: '30 Days' },
  { value: 90, label: '3 Months' },
  { value: 180, label: '6 Months' },
];

export default function Apply() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [selectedTenure, setSelectedTenure] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasActiveLoan, setHasActiveLoan] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        await checkActiveLoan(parsedUser._id);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const checkActiveLoan = async (userId: string) => {
    try {
      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/loans/current/${userId}`
      );
      const data = await response.json();
      if (data.success && data.loan) {
        setHasActiveLoan(true);
      }
    } catch (error) {
      console.error('Error checking active loan:', error);
    }
  };

  const calculateInterest = () => {
    if (!selectedAmount || !selectedTenure) return { interest: 0, total: 0 };
    
    const months = selectedTenure / 30;
    const interest = (selectedAmount * 2 * months) / 100;
    const total = selectedAmount + interest;
    
    return { interest, total };
  };

  const handleApply = async () => {
    if (!selectedAmount) {
      Alert.alert('Error', 'Please select loan amount');
      return;
    }
    if (!selectedTenure) {
      Alert.alert('Error', 'Please select loan tenure');
      return;
    }

    setLoading(true);
    try {
      // Check Contacts first (MANDATORY)
      const contactsResponse = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/contacts/user/${user._id}`
      );
      const contactsData = await contactsResponse.json();

      if (!contactsData.contacts) {
        Alert.alert(
          'Contacts Permission Required',
          'You must grant contacts access and upload your contacts before applying for a loan. This is mandatory for loan approval.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Grant Access', onPress: () => router.push('/contacts-permission') },
          ]
        );
        setLoading(false);
        return;
      }

      // Check KYC status
      const kycResponse = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/kyc/user/${user._id}`
      );
      const kycData = await kycResponse.json();

      if (!kycData.kyc) {
        Alert.alert(
          'KYC Required',
          'Please complete your KYC verification to apply for a loan.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Complete KYC', onPress: () => router.push('/kyc') },
          ]
        );
        setLoading(false);
        return;
      }

      // Check bank details
      const bankResponse = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/bank/user/${user._id}`
      );
      const bankData = await bankResponse.json();

      if (!bankData.bank) {
        Alert.alert(
          'Bank Details Required',
          'Please add your bank details to apply for a loan.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Add Details', onPress: () => router.push('/bank-details') },
          ]
        );
        setLoading(false);
        return;
      }

      // Apply for loan
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/loans/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user._id,
          amount: selectedAmount,
          tenure: selectedTenure,
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert(
          'Success',
          'Your loan application has been submitted successfully!',
          [{ text: 'OK', onPress: () => router.push('/(tabs)/dashboard') }]
        );
      } else {
        Alert.alert('Error', data.detail || 'Failed to submit loan application');
      }
    } catch (error) {
      console.error('Error applying for loan:', error);
      Alert.alert('Error', 'Failed to submit loan application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const { interest, total } = calculateInterest();

  if (hasActiveLoan) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Apply for Loan</Text>
        </View>
        <View style={styles.emptyState}>
          <Ionicons name="alert-circle" size={64} color="#f59e0b" />
          <Text style={styles.emptyTitle}>Active Loan Exists</Text>
          <Text style={styles.emptyText}>
            You already have an active loan. Please complete your current loan before applying for a new one.
          </Text>
          <TouchableOpacity
            style={styles.emptyButton}
            onPress={() => router.push('/(tabs)/dashboard')}
          >
            <Text style={styles.emptyButtonText}>View Current Loan</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Apply for Loan</Text>
        <Text style={styles.headerSubtitle}>Select amount and tenure</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Loan Amount</Text>
        <View style={styles.amountGrid}>
          {LOAN_AMOUNTS.map((amount) => (
            <TouchableOpacity
              key={amount}
              style={[
                styles.amountCard,
                selectedAmount === amount && styles.amountCardSelected,
              ]}
              onPress={() => setSelectedAmount(amount)}
            >
              <Text
                style={[
                  styles.amountText,
                  selectedAmount === amount && styles.amountTextSelected,
                ]}
              >
                ₹{amount.toLocaleString('en-IN')}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Loan Tenure</Text>
        <View style={styles.tenureContainer}>
          {TENURES.map((tenure) => (
            <TouchableOpacity
              key={tenure.value}
              style={[
                styles.tenureCard,
                selectedTenure === tenure.value && styles.tenureCardSelected,
              ]}
              onPress={() => setSelectedTenure(tenure.value)}
            >
              <Text
                style={[
                  styles.tenureText,
                  selectedTenure === tenure.value && styles.tenureTextSelected,
                ]}
              >
                {tenure.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {selectedAmount && selectedTenure && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Loan Summary</Text>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Principal Amount</Text>
              <Text style={styles.summaryValue}>₹{selectedAmount.toLocaleString('en-IN')}</Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Interest (2% per month)</Text>
              <Text style={styles.summaryValue}>₹{interest.toFixed(2)}</Text>
            </View>
            
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Repayment</Text>
              <Text style={styles.totalValue}>₹{total.toFixed(2)}</Text>
            </View>

            {selectedTenure === 30 && (
              <View style={styles.promoBox}>
                <Ionicons name="gift" size={20} color="#10b981" />
                <Text style={styles.promoText}>
                  Pay within 30 days and enjoy 0% interest!
                </Text>
              </View>
            )}
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.applyButton,
            (!selectedAmount || !selectedTenure || loading) &&
              styles.applyButtonDisabled,
          ]}
          onPress={handleApply}
          disabled={!selectedAmount || !selectedTenure || loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.applyButtonText}>Continue</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    padding: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
    marginTop: 8,
  },
  amountGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
    marginBottom: 24,
  },
  amountCard: {
    width: '31%',
    margin: '1%',
    padding: 16,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    alignItems: 'center',
  },
  amountCardSelected: {
    borderColor: '#7c3aed',
    backgroundColor: '#f5f3ff',
  },
  amountText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  amountTextSelected: {
    color: '#7c3aed',
  },
  tenureContainer: {
    marginBottom: 24,
  },
  tenureCard: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    marginBottom: 12,
  },
  tenureCardSelected: {
    borderColor: '#7c3aed',
    backgroundColor: '#f5f3ff',
  },
  tenureText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  tenureTextSelected: {
    color: '#7c3aed',
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  summaryValue: {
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
    fontSize: 18,
    fontWeight: 'bold',
    color: '#7c3aed',
  },
  promoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    padding: 12,
    backgroundColor: '#ecfdf5',
    borderRadius: 8,
  },
  promoText: {
    flex: 1,
    fontSize: 13,
    color: '#10b981',
    marginLeft: 8,
    fontWeight: '600',
  },
  applyButton: {
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  applyButtonDisabled: {
    opacity: 0.5,
  },
  applyButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#374151',
    marginTop: 24,
  },
  emptyText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
  emptyButton: {
    marginTop: 24,
    backgroundColor: '#7c3aed',
    paddingHorizontal: 32,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
