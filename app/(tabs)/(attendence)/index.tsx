import ProfileHeader from '@/components/ProfileHeader';
import { useLocation } from '@/hooks/LocationContext';
import { RootState } from '@/redux/store';
import { getUserListByReportTo } from '@/services/api/GetUserListByReportTo';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';

import { uploadSelfi } from '@/services/api/uploadSelfi';
import { Text, useTheme } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector } from 'react-redux';
import { insertAttendance } from '../../../services/api/inserAttendenec';

const { width, height } = Dimensions.get('window');

interface Employee {
  id: string;
  name: string;
  designation?: string;
  profilePhoto?: string | null;
  profileType?: string | null;
}

const EmployeeCard = ({
  item,
  theme,
  t,
  capturedImage,
  onCapturePhoto,
  onPressCard,
}: {
  item: Employee;
  theme: any;
  t: any;
  capturedImage?: string;
  onCapturePhoto: (id: string, remove?: boolean) => void;
  onPressCard: (id: string) => void;
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: theme.dark ? '#1a1a1a' : '#fff',
          borderColor: theme.dark ? '#555' : '#ccc',
        },
      ]}
      onPress={() => onPressCard(item.id)}
      activeOpacity={0.8}
    >
      {/* Profile Photo or Default Icon */}
      {item.profileType && item.profilePhoto ? (
        <Image
          source={{
            uri: item.profilePhoto.startsWith('data:image')
              ? item.profilePhoto
              : `data:image/jpeg;base64,${item.profilePhoto}`,
          }}
          style={{
            width: width * 0.13,
            height: width * 0.13,
            borderRadius: 50,
            marginLeft: 10,
          }}
        />
      ) : (
        <Ionicons
          name="person-circle-outline"
          size={width * 0.13}
          color={theme.colors.primary}
          style={{ marginLeft: 10 }}
        />
      )}

      <View style={styles.infoSection}>
        <Text style={[styles.name, { color: theme.dark ? '#fff' : theme.colors.onSurface }]}>
          {item.name}
        </Text>
        <Text style={[styles.designation, { color: theme.dark ? '#eee' : theme.colors.onSurface }]}>
          {item.designation || t('attendanceList.contactNO')}
        </Text>
      </View>

      {/* Camera / Trash Button */}
      <TouchableOpacity
        onPress={() => {
          if (capturedImage) {
            onCapturePhoto(item.id, true); // Remove image
          } else {
            onCapturePhoto(item.id); // Take photo
          }
        }}
      >
        <Ionicons
          name={capturedImage ? 'trash-outline' : 'camera-outline'}
          size={28}
          color={theme.colors.primary}
        />
      </TouchableOpacity>

      {/* Captured Image preview inside card */}
      {capturedImage && (
        <Image
          source={{ uri: capturedImage }}
          style={{
            width: '100%',
            height: width * 0.5,
            borderRadius: 10,
            marginTop: 10,
          }}
        />
      )}
    </TouchableOpacity>
  );
};

