import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useTheme } from '@react-navigation/native';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next'; // ✅ i18n hook
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';

const screenWidth = Dimensions.get('window').width;

interface EventItem {
  id: string;
  employeeName: string;
  status: 'Present' | 'Absent' | 'Leave';
}

type TabType = 'Today' | 'Weekly' | 'Monthly';

const generateFakeData = (): Record<string, EventItem[]> => {
  const data: Record<string, EventItem[]> = {};
  const employees = ['John Doe', 'Jane Smith', 'Alice Johnson', 'Mark Lee', 'Emma Stone'];
  const statuses: EventItem['status'][] = ['Present', 'Absent', 'Leave'];

  for (let day = 1; day <= 31; day++) {
    const date = `2025-07-${day.toString().padStart(2, '0')}`;
    data[date] = employees.map((name, index) => ({
      id: `${day}-${index}`,
      employeeName: name,
      status: statuses[Math.floor(Math.random() * statuses.length)],
    }));
  }

  return data;
};

const fakeApiData = generateFakeData();

const CustomAgenda = () => {
  const { t } = useTranslation(); // ✅ use i18n
  const [selectedDate, setSelectedDate] = useState('');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [calendarVisible, setCalendarVisible] = useState(true);
  const [tab, setTab] = useState<TabType>('Today');
  const { colors, dark } = useTheme();

  const [showPicker, setShowPicker] = useState(false);
  const [pickerDate, setPickerDate] = useState(new Date());

  const today = new Date().toISOString().split('T')[0];

  const getWeekRange = (dateStr: string) => {
    const date = new Date(dateStr);
    const start = new Date(date);
    const end = new Date(date);
    start.setDate(date.getDate() - date.getDay());
    end.setDate(date.getDate() + (6 - date.getDay()));
    return { start, end };
  };

  const loadEvents = (date: string, type: TabType = tab) => {
    setLoading(true);
    setEvents([]);

    if (new Date(date) > new Date()) {
      setEvents([]);
      setLoading(false);
      return;
    }

    setTimeout(() => {
      let filteredEvents: EventItem[] = [];

      if (type === 'Today') {
        filteredEvents = fakeApiData[date] || [];
      } else if (type === 'Weekly') {
        const { start, end } = getWeekRange(date);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const dStr = d.toISOString().split('T')[0];
          if (new Date(dStr) <= new Date()) {
            filteredEvents.push(...(fakeApiData[dStr] || []));
          }
        }
      } else if (type === 'Monthly') {
        const [year, month] = date.split('-');
        Object.keys(fakeApiData).forEach((key) => {
          if (key.startsWith(`${year}-${month}`) && new Date(key) <= new Date()) {
            filteredEvents.push(...fakeApiData[key]);
          }
        });
      }

      setEvents(filteredEvents);
      setLoading(false);
    }, 300);
  };

  const groupedEvents = (): Record<string, EventItem[]> => {
    const grouped: Record<string, EventItem[]> = {};
    if (tab === 'Today') {
      grouped[selectedDate] = events;
    } else {
      events.forEach((event) => {
        const [day] = event.id.split('-');
        const dateKey = `2025-07-${day.padStart(2, '0')}`;
        if (!grouped[dateKey]) grouped[dateKey] = [];
        grouped[dateKey].push(event);
      });
    }
    return grouped;
  };

  const grouped = groupedEvents();

  useEffect(() => {
    const initialDate = today;
    setSelectedDate(initialDate);
    loadEvents(initialDate, 'Today');
  }, []);

  const markedDates = {
    [selectedDate]: { selected: true, selectedColor: colors.primary },
    ...Object.keys(fakeApiData).reduce((acc, date) => {
      if (new Date(date) <= new Date()) {
        acc[date] = acc[date] || { marked: true };
      }
      return acc;
    }, {} as any),
  };

  const onMonthSelect = (_event: any, date?: Date) => {
    setShowPicker(false);
    if (date) {
      const selected = new Date(date);
      const dateStr = `${selected.getFullYear()}-${String(selected.getMonth() + 1).padStart(2, '0')}-01`;
      setSelectedDate(dateStr);
      setTab('Monthly');
      loadEvents(dateStr, 'Monthly');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.heading, { color: colors.primary }]}>
          {t('attendanceRecord.title')}
        </Text>
        <TouchableOpacity onPress={() => setCalendarVisible((prev) => !prev)}>
          <Ionicons name="calendar" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {calendarVisible && (
        <>
          <TouchableOpacity
            style={styles.monthPicker}
            onPress={() => setShowPicker(true)}
          >
            <Text style={{ color: colors.text, fontSize: 16 }}>
              {new Date(selectedDate).toLocaleString('default', {
                month: 'long',
                year: 'numeric',
              })}
            </Text>
            <Ionicons name="chevron-down" size={18} color={colors.text} />
          </TouchableOpacity>

          <Calendar
            onDayPress={(day: DateData) => {
              if (new Date(day.dateString) > new Date()) return;
              setSelectedDate(day.dateString);
              setTab('Today');
              loadEvents(day.dateString, 'Today');
            }}
            markedDates={markedDates}
            maxDate={today}
            disableAllTouchEventsForDisabledDays={true}
            theme={{
              backgroundColor: colors.background,
              calendarBackground: colors.background,
              dayTextColor: colors.text,
              selectedDayTextColor: '#fff',
              selectedDayBackgroundColor: colors.primary,
              todayTextColor: colors.primary,
              dotColor: colors.primary,
              arrowColor: colors.primary,
              monthTextColor: colors.primary,
              textSectionTitleColor: dark ? '#aaa' : '#555',
            }}
          />
        </>
      )}

      {showPicker && (
        <DateTimePicker
          value={pickerDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'calendar'}
          onChange={onMonthSelect}
        />
      )}

      {/* Tabs */}
      <View style={styles.tabContainer}>
        {['Today', 'Weekly', 'Monthly'].map((item) => (
          <TouchableOpacity
            key={item}
            onPress={() => {
              const selected = item as TabType;
              setTab(selected);
              const baseDate = selected === 'Today' ? today : selectedDate;
              setSelectedDate(baseDate);
              loadEvents(baseDate, selected);
            }}
            style={[
              styles.tabButton,
              {
                backgroundColor: tab === item ? colors.primary : 'transparent',
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.tabText, { color: tab === item ? '#000' : colors.text }]}>
              {t(`attendanceRecord.tabs.${item.toLowerCase()}`)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* attendanceRecord List */}
      {loading ? (
        <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
      ) : Object.keys(grouped).length === 0 ? (
        <Text style={[styles.noDataText, { color: colors.text }]}>
          {t('attendanceRecord.noData')}
        </Text>
      ) : (
        Object.entries(grouped).map(([date, items]) => {
          const dayName = new Date(date).toLocaleDateString('en-US', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
          });

          return (
            <View key={date} style={styles.daySection}>
              <Text style={[styles.dateHeader, { color: colors.text }]}>
                {dayName} ({date})
              </Text>
              {items.map((item) => (
                <View key={item.id} style={[styles.card, { backgroundColor: colors.card }]}>
                  <Text style={[styles.cardText, { color: colors.text }]}>{item.employeeName}</Text>
                  <View
                    style={[
                      styles.badge,
                      {
                        backgroundColor:
                          item.status === 'Present'
                            ? '#4CAF50'
                            : item.status === 'Absent'
                            ? '#F44336'
                            : '#FFC107',
                      },
                    ]}
                  >
                    <Text style={styles.badgeText}>
                      {t(`attendanceRecord.status.${item.status.toLowerCase()}`)}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          );
        })
      )}
    </ScrollView>
  );
};

export default CustomAgenda;


const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  loader: {
    marginTop: 20,
  },
  noDataText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
  daySection: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  dateHeader: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  card: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardText: {
    fontSize: 16,
    fontWeight: '500',
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    width: 80,
    alignItems: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  tabButton: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  monthPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
  },
});