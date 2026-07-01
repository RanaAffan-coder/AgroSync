import { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, Dimensions, KeyboardAvoidingView, Platform
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Initial crop data — realistic Pakistani farm crops
const initialCrops = [
  {
    id: 1, name: 'Wheat', area: '4.5', season: 'Rabi',
    status: 'Growing', plantedDate: '2024-11-15',
    expectedHarvest: '2025-04-10', healthScore: 85,
    icon: '🌾', color: '#ff9800'
  },
  {
    id: 2, name: 'Rice', area: '3.0', season: 'Kharif',
    status: 'Harvested', plantedDate: '2024-06-01',
    expectedHarvest: '2024-10-20', healthScore: 92,
    icon: '🌾', color: '#4caf50'
  },
  {
    id: 3, name: 'Sugarcane', area: '2.5', season: 'Annual',
    status: 'Growing', plantedDate: '2024-03-10',
    expectedHarvest: '2025-02-28', healthScore: 78,
    icon: '🎋', color: '#8bc34a'
  },
  {
    id: 4, name: 'Cotton', area: '2.5', season: 'Kharif',
    status: 'At Risk', plantedDate: '2024-05-20',
    expectedHarvest: '2024-11-30', healthScore: 55,
    icon: '🌸', color: '#f44336'
  },
];

const seasons = ['Rabi', 'Kharif', 'Annual', 'Zaid'];
const statusOptions = ['Growing', 'Harvested', 'At Risk', 'Planted'];

// Returns color based on crop status
function getStatusColor(status) {
  const statusColors = {
    'Growing': '#4caf50',
    'Harvested': '#2196f3',
    'At Risk': '#f44336',
    'Planted': '#ff9800',
  };
  return statusColors[status] || '#9e9e9e';
}

// Returns color based on health score range
function getHealthColor(score) {
  if (score >= 80) return '#4caf50';
  if (score >= 60) return '#ff9800';
  return '#f44336';
}

export default function CropsScreen() {
  const [crops, setCrops] = useState(initialCrops);
  const [modalVisible, setModalVisible] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [newCrop, setNewCrop] = useState({
    name: '', area: '', season: 'Rabi',
    status: 'Planted', plantedDate: '', expectedHarvest: '',
    healthScore: '80', icon: '🌾', color: '#4caf50'
  });
  const [errors, setErrors] = useState({});

  // Filter crops by search query and status filter
  const filteredCrops = crops.filter(crop => {
    const matchesSearch = crop.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterStatus === 'All' || crop.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const validateCrop = () => {
    const newErrors = {};
    if (!newCrop.name.trim()) newErrors.name = 'Crop name is required';
    if (!newCrop.area.trim()) newErrors.area = 'Area is required';
    else if (isNaN(newCrop.area)) newErrors.area = 'Area must be a number';
    if (!newCrop.plantedDate.trim()) newErrors.plantedDate = 'Planted date is required';
    if (!newCrop.expectedHarvest.trim()) newErrors.expectedHarvest = 'Harvest date is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addCrop = () => {
    if (!validateCrop()) return;
    const crop = {
      ...newCrop,
      id: Date.now(),
      healthScore: parseInt(newCrop.healthScore) || 80,
    };
    setCrops(prev => [crop, ...prev]);
    setModalVisible(false);
    resetForm();
  };

  const deleteCrop = (id) => {
    setCrops(prev => prev.filter(crop => crop.id !== id));
    setDeleteConfirmId(null);
  };

  const resetForm = () => {
    setNewCrop({
      name: '', area: '', season: 'Rabi',
      status: 'Planted', plantedDate: '', expectedHarvest: '',
      healthScore: '80', icon: '🌾', color: '#4caf50'
    });
    setErrors({});
  };

  // Summary stats shown at top of screen
  const totalArea = crops.reduce((sum, crop) => sum + parseFloat(crop.area || 0), 0);
  const growingCount = crops.filter(c => c.status === 'Growing').length;
  const atRiskCount = crops.filter(c => c.status === 'At Risk').length;

  return (
    <LinearGradient colors={['#0a2e0a', '#0d3d0d']} style={styles.container}>

      {/* Header */}
      <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Crop Management</Text>
            <Text style={styles.headerSubtitle}>{crops.length} crops registered</Text>
          </View>
          <TouchableOpacity style={styles.addButton} onPress={() => setModalVisible(true)}>
            <Ionicons name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </View>

        {/* Summary Row */}
        <View style={styles.summaryRow}>
          <SummaryBadge label="Total Area" value={`${totalArea.toFixed(1)} ac`} color="#4caf50" />
          <SummaryBadge label="Growing" value={growingCount} color="#8bc34a" />
          <SummaryBadge label="At Risk" value={atRiskCount} color="#f44336" />
          <SummaryBadge label="Total" value={crops.length} color="#2196f3" />
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.scrollView}>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#5a8a5a" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crops..."
            placeholderTextColor="#5a8a5a"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#5a8a5a" />
            </TouchableOpacity>
          )}
        </View>

        {/* Filter Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          {['All', ...statusOptions].map(filter => (
            <TouchableOpacity
              key={filter}
              style={[styles.filterChip, filterStatus === filter && styles.activeFilterChip]}
              onPress={() => setFilterStatus(filter)}
            >
              <Text style={[styles.filterChipText, filterStatus === filter && styles.activeFilterChipText]}>
                {filter}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Crop Cards */}
        <View style={styles.cropsList}>
          {filteredCrops.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🌱</Text>
              <Text style={styles.emptyTitle}>No crops found</Text>
              <Text style={styles.emptySubtitle}>Add your first crop using the + button</Text>
            </View>
          ) : (
            filteredCrops.map(crop => (
              <CropCard
                key={crop.id}
                crop={crop}
                onDelete={() => setDeleteConfirmId(crop.id)}
                showDeleteConfirm={deleteConfirmId === crop.id}
                onConfirmDelete={() => deleteCrop(crop.id)}
                onCancelDelete={() => setDeleteConfirmId(null)}
              />
            ))
          )}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Add Crop Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContainer}>
            <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.modalContent}>

              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Add New Crop</Text>
                <TouchableOpacity onPress={() => { setModalVisible(false); resetForm(); }}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>

              <ScrollView showsVerticalScrollIndicator={false}>
                <ModalInput
                  label="Crop Name"
                  placeholder="e.g. Wheat, Rice, Cotton"
                  value={newCrop.name}
                  onChangeText={t => setNewCrop({ ...newCrop, name: t })}
                  error={errors.name}
                />
                <ModalInput
                  label="Area (Acres)"
                  placeholder="e.g. 2.5"
                  value={newCrop.area}
                  onChangeText={t => setNewCrop({ ...newCrop, area: t })}
                  error={errors.area}
                  keyboardType="numeric"
                />
                <ModalInput
                  label="Planted Date"
                  placeholder="YYYY-MM-DD"
                  value={newCrop.plantedDate}
                  onChangeText={t => setNewCrop({ ...newCrop, plantedDate: t })}
                  error={errors.plantedDate}
                />
                <ModalInput
                  label="Expected Harvest"
                  placeholder="YYYY-MM-DD"
                  value={newCrop.expectedHarvest}
                  onChangeText={t => setNewCrop({ ...newCrop, expectedHarvest: t })}
                  error={errors.expectedHarvest}
                />
                <ModalInput
                  label="Health Score (0-100)"
                  placeholder="e.g. 80"
                  value={newCrop.healthScore}
                  onChangeText={t => setNewCrop({ ...newCrop, healthScore: t })}
                  keyboardType="numeric"
                />

                {/* Season Selector */}
                <Text style={styles.modalLabel}>Season</Text>
                <View style={styles.selectorRow}>
                  {seasons.map(season => (
                    <TouchableOpacity
                      key={season}
                      style={[styles.selectorChip, newCrop.season === season && styles.activeSelectorChip]}
                      onPress={() => setNewCrop({ ...newCrop, season })}
                    >
                      <Text style={[styles.selectorChipText, newCrop.season === season && styles.activeSelectorChipText]}>
                        {season}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                {/* Status Selector */}
                <Text style={styles.modalLabel}>Status</Text>
                <View style={styles.selectorRow}>
                  {statusOptions.map(status => (
                    <TouchableOpacity
                      key={status}
                      style={[styles.selectorChip, newCrop.status === status && styles.activeSelectorChip]}
                      onPress={() => setNewCrop({ ...newCrop, status })}
                    >
                      <Text style={[styles.selectorChipText, newCrop.status === status && styles.activeSelectorChipText]}>
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={addCrop}>
                  <LinearGradient colors={['#4caf50', '#2e7d32']} style={styles.submitGradient}>
                    <Ionicons name="add-circle-outline" size={20} color="#fff" />
                    <Text style={styles.submitText}>Add Crop</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </ScrollView>

            </LinearGradient>
          </View>
        </KeyboardAvoidingView>
      </Modal>

    </LinearGradient>
  );
}

// Individual crop card component
function CropCard({ crop, onDelete, showDeleteConfirm, onConfirmDelete, onCancelDelete }) {
  const statusColor = getStatusColor(crop.status);
  const healthColor = getHealthColor(crop.healthScore);

  return (
    <View style={styles.cropCard}>
      <LinearGradient
        colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)']}
        style={styles.cropCardGradient}
      >
        {/* Crop Header */}
        <View style={styles.cropCardHeader}>
          <View style={styles.cropCardLeft}>
            <Text style={styles.cropIcon}>{crop.icon}</Text>
            <View>
              <Text style={styles.cropName}>{crop.name}</Text>
              <Text style={styles.cropArea}>📐 {crop.area} Acres • {crop.season}</Text>
            </View>
          </View>
          <View style={styles.cropCardRight}>
            <View style={[styles.statusBadge, { backgroundColor: `${statusColor}22`, borderColor: statusColor }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>{crop.status}</Text>
            </View>
            <TouchableOpacity style={styles.deleteBtn} onPress={onDelete}>
              <Ionicons name="trash-outline" size={18} color="#f44336" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Health Bar */}
        <View style={styles.healthContainer}>
          <View style={styles.healthLabelRow}>
            <Text style={styles.healthLabel}>Crop Health</Text>
            <Text style={[styles.healthScore, { color: healthColor }]}>{crop.healthScore}%</Text>
          </View>
          <View style={styles.healthBarBg}>
            <View style={[styles.healthBarFill, { width: `${crop.healthScore}%`, backgroundColor: healthColor }]} />
          </View>
        </View>

        {/* Dates */}
        <View style={styles.datesRow}>
          <View style={styles.dateItem}>
            <Ionicons name="calendar-outline" size={14} color="#5a8a5a" />
            <Text style={styles.dateLabel}>Planted</Text>
            <Text style={styles.dateValue}>{crop.plantedDate}</Text>
          </View>
          <View style={styles.dateDivider} />
          <View style={styles.dateItem}>
            <Ionicons name="time-outline" size={14} color="#5a8a5a" />
            <Text style={styles.dateLabel}>Harvest</Text>
            <Text style={styles.dateValue}>{crop.expectedHarvest}</Text>
          </View>
        </View>

        {/* Delete Confirmation */}
        {showDeleteConfirm && (
          <View style={styles.deleteConfirm}>
            <Text style={styles.deleteConfirmText}>Delete this crop?</Text>
            <View style={styles.deleteConfirmButtons}>
              <TouchableOpacity style={styles.confirmYes} onPress={onConfirmDelete}>
                <Text style={styles.confirmYesText}>Yes, Delete</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmNo} onPress={onCancelDelete}>
                <Text style={styles.confirmNoText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

      </LinearGradient>
    </View>
  );
}

// Reusable summary badge for header stats
function SummaryBadge({ label, value, color }) {
  return (
    <View style={styles.summaryBadge}>
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

// Reusable input field for the modal form
function ModalInput({ label, error, ...props }) {
  return (
    <View style={styles.modalInputWrapper}>
      <Text style={styles.modalLabel}>{label}</Text>
      <TextInput
        style={[styles.modalInput, error && styles.modalInputError]}
        placeholderTextColor="#5a8a5a"
        autoCapitalize="none"
        {...props}
      />
      {error && <Text style={styles.errorText}>⚠ {error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerTitle: { fontSize: 24, color: '#fff', fontFamily: 'Poppins_700Bold' },
  headerSubtitle: { fontSize: 13, color: '#7ed957', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  addButton: { backgroundColor: '#2e7d32', borderRadius: 12, padding: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryBadge: { alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 },
  summaryValue: { fontSize: 18, fontFamily: 'Poppins_700Bold' },
  summaryLabel: { fontSize: 10, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  scrollView: { flex: 1 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, marginHorizontal: 16, marginTop: 16, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: '#fff', fontFamily: 'Poppins_400Regular', fontSize: 14 },
  filterScroll: { paddingHorizontal: 16, marginTop: 12 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 8, borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  activeFilterChip: { backgroundColor: '#2e7d32', borderColor: '#4caf50' },
  filterChipText: { color: '#5a8a5a', fontFamily: 'Poppins_400Regular', fontSize: 13 },
  activeFilterChipText: { color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  cropsList: { padding: 16 },
  cropCard: { marginBottom: 12, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  cropCardGradient: { padding: 16 },
  cropCardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cropCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cropIcon: { fontSize: 36 },
  cropName: { fontSize: 16, color: '#fff', fontFamily: 'Poppins_700Bold' },
  cropArea: { fontSize: 12, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  cropCardRight: { alignItems: 'flex-end', gap: 8 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20, borderWidth: 1 },
  statusText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold' },
  deleteBtn: { padding: 4 },
  healthContainer: { marginBottom: 12 },
  healthLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  healthLabel: { fontSize: 12, color: '#a8d5a8', fontFamily: 'Poppins_400Regular' },
  healthScore: { fontSize: 12, fontFamily: 'Poppins_700Bold' },
  healthBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, overflow: 'hidden' },
  healthBarFill: { height: '100%', borderRadius: 3 },
  datesRow: { flexDirection: 'row', alignItems: 'center' },
  dateItem: { flex: 1, alignItems: 'center', gap: 4 },
  dateDivider: { width: 1, height: 30, backgroundColor: 'rgba(255,255,255,0.1)' },
  dateLabel: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  dateValue: { fontSize: 12, color: '#a8d5a8', fontFamily: 'Poppins_600SemiBold' },
  deleteConfirm: { marginTop: 12, padding: 12, backgroundColor: 'rgba(244,67,54,0.1)', borderRadius: 10, borderWidth: 1, borderColor: 'rgba(244,67,54,0.3)' },
  deleteConfirmText: { color: '#f44336', fontFamily: 'Poppins_600SemiBold', fontSize: 13, marginBottom: 10, textAlign: 'center' },
  deleteConfirmButtons: { flexDirection: 'row', gap: 10 },
  confirmYes: { flex: 1, backgroundColor: '#f44336', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  confirmYesText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 13 },
  confirmNo: { flex: 1, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, paddingVertical: 8, alignItems: 'center' },
  confirmNoText: { color: '#fff', fontFamily: 'Poppins_600SemiBold', fontSize: 13 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 18, color: '#fff', fontFamily: 'Poppins_700Bold' },
  emptySubtitle: { fontSize: 13, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 8 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalContainer: { borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden', maxHeight: '90%' },
  modalContent: { padding: 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, color: '#fff', fontFamily: 'Poppins_700Bold' },
  modalInputWrapper: { marginBottom: 16 },
  modalLabel: { fontSize: 13, color: '#a8d5a8', fontFamily: 'Poppins_600SemiBold', marginBottom: 8 },
  modalInput: { backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: '#fff', fontFamily: 'Poppins_400Regular', fontSize: 14, borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)' },
  modalInputError: { borderColor: '#f44336' },
  errorText: { color: '#f44336', fontSize: 12, fontFamily: 'Poppins_400Regular', marginTop: 4 },
  selectorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  selectorChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)' },
  activeSelectorChip: { backgroundColor: '#2e7d32', borderColor: '#4caf50' },
  selectorChipText: { color: '#5a8a5a', fontFamily: 'Poppins_400Regular', fontSize: 13 },
  activeSelectorChipText: { color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  submitButton: { borderRadius: 12, overflow: 'hidden', marginTop: 8, marginBottom: 20 },
  submitGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 8 },
  submitText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 16 },
});