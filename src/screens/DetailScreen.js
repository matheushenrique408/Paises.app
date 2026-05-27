import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function DetailScreen({ route, navigation }) {
  const { countryCode } = route.params;
  const [country, setCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    fetchCountryDetails();
  }, [countryCode]);

  const fetchCountryDetails = async () => {
    try {
      const response = await api.get(`/alpha/${countryCode}`);
      const countryData = response.data[0];
      setCountry(countryData);

      const storedFavs = await AsyncStorage.getItem('@favoritos_paises');
      if (storedFavs !== null) {
        const currentFavs = JSON.parse(storedFavs);
        const exists = currentFavs.some(item => item.cca3 === countryCode);
        setIsFavorite(exists);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    if (!country) return;
    try {
      const storedFavs = await AsyncStorage.getItem('@favoritos_paises');
      let currentFavs = storedFavs ? JSON.parse(storedFavs) : [];
      const exists = currentFavs.some(item => item.cca3 === country.cca3);

      if (exists) {
        currentFavs = currentFavs.filter(item => item.cca3 !== country.cca3);
        setIsFavorite(false);
      } else {
        currentFavs.push(country);
        setIsFavorite(true);
      }
      await AsyncStorage.setItem('@favoritos_paises', JSON.stringify(currentFavs));
    } catch (error) {
      console.log(error);
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#0052cc" style={{ flex: 1 }} />;
  if (!country) return null;

  const nomeEmPortugues = country.translations?.por?.common || country.name.common;
  const nomeOficial = country.translations?.por?.official || country.name.official;
  const capital = country.capital?.[0] || 'Não disponível';
  const populacao = country.population ? country.population.toLocaleString('pt-BR') : 'Não disponível';
  const regiao = country.region || 'Não disponível';
  const subregiao = country.subregion || 'Não disponível';
  
  const idioma = country.languages ? Object.values(country.languages).join(', ') : 'Não disponível';
  const moeda = country.currencies ? Object.values(country.currencies).map(c => `${c.name} (${c.symbol || ''})`).join(', ') : 'Não disponível';
  const continente = country.continents?.[0] || 'Não disponível';
  const fusoHorario = country.timezones ? country.timezones.slice(0, 2).join(', ') : 'Não disponível';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.headerButtons}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#2c3e50" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Detalhes do País</Text>
        <TouchableOpacity style={styles.favoriteTopButton} onPress={toggleFavorite}>
          <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={26} color={isFavorite ? "#e74c3c" : "#2c3e50"} />
        </TouchableOpacity>
      </View>

      <View style={styles.flagBadgeContainer}>
        {/* Bandeira oficial grande do layout da imagem */}
        <Image 
          source={{ uri: country.flags?.png }} 
          style={styles.flagImageBig} 
          resizeMode="cover"
        />
        <Text style={styles.countryName}>{nomeEmPortugues}</Text>
        <Text style={styles.officialName}>{nomeOficial}</Text>
      </View>

      <View style={styles.infoCard}>
        <InfoRow icon="business" label="Capital" value={capital} />
        <InfoRow icon="people" label="População" value={populacao} />
        <InfoRow icon="language" label="Idioma" value={idioma} />
        <InfoRow icon="cash" label="Moeda" value={moeda} />
        <InfoRow icon="earth" label="Região" value={regiao} />
        <InfoRow icon="map" label="Sub-região" value={subregiao} />
        <InfoRow icon="navigate" label="Continente" value={continente} />
        <InfoRow icon="time" label="Fuso horário" value={fusoHorario} />
      </View>

      <TouchableOpacity style={[styles.actionButton, isFavorite && styles.actionButtonActive]} onPress={toggleFavorite}>
        <Ionicons name="heart" size={20} color="#fff" style={{ marginRight: 8 }} />
        <Text style={styles.actionButtonText}>
          {isFavorite ? "Remover dos Favoritos" : "Adicionar aos Favoritos"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoLeft}>
        <Ionicons name={icon} size={18} color="#7f8c8d" />
        <Text style={styles.infoLabel}>{label}</Text>
      </View>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  headerButtons: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  backButton: { backgroundColor: '#fff', padding: 8, borderRadius: 50, elevation: 1 },
  favoriteTopButton: { backgroundColor: '#fff', padding: 8, borderRadius: 50, elevation: 1 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50' },
  flagBadgeContainer: { alignItems: 'center', marginBottom: 20 },
  flagImageBig: { width: 140, height: 95, borderRadius: 8, marginBottom: 15, borderWidth: 1, borderColor: '#dcdde1', elevation: 3 },
  countryName: { fontSize: 24, fontWeight: 'bold', color: '#2c3e50' },
  officialName: { fontSize: 13, color: '#7f8c8d', textAlign: 'center', marginTop: 2, paddingHorizontal: 15 },
  infoCard: { backgroundColor: '#fff', padding: 15, borderRadius: 12, elevation: 1, marginBottom: 25 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#f1f2f6' },
  infoLeft: { flexDirection: 'row', alignItems: 'center' },
  infoLabel: { fontSize: 14, color: '#7f8c8d', marginLeft: 10 },
  infoValue: { fontSize: 14, fontWeight: '600', color: '#2c3e50', maxWidth: '60%' },
  actionButton: { backgroundColor: '#0052cc', flexDirection: 'row', padding: 15, borderRadius: 8, justifyContent: 'center', alignItems: 'center', elevation: 2 },
  actionButtonActive: { backgroundColor: '#c0392b' },
  actionButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 }
});