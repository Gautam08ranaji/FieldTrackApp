import { RootState } from '@/redux/store';
import { getClosedTasklists } from '@/services/api/getClosedTasklists';
import { submitTaskClaim } from '@/services/api/taskClaim';
import { Ionicons } from '@expo/vector-icons';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import axios from 'axios';

import * as DocumentPicker from 'expo-document-picker';
import { useFocusEffect } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import { useSelector } from 'react-redux';
import { useAppTheme } from '../../../theme/ThemeContext';

interface Ticket {
  id: string;
  ticketNo: string;
}

interface ExpenseCategory {
  id: number;
  name: string;
}

const AddExpenseScreen = () => {
  const { t } = useTranslation();
  const user = useSelector((state: RootState) => state.user);
  // const { colors } = useTheme();
  const { theme, toggleTheme, mode } = useAppTheme();
  const tabBarHeight = useBottomTabBarHeight();
   const colors = theme.colors;
const dark = mode === 'dark';
  const [taskOpen, setTaskOpen] = useState(false);
  const [taskValue, setTaskValue] = useState<string | null>(null);
  const [openTickets, setOpenTickets] = useState<Ticket[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>([]);
  const [formData, setFormData] = useState<Record<
    string,
    { amount: string; note: string; attachment: any }
  >>({});
  const [addedCategoriesMap, setAddedCategoriesMap] = useState<Record<string, string[]>>({});

  useEffect(() => {
    if (taskOpen) setFormData({});
  }, [taskOpen]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
      fetchSiteExpenses();
    }, [])
  );

  const handleInputChange = useCallback(
    (categoryId: string, field: 'amount' | 'note' | 'attachment', value: any) => {
      setFormData(prev => ({
        ...prev,
        [categoryId]: {
          ...prev[categoryId],
          [field]: value,
        },
      }));
    },
    []
  );

  const handleAttachmentPick = useCallback(async (categoryId: string) => {
    const result = await DocumentPicker.getDocumentAsync({
      type: 'application/pdf',
      copyToCacheDirectory: true,
    });

    if (result.assets?.length) {
      const file = result.assets[0];
      const fileUri = file.uri;

      const response = await fetch(fileUri);
      const blob = await response.blob();
      const reader = new FileReader();

      reader.onloadend = () => {
        const base64data = (reader.result as string).split(',')[1];
        handleInputChange(categoryId, 'attachment', {
          ...file,
          base64: base64data,
        });
      };

      reader.readAsDataURL(blob);
    }
  }, [handleInputChange]);

  const handleSubmitClaim = async ({
    categoryId,
    catType,
    amount,
    note,
    base64,
  }: {
    categoryId: string;
    catType: string;
    amount: string;
    note: string;
    base64: string;
  }) => {
    try {
      const result = await submitTaskClaim({
        szAPIKey: user.token,
        szDeviceType: Platform.OS,
        strUserId: user.id,
        TaskId: taskValue!,
        ExpenseType: catType,
        ExpenseAmount: amount,
        ClaimDateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
        ClaimRemarks: note,
        strbyte: base64,
        FileExtension: '.pdf',
        DocumentName: 'expense_doc',
        DocumentFileName: 'expense_doc.pdf',
      });

      console.log('Claim Submitted:', result);
    } catch (err) {
      console.error('Failed to submit claim', err);
    }
  };

  const handleSave = useCallback(
    
  async (categoryId: string, catType: string) => {
    
    if (!taskValue) {
      Alert.alert(t('AddExpenseScreen.missingTask'), t('AddExpenseScreen.pleaseSelectTask'));
      return;
    }

    const data = formData[categoryId];
    if (!data?.amount || !data.note || !data.attachment?.base64) {
      Alert.alert(t('AddExpenseScreen.missingFields'), t('AddExpenseScreen.pleaseFillAllFields'));
      return;
    }


    // ✅ Use handleClaimSubmit here
    await handleClaimSubmit({
      taskId: taskValue,
      expenseType: catType,
      amount: data.amount,
      note: data.note,
      base64: data.attachment.base64,
      token: user.token,
      userId: user.id,
    });

    setAddedCategoriesMap(prev => ({
      ...prev,
      [taskValue]: [...(prev[taskValue] || []), categoryId],
    }));

    setFormData(prev => {
      const updated = { ...prev };
      delete updated[categoryId];
      return updated;
    });

    const selectedCat = expenseCategories.find(cat => cat.id.toString() === categoryId);
    Alert.alert(
      t('AddExpenseScreen.saved'),
      t('AddExpenseScreen.expenseSaved', { category: selectedCat?.name || '' })
    );
  },
  [taskValue, formData, expenseCategories, t, user]
);


  const handleClaimSubmit = async ({
  taskId,
  expenseType,
  amount,
  note,
  base64,
  token,
  userId,
}: {
  taskId: string;
  expenseType: string;
  amount: string;
  note: string;
  base64: string;
  token: string;
  userId: number;
}) => {
  try {
console.log("hii");

    console.log(expenseType , amount);
    console.log(note);
    
    const result = await submitTaskClaim({
      szAPIKey: token,
      szDeviceType: Platform.OS,
      strUserId: userId,
      TaskId: taskId,
      ExpenseType: expenseType,
      ExpenseAmount: amount,
      ClaimDateTime: new Date().toISOString().slice(0, 19).replace('T', ' '),
      ClaimRemarks: note,
      strbyte: base64,
      FileExtension: '.pdf',
      DocumentName: 'expense_doc',
      DocumentFileName: 'expense_doc.pdf',
    });

    console.log('Claim submitted:', result);
    return result;
  } catch (error) {
    console.error('Submit error:', error);
    Alert.alert('Error', 'Failed to submit task claim');
    throw error;
  }
};


  const availableCategories = useMemo(() => {
    if (!taskValue) return [];
    const added = addedCategoriesMap[taskValue] || [];
    return expenseCategories.filter(cat => !added.includes(cat.id.toString()));
  }, [taskValue, addedCategoriesMap, expenseCategories]);

  const fetchSiteExpenses = async () => {
    if (!user.token || !user.id) {
      console.warn('Token or User ID missing in Redux store');
      return;
    }

    try {
      const response = await axios.post(
        'http://43.230.203.249/Workforce/Services/MobileSerivce.asmx/GetSiteExpenses',
        new URLSearchParams({
          szAPIKey: user.token,
          szDeviceType: Platform.OS,
          strUserId: user.id.toString(),
        }).toString(),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, responseType: 'text' }
      );

      const parsed = JSON.parse(response.data);
      if (parsed?.SiteExpenses) setExpenseCategories(parsed.SiteExpenses);
    } catch (error) {
      console.error('Error fetching site expenses:', error);
    }
  };

  const fetchData = async () => {
    try {
      const result = await getClosedTasklists({
        szAPIKey: user.token,
        szDeviceType: Platform.OS,
        UserId: user.id,
      });

      const closedTasks = result?.TaskClosedList ?? [];

      const mappedTickets: Ticket[] = closedTasks.map((task: any) => ({
        id: String(task.TaskId),
        ticketNo: task.TaskNo,
      }));

      setOpenTickets(mappedTickets);
    } catch (err) {
      console.error('Error fetching closed tasklists:', err);
    }
  };


  const taskItems = useMemo(
    () => openTickets.map(ticket => ({ label: ticket.ticketNo, value: ticket.id })),
    [openTickets]
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingBottom: tabBarHeight + 40 }]}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={[styles.heading, { color: colors.text }]}>{t('AddExpenseScreen.addExpense')}</Text>

          <Text style={[styles.label, { color: colors.text }]}>{t('AddExpenseScreen.ticketNo')}</Text>
          <DropDownPicker
            open={taskOpen}
            value={taskValue}
            items={taskItems}
            setOpen={setTaskOpen}
            setValue={setTaskValue}
            setItems={() => {}}
            placeholder={t('AddExpenseScreen.selectTicket')}
            style={{ borderColor: colors.border }}
            dropDownContainerStyle={{ borderColor: colors.border }}
            listMode="SCROLLVIEW"
            zIndex={3000}
            zIndexInverse={1000}
          />

          {taskValue &&
            availableCategories.map(cat => {
              const catType = cat.name.toString();
              const catId = cat.id.toString();
              const data = formData[catId] || { amount: '', note: '', attachment: null };

              return (
                <View key={catId} style={[styles.card, { borderColor: colors.border }]}>
                  <Text style={[styles.cardTitle, { color: colors.text }]}>{cat.name}</Text>

                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                    placeholder={t('AddExpenseScreen.amount')}
                    placeholderTextColor={colors.text + '88'}
                    keyboardType="decimal-pad"
                    value={data.amount}
                    onChangeText={val => handleInputChange(catId, 'amount', val)}
                  />

                  <TextInput
                    style={[styles.input, { borderColor: colors.border, color: colors.text }]}
                    placeholder={t('AddExpenseScreen.note')}
                    placeholderTextColor={colors.text + '88'}
                    value={data.note}
                    onChangeText={val => handleInputChange(catId, 'note', val)}
                  />

                  <TouchableOpacity
                    style={[styles.attachBtn, { borderColor: colors.border }]}
                    onPress={() => handleAttachmentPick(catId)}
                  >
                    <Ionicons name="attach-outline" size={20} color={colors.text} style={styles.attachIcon} />
                    <Text style={{ color: colors.text }}>
                      {data.attachment?.name || t('AddExpenseScreen.attachBill')}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity style={styles.button} onPress={() => handleSave(catId, catType)}>
                    <Text style={styles.buttonText}>{t('AddExpenseScreen.addExpenseButton')}</Text>
                  </TouchableOpacity>
                </View>
              );
            })}

          {taskValue && availableCategories.length === 0 && (
            <Text style={{ marginTop: 20, textAlign: 'center', color: colors.text }}>
              {t('AddExpenseScreen.allExpensesAdded')}
            </Text>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddExpenseScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scroll: { paddingHorizontal: 16 },
  heading: { fontSize: 20, fontWeight: '700', marginVertical: 20, textAlign: 'center' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    fontSize: 14,
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#FF6B00',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { fontWeight: '700', color: '#000' },
  card: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', marginBottom: 8 },
  attachBtn: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  attachIcon: { marginRight: 8 },
});