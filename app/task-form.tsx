import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth, FAMILY_MEMBERS } from '../contexts/AuthContext';
import { addTask, updateTask, deleteTask, subscribeTasks, Task } from '../services/tasks';
import { scheduleTaskReminder } from '../services/notifications';
import { getRandomEncouragement } from '../constants/encouragements';

const FREQUENCIES = [
  { days: 1, key: 'everyDay' },
  { days: 2, key: 'every2Days' },
  { days: 7, key: 'everyWeek' },
  { days: 14, key: 'every2Weeks' },
  { days: 30, key: 'everyMonth' },
  { days: 60, key: 'every2Months' },
  { days: 90, key: 'every3Months' },
  { days: 180, key: 'every6Months' },
  { days: 365, key: 'everyYear' },
] as const;

const REMINDER_OPTIONS = [
  { days: -1, key: 'reminderNone' },
  { days: 0, key: 'reminderOnDay' },
  { days: 1, key: 'reminder1DayBefore' },
  { days: 2, key: 'reminder2DaysBefore' },
] as const;

export default function TaskFormScreen() {
  const { taskId } = useLocalSearchParams<{ taskId?: string }>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [frequencyIndex, setFrequencyIndex] = useState(3); // default: every 2 weeks
  const [assignedTo, setAssignedTo] = useState<string | null>(null);
  const [reminderIndex, setReminderIndex] = useState(1); // default: on day
  const [existingTask, setExistingTask] = useState<Task | null>(null);
  const { theme } = useTheme();
  const { tr } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (taskId) {
      const unsubscribe = subscribeTasks((tasks) => {
        const task = tasks.find((t) => t.id === taskId);
        if (task) {
          setExistingTask(task);
          setName(task.name);
          setDescription(task.description);
          const freqIdx = FREQUENCIES.findIndex((f) => f.days === task.frequencyDays);
          if (freqIdx >= 0) setFrequencyIndex(freqIdx);
          setAssignedTo(task.assignedTo);
          const remIdx = REMINDER_OPTIONS.findIndex((r) => r.days === task.reminderDaysBefore);
          if (remIdx >= 0) setReminderIndex(remIdx);
        }
      });
      return unsubscribe;
    }
  }, [taskId]);

  const handleSave = async () => {
    if (!name.trim()) return;
    if (!user?.email) return;

    const freq = FREQUENCIES[frequencyIndex];
    const reminder = REMINDER_OPTIONS[reminderIndex];
    const now = new Date();
    const nextDue = new Date(now.getTime() + freq.days * 24 * 60 * 60 * 1000);

    if (existingTask) {
      await updateTask(existingTask.id, {
        name: name.trim(),
        description: description.trim(),
        frequencyDays: freq.days,
        frequencyLabel: tr(freq.key as any),
        assignedTo: assignedTo,
        reminderDaysBefore: reminder.days,
      });
    } else {
      const taskData: Omit<Task, 'id'> = {
        name: name.trim(),
        description: description.trim(),
        frequencyDays: freq.days,
        frequencyLabel: tr(freq.key as any),
        lastDone: null,
        nextDue: nextDue,
        assignedTo: assignedTo,
        completedBy: null,
        reminderDaysBefore: reminder.days >= 0 ? reminder.days : 0,
        createdBy: user.email,
        createdAt: now,
      };
      const newId = await addTask(taskData);

      // Schedule notification
      if (reminder.days >= 0) {
        const encouragementKey = getRandomEncouragement('taskReminder');
        const message = tr(encouragementKey as any, { task: name.trim() });
        await scheduleTaskReminder({ ...taskData, id: newId } as Task, message);
      }
    }

    router.back();
  };

  const handleDelete = () => {
    if (!existingTask) return;
    Alert.alert(tr('deleteTask'), tr('deleteConfirm'), [
      { text: tr('cancel'), style: 'cancel' },
      {
        text: tr('delete'),
        style: 'destructive',
        onPress: async () => {
          await deleteTask(existingTask.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>
          {existingTask ? tr('editTask') : tr('addTask')} ✨
        </Text>

        {/* Name */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>{tr('taskName')}</Text>
        <TextInput
          style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
          value={name}
          onChangeText={setName}
          placeholder="Rengør badeværelset..."
          placeholderTextColor={theme.textMuted}
        />

        {/* Description */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>{tr('taskDescription')}</Text>
        <TextInput
          style={[styles.input, styles.multiline, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
          value={description}
          onChangeText={setDescription}
          placeholder="Hvad skal der gøres..."
          placeholderTextColor={theme.textMuted}
          multiline
          numberOfLines={3}
        />

        {/* Frequency */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>{tr('frequency')}</Text>
        <View style={styles.chipContainer}>
          {FREQUENCIES.map((freq, index) => (
            <TouchableOpacity
              key={freq.days}
              style={[
                styles.chip,
                { borderColor: theme.border },
                index === frequencyIndex && { backgroundColor: theme.primary, borderColor: theme.primary },
              ]}
              onPress={() => setFrequencyIndex(index)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: theme.text },
                  index === frequencyIndex && { color: '#FFFFFF' },
                ]}
              >
                {tr(freq.key as any)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Assign to */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>{tr('assignTo')}</Text>
        <View style={styles.chipContainer}>
          <TouchableOpacity
            style={[
              styles.chip,
              { borderColor: theme.border },
              assignedTo === null && { backgroundColor: theme.primary, borderColor: theme.primary },
            ]}
            onPress={() => setAssignedTo(null)}
          >
            <Text style={[styles.chipText, assignedTo === null ? { color: '#FFF' } : { color: theme.text }]}>
              🌟 {tr('assignToAnyone')}
            </Text>
          </TouchableOpacity>
          {Object.entries(FAMILY_MEMBERS).map(([email, memberName]) => (
            <TouchableOpacity
              key={email}
              style={[
                styles.chip,
                { borderColor: theme.border },
                assignedTo === email && { backgroundColor: theme.primary, borderColor: theme.primary },
              ]}
              onPress={() => setAssignedTo(email)}
            >
              <Text style={[styles.chipText, assignedTo === email ? { color: '#FFF' } : { color: theme.text }]}>
                👤 {memberName}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Reminder */}
        <Text style={[styles.label, { color: theme.textSecondary }]}>{tr('reminderTime')}</Text>
        <View style={styles.chipContainer}>
          {REMINDER_OPTIONS.map((opt, index) => (
            <TouchableOpacity
              key={opt.days}
              style={[
                styles.chip,
                { borderColor: theme.border },
                index === reminderIndex && { backgroundColor: theme.secondary, borderColor: theme.secondary },
              ]}
              onPress={() => setReminderIndex(index)}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: theme.text },
                  index === reminderIndex && { color: '#FFFFFF' },
                ]}
              >
                {tr(opt.key as any)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: theme.primary }]}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>{tr('save')} 🚀</Text>
        </TouchableOpacity>

        {/* Delete Button (edit mode) */}
        {existingTask && (
          <TouchableOpacity
            style={[styles.deleteButton, { borderColor: theme.error }]}
            onPress={handleDelete}
          >
            <Text style={[styles.deleteButtonText, { color: theme.error }]}>{tr('deleteTask')} 🗑️</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  multiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  saveButton: {
    marginTop: 32,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  deleteButton: {
    marginTop: 16,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
