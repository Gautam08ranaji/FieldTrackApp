import { useTheme } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Image,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';

export default function EditProfileScreen() {
    const { colors } = useTheme();
    const { t } = useTranslation();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [profileImage, setProfileImage] = useState<string | null>(null);

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            alert(t('EditProfile.permissionDenied'));
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            setProfileImage(result.assets[0].uri);
        }
    };

    const handleSave = () => {
        // TODO: integrate save logic with backend
        console.log('Profile updated:', { name, email, phone });
    };

    return (
        <ScrollView
            contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}
            showsVerticalScrollIndicator={false}
        >

            <TouchableOpacity style={styles.imageWrapper} onPress={pickImage}>
                {profileImage ? (
                    <Image
                        source={{ uri: profileImage }}
                        style={[
                            styles.profileImage,
                            { borderColor: colors.primary },
                        ]}
                    />
                ) : (
                    <Image
                        source={require('../../../assets/images/avatar.png')}
                        style={[
                            styles.profileImage,
                            { borderColor: colors.primary },
                        ]}
                    />
                )}


                <View style={[styles.editIconWrapper, { backgroundColor: colors.primary }]}>
                    <Icon name="pencil" size={14} color="#fff" />
                </View>
            </TouchableOpacity>


            <View style={[styles.card, { backgroundColor: colors.card }]}>
                <Text style={[styles.label, { color: colors.text }]}>{t('EditProfile.name')}</Text>
                <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder={t('EditProfile.namePlaceholder')}
                    placeholderTextColor={`${colors.text}88`}
                    value={name}
                    onChangeText={setName}
                />

                <Text style={[styles.label, { color: colors.text }]}>{t('EditProfile.email')}</Text>
                <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder={t('EditProfile.emailPlaceholder')}
                    placeholderTextColor={`${colors.text}88`}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                />

                <Text style={[styles.label, { color: colors.text }]}>{t('EditProfile.phone')}</Text>
                <TextInput
                    style={[styles.input, { color: colors.text, borderColor: colors.border }]}
                    placeholder={t('EditProfile.phonePlaceholder')}
                    placeholderTextColor={`${colors.text}88`}
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                />
            </View>


            <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: colors.primary }]}
                onPress={handleSave}
            >
                <Text style={styles.saveButtonText}>{t('EditProfile.save')}</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        padding: 16,
        paddingBottom: 40,
    },
    imageWrapper: {
        alignSelf: 'center',
        marginBottom: 20,
        
    },
    profileImage: {
        width: 110,
        height: 110,
        borderRadius: 55,
        borderWidth: 3,
        
    },
    editIconWrapper: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        width: 28,
        height: 28,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
    },
    imagePlaceholder: {
        width: 110,
        height: 110,
        borderRadius: 55,
        justifyContent: 'center',
        alignItems: 'center',
    },
    card: {
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        elevation: 3,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 6,
    },
    input: {
        height: 44,
        borderWidth: 1,
        borderRadius: 10,
        paddingHorizontal: 12,
        marginBottom: 14,
        fontSize: 15,
    },
    saveButton: {
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    saveButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 16,
    },
});
