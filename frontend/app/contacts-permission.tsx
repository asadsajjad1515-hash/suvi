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
import * as Contacts from 'expo-contacts';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function ContactsPermission() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [contactsUploaded, setContactsUploaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [contactCount, setContactCount] = useState(0);

  useEffect(() => {
    loadUserData();
    checkPermissionStatus();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const checkPermissionStatus = async () => {
    try {
      const { status } = await Contacts.getPermissionsAsync();
      if (status === 'granted') {
        setPermissionGranted(true);
      }
    } catch (error) {
      console.error('Error checking permission:', error);
    }
  };

  const requestContactsPermission = async () => {
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status === 'granted') {
        setPermissionGranted(true);
        Alert.alert('Success', 'Contacts permission granted!');
      } else {
        Alert.alert(
          'Permission Denied',
          'Contacts permission is required for loan approval. Please enable it in settings.'
        );
      }
    } catch (error) {
      console.error('Error requesting permission:', error);
      Alert.alert('Error', 'Failed to request contacts permission');
    }
  };

  const uploadContacts = async () => {
    if (!permissionGranted) {
      Alert.alert('Error', 'Please grant contacts permission first');
      return;
    }

    setLoading(true);
    try {
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.Name, Contacts.Fields.PhoneNumbers],
      });

      const contactsList = data.map((contact) => ({
        name: contact.name || 'Unknown',
        phones: contact.phoneNumbers
          ? contact.phoneNumbers.map((p) => p.number)
          : [],
      }));

      setContactCount(contactsList.length);

      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/contacts/upload`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user._id,
            contacts: contactsList,
          }),
        }
      );

      const responseData = await response.json();

      if (responseData.success) {
        setContactsUploaded(true);
        Alert.alert(
          'Success',
          `${contactsList.length} contacts uploaded successfully!`,
          [{ text: 'OK', onPress: () => router.back() }]
        );
      } else {
        Alert.alert('Error', 'Failed to upload contacts');
      }
    } catch (error) {
      console.error('Error uploading contacts:', error);
      Alert.alert('Error', 'Failed to upload contacts. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Contacts Permission</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.iconContainer}>
          <Ionicons name="people" size={80} color="#7c3aed" />
        </View>

        <Text style={styles.title}>Contacts Access Required</Text>
        <Text style={styles.description}>
          We need access to your contacts to verify your identity and process your
          loan application. This is a mandatory requirement for loan approval.
        </Text>

        <View style={styles.featuresBox}>
          <View style={styles.featureItem}>
            <Ionicons name="shield-checkmark" size={24} color="#10b981" />
            <Text style={styles.featureText}>
              Your contacts are stored securely
            </Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="lock-closed" size={24} color="#10b981" />
            <Text style={styles.featureText}>We never share your data</Text>
          </View>
          <View style={styles.featureItem}>
            <Ionicons name="checkmark-circle" size={24} color="#10b981" />
            <Text style={styles.featureText}>Required for loan approval</Text>
          </View>
        </View>

        {permissionGranted ? (
          <View style={styles.statusBox}>
            <Ionicons name="checkmark-circle" size={32} color="#10b981" />
            <View style={styles.statusText}>
              <Text style={styles.statusTitle}>Permission Granted</Text>
              <Text style={styles.statusDescription}>
                You have granted contacts permission
              </Text>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={requestContactsPermission}
          >
            <Ionicons name="hand-right" size={24} color="#ffffff" />
            <Text style={styles.permissionButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        )}

        {permissionGranted && (
          <TouchableOpacity
            style={[
              styles.uploadButton,
              (loading || contactsUploaded) && styles.uploadButtonDisabled,
            ]}
            onPress={uploadContacts}
            disabled={loading || contactsUploaded}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : contactsUploaded ? (
              <>
                <Ionicons name="checkmark-done" size={24} color="#ffffff" />
                <Text style={styles.uploadButtonText}>
                  Contacts Uploaded ({contactCount})
                </Text>
              </>
            ) : (
              <>
                <Ionicons name="cloud-upload" size={24} color="#ffffff" />
                <Text style={styles.uploadButtonText}>Upload Contacts</Text>
              </>
            )}
          </TouchableOpacity>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    backgroundColor: '#ffffff',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#111827',
  },
  content: {
    flex: 1,
    padding: 24,
  },
  iconContainer: {
    alignItems: 'center',
    marginVertical: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  featuresBox: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    marginBottom: 32,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  featureText: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 16,
    flex: 1,
  },
  statusBox: {
    flexDirection: 'row',
    backgroundColor: '#ecfdf5',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  statusText: {
    flex: 1,
    marginLeft: 16,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 14,
    color: '#059669',
  },
  permissionButton: {
    flexDirection: 'row',
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  permissionButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
  uploadButton: {
    flexDirection: 'row',
    backgroundColor: '#10b981',
    borderRadius: 12,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadButtonDisabled: {
    opacity: 0.6,
  },
  uploadButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
  },
});
