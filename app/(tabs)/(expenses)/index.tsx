import { RootState } from '@/redux/store';
import { useTheme } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActionSheetIOS,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { useSelector } from 'react-redux';
import { getVehicleUserList } from '../../../services/api/getVehicleUserList';
import { uploadSelfi } from '../../../services/api/uploadSelfi';
import { userRegistration } from '../../../services/api/userRegistration';

export default function RegisterScreen() {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.user);

  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isImageSelected, setIsImageSelected] = useState(false);
  const [isImageUploaded, setIsImageUploaded] = useState(false);

  const [vehicleOptions, setVehicleOptions] = useState<{ label: string; value: string }[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string | null>(null);
  const [cug, setCug] = useState<string | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [userName, setUserName] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isRegistered, setIsRegistered] = useState(false);
  const [registeredUserID, setRegisteredUserID] = useState<number | null>(null);

  // Fetch vehicle list
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const data = await getVehicleUserList({
          szAPIKey: user.token,
          szDeviceType: Platform.OS,
          UserId: user.id,
        });


        if (Array.isArray(data?.GetVehicleUserList)) {
          const mapped = data.GetVehicleUserList.map((item: any) => {
            const [cug] = item.VehicleName.split('|');
            return { label: item.VehicleName, value: cug };
          })
        }

        if (Array.isArray(data?.GetVehicleUserList)) {
          const mapped = data.GetVehicleUserList.map((item: any) => ({

            label: item.VehicleName,
            value: item.ID.toString(), // ✅ Send ID as value
          }));
          setVehicleOptions(mapped);
          console.log(mapped);

        }
      } catch (error) {
        console.error('Vehicle list error:', error);
      }
    };
    fetchVehicles();
  }, []);

  // Image picker logic
  const pickImageOption = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', 'Take Selfie', 'Choose from Gallery'],
          cancelButtonIndex: 0,
        },
        (buttonIndex) => {
          if (buttonIndex === 1) takeSelfie();
          else if (buttonIndex === 2) chooseFromGallery();
        }
      );
    } else {
      Alert.alert('Select Option', '', [
        { text: 'Take Selfie', onPress: takeSelfie },
        { text: 'Choose from Gallery', onPress: chooseFromGallery },
        { text: 'Cancel', style: 'cancel' },
      ]);
    }
  };

  const takeSelfie = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied for camera');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) handleImage(result.assets[0].uri);
  };

  const chooseFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission denied for gallery');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) handleImage(result.assets[0].uri);
  };

  const handleImage = (uri: string) => {
    setProfileImage(uri);
    setIsImageSelected(true);
  };

  const uploadImage = async () => {
    console.log("hii");

    if (!profileImage) return;
    if (!registeredUserID) {
      Alert.alert('Error', 'Please register first');
      return;


    }
    try {


      console.log("registeredUserID", registeredUserID);
      const firstName = userName.split(' ')[0]; // ✅ get only the 
      const fileExt = profileImage.split('.').pop() || 'jpg';
      const base64 = await FileSystem.readAsStringAsync(profileImage, {
        encoding: FileSystem.EncodingType.Base64,
      });

      console.log("Docname", `${firstName}.${fileExt}`);

      await uploadSelfi({
        szAPIKey: user.token,
        szDeviceType: Platform.OS,
        strUserId: Number(registeredUserID),
        strbyte: base64,
        FileExtension: fileExt,
        DocumentFileName: `${firstName}.${fileExt}`,
      });

      setIsImageUploaded(true);
      setIsImageSelected(false);
      setTimeout(() => {
        setIsRegistered(false);
        setIsImageUploaded(false);
        setIsImageSelected(false);
        router.replace('/(tabs)');
      }, 3000);
    } catch (error) {
      console.error('Selfie upload error:', error);
      Alert.alert('Error', 'Failed to upload selfie');
    }
  };

  const handleRegister = async () => {
    console.log('Registering with:', { selectedVehicle, userName, phone, password, confirmPassword });

    if (!selectedVehicle || !userName || !phone || !password || !confirmPassword) {
      Alert.alert(t('Register.fillAllFields'));
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert(t('Register.passwordMismatch'));
      return;
    }

    try {
      const response = await userRegistration({
        CUGNo: selectedVehicle,
        strUserName: userName,
        strUserPassword: password,
        strUserMobileNo: phone,
        strFullName: fullName,
      });

      console.log('UserRegistration success:', response);

      if (response.Status) {
        Alert.alert('Error', response.Status.replace(/"/g, ''));
        return;
      }
      const userID = response.ID;
      console.log('Registered User ID:', userID);

      setIsRegistered(true);
      setRegisteredUserID(userID);

      Alert.alert('Success', response.Response || 'User registered successfully');
    } catch (error: any) {
      Alert.alert('Error', error.message);
    }
  };


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {isRegistered ? (
          <ScrollView
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: 'center',
              alignItems: 'center',
              padding: 16,
              backgroundColor: colors.background,
            }}
          >
            <View
              style={{
                backgroundColor: colors.card,
                borderRadius: 20,
                paddingVertical: 40,
                paddingHorizontal: 20,
                alignItems: 'center',
                width: '100%',
                maxWidth: 360,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 6 },
                shadowOpacity: 0.15,
                shadowRadius: 10,
                elevation: 8,
                borderWidth: 2,
                borderColor: isImageUploaded ? 'green' : colors.primary,
              }}
            >
              {!isImageUploaded && (
                <Text
                  style={{
                    fontSize: 30,
                    fontWeight: '400',
                    color: colors.text,
                    marginBottom: 30,
                    textAlign: 'center',
                  }}
                >
                  Upload Your Photo
                </Text>
              )}

              <TouchableOpacity
                onPress={!isImageUploaded ? pickImageOption : undefined}
                style={{ marginBottom: 20 }}
              >
                <Image
                  source={
                    profileImage
                      ? { uri: profileImage }
                      : require('../../../assets/images/avatar.png')
                  }
                  style={{
                    width: 120,
                    height: 120,
                    borderRadius: 75,
                    borderWidth: 3,
                    borderColor: isImageUploaded ? 'green' : colors.primary,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.25,
                    shadowRadius: 4,
                  }}
                />
              </TouchableOpacity>

              <Text
                style={{
                  fontSize: isImageUploaded ? 24 : 16,
                  fontWeight: '600',
                  textAlign: 'center',
                  marginBottom: 25,
                  color: isImageUploaded ? 'green' : '#7D7D7D',
                }}
              >
                {isImageUploaded
                  ? 'Enrollment completed!'
                  : `Hey ${userName || 'User'}, please upload your picture`}
              </Text>

              {!isImageUploaded && (
                <TouchableOpacity
                  style={{
                    backgroundColor: colors.primary,
                    paddingVertical: 14,
                    paddingHorizontal: 50,
                    borderRadius: 12,
                    elevation: 5,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 3 },
                    shadowOpacity: 0.3,
                    shadowRadius: 4,
                  }}
                  onPress={isImageSelected ? uploadImage : pickImageOption}
                >
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>
                    {isImageSelected ? 'Upload' : 'Select'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        ) : (
          <ScrollView
            contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
            contentInsetAdjustmentBehavior="automatic"
            keyboardShouldPersistTaps="handled"
          >
            <View style={[styles.card, { backgroundColor: colors.card }]}>
              <Text style={[styles.label, { color: colors.text }]}>CUG No</Text>
              <TouchableOpacity
                style={[styles.input, { borderColor: colors.border }]}
                onPress={() => setDropdownOpen(!dropdownOpen)}
              >
                <Text style={{ color: selectedVehicle ? colors.text : `${colors.text}88` }}>
                  {cug || 'Select Vehicle'}
                </Text>
                <Icon
                  name={dropdownOpen ? 'chevron-up' : 'chevron-down'}
                  size={16}
                  color={colors.text}
                  style={{ position: 'absolute', right: 12, top: 14 }}
                />
              </TouchableOpacity>

              {dropdownOpen && (
                <View
                  style={[styles.dropdown, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <FlatList
                    data={vehicleOptions}
                    keyExtractor={(item) => item.value}
                    style={{ maxHeight: 200 }}
                    nestedScrollEnabled
                    keyboardShouldPersistTaps="handled"
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.dropdownItem}
                        onPress={() => {
                          setSelectedVehicle(item.value); // ✅ 
                          setDropdownOpen(false);
                          setCug(item.label);
                        }}
                      >
                        <Text style={{ color: colors.text }}>{item.label}</Text>
                      </TouchableOpacity>
                    )}
                  />
                </View>
              )}

              <Text style={[styles.label, { color: colors.text }]}>{t('Register.name')}</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                placeholder={t('Register.namePlaceholder')}
                placeholderTextColor={`${colors.text}88`}
                value={fullName}
                onChangeText={setFullName}
              />
              <Text style={[styles.label, { color: colors.text }]}>User ID</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                placeholder={"Enter user ID"}
                placeholderTextColor={`${colors.text}88`}
                value={userName}
                onChangeText={setUserName}
              />

              <Text style={[styles.label, { color: colors.text }]}>{t('Register.phone')}</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                placeholder={t('Register.phonePlaceholder')}
                placeholderTextColor={`${colors.text}88`}
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />

              <Text style={[styles.label, { color: colors.text }]}>{t('Register.password')}</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                placeholder={t('Register.passwordPlaceholder')}
                placeholderTextColor={`${colors.text}88`}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <Text style={[styles.label, { color: colors.text }]}>{t('Register.confirmPassword')}</Text>
              <TextInput
                style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                placeholder={t('Register.confirmPasswordPlaceholder')}
                placeholderTextColor={`${colors.text}88`}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

            <TouchableOpacity
              style={[styles.registerButton, { backgroundColor: colors.primary }]}
              onPress={handleRegister}
            >
              <Text style={styles.registerButtonText}>{t('Register.createAccount')}</Text>
            </TouchableOpacity>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, paddingBottom: 100 },
  card: { borderRadius: 16, padding: 16, marginBottom: 24, elevation: 3 },
  label: { fontSize: 14, fontWeight: '500', marginBottom: 6 },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    marginBottom: 14,
    fontSize: 15,
    justifyContent: 'center',
  },
  dropdown: { borderWidth: 1, borderRadius: 10, marginBottom: 14 },
  dropdownItem: { paddingVertical: 12, paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: '#ccc' },
  registerButton: { paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  registerButtonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});