import { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, RefreshControl, Dimensions
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// --- Static Data (will be replaced by Pakistan Agriculture API in Phase 2) ---

const MARKET_CATEGORIES = ['All', 'Grains', 'Vegetables', 'Fruits', 'Cash Crops'];

const MARKET_DATA = [
  // Grains
  { id: 1, name: 'Wheat', urdu: 'گندم', category: 'Grains', price: 3200, unit: '40kg', change: +2.5, trend: 'up', icon: '🌾', market: 'Lahore Mandi' },
  { id: 2, name: 'Rice (Basmati)', urdu: 'باسمتی چاول', category: 'Grains', price: 4800, unit: '40kg', change: -1.2, trend: 'down', icon: '🍚', market: 'Gujranwala Mandi' },
  { id: 3, name: 'Maize', urdu: 'مکئی', category: 'Grains', price: 1900, unit: '40kg', change: +0.8, trend: 'up', icon: '🌽', market: 'Faisalabad Mandi' },

  // Vegetables
  { id: 4, name: 'Tomato', urdu: 'ٹماٹر', category: 'Vegetables', price: 120, unit: 'kg', change: -5.3, trend: 'down', icon: '🍅', market: 'Multan Mandi' },
  { id: 5, name: 'Potato', urdu: 'آلو', category: 'Vegetables', price: 80, unit: 'kg', change: +1.1, trend: 'up', icon: '🥔', market: 'Lahore Mandi' },
  { id: 6, name: 'Onion', urdu: 'پیاز', category: 'Vegetables', price: 95, unit: 'kg', change: +3.2, trend: 'up', icon: '🧅', market: 'Karachi Mandi' },
  { id: 7, name: 'Garlic', urdu: 'لہسن', category: 'Vegetables', price: 350, unit: 'kg', change: -2.1, trend: 'down', icon: '🧄', market: 'Multan Mandi' },

  // Fruits
  { id: 8, name: 'Mango', urdu: 'آم', category: 'Fruits', price: 180, unit: 'kg', change: +4.5, trend: 'up', icon: '🥭', market: 'Multan Mandi' },
  { id: 9, name: 'Orange', urdu: 'مالٹا', category: 'Fruits', price: 110, unit: 'kg', change: -0.9, trend: 'down', icon: '🍊', market: 'Sargodha Mandi' },
  { id: 10, name: 'Guava', urdu: 'امرود', category: 'Fruits', price: 90, unit: 'kg', change: +2.0, trend: 'up', icon: '🍐', market: 'Lahore Mandi' },

  // Cash Crops
  { id: 11, name: 'Sugarcane', urdu: 'گنا', category: 'Cash Crops', price: 225, unit: '40kg', change: +0.4, trend: 'up', icon: '🎋', market: 'Faisalabad Mandi' },
  { id: 12, name: 'Cotton', urdu: 'کپاس', category: 'Cash Crops', price: 8500, unit: '40kg', change: -3.1, trend: 'down', icon: '🌸', market: 'Multan Mandi' },
];

// Returns color and icon based on price trend direction
function getTrendStyle(trend) {
  return {
    color: trend === 'up' ? '#4caf50' : '#f44336',
    icon: trend === 'up' ? 'trending-up' : 'trending-down',
    bgColor: trend === 'up' ? '#4caf5022' : '#f4433622',
  };
}

// Formats price change to always show + or - sign
function formatChange(change) {
  return change > 0 ? `+${change}%` : `${change}%`;
}

export default function MarketScreen() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [sortBy, setSortBy] = useState('default'); // 'default' | 'price_asc' | 'price_desc' | 'change'
  const [lastUpdated] = useState('Today, 9:00 AM');

  // Filter by category and search query
  const filteredData = MARKET_DATA
    .filter(item => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'change') return b.change - a.change;
      return a.id - b.id;
    });

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Simulates API call — will be replaced by real API in Phase 2
    setTimeout(() => setRefreshing(false), 1500);
  }, []);

  // Summary stats for the header cards
  const gainers = MARKET_DATA.filter(i => i.trend === 'up').length;
  const losers = MARKET_DATA.filter(i => i.trend === 'down').length;
  const topGainer = [...MARKET_DATA].sort((a, b) => b.change - a.change)[0];

  return (
    <LinearGradient colors={['#0a2e0a', '#0d3d0d']} style={styles.container}>

      {/* Header */}
      <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.header}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.headerTitle}>Market Prices</Text>
            <Text style={styles.headerSubtitle}>🕐 Updated: {lastUpdated}</Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={onRefresh}>
            <Ionicons name="refresh-outline" size={22} color="#7ed957" />
          </TouchableOpacity>
        </View>

        {/* Market Summary Cards */}
        <View style={styles.summaryRow}>
          <MarketSummaryCard
            label="Total Items"
            value={MARKET_DATA.length}
            icon="list-outline"
            color="#2196f3"
          />
          <MarketSummaryCard
            label="Gainers"
            value={gainers}
            icon="trending-up"
            color="#4caf50"
          />
          <MarketSummaryCard
            label="Losers"
            value={losers}
            icon="trending-down"
            color="#f44336"
          />
        </View>

        {/* Top Gainer Banner */}
        <View style={styles.topGainerBanner}>
          <Text style={styles.topGainerLabel}>🏆 Top Gainer Today:</Text>
          <Text style={styles.topGainerName}>{topGainer.icon} {topGainer.name}</Text>
          <Text style={styles.topGainerChange}>+{topGainer.change}%</Text>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7ed957" />
        }
      >
        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={20} color="#5a8a5a" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search crops, vegetables..."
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

        {/* Category Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {MARKET_CATEGORIES.map(category => (
            <TouchableOpacity
              key={category}
              style={[styles.categoryChip, selectedCategory === category && styles.activeCategoryChip]}
              onPress={() => setSelectedCategory(category)}
            >
              <Text style={[styles.categoryChipText, selectedCategory === category && styles.activeCategoryChipText]}>
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Sort Options */}
        <View style={styles.sortRow}>
          <Text style={styles.sortLabel}>Sort by:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: 'default', label: 'Default' },
              { key: 'price_asc', label: 'Price ↑' },
              { key: 'price_desc', label: 'Price ↓' },
              { key: 'change', label: 'Top Gainers' },
            ].map(option => (
              <TouchableOpacity
                key={option.key}
                style={[styles.sortChip, sortBy === option.key && styles.activeSortChip]}
                onPress={() => setSortBy(option.key)}
              >
                <Text style={[styles.sortChipText, sortBy === option.key && styles.activeSortChipText]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Results Count */}
        <View style={styles.resultsRow}>
          <Text style={styles.resultsText}>
            Showing {filteredData.length} of {MARKET_DATA.length} items
          </Text>
        </View>

        {/* Market Items List */}
        <View style={styles.listContainer}>
          {filteredData.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📊</Text>
              <Text style={styles.emptyTitle}>No results found</Text>
              <Text style={styles.emptySubtitle}>Try a different search or category</Text>
            </View>
          ) : (
            filteredData.map(item => (
              <MarketItemCard key={item.id} item={item} />
            ))
          )}
        </View>

        {/* Data Source Note */}
        <View style={styles.dataSourceNote}>
          <Ionicons name="information-circle-outline" size={14} color="#5a8a5a" />
          <Text style={styles.dataSourceText}>
            Prices based on major Pakistani Mandis. Live API integration coming in Phase 2.
          </Text>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

    </LinearGradient>
  );
}

