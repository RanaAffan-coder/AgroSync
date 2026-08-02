import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Dimensions, RefreshControl
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { LineChart } from 'react-native-chart-kit';

const { width } = Dimensions.get('window');

const WEATHER_API_KEY = '8c5c8b365a0f556915f41d3ae55ce669';
const WEATHER_URL = 'https://api.openweathermap.org/data/2.5/weather?q=Lahore,PK&units=metric&appid=';

const farmStats = [
  { label: 'Total Area', value: '12.5', unit: 'Acres', icon: 'map-outline', color: '#4caf50' },
  { label: 'Active Crops', value: '4', unit: 'Types', icon: 'leaf-outline', color: '#8bc34a' },
  { label: 'Harvest Days', value: '23', unit: 'Days Left', icon: 'calendar-outline', color: '#ff9800' },
  { label: 'Water Usage', value: '840', unit: 'Liters/Day', icon: 'water-outline', color: '#2196f3' },
];

const recentActivities = [
  { id: 1, action: 'Irrigated wheat field', time: '2 hours ago', icon: 'water', color: '#2196f3' },
  { id: 2, action: 'Applied fertilizer to corn', time: '5 hours ago', icon: 'flask', color: '#ff9800' },
  { id: 3, action: 'Harvested 200kg tomatoes', time: 'Yesterday', icon: 'basket', color: '#e91e63' },
  { id: 4, action: 'Planted new sugarcane batch', time: '2 days ago', icon: 'leaf', color: '#4caf50' },
];

const quickActions = [
  { label: 'Add Crop', icon: 'add-circle', color: '#4caf50' },
  { label: 'Log Task', icon: 'clipboard', color: '#ff9800' },
  { label: 'Market', icon: 'trending-up', color: '#2196f3' },
  { label: 'Weather', icon: 'partly-sunny', color: '#9c27b0' },
  { label: 'Reports', icon: 'bar-chart', color: '#e91e63' },
  { label: 'Settings', icon: 'settings', color: '#607d8b' },
];

const yieldData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{
    data: [20, 45, 28, 80, 99, 43],
    color: () => '#7ed957',
    strokeWidth: 2,
  }],
};

// Returns weather emoji based on condition string
function getWeatherIcon(condition) {
  if (!condition) return '⛅';
  const c = condition.toLowerCase();
  if (c.includes('clear')) return '☀️';
  if (c.includes('cloud')) return '☁️';
  if (c.includes('rain')) return '🌧️';
  if (c.includes('storm')) return '⛈️';
  if (c.includes('snow')) return '❄️';
  if (c.includes('mist') || c.includes('fog')) return '🌫️';
  return '⛅';
}