const AddAttendanceScreen = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { location, locationName, refreshLocation } = useLocation();
  const [employeeList, setEmployeeList] = useState<Employee[]>([]);
  const [capturedImages, setCapturedImages] = useState<{ [key: string]: string }>({});
  const user = useSelector((state: RootState) => state.user);

  const handleCapturePhoto = async (id: string, remove?: boolean) => {
    console.log("handleCapturePhoto called for id:", id, "remove:", remove);

    if (remove) {
      setCapturedImages((prev) => {
        const updated = { ...prev };
        delete updated[id];
        return updated;
      });
      return;
    }

    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert(
        t('attendanceList.permissionRequired'),
        t('attendanceList.cameraPermissionMessage')
      );
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.7,
      base64: true, // Request base64
    });

    if (!result.canceled && result.assets.length > 0) {
      const asset = result.assets[0];
      const newPhotoUri = asset.uri;
      const base64Data = asset.base64;

      // Extract file name and extension
      const uriParts = newPhotoUri.split('/');
      const fullFileName = uriParts[uriParts.length - 1];
      const nameParts = fullFileName.split('.');
      const fileName = nameParts[0];
      const fileExtension = nameParts[1];

      console.log('File Name:', fileName);
      console.log('File Extension:', fileExtension);

      // Update local state
      setCapturedImages((prev) => ({ ...prev, [id]: newPhotoUri }));

      // ✅ Call APIs
      console.log("emp id", id);

      submitAttendance(id);

      // ✅ Upload selfie too (dynamic)
      // if (base64Data) {
      //   handleUpload(base64Data, Number(id), fileExtension, fullFileName);
      // }
    }
  };

  const fetchUserList = async () => {
    try {
      const data = await getUserListByReportTo({
        szAPIKey: user.token,
        szDeviceType: Platform.OS,
        UserId: user.id,
      });

      if (data?.StatusCode === 200 && Array.isArray(data.UserListByReportTo)) {
        const formatted: Employee[] = data.UserListByReportTo.map((u: any) => ({
          id: String(u.Id),
          name: u.Name,
          designation: u.contact_phone || '',
          profilePhoto: u.contact_profile_photo,
          profileType: u.contact_profile_type,
        }));

        setEmployeeList(formatted);
      }
    } catch (err) {
      console.log('Fetch user list error:', err);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchUserList();
      refreshLocation();
    }, [])
  );

  const handleUpload = async (
    base64Image: string,
    id: number,
    fileExtension: string,
    fileName: string
  ) => {
    try {
      const response = await uploadSelfi({
        szAPIKey: user.token,
        szDeviceType: Platform.OS,
        strUserId: id,
        strbyte: base64Image,
        FileExtension: fileExtension,       // 👈 dynamic
        DocumentFileName: fileName,         // 👈 dynamic
      });

      console.log('API Response:', response);
      alert('Selfie uploaded successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to upload selfie');
    }
  };

  const submitAttendance = async (id: string) => {
    console.log("Hiii from submitAttendance", id, locationName);

    try {
      const res = await insertAttendance({
        szAPIKey: user.token,
        szDeviceType: Platform.OS,
        UserId: Number(id),
        HostIP: '192.168.1.101',
        Status: 'Present',
        JioLocation: locationName || 'Unknown', // fallback
      });

      // Remove extra quotes from StatusMessage
      const statusMessage = res.StatusMessage?.replace(/"/g, '');

      if (statusMessage === 'Attendance Updated') {
        alert('✅ Attendance submitted successfully!');
      } else if (statusMessage === 'Attendance Not Updated') {
        alert('⚠️ Attendance could not be updated!');
        console.warn('Attendance not updated:', res);
      } else {
        alert('❌ Unexpected response from server');
        console.warn('Unexpected response:', res);
      }
    } catch (err) {
      console.error('Error submitting attendance:', err);
      alert('❌ Failed to submit attendance');
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.colors.background }]}>
      <ProfileHeader />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: theme.colors.primary }]}>
              {t('attendanceList.employeeList')}
            </Text>
            <View style={styles.headerIcons}>
              <TouchableOpacity
                onPress={() =>
                  router.push('/(tabs)/(attendence)/attendenceDataRecord')
                }
              >
                <Ionicons
                  name="clipboard-outline"
                  size={24}
                  color={theme.colors.primary}
                />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() =>
                  router.push('/(tabs)/(attendence)/attendenceRecord')
                }
              >
                <Ionicons
                  name="calendar-outline"
                  size={24}
                  color={theme.colors.primary}
                />
              </TouchableOpacity>
            </View>
          </View>

          <FlatList
            data={employeeList}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <EmployeeCard
                item={item}
                theme={theme}
                t={t}
                onCapturePhoto={handleCapturePhoto}
                capturedImage={capturedImages[item.id]}
                onPressCard={handleCapturePhoto}
              />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddAttendanceScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  container: {
    flex: 1,
    paddingHorizontal: width * 0.04,
    paddingTop: height * 0.015,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: height * 0.015,
  },
  headerIcons: { flexDirection: 'row', gap: 16 },
  title: { fontSize: width * 0.055, fontWeight: 'bold' },
  listContent: { paddingBottom: 80 },
  card: {
    flexDirection: 'row',
    padding: width * 0.035,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    position: 'relative',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  infoSection: { flex: 1, marginLeft: width * 0.035 },
  name: { fontSize: 16, fontWeight: '600' },
  designation: { fontSize: 13, marginTop: 2 },
});