// Individual market price card
function MarketItemCard({ item }) {
  const trend = getTrendStyle(item.trend);

  return (
    <TouchableOpacity style={styles.marketCard} activeOpacity={0.8}>
      <LinearGradient
        colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.03)']}
        style={styles.marketCardGradient}
      >
        {/* Left — Icon and Name */}
        <View style={styles.marketCardLeft}>
          <Text style={styles.marketItemIcon}>{item.icon}</Text>
          <View>
            <Text style={styles.marketItemName}>{item.name}</Text>
            <Text style={styles.marketItemUrdu}>{item.urdu}</Text>
            <Text style={styles.marketItemLocation}>
              <Ionicons name="location-outline" size={11} color="#5a8a5a" /> {item.market}
            </Text>
          </View>
        </View>

        {/* Right — Price and Trend */}
        <View style={styles.marketCardRight}>
          <Text style={styles.marketItemPrice}>
            ₨ {item.price.toLocaleString()}
          </Text>
          <Text style={styles.marketItemUnit}>per {item.unit}</Text>
          <View style={[styles.trendBadge, { backgroundColor: trend.bgColor }]}>
            <Ionicons name={trend.icon} size={12} color={trend.color} />
            <Text style={[styles.trendText, { color: trend.color }]}>
              {formatChange(item.change)}
            </Text>
          </View>
        </View>

      </LinearGradient>
    </TouchableOpacity>
  );
}

