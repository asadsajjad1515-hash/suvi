import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const EXPO_PUBLIC_BACKEND_URL = process.env.EXPO_PUBLIC_BACKEND_URL;

export default function KYC() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [aadhaarImage, setAadhaarImage] = useState<string | null>(null);
  const [panImage, setPanImage] = useState<string | null>(null);
  const [selfieImage, setSelfieImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [existingKYC, setExistingKYC] = useState<any>(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        await checkExistingKYC(parsedUser._id);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const checkExistingKYC = async (userId: string) => {
    try {
      const response = await fetch(
        `${EXPO_PUBLIC_BACKEND_URL}/api/kyc/user/${userId}`
      );
      const data = await response.json();
      if (data.kyc) {
        setExistingKYC(data.kyc);
        setAadhaarImage(data.kyc.aadhaar_image);
        setPanImage(data.kyc.pan_image);
        setSelfieImage(data.kyc.selfie_image);
      }
    } catch (error) {
      console.error('Error checking KYC:', error);
    }
  };

  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Camera permission is required to take photos for KYC verification.'
      );
      return false;
    }
    return true;
  };

  const requestMediaLibraryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Permission Required',
        'Media library permission is required to select photos for KYC verification.'
      );
      return false;
    }
    return true;
  };

  const pickImage = async (type: 'aadhaar' | 'pan' | 'selfie') => {
    Alert.alert('Select Option', 'Choose how to upload your document', [
      {
        text: 'Camera',
        onPress: () => captureImage(type),
      },
      {
        text: 'Gallery',
        onPress: () => selectFromGallery(type),
      },
      {
        text: 'Cancel',
        style: 'cancel',
      },
    ]);
  };

  const captureImage = async (type: 'aadhaar' | 'pan' | 'selfie') => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: 'images' as any,
        allowsEditing: true,
        aspect: type === 'selfie' ? [1, 1] : [4, 3],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setImageByType(type, base64Image);
      }
    } catch (error) {
      console.error('Error capturing image:', error);
      Alert.alert('Error', 'Failed to capture image. Please try again.');
    }
  };

  const selectFromGallery = async (type: 'aadhaar' | 'pan' | 'selfie') => {
    const hasPermission = await requestMediaLibraryPermission();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: 'images' as any,
        allowsEditing: true,
        aspect: type === 'selfie' ? [1, 1] : [4, 3],
        quality: 0.5,
        base64: true,
      });

      if (!result.canceled && result.assets[0].base64) {
        const base64Image = `data:image/jpeg;base64,${result.assets[0].base64}`;
        setImageByType(type, base64Image);
      }
    } catch (error) {
      console.error('Error selecting image:', error);
      Alert.alert('Error', 'Failed to select image. Please try again.');
    }
  };

  const setImageByType = (type: 'aadhaar' | 'pan' | 'selfie', image: string) => {
    switch (type) {
      case 'aadhaar':
        setAadhaarImage(image);
        break;
      case 'pan':
        setPanImage(image);
        break;
      case 'selfie':
        setSelfieImage(image);
        break;
    }
  };

  const handleSubmit = async () => {
    if (!aadhaarImage || !panImage || !selfieImage) {
      Alert.alert('Error', 'Please upload all required documents');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${EXPO_PUBLIC_BACKEND_URL}/api/kyc/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user._id,
          aadhaar_image: aadhaarImage,
          pan_image: panImage,
          selfie_image: selfieImage,
        }),
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'KYC documents uploaded successfully!', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else {
        Alert.alert('Error', 'Failed to upload KYC documents');
      }
    } catch (error) {
      console.error('Error uploading KYC:', error);
      Alert.alert('Error', 'Failed to upload KYC documents. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>KYC Verification</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.content}>
          <Text style={styles.infoText}>
            Please upload clear photos of your Aadhaar card, PAN card, and a selfie
            for verification.
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Aadhaar Card</Text>
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={() => pickImage('aadhaar')}
            >
              {aadhaarImage ? (
                <Image source={{ uri: aadhaarImage }} style={styles.previewImage} />
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={48} color="#9ca3af" />
                  <Text style={styles.uploadText}>Upload Aadhaar Card</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PAN Card</Text>
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={() => pickImage('pan')}
            >
              {panImage ? (
                <Image source={{ uri: panImage }} style={styles.previewImage} />
              ) : (
                <>
                  <Ionicons name="cloud-upload-outline" size={48} color="#9ca3af" />
                  <Text style={styles.uploadText}>Upload PAN Card</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Selfie</Text>
            <TouchableOpacity
              style={styles.uploadBox}
              onPress={() => pickImage('selfie')}
            >
              {selfieImage ? (
                <Image source={{ uri: selfieImage }} style={styles.previewImage} />
              ) : (
                <>
                  <Ionicons name="camera-outline" size={48} color="#9ca3af" />
                  <Text style={styles.uploadText}>Take Selfie</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[
              styles.submitButton,
              (!aadhaarImage || !panImage || !selfieImage || loading) &&
                styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={!aadhaarImage || !panImage || !selfieImage || loading}
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {existingKYC ? 'Update KYC' : 'Submit KYC'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  scrollView: {
    flex: 1,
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
    padding: 24,
  },
  infoText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
    marginBottom: 24,
    textAlign: 'center',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 12,
  },
  uploadBox: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  uploadText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  submitButton: {
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  submitButtonDisabled: {
    opacity: 0.5,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});
