import { useLocalSearchParams, router } from 'expo-router';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const CROP_DETAILS = {
  'Wheat': {
    description: 'Wheat is the most important cereal crop in Pakistan, primarily grown in Punjab and Sindh during Rabi season.',
    waterNeeds: 'High — 450-650mm per season',
    soilType: 'Loamy, well-drained soil',
    fertilizer: 'NPK 120-90-60 kg/hectare',
    pestRisk: 'Medium — Aphids, Rust fungus',
    marketDemand: 'Very High',
    profitMargin: '35-40%',
    history: [
      { month: 'Nov', health: 90 },
      { month: 'Dec', health: 85 },
      { month: 'Jan', health: 80 },
      { month: 'Feb', health: 75 },
      { month: 'Mar', health: 85 },
      { month: 'Apr', health: 88 },
    ]
  },
  'Rice': {
    description: 'Basmati rice is a premium crop grown mainly in Punjab. Pakistan is one of the largest exporters of Basmati rice globally.',
    waterNeeds: 'Very High — 1200-1800mm per season',
    soilType: 'Clay or clay-loam soil',
    fertilizer: 'NPK 100-50-50 kg/hectare',
    pestRisk: 'High — Stem borer, Brown planthopper',
    marketDemand: 'High',
    profitMargin: '40-50%',
    history: [
      { month: 'Jun', health: 95 },
      { month: 'Jul', health: 90 },
      { month: 'Aug', health: 88 },
      { month: 'Sep', health: 92 },
      { month: 'Oct', health: 94 },
      { month: 'Nov', health: 92 },
    ]
  },
  'Sugarcane': {
    description: 'Sugarcane is a major cash crop in Pakistan. It is the primary raw material for the sugar industry.',
    waterNeeds: 'High — 1500-2500mm per season',
    soilType: 'Deep, well-drained loamy soil',
    fertilizer: 'NPK 150-85-85 kg/hectare',
    pestRisk: 'Medium — Borers, Whitefly',
    marketDemand: 'High',
    profitMargin: '30-35%',
    history: [
      { month: 'Mar', health: 85 },
      { month: 'Apr', health: 80 },
      { month: 'May', health: 75 },
      { month: 'Jun', health: 78 },
      { month: 'Jul', health: 80 },
      { month: 'Aug', health: 78 },
    ]
  },
  'Cotton': {
    description: 'Cotton is the backbone of Pakistan textile industry. It is mainly grown in Punjab and Sindh during Kharif season.',
    waterNeeds: 'Medium — 700-1200mm per season',
    soilType: 'Sandy loam to clay loam',
    fertilizer: 'NPK 150-75-75 kg/hectare',
    pestRisk: 'Very High — Bollworm, Whitefly, Aphids',
    marketDemand: 'Very High',
    profitMargin: '25-30%',
    history: [
      { month: 'May', health: 70 },
      { month: 'Jun', health: 65 },
      { month: 'Jul', health: 55 },
      { month: 'Aug', health: 50 },
      { month: 'Sep', health: 55 },
      { month: 'Oct', health: 55 },
    ]
  },
};

function getHealthColor(score) {
  if (score >= 80) return '#4caf50';
  if (score >= 60) return '#ff9800';
  return '#f44336';
}

function getStatusColor(status) {
  const colors = {
    'Growing': '#4caf50',
    'Harvested': '#2196f3',
    'At Risk': '#f44336',
    'Planted': '#ff9800',
  };
  return colors[status] || '#9e9e9e';
}

