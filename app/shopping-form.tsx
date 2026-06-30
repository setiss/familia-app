import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  FlatList,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { createShoppingList, subscribeSavedItems, saveItemName, ShoppingItem } from '../services/shopping';
import { sendImmediateNotification } from '../services/notifications';
import { getRandomEncouragement } from '../constants/encouragements';

export default function ShoppingFormScreen() {
  const [items, setItems] = useState<ShoppingItem[]>([]);
  const [currentItem, setCurrentItem] = useState('');
  const [savedItems, setSavedItems] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const { theme } = useTheme();
  const { tr } = useLanguage();
  const { user, userDisplayName } = useAuth();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = subscribeSavedItems(setSavedItems);
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (currentItem.length >= 2) {
      const filtered = savedItems.filter(
        (item) =>
          item.includes(currentItem.toLowerCase()) &&
          !items.some((i) => i.name.toLowerCase() === item)
      );
      setSuggestions(filtered.slice(0, 5));
    } else {
      setSuggestions([]);
    }
  }, [currentItem, savedItems, items]);

  const addItem = (itemName?: string) => {
    const name = (itemName || currentItem).trim();
    if (!name) return;
    if (items.some((i) => i.name.toLowerCase() === name.toLowerCase())) return;

    setItems([...items, { name, bought: false, addedBy: user?.email || '' }]);
    setCurrentItem('');
    setSuggestions([]);

    // Save for future autocomplete
    if (!savedItems.includes(name.toLowerCase())) {
      saveItemName(name);
    }
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleCreateList = async () => {
    if (items.length === 0 || !user?.email) return;

    await createShoppingList(user.email, items);

    // Send notification to family
    const encouragementKey = getRandomEncouragement('shoppingCreated');
    const message = tr(encouragementKey as any, { user: userDisplayName });
    await sendImmediateNotification('🛒 Familien Viera Kaspersen', message);

    router.back();
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>
        <Text style={[styles.title, { color: theme.text }]}>
          {tr('newList')} 🛒
        </Text>

        {/* Input */}
        <View style={styles.inputRow}>
          <TextInput
            style={[styles.input, { backgroundColor: theme.surface, color: theme.text, borderColor: theme.border }]}
            value={currentItem}
            onChangeText={setCurrentItem}
            placeholder={tr('itemName')}
            placeholderTextColor={theme.textMuted}
            onSubmitEditing={() => addItem()}
            returnKeyType="done"
          />
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: theme.primary }]}
            onPress={() => addItem()}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {/* Autocomplete suggestions */}
        {suggestions.length > 0 && (
          <View style={[styles.suggestions, { backgroundColor: theme.surface, borderColor: theme.border }]}>
            {suggestions.map((suggestion) => (
              <TouchableOpacity
                key={suggestion}
                style={styles.suggestionRow}
                onPress={() => addItem(suggestion)}
              >
                <Text style={[styles.suggestionText, { color: theme.text }]}>
                  {suggestion}
                </Text>
                <Ionicons name="add-circle-outline" size={18} color={theme.primary} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Items list */}
        <View style={styles.itemsList}>
          {items.map((item, index) => (
            <View
              key={index}
              style={[styles.itemCard, { backgroundColor: theme.card, borderColor: theme.border }]}
            >
              <Text style={[styles.itemText, { color: theme.text }]}>{item.name}</Text>
              <TouchableOpacity onPress={() => removeItem(index)}>
                <Ionicons name="close-circle" size={22} color={theme.error} />
              </TouchableOpacity>
            </View>
          ))}
        </View>

        {items.length > 0 && (
          <Text style={[styles.count, { color: theme.textSecondary }]}>
            {items.length} {items.length === 1 ? 'vare' : 'varer'}
          </Text>
        )}

        {/* Create button */}
        <TouchableOpacity
          style={[
            styles.createButton,
            { backgroundColor: theme.secondary },
            items.length === 0 && styles.buttonDisabled,
          ]}
          onPress={handleCreateList}
          disabled={items.length === 0}
        >
          <Text style={styles.createButtonText}>
            {tr('newList')} ({items.length}) 🚀
          </Text>
        </TouchableOpacity>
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
  inputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  suggestions: {
    marginTop: 4,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  suggestionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  suggestionText: {
    fontSize: 15,
    textTransform: 'capitalize',
  },
  itemsList: {
    marginTop: 20,
    gap: 8,
  },
  itemCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  itemText: {
    fontSize: 15,
  },
  count: {
    textAlign: 'center',
    marginTop: 12,
    fontSize: 13,
  },
  createButton: {
    marginTop: 32,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
});