// Small summary card shown in header
function MarketSummaryCard({ label, value, icon, color }) {
  return (
    <View style={styles.summaryCard}>
      <Ionicons name={icon} size={20} color={color} />
      <Text style={[styles.summaryValue, { color }]}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  headerTitle: { fontSize: 24, color: '#fff', fontFamily: 'Poppins_700Bold' },
  headerSubtitle: { fontSize: 12, color: '#7ed957', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  refreshButton: { padding: 8, backgroundColor: 'rgba(126,217,87,0.1)', borderRadius: 10 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  summaryCard: { flex: 1, alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 10, paddingVertical: 10, marginHorizontal: 4 },
  summaryValue: { fontSize: 20, fontFamily: 'Poppins_700Bold', marginTop: 4 },
  summaryLabel: { fontSize: 10, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  topGainerBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(76,175,80,0.15)', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(76,175,80,0.3)', gap: 8 },
  topGainerLabel: { fontSize: 12, color: '#a8d5a8', fontFamily: 'Poppins_400Regular' },
  topGainerName: { fontSize: 13, color: '#fff', fontFamily: 'Poppins_600SemiBold', flex: 1 },
  topGainerChange: { fontSize: 13, color: '#4caf50', fontFamily: 'Poppins_700Bold' },
  searchContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.07)', borderRadius: 12, marginHorizontal: 16, marginTop: 16, paddingHorizontal: 14, paddingVertical: 10, borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: '#fff', fontFamily: 'Poppins_400Regular', fontSize: 14 },
  categoryScroll: { paddingHorizontal: 16, marginTop: 12 },
  categoryChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 8, borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  activeCategoryChip: { backgroundColor: '#2e7d32', borderColor: '#4caf50' },
  categoryChipText: { color: '#5a8a5a', fontFamily: 'Poppins_400Regular', fontSize: 13 },
  activeCategoryChipText: { color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  sortRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, marginTop: 12 },
  sortLabel: { fontSize: 13, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginRight: 10 },
  sortChip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.05)', marginRight: 8, borderWidth: 1, borderColor: 'rgba(126,217,87,0.1)' },
  activeSortChip: { backgroundColor: '#1a5c1a', borderColor: '#4caf50' },
  sortChipText: { color: '#5a8a5a', fontFamily: 'Poppins_400Regular', fontSize: 12 },
  activeSortChipText: { color: '#7ed957', fontFamily: 'Poppins_600SemiBold' },
  resultsRow: { paddingHorizontal: 16, marginTop: 10 },
  resultsText: { fontSize: 12, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  listContainer: { padding: 16 },
  marketCard: { marginBottom: 10, borderRadius: 14, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(126,217,87,0.12)' },
  marketCardGradient: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 14 },
  marketCardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  marketItemIcon: { fontSize: 32 },
  marketItemName: { fontSize: 15, color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  marketItemUrdu: { fontSize: 13, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', marginTop: 1 },
  marketItemLocation: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  marketCardRight: { alignItems: 'flex-end', gap: 4 },
  marketItemPrice: { fontSize: 16, color: '#fff', fontFamily: 'Poppins_700Bold' },
  marketItemUnit: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  trendBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, gap: 3 },
  trendText: { fontSize: 11, fontFamily: 'Poppins_700Bold' },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 18, color: '#fff', fontFamily: 'Poppins_700Bold' },
  emptySubtitle: { fontSize: 13, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 8 },
  dataSourceNote: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, marginTop: 8 },
  dataSourceText: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', flex: 1 },
});