export default function CropDetailScreen() {
  const params = useLocalSearchParams();
  const { name, area, season, status, plantedDate, expectedHarvest, healthScore, icon, color } = params;

  const details = CROP_DETAILS[name] || {
    description: 'Detailed information for this crop will be available soon.',
    waterNeeds: 'N/A', soilType: 'N/A', fertilizer: 'N/A',
    pestRisk: 'N/A', marketDemand: 'N/A', profitMargin: 'N/A',
    history: []
  };

  const healthColor = getHealthColor(parseInt(healthScore));
  const statusColor = getStatusColor(status);

  return (
    <LinearGradient colors={['#0a2e0a', '#0d3d0d']} style={styles.container}>

      <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/crops')}>
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerIcon}>{icon}</Text>
          <Text style={styles.headerTitle}>{name}</Text>
          <Text style={styles.headerSubtitle}>{season} Season</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}22`, borderColor: statusColor }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>{status}</Text>
        </View>
      </LinearGradient>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Health Score */}
        <View style={styles.section}>
          <View style={styles.healthCard}>
            <LinearGradient colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)']} style={styles.healthCardGradient}>
              <View style={styles.healthRow}>
                <View>
                  <Text style={styles.healthLabel}>Current Health Score</Text>
                  <Text style={[styles.healthValue, { color: healthColor }]}>{healthScore}%</Text>
                </View>
                <View style={styles.healthCircle}>
                  <Ionicons name="pulse-outline" size={32} color={healthColor} />
                </View>
              </View>
              <View style={styles.healthBarBg}>
                <View style={[styles.healthBarFill, { width: `${healthScore}%`, backgroundColor: healthColor }]} />
              </View>
            </LinearGradient>
          </View>
        </View>

        {/* Farm Info */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Farm Information</Text>
          <View style={styles.infoCard}>
            <InfoRow icon="map-outline" label="Area" value={`${area} Acres`} color="#4caf50" />
            <InfoRow icon="calendar-outline" label="Planted Date" value={plantedDate} color="#2196f3" />
            <InfoRow icon="time-outline" label="Expected Harvest" value={expectedHarvest} color="#ff9800" />
            <InfoRow icon="water-outline" label="Water Needs" value={details.waterNeeds} color="#00bcd4" />
            <InfoRow icon="earth-outline" label="Soil Type" value={details.soilType} color="#795548" last />
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About This Crop</Text>
          <View style={styles.descCard}>
            <Text style={styles.descText}>{details.description}</Text>
          </View>
        </View>

        {/* Health History */}
        {details.history.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Health History</Text>
            <View style={styles.historyCard}>
              <View style={styles.historyBars}>
                {details.history.map((item, index) => {
                  const barColor = getHealthColor(item.health);
                  return (
                    <View key={index} style={styles.historyBarItem}>
                      <Text style={[styles.historyValue, { color: barColor }]}>{item.health}</Text>
                      <View style={styles.historyBarBg}>
                        <View style={[styles.historyBarFill, { height: `${item.health}%`, backgroundColor: barColor }]} />
                      </View>
                      <Text style={styles.historyMonth}>{item.month}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          </View>
        )}

        {/* Crop Care */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Crop Care Guide</Text>
          <View style={styles.infoCard}>
            <InfoRow icon="flask-outline" label="Fertilizer" value={details.fertilizer} color="#9c27b0" />
            <InfoRow icon="bug-outline" label="Pest Risk" value={details.pestRisk} color="#f44336" />
            <InfoRow icon="trending-up-outline" label="Market Demand" value={details.marketDemand} color="#4caf50" />
            <InfoRow icon="cash-outline" label="Profit Margin" value={details.profitMargin} color="#ff9800" last />
          </View>
        </View>

        {/* Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Actions</Text>
          <View style={styles.actionsRow}>
            <TouchableOpacity style={styles.actionBtn}>
              <LinearGradient colors={['#1565c0', '#0d47a1']} style={styles.actionGradient}>
                <Ionicons name="create-outline" size={22} color="#fff" />
                <Text style={styles.actionText}>Edit Crop</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <LinearGradient colors={['#2e7d32', '#1b5e20']} style={styles.actionGradient}>
                <Ionicons name="water-outline" size={22} color="#fff" />
                <Text style={styles.actionText}>Log Activity</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.deleteBtn}>
            <Ionicons name="trash-outline" size={20} color="#f44336" />
            <Text style={styles.deleteBtnText}>Remove Crop</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </LinearGradient>
  );
}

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

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20, flexDirection: 'row', alignItems: 'center' },
  backButton: { padding: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10, marginRight: 12 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerIcon: { fontSize: 36 },
  headerTitle: { fontSize: 22, color: '#fff', fontFamily: 'Poppins_700Bold' },
  headerSubtitle: { fontSize: 12, color: '#7ed957', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1 },
  statusText: { fontSize: 11, fontFamily: 'Poppins_600SemiBold' },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 16, color: '#fff', fontFamily: 'Poppins_700Bold', marginBottom: 10 },
  healthCard: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(126,217,87,0.2)' },
  healthCardGradient: { padding: 20 },
  healthRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  healthLabel: { fontSize: 13, color: '#a8d5a8', fontFamily: 'Poppins_400Regular' },
  healthValue: { fontSize: 42, fontFamily: 'Poppins_700Bold' },
  healthCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'rgba(255,255,255,0.05)', alignItems: 'center', justifyContent: 'center' },
  healthBarBg: { height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden' },
  healthBarFill: { height: '100%', borderRadius: 4 },
  infoCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(126,217,87,0.12)', overflow: 'hidden' },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 },
  infoRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.06)' },
  infoIconContainer: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  infoRowContent: { flex: 1 },
  infoLabel: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  infoValue: { fontSize: 14, color: '#fff', fontFamily: 'Poppins_600SemiBold', marginTop: 2 },
  descCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(126,217,87,0.12)' },
  descText: { fontSize: 14, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', lineHeight: 22 },
  historyCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 16, borderWidth: 1, borderColor: 'rgba(126,217,87,0.12)' },
  historyBars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
  historyBarItem: { alignItems: 'center', flex: 1 },
  historyValue: { fontSize: 10, fontFamily: 'Poppins_700Bold', marginBottom: 4 },
  historyBarBg: { width: 24, height: 80, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, overflow: 'hidden', justifyContent: 'flex-end' },
  historyBarFill: { width: '100%', borderRadius: 4 },
  historyMonth: { fontSize: 10, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 4 },
  actionsRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  actionBtn: { flex: 1, borderRadius: 12, overflow: 'hidden' },
  actionGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, gap: 8 },
  actionText: { color: '#fff', fontFamily: 'Poppins_700Bold', fontSize: 14 },
  deleteBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 14, borderRadius: 12, backgroundColor: 'rgba(244,67,54,0.1)', borderWidth: 1, borderColor: 'rgba(244,67,54,0.3)' },
  deleteBtnText: { color: '#f44336', fontFamily: 'Poppins_700Bold', fontSize: 14 },
});