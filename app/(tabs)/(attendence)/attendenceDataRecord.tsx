// app/(tabs)/(attendance)/EmployeeListScreen.tsx
import ProfileHeader from "@/components/ProfileHeader";
import { useAppTheme } from "@/theme/ThemeContext";
import dayjs from "dayjs";
import React, { useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";

const { width, height } = Dimensions.get("window");

// Dummy Employee Data
const employees = [
  { id: "1", name: "Rahul Sharma", status: "present", attendanceDate: "2025-09-22" },
  { id: "2", name: "Neha Verma", status: "absent", attendanceDate: "2025-09-22" },
  { id: "3", name: "Amit Singh", status: "present", attendanceDate: "2025-09-21" },
  { id: "4", name: "Priya Gupta", status: "present", attendanceDate: "2025-09-20" },
  { id: "5", name: "Vikas Kumar", status: "absent", attendanceDate: "2025-09-19" },
  { id: "6", name: "Vishal Sekhawat", status: "present", attendanceDate: "2025-09-12" },  
  { id: "7", name: "Gautam Rana", status: "present", attendanceDate: "2025-09-02" },  
];

// Placeholder group photos for each date
const groupPhotos: { [key: string]: string } = {
  "2025-08-22": "https://images.pexels.com/photos/853168/pexels-photo-853168.jpeg",
  "2025-08-21": "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg",
  "2025-08-20": "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg",
  "2025-08-19": "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg",
  "2025-08-12": "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg",
  "2025-08-02": "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg",
};

const EmployeeListScreen: React.FC = () => {
  const { theme } = useAppTheme();
  const colors = theme.colors;

  const [selectedTab, setSelectedTab] = useState<"today" | "weekly" | "monthly">("today");

  // Filter employees based on tab
  const filteredEmployees = employees.filter((e) => {
    const today = dayjs();
    const empDate = dayjs(e.attendanceDate);
    if (selectedTab === "today") return empDate.isSame(today, "day");
    if (selectedTab === "weekly") return empDate.isSame(today, "week");
    if (selectedTab === "monthly") return empDate.isSame(today, "month");
    return true;
  });

  // Group employees by date
const groupedEmployees = filteredEmployees.reduce((acc: { [key: string]: typeof employees[0][] }, emp: typeof employees[0]) => {
  if (!acc[emp.attendanceDate]) acc[emp.attendanceDate] = [];
  acc[emp.attendanceDate].push(emp);
  return acc;
}, {} as { [key: string]: typeof employees[0][] });


  const dates = Object.keys(groupedEmployees).sort((a, b) => dayjs(b).unix() - dayjs(a).unix());

  const renderEmployee = (item: typeof employees[0]) => {
    const isPresent = item.status === "present";
    return (
      <View style={[styles.cardWrapper, { shadowColor: colors.grey, backgroundColor: colors.card }]}>
        <View style={styles.cardContent}>
          <View style={styles.row}>
            <Icon name="user-circle" size={40} color={colors.primary} style={{ marginRight: 15 }} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
              <Text style={[styles.status, { color: isPresent ? "#4CAF50" : "#E53935" }]}>{isPresent ? "Present" : "Absent"}</Text>
              <Text style={{ color: colors.text, fontSize: 12 }}>{dayjs(item.attendanceDate).format("DD MMM YYYY")}</Text>
            </View>
            <TouchableOpacity>
              <Icon name="chevron-right" size={12} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ProfileHeader />

      {/* Tabs with badges */}
      <View style={styles.tabRow}>
        {["today", "weekly", "monthly"].map((tab) => {
          const isActive = selectedTab === tab;
          const count = tab === "today" ? filteredEmployees.filter((e) => dayjs(e.attendanceDate).isSame(dayjs(), "day")).length
            : tab === "weekly"
            ? filteredEmployees.filter((e) => dayjs(e.attendanceDate).isSame(dayjs(), "week")).length
            : filteredEmployees.filter((e) => dayjs(e.attendanceDate).isSame(dayjs(), "month")).length;
          const color = tab === "today" ? "#FF5733" : tab === "weekly" ? "#FF9800" : "#4CAF50";

          return (
            <TouchableOpacity
              key={tab}
              onPress={() => setSelectedTab(tab as any)}
              style={[styles.tabItem, isActive && { borderBottomWidth: 3, borderBottomColor: color }]}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                <Text style={[styles.tabText, isActive && { color }]}>{tab.charAt(0).toUpperCase() + tab.slice(1)}</Text>
                {count > 0 && (
                  <View style={[styles.badge, { backgroundColor: color }]}>
                    <Text style={styles.badgeText}>{count}</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={dates}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.scrollContainer}
        renderItem={({ item: date }) => (
          <View style={{ marginBottom: 20 }}>
            {/* Date Title */}
            <Text style={[styles.dateTitle, { color: colors.text }]}>{dayjs(date).format("DD MMM YYYY")}</Text>

            {/* Group Photo */}
            <Image
              source={{ uri: groupPhotos[date] }}
              style={styles.groupPhoto}
              resizeMode="cover"
            />

            {/* Employees under this date */}
            {groupedEmployees[date].map((emp) => renderEmployee(emp))}
          </View>
        )}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={{ color: colors.text, textAlign: "center", marginTop: 20 }}>No employees found</Text>}
      />
    </SafeAreaView>
  );
};

export default EmployeeListScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContainer: {
    paddingHorizontal: width * 0.05,
    paddingBottom: height * 0.2,
  },
  tabRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginVertical: 10,
    borderBottomWidth: 1,
    borderColor: "#ccc",
    marginBottom: 15,
  },
  tabItem: {
    paddingVertical: 10,
    paddingHorizontal: 10,
  },
  tabText: {
    fontSize: width * 0.045,
    fontWeight: "bold",
    color: "#888",
  },
  badge: {
    minWidth: 20,
    paddingHorizontal: 6,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    left: -6,
    bottom: 8,
  },
  badgeText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
  },
  cardWrapper: {
    borderRadius: 12,
    marginBottom: 12,
    shadowOpacity: 0.1,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    overflow: "hidden",
  },
  cardContent: {
    padding: 15,
    borderRadius: 12,
  },
  row: { flexDirection: "row", alignItems: "center" },
  name: { fontSize: width * 0.045, fontWeight: "600" },
  status: { fontSize: width * 0.04, marginTop: 3 },
  groupPhoto: {
    width: "100%",
    height: height * 0.2,
    borderRadius: 12,
    marginBottom: 10,
  },
  dateTitle: {
    fontSize: width * 0.045,
    fontWeight: "700",
    marginBottom: 8,
  },
});