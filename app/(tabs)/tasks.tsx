import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth, FAMILY_MEMBERS } from '../../contexts/AuthContext';
import { Task, subscribeTasks, updateTask, markTaskDone } from '../../services/tasks';
import { getRandomEncouragement } from '../../constants/encouragements';
import { differenceInDays, format } from 'date-fns';

export default function TasksScreen() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const { theme } = useTheme();
  const { tr } = useLanguage();
  const { user, userDisplayName } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = subscribeTasks((tasks) => {
      setTasks(tasks);
      setRefreshing(false);
    });
    return unsubscribe;
  }, []);

  const handleMarkDone = (task: Task) => {
    if (!user?.email) return;

    const encouragementKey = getRandomEncouragement('taskCompleted');
    const message = tr(encouragementKey as any, { user: userDisplayName, task: task.name });

    Alert.alert(
      tr('markDone'),
      message,
      [
        { text: tr('cancel'), style: 'cancel' },
        {
          text: '✓ ' + tr('done'),
          onPress: async () => {
            const updates = markTaskDone(task, user.email!);
            await updateTask(task.id, updates);
          },
        },
      ]
    );
  };

  const getTaskStatus = (task: Task) => {
    if (!task.nextDue) return { label: '', color: theme.textMuted };
    const daysUntil = differenceInDays(task.nextDue, new Date());
    if (daysUntil < 0) return { label: tr('overdue'), color: theme.error };
    if (daysUntil === 0) return { label: tr('dueToday'), color: theme.warning };
    if (daysUntil <= 2) return { label: tr('dueSoon'), color: theme.secondary };
    return { label: format(task.nextDue, 'dd/MM'), color: theme.textSecondary };
  };

  const greetingKey = getRandomEncouragement('greeting');
  const greeting = tr(greetingKey as any, { user: userDisplayName });

  const renderTask = ({ item }: { item: Task }) => {
    const status = getTaskStatus(item);
    const assignedName = item.assignedTo ? FAMILY_MEMBERS[item.assignedTo] || item.assignedTo : null;

    return (
      <TouchableOpacity
        style={[styles.taskCard, { backgroundColor: theme.card, borderColor: theme.border }]}
        onPress={() => router.push({ pathname: '/task-form', params: { taskId: item.id } })}
        activeOpacity={0.7}
      >
        <View style={styles.taskMain}>
          <View style={styles.taskInfo}>
            <Text style={[styles.taskName, { color: theme.text }]}>{item.name}</Text>
            {item.description ? (
              <Text style={[styles.taskDesc, { color: theme.textSecondary }]} numberOfLines={1}>
                {item.description}
              </Text>
            ) : null}
            <View style={styles.taskMeta}>
              <Text style={[styles.taskFreq, { color: theme.textMuted }]}>
                🔄 {item.frequencyLabel}
              </Text>
              {assignedName && (
                <Text style={[styles.taskAssigned, { color: theme.primary }]}>
                  👤 {assignedName}
                </Text>
              )}
            </View>
          </View>
          <View style={styles.taskRight}>
            <Text style={[styles.statusLabel, { color: status.color }]}>{status.label}</Text>
            <TouchableOpacity
              style={[styles.doneButton, { backgroundColor: theme.accent }]}
              onPress={() => handleMarkDone(item)}
            >
              <Ionicons name="checkmark" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>
        {item.lastDone && (
          <Text style={[styles.lastDone, { color: theme.textMuted }]}>
            {tr('lastDone')}: {format(item.lastDone, 'dd/MM/yyyy')}
            {item.completedBy && ` (${FAMILY_MEMBERS[item.completedBy] || item.completedBy})`}
          </Text>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={[styles.header, { backgroundColor: theme.surface }]}>
        <Text style={[styles.greeting, { color: theme.text }]}>{greeting}</Text>
        <Text style={[styles.familyBadge, { color: theme.primary }]}>
          Familien Viera Kaspersen
        </Text>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={renderTask}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => setRefreshing(true)} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              {tr('noTasks')}
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.primary }]}
        onPress={() => router.push('/task-form')}
      >
        <Ionicons name="add" size={28} color="#FFFFFF" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingTop: 8,
  },
  greeting: {
    fontSize: 16,
    marginBottom: 2,
  },
  familyBadge: {
    fontSize: 12,
    fontWeight: '600',
  },
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  taskCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  taskMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  taskInfo: {
    flex: 1,
    marginRight: 12,
  },
  taskName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  taskDesc: {
    fontSize: 13,
    marginBottom: 6,
  },
  taskMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  taskFreq: {
    fontSize: 12,
  },
  taskAssigned: {
    fontSize: 12,
    fontWeight: '500',
  },
  taskRight: {
    alignItems: 'flex-end',
    gap: 8,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  doneButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  lastDone: {
    fontSize: 11,
    marginTop: 8,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
});
