import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, Switch, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

// --- Static farmer profile data (will come from Firebase in Phase 2) ---
const INITIAL_PROFILE = {
  fullName: 'Ahmad Ali',
  email: 'ahmad.ali@gmail.com',
  phone: '+92 300 1234567',
  farmName: 'Green Valley Farm',
  location: 'Lahore, Punjab',
  farmSize: '12.5',
  farmingType: 'Mixed Farming',
  experience: '8 Years',
  joinDate: 'June 2025',
};

// --- Settings options ---
const NOTIFICATION_SETTINGS = [
  { id: 'taskReminders', label: 'Task Reminders', description: 'Get notified before task deadlines' },
  { id: 'weatherAlerts', label: 'Weather Alerts', description: 'Receive severe weather warnings' },
  { id: 'marketUpdates', label: 'Market Price Updates', description: 'Daily crop price notifications' },
  { id: 'cropHealth', label: 'Crop Health Alerts', description: 'Get alerts when crops need attention' },
];

const APP_SETTINGS = [
  { id: 'darkMode', label: 'Dark Mode', description: 'Keep app in dark theme' },
  { id: 'urduLanguage', label: 'Urdu Language', description: 'Switch interface to Urdu' },
  { id: 'offlineMode', label: 'Offline Mode', description: 'Save data for offline access' },
];

const MENU_ITEMS = [
  { id: 'achievements', label: 'My Achievements', icon: 'trophy-outline', color: '#ff9800', badge: '3 New' },
  { id: 'reports', label: 'Farm Reports', icon: 'bar-chart-outline', color: '#2196f3', badge: null },
  { id: 'weather', label: 'Weather History', icon: 'cloud-outline', color: '#9c27b0', badge: null },
  { id: 'expenses', label: 'Expense Tracker', icon: 'wallet-outline', color: '#4caf50', badge: 'Coming Soon' },
  { id: 'support', label: 'Help & Support', icon: 'help-circle-outline', color: '#00bcd4', badge: null },
  { id: 'privacy', label: 'Privacy Policy', icon: 'shield-outline', color: '#607d8b', badge: null },
  { id: 'about', label: 'About AgroSync', icon: 'information-circle-outline', color: '#795548', badge: null },
];

