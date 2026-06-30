import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth, FAMILY_MEMBERS } from '../../contexts/AuthContext';
import {
  ShoppingList,
  ShoppingItem,
  subscribeShoppingLists,
  updateListItems,
  completeShoppingList,
  deleteShoppingList,
  subscribeSavedItems,
} from '../../services/shopping';
import { getRandomEncouragement } from '../../constants/encouragements';
import { format } from 'date-fns';

export default function ShoppingScreen() {
  const [lists, setLists] = useState<ShoppingList[]>([]);
  const [savedItems, setSavedItems] = useState<string[]>([]);
  const { theme } = useTheme();
  const { tr } = useLanguage();
  const { user, userDisplayName } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const unsubLists = subscribeShoppingLists(setLists);
    const unsubItems = subscribeSavedItems(setSavedItems);
    return () => {
      unsubLists();
      unsubItems();
    };
  }, []);

  const activeLists = lists.filter((l) => !l.completed);
  const completedLists = lists.filter((l) => l.completed).slice(0, 5);

  const handleToggleItem = async (list: ShoppingList, index: number) => {
    const updatedItems = [...list.items];
    updatedItems[index] = { ...updatedItems[index], bought: !updatedItems[index].bought };
    await updateListItems(list.id, updatedItems);
  };

  const handleCompleteShopping = (list: ShoppingList) => {
    if (!user?.email) return;
    const encouragementKey = getRandomEncouragement('shoppingDone');
    const message = tr(encouragementKey as any, { user: userDisplayName });

    Alert.alert(
      tr('shoppingDone'),
      message,
      [
        { text: tr('cancel'), style: 'cancel' },
        {
          text: '✓ ' + tr('done'),
          onPress: () => completeShoppingList(list.id, user.email!),
        },
      ]
    );
  };

  const handleDeleteList = (list: ShoppingList) => {
    Alert.alert(tr('deleteList'), '', [
      { text: tr('cancel'), style: 'cancel' },
      { text: tr('delete'), style: 'destructive', onPress: () => deleteShoppingList(list.id) },
    ]);
  };

  const renderActiveList = ({ item: list }: { item: ShoppingList }) => {
    const creatorName = FAMILY_MEMBERS[list.createdBy] || list.createdBy;
    const allBought = list.items.length > 0 && list.items.every((i) => i.bought);

    return (
      <View style={[styles.listCard, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <View style={styles.listHeader}>
          <View>
            <Text style={[styles.listTitle, { color: theme.text }]}>
              🛒 {tr('activeList')}
            </Text>
            <Text style={[styles.listMeta, { color: theme.textMuted }]}>
              {tr('listCreatedBy')}: {creatorName} · {format(list.createdAt, 'dd/MM HH:mm')}
            </Text>
          </View>
          <View style={styles.listActions}>
            {allBought && (
              <TouchableOpacity
                style={[styles.completeBtn, { backgroundColor: theme.accent }]}
                onPress={() => handleCompleteShopping(list)}
              >
                <Text style={styles.completeBtnText}>✓</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => handleDeleteList(list)}>
              <Ionicons name="trash-outline" size={20} color={theme.error} />
            </TouchableOpacity>
          </View>
        </View>

        {list.items.map((item, index) => (
          <TouchableOpacity
            key={index}
            style={styles.itemRow}
            onPress={() => handleToggleItem(list, index)}
          >
            <Ionicons
              name={item.bought ? 'checkbox' : 'square-outline'}
              size={22}
              color={item.bought ? theme.accent : theme.textMuted}
            />
            <Text
              style={[
                styles.itemText,
                { color: item.bought ? theme.textMuted : theme.text },
                item.bought && styles.itemBought,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderCompletedList = ({ item: list }: { item: ShoppingList }) => {
    const completedByName = list.completedBy ? (FAMILY_MEMBERS[list.completedBy] || list.completedBy) : '';

    return (
      <View style={[styles.completedCard, { backgroundColor: theme.surfaceVariant, borderColor: theme.border }]}>
        <Text style={[styles.completedTitle, { color: theme.textSecondary }]}>
          ✅ {list.items.length} varer · {completedByName}
          {list.completedAt && ` · ${format(list.completedAt, 'dd/MM')}`}
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={activeLists}
        keyExtractor={(item) => item.id}
        renderItem={renderActiveList}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          activeLists.length === 0 ? (
            <View style={styles.empty}>
              <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                {tr('noLists')}
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          completedLists.length > 0 ? (
            <View style={styles.completedSection}>
              <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
                {tr('completedLists')}
              </Text>
              {completedLists.map((list) => (
                <View key={list.id}>
                  {renderCompletedList({ item: list })}
                </View>
              ))}
            </View>
          ) : null
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.secondary }]}
        onPress={() => router.push('/shopping-form')}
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
  list: {
    padding: 16,
    paddingBottom: 100,
  },
  listCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  listMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  listActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  completeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completeBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  itemText: {
    fontSize: 15,
  },
  itemBought: {
    textDecorationLine: 'line-through',
  },
  completedSection: {
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  completedCard: {
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
  },
  completedTitle: {
    fontSize: 13,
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
