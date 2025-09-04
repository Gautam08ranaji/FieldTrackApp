import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@react-navigation/native";
import React, { useEffect, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { RFValue } from "react-native-responsive-fontsize";

type QA = {
  id: string;
  question: string;
  answer: string;
  children: QA[];
};

type Message = {
  id: string;
  text: string;
  sender: "user" | "bot";
};

const { width, height } = Dimensions.get("window");
const AVATAR_SIZE = RFValue(44);
const BUBBLE_MAX_WIDTH = width * 0.75;

const allStaticQA: QA[] = [
  {
    id: "q1",
    question: "What are your working hours?",
    answer: "We work from 9 AM to 6 PM, Monday to Friday.",
    children: [
      {
        id: "q1-1",
        question: "Are you open on weekends?",
        answer: "No, we are closed on weekends.",
        children: [],
      },
      {
        id: "q1-2",
        question: "Do you offer holiday support?",
        answer: "Yes, emergency support is available on holidays.",
        children: [],
      },
    ],
  },
  {
    id: "q2",
    question: "How can I reset my password?",
    answer: "To reset your password, click on 'Forgot Password' on the login screen.",
    children: [
      {
        id: "q2-1",
        question: "I forgot my email, what to do?",
        answer: "Please contact support to recover your account.",
        children: [],
      },
    ],
  },
  {
    id: "q3",
    question: "Where can I find my order history?",
    answer: "Order history is available in your profile under 'Orders' section.",
    children: [],
  },
];

export default function ChatScreen() {
  const { colors } = useTheme();
  const flatListRef = useRef<FlatList>(null);

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      text: "Welcome! Please select one of the questions related to your query",
      sender: "bot",
    },
  ]);

  const [staticQA, setStaticQA] = useState<QA[]>(allStaticQA);
  const [currentChildren, setCurrentChildren] = useState<QA[] | null>(null);
  const [showMainMenu, setShowMainMenu] = useState(false);
  const [liveChatActive, setLiveChatActive] = useState(false);
  const [liveChatInput, setLiveChatInput] = useState("");

  useEffect(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const onSelectQuestion = (qa: QA) => {
    const userMsg: Message = { id: `u_${Date.now()}`, text: qa.question, sender: "user" };
    const botMsg: Message = { id: `b_${Date.now() + 1}`, text: qa.answer, sender: "bot" };

    setMessages((prev) => [...prev, userMsg, botMsg]);

    if (qa.children.length > 0) {
      setCurrentChildren(qa.children);
      setStaticQA((prev) => prev.filter((q) => q.id !== qa.id));
    } else {
      setCurrentChildren(null);
    }
    setShowMainMenu(true);
    setLiveChatActive(false);
    setLiveChatInput("");
  };

  const onGoBack = () => {
    setCurrentChildren(null);
    setShowMainMenu(false);
    setLiveChatActive(false);
    setLiveChatInput("");
  };

  const onMainMenu = () => {
    setStaticQA(allStaticQA);
    setMessages([
      {
        id: "welcome",
        text: "Welcome! Please select one of the questions related to your query",
        sender: "bot",
      },
    ]);
    setCurrentChildren(null);
    setShowMainMenu(false);
    setLiveChatActive(false);
    setLiveChatInput("");
  };

  const onTalkWithExecutive = () => {
    setLiveChatActive(true);
    setCurrentChildren(null);
    setShowMainMenu(false);
    setStaticQA([]);
    setMessages((prev) => [
      ...prev,
      {
        id: `b_${Date.now()}`,
        text: "You are now connected with our executive. Please type your message.",
        sender: "bot",
      },
    ]);
  };

  const onSendLiveChatMessage = () => {
    if (!liveChatInput.trim()) return;

    const userMsg: Message = {
      id: `u_${Date.now()}`,
      text: liveChatInput.trim(),
      sender: "user",
    };
    const botMsg: Message = {
      id: `b_${Date.now() + 1}`,
      text: "Thank you for your message. Our executive will respond shortly.",
      sender: "bot",
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setLiveChatInput("");
  };

  const renderItem = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageContainer,
        item.sender === "user"
          ? [styles.userContainer, { backgroundColor: colors.primary }]
          : [styles.botContainer, { backgroundColor: colors.card }],
      ]}
    >
      <Text
        style={[
          styles.messageText,
          item.sender === "user"
            ? [styles.userText]
            : [styles.botText, { color: colors.text }],
        ]}
      >
        {item.text}
      </Text>
    </View>
  );

  const renderQuestions = (questions: QA[]) =>
    questions.map((qa) => (
      <TouchableOpacity
        key={qa.id}
        style={[styles.questionButton, { backgroundColor: colors.primary }]}
        onPress={() => onSelectQuestion(qa)}
      >
        <Text style={{ color: "#fff", padding: RFValue(10) }}>{qa.question}</Text>
      </TouchableOpacity>
    ));

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? RFValue(90) : 0}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          { borderBottomColor: colors.border, backgroundColor: colors.background },
        ]}
      >
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Ionicons name="chatbubbles-outline" size={RFValue(24)} color="#fff" />
        </View>
        <View>
          <Text style={[styles.botName, { color: colors.text }]}>Support bot</Text>
          <Text style={[styles.onlineStatus, { color: "green" }]}>● Online</Text>
        </View>
      </View>

      {/* Chat */}
      <FlatList
        ref={flatListRef}
        style={{ flex: 1 }}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: RFValue(16), flexGrow: 1 }}
        ListFooterComponent={
          <View style={{ marginTop: RFValue(16), alignItems: "center" }}>
            {currentChildren ? (
              <>
                {renderQuestions(currentChildren)}
                <TouchableOpacity
                  style={[styles.questionButton, { backgroundColor: colors.primary }]}
                  onPress={onTalkWithExecutive}
                >
                  <Text style={{ color: "#fff", padding: RFValue(10), textAlign: "center" }}>
                    Talk with our executive
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.questionButton, { backgroundColor: "#666" }]}
                  onPress={onGoBack}
                >
                  <Text style={{ color: "#fff", padding: RFValue(10), textAlign: "center" }}>
                    ← Back to Questions
                  </Text>
                </TouchableOpacity>
              </>
            ) : !showMainMenu && staticQA.length > 0 ? (
              <>
                {renderQuestions(staticQA)}
                <TouchableOpacity
                  style={[styles.questionButton, { backgroundColor: colors.primary }]}
                  onPress={onTalkWithExecutive}
                >
                  <Text style={{ color: "#fff", padding: RFValue(10), textAlign: "center" }}>
                    Talk with our executive
                  </Text>
                </TouchableOpacity>
              </>
            ) : null}

            {showMainMenu && !currentChildren && !liveChatActive && (
              <TouchableOpacity
                style={[styles.questionButton, { backgroundColor: colors.primary }]}
                onPress={onMainMenu}
              >
                <Text style={{ color: "#fff", padding: RFValue(10), textAlign: "center" }}>
                  Go to Main Menu
                </Text>
              </TouchableOpacity>
            )}
          </View>
        }
      />

      {/* Input */}
      {liveChatActive && (
        <View
          style={[
            styles.inputRow,
            { borderColor: colors.border, backgroundColor: colors.background },
          ]}
        >
          <View style={[styles.inputWrapper, { backgroundColor: colors.card }]}>
            <TouchableOpacity>
              <Ionicons name="add" size={RFValue(20)} color={colors.text} />
            </TouchableOpacity>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Write anything..."
              placeholderTextColor={colors.text + "99"}
              value={liveChatInput}
              onChangeText={setLiveChatInput}
              autoFocus
              returnKeyType="send"
              onSubmitEditing={onSendLiveChatMessage}
            />
            <TouchableOpacity
              onPress={onSendLiveChatMessage}
              style={[styles.sendButton, { backgroundColor: colors.primary }]}
            >
              <Ionicons name="arrow-up" size={RFValue(18)} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  header: {
    flexDirection: "row",
    padding: RFValue(12),
    borderBottomWidth: 1,
    alignItems: "center",
  },

  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    justifyContent: "center",
    alignItems: "center",
    marginRight: RFValue(12),
  },

  botName: {
    fontWeight: "bold",
    fontSize: RFValue(16),
  },

  onlineStatus: {
    fontSize: RFValue(12),
    marginTop: RFValue(2),
  },

  messageContainer: {
    maxWidth: BUBBLE_MAX_WIDTH,
    padding: RFValue(12),
    borderRadius: RFValue(20),
    marginVertical: RFValue(6),
  },

  userContainer: {
    alignSelf: "flex-end",
    borderTopRightRadius: 0,
  },

  botContainer: {
    alignSelf: "flex-start",
    borderTopLeftRadius: 0,
  },

  messageText: { fontSize: RFValue(14) },
  userText: { color: "#fff" },
  botText: {},

  questionButton: {
    borderRadius: RFValue(8),
    marginVertical: RFValue(4),
    width: "80%",
    alignSelf: "flex-end",
  },

  inputRow: {
    borderTopWidth: 1,
    padding: RFValue(8),
    bottom:RFValue(80)
  },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: RFValue(24),
    paddingHorizontal: RFValue(12),
  },

  input: {
    flex: 1,
    height: RFValue(40),
    paddingHorizontal: RFValue(12),
    fontSize: RFValue(14),
  },

  sendButton: {
    borderRadius: RFValue(20),
    padding: RFValue(8),
    marginLeft: RFValue(8),
    justifyContent: "center",
    alignItems: "center",
  },
});
