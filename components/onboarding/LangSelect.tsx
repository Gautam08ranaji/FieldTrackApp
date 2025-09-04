import { Ionicons } from '@expo/vector-icons';
import AntDesign from '@expo/vector-icons/AntDesign';
import { useRef, useState } from 'react';
import {
  LayoutChangeEvent,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import i18n from '../../i18n';

interface LangSelectProps {
  style?: ViewStyle; // Made optional
  onLanguageChange: () => void; // Callback function to notify the parent
}

export default function LangSelect({ style, onLanguageChange }: LangSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    switch (i18n.language) {
      case 'hi':
        return 'Hindi';
      case 'mr':
        return 'Marathi';
      case 'ta':
        return 'Telugu';
      case 'ta':
        return 'Tamil';
      case 'bn':
        return 'Bengoli';
      default:
        return 'English';
    }
  });
  const [buttonWidth, setButtonWidth] = useState(0);
  const buttonRef = useRef(null);

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'hi', label: 'Hindi' },
    { code: 'mr', label: 'Marathi' },
    { code: 'te', label: 'Telugu' },
    { code: 'ta', label: 'Tamil' },
    { code: 'bn', label: 'Bengoli' },
  ];

  const changeLanguage = async (lang: string, label: string) => {
    try {
      await i18n.changeLanguage(lang);
      setSelectedLanguage(label);
      setIsOpen(false);
      onLanguageChange(); // Notify parent
    } catch (err) {
      console.error('Failed to change language:', err);
    }
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    const { width } = event.nativeEvent.layout;
    setButtonWidth(width);
  };

  return (
    <View style={style}>
      <TouchableOpacity
        ref={buttonRef}
        onLayout={handleLayout}
        style={styles.button}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.7}
      >
        <Ionicons name="globe-outline" size={14} color="#374151" />
        <Text style={styles.buttonText}>{selectedLanguage}</Text>
        <AntDesign
          name="caretdown"
          size={12}
          color="#374151"
          style={[styles.chevron, isOpen && styles.chevronUp]}
        />
      </TouchableOpacity>
      {isOpen && (
        <View style={[styles.dropdown, { width: buttonWidth }]}>
          {languages.map(({ code, label }) => (
            <TouchableOpacity
              key={code}
              style={styles.option}
              onPress={() => changeLanguage(code, label)}
            >
              <Text style={styles.optionText}>{label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(2, 23, 26, 0.2)',
    borderRadius: 4,
    zIndex: 1,
  },
  buttonText: {
    marginLeft: 4,
    fontFamily: 'BarlowMedium',
  },
  chevron: {
    marginLeft: 4,
  },
  chevronUp: {
    transform: [{ rotate: '180deg' }],
  },
  dropdown: {
    position: 'absolute',
    top: '100%',
    backgroundColor: 'white',
    borderRadius: 4,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    zIndex: 2,
  },
  option: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  optionText: {
    fontSize: 14,
    color: '#374151',
    fontFamily: 'BarlowMedium',
  },
}); 
 