export default function ProfileScreen() {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editedProfile, setEditedProfile] = useState(INITIAL_PROFILE);
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [notifications, setNotifications] = useState({
    taskReminders: true,
    weatherAlerts: true,
    marketUpdates: false,
    cropHealth: true,
  });
  const [appSettings, setAppSettings] = useState({
    darkMode: true,
    urduLanguage: false,
    offlineMode: false,
  });

  const saveProfile = () => {
    setProfile(editedProfile);
    setEditModalVisible(false);
  };

  const handleLogout = () => {
    setLogoutModalVisible(false);
    router.replace('/login');
  };

  const toggleNotification = (id) => {
    setNotifications(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAppSetting = (id) => {
    setAppSettings(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Generates initials from full name for avatar
  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <LinearGradient colors={['#0a2e0a', '#0d3d0d']} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Header */}
        <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.header}>
          <View style={styles.headerTop}>
            <Text style={styles.headerTitle}>My Profile</Text>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => { setEditedProfile(profile); setEditModalVisible(true); }}
            >
              <Ionicons name="create-outline" size={20} color="#7ed957" />
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Avatar and Basic Info */}
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(profile.fullName)}</Text>
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileName}>{profile.fullName}</Text>
              <Text style={styles.profileFarm}>🌾 {profile.farmName}</Text>
              <Text style={styles.profileLocation}>
                <Ionicons name="location-outline" size={13} color="#5a8a5a" /> {profile.location}
              </Text>
              <View style={styles.profileBadge}>
                <Ionicons name="ribbon-outline" size={13} color="#ff9800" />
                <Text style={styles.profileBadgeText}>{profile.experience} Experience</Text>
              </View>
            </View>
          </View>

          {/* Quick Stats */}
          <View style={styles.statsRow}>
            <ProfileStat label="Farm Size" value={`${profile.farmSize} ac`} icon="map-outline" color="#4caf50" />
            <ProfileStat label="Farming Type" value={profile.farmingType} icon="leaf-outline" color="#8bc34a" />
            <ProfileStat label="Member Since" value={profile.joinDate} icon="calendar-outline" color="#2196f3" />
          </View>
        </LinearGradient>

        {/* Contact Info Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Information</Text>
          <View style={styles.infoCard}>
            <InfoRow icon="mail-outline" label="Email" value={profile.email} color="#2196f3" />
            <InfoRow icon="call-outline" label="Phone" value={profile.phone} color="#4caf50" />
            <InfoRow icon="location-outline" label="Location" value={profile.location} color="#ff9800" last />
          </View>
        </View>

        {/* Notification Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <View style={styles.infoCard}>
            {NOTIFICATION_SETTINGS.map((setting, index) => (
              <SettingToggleRow
                key={setting.id}
                label={setting.label}
                description={setting.description}
                value={notifications[setting.id]}
                onToggle={() => toggleNotification(setting.id)}
                last={index === NOTIFICATION_SETTINGS.length - 1}
              />
            ))}
          </View>
        </View>

        {/* App Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>App Settings</Text>
          <View style={styles.infoCard}>
            {APP_SETTINGS.map((setting, index) => (
              <SettingToggleRow
                key={setting.id}
                label={setting.label}
                description={setting.description}
                value={appSettings[setting.id]}
                onToggle={() => toggleAppSetting(setting.id)}
                last={index === APP_SETTINGS.length - 1}
              />
            ))}
          </View>
        </View>

        {/* Menu Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>More</Text>
          <View style={styles.infoCard}>
            {MENU_ITEMS.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.menuItem, index === MENU_ITEMS.length - 1 && styles.lastItem]}
                activeOpacity={0.7}
              >
                <View style={[styles.menuIconContainer, { backgroundColor: `${item.color}22` }]}>
                  <Ionicons name={item.icon} size={20} color={item.color} />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <View style={styles.menuRight}>
                  {item.badge && (
                    <View style={[
                      styles.menuBadge,
                      item.badge === 'Coming Soon' && styles.menuBadgeGray
                    ]}>
                      <Text style={styles.menuBadgeText}>{item.badge}</Text>
                    </View>
                  )}
                  <Ionicons name="chevron-forward" size={16} color="#5a8a5a" />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* App Version */}
        <View style={styles.versionContainer}>
          <Text style={styles.versionText}>AgroSync v1.0.0</Text>
          <Text style={styles.versionSubText}>Built with ❤️ for Pakistani Farmers</Text>
        </View>

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={() => setLogoutModalVisible(true)}
        >
          <Ionicons name="log-out-outline" size={20} color="#f44336" />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* Edit Profile Modal */}
      <Modal visible={editModalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.modalContent}>

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Edit Profile</Text>
                <TouchableOpacity onPress={() => setEditModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <EditInput
                  label="Full Name"
                  value={editedProfile.fullName}
                  onChangeText={t => setEditedProfile({ ...editedProfile, fullName: t })}
                />
                <EditInput
                  label="Phone Number"
                  value={editedProfile.phone}
                  onChangeText={t => setEditedProfile({ ...editedProfile, phone: t })}
                  keyboardType="phone-pad"
                />
                <EditInput
                  label="Farm Name"
                  value={editedProfile.farmName}
                  onChangeText={t => setEditedProfile({ ...editedProfile, farmName: t })}
                />
                <EditInput
                  label="Location"
                  value={editedProfile.location}
                  onChangeText={t => setEditedProfile({ ...editedProfile, location: t })}
                />
                <EditInput
                  label="Farm Size (Acres)"
                  value={editedProfile.farmSize}
                  onChangeText={t => setEditedProfile({ ...editedProfile, farmSize: t })}
                  keyboardType="numeric"
                />

                <TouchableOpacity style={styles.saveButton} onPress={saveProfile}>
                  <LinearGradient colors={['#4caf50', '#2e7d32']} style={styles.saveGradient}>
                    <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                    <Text style={styles.saveText}>Save Changes</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </ScrollView>

            </LinearGradient>
          </View>
        </View>
      </Modal>

      {/* Logout Confirmation Modal */}
      <Modal visible={logoutModalVisible} animationType="fade" transparent>
        <View style={styles.logoutModalOverlay}>
          <View style={styles.logoutModalContainer}>
            <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.logoutModalContent}>
              <Text style={styles.logoutModalIcon}>👋</Text>
              <Text style={styles.logoutModalTitle}>Logging Out?</Text>
              <Text style={styles.logoutModalSubtitle}>
                Are you sure you want to logout from AgroSync?
              </Text>
              <View style={styles.logoutModalButtons}>
                <TouchableOpacity
                  style={styles.logoutCancelBtn}
                  onPress={() => setLogoutModalVisible(false)}
                >
                  <Text style={styles.logoutCancelText}>Stay</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.logoutConfirmBtn} onPress={handleLogout}>
                  <Text style={styles.logoutConfirmText}>Yes, Logout</Text>
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </View>
        </View>
      </Modal>

    </LinearGradient>
  );
}

