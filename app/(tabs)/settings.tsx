import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { useAuth, FAMILY_MEMBERS } from '../../contexts/AuthContext';
import { useRouter } from 'expo-router';

export default function SettingsScreen() {
  const { theme, mode, setMode } = useTheme();
  const { tr, language, setLanguage } = useLanguage();
  const { logout, user } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Theme */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{tr('theme')}</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TouchableOpacity
            style={[styles.option, mode === 'light' && { backgroundColor: theme.surfaceVariant }]}
            onPress={() => setMode('light')}
          >
            <Text style={[styles.optionText, { color: theme.text }]}>{tr('lightTheme')}</Text>
            {mode === 'light' && <Text style={styles.check}>✓</Text>}
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <TouchableOpacity
            style={[styles.option, mode === 'dark' && { backgroundColor: theme.surfaceVariant }]}
            onPress={() => setMode('dark')}
          >
            <Text style={[styles.optionText, { color: theme.text }]}>{tr('darkTheme')}</Text>
            {mode === 'dark' && <Text style={styles.check}>✓</Text>}
          </TouchableOpacity>
        </View>
      </View>

      {/* Language */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{tr('language')}</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <TouchableOpacity
            style={[styles.option, language === 'da' && { backgroundColor: theme.surfaceVariant }]}
            onPress={() => setLanguage('da')}
          >
            <Text style={[styles.optionText, { color: theme.text }]}>{tr('danish')}</Text>
            {language === 'da' && <Text style={styles.check}>✓</Text>}
          </TouchableOpacity>
          <View style={[styles.divider, { backgroundColor: theme.border }]} />
          <TouchableOpacity
            style={[styles.option, language === 'es' && { backgroundColor: theme.surfaceVariant }]}
            onPress={() => setLanguage('es')}
          >
            <Text style={[styles.optionText, { color: theme.text }]}>{tr('spanish')}</Text>
            {language === 'es' && <Text style={styles.check}>✓</Text>}
          </TouchableOpacity>
        </View>
      </View>

      {/* Family Members */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{tr('familyMembers')}</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          {Object.entries(FAMILY_MEMBERS).map(([email, name], index) => (
            <React.Fragment key={email}>
              {index > 0 && <View style={[styles.divider, { backgroundColor: theme.border }]} />}
              <View style={styles.memberRow}>
                <Text style={[styles.memberName, { color: theme.text }]}>
                  {email === user?.email ? '⭐ ' : '👤 '}{name}
                </Text>
                <Text style={[styles.memberEmail, { color: theme.textMuted }]}>{email}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* About */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>{tr('about')}</Text>
        <View style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
          <View style={styles.aboutContent}>
            <Text style={[styles.aboutFamily, { color: theme.primary }]}>
              🏠 Familien Viera Kaspersen
            </Text>
            <Text style={[styles.aboutText, { color: theme.textSecondary }]}>
              {tr('aboutText')}
            </Text>
            <Text style={[styles.version, { color: theme.textMuted }]}>
              {tr('version')} 1.0.0
            </Text>
          </View>
        </View>
      </View>

      {/* Logout */}
      <View style={styles.section}>
        <TouchableOpacity
          style={[styles.logoutButton, { backgroundColor: theme.error }]}
          onPress={handleLogout}
        >
          <Text style={styles.logoutText}>{tr('logout')} 👋</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 8,
    paddingLeft: 4,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionText: {
    fontSize: 16,
  },
  check: {
    fontSize: 16,
    color: '#4A90D9',
    fontWeight: '700',
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
  },
  memberRow: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '500',
  },
  memberEmail: {
    fontSize: 12,
    marginTop: 2,
  },
  aboutContent: {
    padding: 16,
    alignItems: 'center',
  },
  aboutFamily: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  aboutText: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  version: {
    fontSize: 12,
  },
  logoutButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  logoutText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