export default function HomeScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherData, setWeatherData] = useState({
    temp: '--',
    condition: 'Loading...',
    humidity: '--',
    windSpeed: '--',
    icon: '⛅',
    forecast: [
      { day: 'Mon', icon: '☀️', temp: 34 },
      { day: 'Tue', icon: '🌤️', temp: 31 },
      { day: 'Wed', icon: '🌧️', temp: 27 },
      { day: 'Thu', icon: '⛅', temp: 29 },
      { day: 'Fri', icon: '☀️', temp: 35 },
    ]
  });

  // Fetches live weather data from OpenWeatherMap API
  const fetchWeather = async () => {
    try {
      setWeatherLoading(true);
      const response = await fetch(`${WEATHER_URL}${WEATHER_API_KEY}`);
      const data = await response.json();

      if (data.main) {
        setWeatherData(prev => ({
          ...prev,
          temp: Math.round(data.main.temp),
          condition: data.weather[0].description
            .split(' ')
            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
            .join(' '),
          humidity: data.main.humidity,
          windSpeed: Math.round(data.wind.speed * 3.6),
          icon: getWeatherIcon(data.weather[0].description),
        }));
      }
    } catch (error) {
      console.log('Weather fetch error:', error);
      setWeatherData(prev => ({ ...prev, condition: 'Unavailable' }));
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 17) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');

    const now = new Date();
    setCurrentTime(now.toLocaleDateString('en-PK', {
      weekday: 'long', year: 'numeric',
      month: 'long', day: 'numeric'
    }));

    fetchWeather();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchWeather();
    setTimeout(() => setRefreshing(false), 1500);
  };

  return (
    <LinearGradient colors={['#0a2e0a', '#0d3d0d']} style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#7ed957" />}
      >
        {/* Header */}
        <LinearGradient colors={['#1a5c1a', '#0a2e0a']} style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>{greeting} 👋</Text>
              <Text style={styles.farmerName}>Ahmad Ali</Text>
              <Text style={styles.farmName}>🌾 Green Valley Farm</Text>
            </View>
            <TouchableOpacity style={styles.notificationBtn}>
              <Ionicons name="notifications-outline" size={24} color="#fff" />
              <View style={styles.notificationBadge}>
                <Text style={styles.badgeText}>3</Text>
              </View>
            </TouchableOpacity>
          </View>
          <Text style={styles.dateText}>{currentTime}</Text>
        </LinearGradient>

        {/* Weather Card — Live API Data */}
        <View style={styles.weatherCard}>
          <LinearGradient colors={['#1565c0', '#0d47a1']} style={styles.weatherGradient}>
            <View style={styles.weatherMain}>
              <View>
                <Text style={styles.weatherTemp}>{weatherData.temp}°C</Text>
                <Text style={styles.weatherCondition}>{weatherData.condition}</Text>
                <Text style={styles.weatherLocation}>📍 Lahore, Punjab</Text>
                {!weatherLoading && (
                  <Text style={styles.liveTag}>🟢 Live Data</Text>
                )}
              </View>
              <Text style={styles.weatherIcon}>{weatherData.icon}</Text>
            </View>
            <View style={styles.weatherDetails}>
              <WeatherDetail icon="water-outline" label="Humidity" value={`${weatherData.humidity}%`} />
              <WeatherDetail icon="speedometer-outline" label="Wind" value={`${weatherData.windSpeed} km/h`} />
              <WeatherDetail icon="eye-outline" label="Visibility" value="10 km" />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.forecastScroll}>
              {weatherData.forecast.map((item, index) => (
                <View key={index} style={styles.forecastItem}>
                  <Text style={styles.forecastDay}>{item.day}</Text>
                  <Text style={styles.forecastIcon}>{item.icon}</Text>
                  <Text style={styles.forecastTemp}>{item.temp}°</Text>
                </View>
              ))}
            </ScrollView>
          </LinearGradient>
        </View>

        {/* Farm Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Farm Overview</Text>
          <View style={styles.statsGrid}>
            {farmStats.map((stat, index) => (
              <TouchableOpacity key={index} style={styles.statCard}>
                <LinearGradient
                  colors={[`${stat.color}22`, `${stat.color}11`]}
                  style={styles.statGradient}
                >
                  <Ionicons name={stat.icon} size={28} color={stat.color} />
                  <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
                  <Text style={styles.statUnit}>{stat.unit}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            {quickActions.map((action, index) => (
              <TouchableOpacity key={index} style={styles.actionBtn}>
                <View style={[styles.actionIcon, { backgroundColor: `${action.color}22` }]}>
                  <Ionicons name={action.icon} size={26} color={action.color} />
                </View>
                <Text style={styles.actionLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Yield Chart */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Yield Performance (kg)</Text>
          <View style={styles.chartCard}>
            <LineChart
              data={yieldData}
              width={width - 48}
              height={200}
              withDots={false}
              chartConfig={{
                backgroundColor: 'transparent',
                backgroundGradientFrom: '#0d3d0d',
                backgroundGradientTo: '#0d3d0d',
                decimalPlaces: 0,
                color: () => '#7ed957',
                labelColor: () => '#a8d5a8',
                propsForDots: { r: '5', strokeWidth: '2', stroke: '#7ed957' },
              }}
              bezier
              style={styles.chart}
            />
          </View>
        </View>

        {/* Recent Activities */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activities</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {recentActivities.map((activity) => (
            <View key={activity.id} style={styles.activityItem}>
              <View style={[styles.activityIcon, { backgroundColor: `${activity.color}22` }]}>
                <Ionicons name={activity.icon} size={20} color={activity.color} />
              </View>
              <View style={styles.activityContent}>
                <Text style={styles.activityAction}>{activity.action}</Text>
                <Text style={styles.activityTime}>{activity.time}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#5a8a5a" />
            </View>
          ))}
        </View>

        {/* Alerts */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>⚠️ Farm Alerts</Text>
          <View style={styles.alertCard}>
            <LinearGradient colors={['#ff980022', '#ff980011']} style={styles.alertGradient}>
              <Ionicons name="warning-outline" size={24} color="#ff9800" />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Low Soil Moisture Detected</Text>
                <Text style={styles.alertDesc}>Wheat field section B needs irrigation within 24 hours</Text>
              </View>
            </LinearGradient>
          </View>
          <View style={styles.alertCard}>
            <LinearGradient colors={['#f4433622', '#f4433611']} style={styles.alertGradient}>
              <Ionicons name="bug-outline" size={24} color="#f44336" />
              <View style={styles.alertContent}>
                <Text style={styles.alertTitle}>Pest Activity Warning</Text>
                <Text style={styles.alertDesc}>Aphid population increasing in corn field — action recommended</Text>
              </View>
            </LinearGradient>
          </View>
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </LinearGradient>
  );
}

function WeatherDetail({ icon, label, value }) {
  return (
    <View style={styles.weatherDetailItem}>
      <Ionicons name={icon} size={16} color="#90caf9" />
      <Text style={styles.weatherDetailLabel}>{label}</Text>
      <Text style={styles.weatherDetailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingTop: 50, paddingHorizontal: 20, paddingBottom: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  greeting: { fontSize: 14, color: '#a8d5a8', fontFamily: 'Poppins_400Regular' },
  farmerName: { fontSize: 24, color: '#fff', fontFamily: 'Poppins_700Bold' },
  farmName: { fontSize: 13, color: '#7ed957', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  notificationBtn: { padding: 8, position: 'relative' },
  notificationBadge: {
    position: 'absolute', top: 4, right: 4,
    backgroundColor: '#f44336', borderRadius: 8,
    width: 16, height: 16, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 10, fontFamily: 'Poppins_700Bold' },
  dateText: { fontSize: 12, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 8 },
  weatherCard: { marginHorizontal: 16, marginTop: 16, borderRadius: 16, overflow: 'hidden' },
  weatherGradient: { padding: 16 },
  weatherMain: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  weatherTemp: { fontSize: 48, color: '#fff', fontFamily: 'Poppins_700Bold' },
  weatherCondition: { fontSize: 16, color: '#90caf9', fontFamily: 'Poppins_400Regular' },
  weatherLocation: { fontSize: 12, color: '#64b5f6', fontFamily: 'Poppins_400Regular', marginTop: 4 },
  liveTag: { fontSize: 11, color: '#7ed957', fontFamily: 'Poppins_400Regular', marginTop: 4 },
  weatherIcon: { fontSize: 64 },
  weatherDetails: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  weatherDetailItem: { alignItems: 'center', gap: 4 },
  weatherDetailLabel: { fontSize: 11, color: '#90caf9', fontFamily: 'Poppins_400Regular' },
  weatherDetailValue: { fontSize: 13, color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  forecastScroll: { marginTop: 16 },
  forecastItem: { alignItems: 'center', marginRight: 20 },
  forecastDay: { fontSize: 12, color: '#90caf9', fontFamily: 'Poppins_400Regular' },
  forecastIcon: { fontSize: 24, marginVertical: 4 },
  forecastTemp: { fontSize: 14, color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  section: { paddingHorizontal: 16, marginTop: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 18, color: '#fff', fontFamily: 'Poppins_700Bold', marginBottom: 12 },
  seeAll: { fontSize: 13, color: '#7ed957', fontFamily: 'Poppins_400Regular' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: { width: (width - 44) / 2, borderRadius: 16, overflow: 'hidden' },
  statGradient: { padding: 16, borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)', borderRadius: 16, alignItems: 'center' },
  statValue: { fontSize: 28, fontFamily: 'Poppins_700Bold', marginTop: 8 },
  statUnit: { fontSize: 12, color: '#5a8a5a', fontFamily: 'Poppins_400Regular' },
  statLabel: { fontSize: 13, color: '#a8d5a8', fontFamily: 'Poppins_600SemiBold', marginTop: 4 },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  actionBtn: { width: (width - 68) / 3, alignItems: 'center' },
  actionIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 6 },
  actionLabel: { fontSize: 11, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', textAlign: 'center' },
  chartCard: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 12, borderWidth: 1, borderColor: 'rgba(126,217,87,0.15)' },
  chart: { borderRadius: 12 },
  activityItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: 'rgba(126,217,87,0.1)' },
  activityIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  activityContent: { flex: 1 },
  activityAction: { fontSize: 13, color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  activityTime: { fontSize: 11, color: '#5a8a5a', fontFamily: 'Poppins_400Regular', marginTop: 2 },
  alertCard: { borderRadius: 12, overflow: 'hidden', marginBottom: 8 },
  alertGradient: { flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,152,0,0.2)' },
  alertContent: { flex: 1 },
  alertTitle: { fontSize: 13, color: '#fff', fontFamily: 'Poppins_600SemiBold' },
  alertDesc: { fontSize: 11, color: '#a8d5a8', fontFamily: 'Poppins_400Regular', marginTop: 2 },
});