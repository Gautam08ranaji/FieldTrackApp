import ProfileHeader from '@/components/ProfileHeader';
import { RootState } from '@/redux/store';
import { getUserListByReportTo } from '@/services/api/GetUserListByReportTo';
import { getDashMonthlyTaskStatus } from '@/services/dashboardService';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useFocusEffect, useTheme } from '@react-navigation/native';
import * as FileSystem from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActionSheetIOS,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSelector } from 'react-redux';
import { useLocation } from '../../hooks/LocationContext';
import { uploadSelfi } from '../../services/api/uploadSelfi';

const { width } = Dimensions.get('window');

interface Employee {
  id: string;
  name: string;
  designation?: string;
  profilePhoto?: string | null;
  profileType?: string | null;
}

export default function HomeScreen() {
  const { colors, dark } = useTheme();
  const { t } = useTranslation();
  const { location } = useLocation();
  const tabBarHeight = useBottomTabBarHeight();
  const [isImageSelected, setIsImageSelected] = useState(false);
  const [isImageUploaded, setIsImageUploaded] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const user = useSelector((state: RootState) => state.user);
  const [userName, setUserName] = useState('');
  const [currentUploadId, setCurrentUploadId] = useState<number | null>(null);

  const [dashboardData, setDashboardData] = useState({
    TOTAL: 18,
    OPEN: 10,
    CLOSE: 8,
    WORKING: 0,
  });

  const [employeeList, setEmployeeList] = useState<Employee[]>([]);
  useFocusEffect(
    useCallback(() => {
      const fetchDashboardData = async () => {
        try {
          const data = await getDashMonthlyTaskStatus(user.token, Platform.OS, user.id);
          const taskStats = data?.DashMonthyWiseTaskStatus?.[0];
          if (taskStats) {
            setDashboardData((prev) =>
              JSON.stringify(prev) !== JSON.stringify(taskStats) ? taskStats : prev
            );
          }
        } catch (err) {
          console.error(err);
        }
      };

    

      fetchDashboardData();
      fetchUserList();
    }, [])
  );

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
        { text: 'Take Selfie', onPress: () => takeSelfie() },
        { text: 'Choose from Gallery', onPress: () => chooseFromGallery() },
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

    if (!result.canceled) handleImage(result.assets[0].uri,);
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

    if (!result.canceled) handleImage(result.assets[0].uri,);
  };


  const handleImage = (uri: string,) => {
    setProfileImage(uri);
    setIsImageSelected(true);

    uploadImage() // store the employee ID for upload
  };

  const uploadImage = async () => {
    if (!profileImage || !currentUploadId) return;

    try {
      const firstName = userName.split(' ')[0];
      const fileExt = profileImage.split('.').pop() || 'jpg';
      const base64 = await FileSystem.readAsStringAsync(profileImage, {
        encoding: FileSystem.EncodingType.Base64,
      });

      console.log("Uploading image for user ID:", currentUploadId);

      console.log("Docname", `${firstName}.${fileExt}`);

      await uploadSelfi({
        szAPIKey: user.token,
        szDeviceType: Platform.OS,
        strUserId: currentUploadId, // use employee ID here
        strbyte: base64,
        FileExtension: fileExt,
        DocumentFileName: `${firstName}.${fileExt}`,
      });

      setIsImageUploaded(true);
      setIsImageSelected(false);
      fetchUserList();
    } catch (error) {
      console.error('Selfie upload error:', error);
      Alert.alert('Error', 'Failed to upload selfie');
    }
  };


  const renderEmployee = ({ item }: { item: Employee }) => (
    <View
      style={[
        styles.card,
        {
          backgroundColor: dark ? '#1a1a1a' : '#fff',
          borderColor: dark ? '#555' : '#ccc',
          width: (width - 62) / 2,
          margin: 4,
          justifyContent: 'center',
          alignItems: 'center',
          padding: 12,
        },
      ]}
    >
      <View

        style={{ position: 'relative', alignItems: 'center', justifyContent: 'center' }}
      >
        {item.profileType && item.profilePhoto ? (
          <Image
            source={{
              uri: item.profilePhoto.startsWith('data:image')
                ? item.profilePhoto
                : `data:image/jpeg;base64,${item.profilePhoto}`,
            }}
            style={styles.profileImage}
          />
        ) : (
          <Ionicons
            name="person-circle-outline"
            size={width * 0.12}
            color={colors.primary}
          />
        )}



        <TouchableOpacity
          style={{
            position: 'absolute',
            bottom: 2,
            right: -3,
            backgroundColor: colors.primary,
            borderRadius: 16,
            padding: 2,
          }}

          onPress={() => {
            setCurrentUploadId(Number(item.id));
            pickImageOption()
          }}
        >
          <Ionicons name="camera" size={14} color="#fff" />
        </TouchableOpacity>

      </View>

      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', marginTop: 8 }}>
        <Text style={[styles.name, { color: dark ? '#fff' : colors.text }]}>{item.name}</Text>
        <Text style={[styles.designation, { color: dark ? '#eee' : colors.text }]}>
          {item.designation || t('attendanceList.contactNO')}
        </Text>
      </View>
    </View>
  );




  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ProfileHeader editable />
      <ScrollView contentContainerStyle={{ paddingBottom: tabBarHeight + 20 }}>
        {/* Attendance Cards */}
        <View style={[styles.attendanceCard, { backgroundColor: colors.card }]}>
          <View style={styles.attendanceHeader}>
            <Text style={[styles.chartTitle, { color: colors.text }]}>{t('HomeScreen.attendance')}</Text>
          </View>

          <View style={styles.summaryRow}>
            <TouchableOpacity
              style={[styles.summaryItemBox, { backgroundColor: `${"#FFA500"}33` }]}
              onPress={() => router.push('/(tabs)/(attendence)/attendenceDataRecord')}
            >
              <Ionicons name="people" size={22} color="#FFA500" />
              <Text style={[styles.summaryText, { color: "#FFA500" }]}>
                {t('HomeScreen.total')}: {dashboardData.TOTAL}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.summaryItemBox, { backgroundColor: `${"#28a745"}33` }]}
              onPress={() => router.push('/(tabs)/(attendence)/attendenceDataRecord')}
            >
              <Ionicons name="checkmark-circle" size={22} color="#28a745" />
              <Text style={[styles.summaryText, { color: "#28a745" }]}>
                {t('HomeScreen.present')}: {dashboardData.OPEN}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.summaryItemBox, { backgroundColor: `${"#FF4D4F"}33` }]}
              onPress={() => router.push('/(tabs)/(attendence)/attendenceDataRecord')}
            >
              <Ionicons name="close-circle" size={22} color="#FF4D4F" />
              <Text style={[styles.summaryText, { color: "#FF4D4F" }]}>
                {t('HomeScreen.absent')}: {dashboardData.CLOSE}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Map */}
        {/* <View style={[styles.mapCard, { backgroundColor: colors.card }]}>
          <Text style={[styles.chartTitle, { color: colors.text }]}>{t('HomeScreen.yourLocation')}</Text>
          <View style={styles.mapContainer}>
            {location ? (
              <MapView
                style={StyleSheet.absoluteFill}
                region={{
                  latitude: location.latitude,
                  longitude: location.longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                showsUserLocation
                showsMyLocationButton
              >
                <Marker coordinate={location} title="You are here" pinColor="orange" />
              </MapView>
            ) : (
              <View style={styles.loadingLocation}>
                <Text style={{ color: colors.text }}>{t('HomeScreen.fetchingLocation')}</Text>
              </View>
            )}
          </View>
        </View> */}


        <View style={[styles.attendanceCard1, { backgroundColor: colors.card }]}>
          <Text style={[styles.chartTitle, { color: colors.text, marginLeft: 16, marginTop: 24, paddingBottom: 0 }]}>
            Vechile - Mapping EmployeeList
          </Text>


          <FlatList
            data={employeeList}
            keyExtractor={(item) => item.id}
            numColumns={2}
            renderItem={renderEmployee}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 8, paddingTop: 16, paddingBottom: 20 }}
          />

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  chartTitle: { fontSize: 18, fontWeight: '600', paddingBottom: 10, fontFamily: 'BarlowSemiBold' },
  attendanceCard: {
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  attendanceCard1: {
    borderRadius: 16,
    marginHorizontal: 16,
    marginTop: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  attendanceHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryItemBox: { flex: 1, marginHorizontal: 4, padding: 12, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  summaryText: { fontSize: 14, fontWeight: '600', marginTop: 6, textAlign: 'center' },
  mapCard: { borderRadius: 16, padding: 16, marginHorizontal: 16, marginTop: 24, elevation: 3, overflow: 'hidden' },
  mapContainer: { height: 250, borderRadius: 12, overflow: 'hidden' },
  loadingLocation: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
  },
  image: { width: width * 0.13, height: width * 0.13, borderRadius: 50, marginLeft: 10 },
  infoSection: { flex: 1, marginLeft: 10 },


  verticalImage: {
    width: width * 0.2,
    height: width * 0.2,
    borderRadius: 50,
  },

  verticalName: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },

  verticalDesignation: {
    fontSize: 13,
    textAlign: 'center',
  },
  profileImage: {
    width: width * 0.12,
    height: width * 0.12,
    borderRadius: 50,
  },
  name: { fontSize: 16, fontWeight: '600', textAlign: 'center' },
  designation: { fontSize: 13, marginTop: 4, textAlign: 'center' },


});