// Reusable profile stat card
function ProfileStat({ label, value, icon, color }) {
  return (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

// Reusable info row for contact section
function InfoRow({ icon, label, value, color, last }) {
  return (
    <View style={[styles.infoRow, !last && styles.infoRowBorder]}>
      <View style={[styles.infoIconContainer, { backgroundColor: `${color}22` }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <View style={styles.infoRowContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    </View>
  );
}

// Reusable toggle row for settings sections
function SettingToggleRow({ label, description, value, onToggle, last }) {
  return (
    <View style={[styles.toggleRow, !last && styles.infoRowBorder]}>
      <View style={styles.toggleRowContent}>
        <Text style={styles.toggleLabel}>{label}</Text>
        <Text style={styles.toggleDescription}>{description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#2e2e2e', true: '#2e7d32' }}
        thumbColor={value ? '#7ed957' : '#5a8a5a'}
      />
    </View>
  );
}

// Reusable input for edit profile modal
function EditInput({ label, ...props }) {
  return (
    <View style={styles.editInputWrapper}>
      <Text style={styles.editInputLabel}>{label}</Text>
      <TextInput
        style={styles.editInput}
        placeholderTextColor="#5a8a5a"
        autoCapitalize="none"
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 24, color: '#fff', fontFamily: 'Poppins_700Bold' },
  editButton: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(126,217,87,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(126,217,87,0.3)' },
  editButtonText: { color: '#7ed957', fontFamily: 'Poppins_600SemiBold', fontSize: 13 },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#2e7d32', alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: '#7ed957' },
  avatarText: { fontSize: 26, color: '#fff', fontFamily: 'Poppins_700Bold' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 20, color: '#fff', fontFamily: 'Poppins_700Bold' },
  profileFarm: { fontSize: 13, color: '#7ed957', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  profileLocation: { fontSize: 12, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  profileBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6, backgroundColor: 'rgba(255,152,0,0.15)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, alignSelf: 'flex-start' },
  profileBadgeText: { fontSize: 11, color: '#ff9800', fontFamily: 'Poppins_600SemiBold' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-between' },
  statCard: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 10, paddingVertical: 10, marginHorizontal: 3 },
  statValue: { fontSize: 13, fontFamily: 'Poppins_700Bold', marginTop: 4, textAlign: 'center' },
  statLabel: { fontSize: 10, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', marginTop: 2, textAlign: 'center' },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 16, color: '#fff', fontFamily: 'Poppins_700Bold', marginBottom: 10 },
  infoCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(126,217,87,0.12)', overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  infoIconContainer: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  infoRowContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  infoValue: { fontSize: 14, color: '#fff', fontFamily: 'Poppins_600SemiBold', marginTop: 2 },
  toggleRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  toggleRowContent: { flex: 1 },
  toggleLabel: { fontSize: 14, color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  toggleDescription: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  lastItem: { borderBottomWidth: 0 },
  menuIconContainer: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  menuLabel: { flex: 1, fontSize: 14, color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  menuRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  menuBadge: { backgroundColor: '#f4433622', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10 },
  menuBadgeGray: { backgroundColor: 'rgba(255,255,255,0.1)' },
  menuBadgeText: { fontSize: 10, color: '#ff9800', fontFamily: 'Poppins_600SemiBold' },
  versionContainer: { alignItems: 'center', marginTop: 24 },
  versionText: { fontSize: 13, color: '#5a8a5a', fontFamily: 'Poppins_600SemiBold' },
  versionSubText: { fontSize: 11, color: '#3a6a3a', fontFamily: 'Poppins_400Regular', marginTop: 4 },
  logoutButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, marginHorizontal: 16, marginTop: 16, paddingVertical: 14, borderRadius: 12, backgroundColor: 'rgba(244,67,54,0.1)', borderWidth: 1, borderColor: 'rgba(244,67,54,0.3)' },
  logoutText: { fontSize: 15, color: '#f44336', fontFamily: 'Poppins_700Bold' },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalContainer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden', maxHeight: '85%' },
  modalContent: { padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, color: '#fff', fontFamily: 'Poppins_700Bold' },
  editInputWrapper: { marginBottom: 16 },
  editInputLabel: { fontSize: 13, color: '#a8d5a8', fontFamily: 'Poppins_600SemiBold', marginBottom: 8 },
  editInput: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: '#fff', fontFamily: 'Poppins_400Regular', fontSize: 14, borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)' },
  saveButton: { borderRadius: 12, overflow: 'hidden', marginTop: 8, marginBottom: 20 },
  saveGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 8 },
  saveText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 16 },
  logoutModalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.7)' },
  logoutModalContainer: { width: width * 0.85, borderRadius: 20, overflow: 'hidden' },
  logoutModalContent: { padding: 28, alignItems: 'center' },
  logoutModalIcon: { fontSize: 48, marginBottom: 12 },
  logoutModalTitle: { fontSize: 22, color: '#fff', fontFamily: 'Poppins_700Bold', marginBottom: 8 },
  logoutModalSubtitle: { fontSize: 13, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', textAlign: 'center', marginBottom: 24 },
  logoutModalButtons: { flexDirection: 'row', gap: 12, width: '100%' },
  logoutCancelBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center' },
  logoutCancelText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 14 },
  logoutConfirmBtn: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#f44336', alignItems: 'center' },
  logoutConfirmText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 14 },
});