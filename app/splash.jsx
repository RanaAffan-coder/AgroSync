import { useEffect } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

export default function SplashScreen() {
  const logoScale = new Animated.Value(0);
  const logoOpacity = new Animated.Value(0);
  const taglineOpacity = new Animated.Value(0);
  const progressWidth = new Animated.Value(0);

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(progressWidth, {
        toValue: width * 0.6,
        duration: 1500,
        useNativeDriver: false,
      }),
    ]).start(() => {
      setTimeout(() => router.replace('/login'), 300);
    });
  }, []);

  return (
    <LinearGradient
      colors={['#0a2e0a', '#1a5c1a', '#2d8a2d']}
      style={styles.container}
    >
      <View style={styles.content}>
        <Animated.View style={[styles.logoContainer, {
          transform: [{ scale: logoScale }],
          opacity: logoOpacity,
        }]}>
          <Text style={styles.logoIcon}>🌾</Text>
          <Text style={styles.logoText}>AgroSync</Text>
          <View style={styles.logoDivider} />
          <Text style={styles.logoSubtext}>FARM MANAGEMENT SYSTEM</Text>
        </Animated.View>

        <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
          Empowering Farmers, Growing Futures
        </Animated.Text>

        <View style={styles.progressContainer}>
          <Animated.View style={[styles.progressBar, { width: progressWidth }]} />
        </View>

        <Text style={styles.version}>Version 1.0.0</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoIcon: {
    fontSize: 80,
    marginBottom: 10,
  },
  logoText: {
    fontSize: 48,
    fontFamily: 'Poppins_700Bold',
    color: '#ffffff',
    letterSpacing: 3,
  },
  logoDivider: {
    width: 60,
    height: 3,
    backgroundColor: '#7ed957',
    borderRadius: 2,
    marginVertical: 10,
  },
  logoSubtext: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: '#a8d5a8',
    letterSpacing: 4,
  },
  tagline: {
    fontSize: 16,
    fontFamily: 'Poppins_400Regular',
    color: '#c8e6c8',
    textAlign: 'center',
    marginBottom: 60,
    fontStyle: 'italic',
  },
  progressContainer: {
    width: '60%',
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
    overflow: 'hidden',
    marginBottom: 20,
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#7ed957',
    borderRadius: 2,
  },
  version: {
    fontSize: 12,
    fontFamily: 'Poppins_400Regular',
    color: 'rgba(255,255,255,0.4)',
    position: 'absolute',
    bottom: 40,
  },
});