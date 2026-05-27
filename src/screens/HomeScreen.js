import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Image, FlatList } from 'react-native';
import api from '../services/api';
import { Ionicons } from '@expo/vector-icons';

export default function HomeScreen({ navigation }) {
  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const response = await api.get('/all?fields=name,cca3,capital,flags,translations');
      const sorted = response.data.sort((a, b) => {
        const nomeA = a.translations?.por?.common || a.name.common;
        const nomeB = b.translations?.por?.common || b.name.common;
        return nomeA.localeCompare(nomeB);
      });
      setCountries(sorted);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCountries = countries.filter(country => {
    const nomeEmPortugues = country.translations?.por?.common || country.name.common;
    return nomeEmPortugues.toLowerCase().includes(search.toLowerCase());
  });

  // Componente do Topo (Nav e Busca) que vai rolar junto com a lista
  const renderHeader = () => (
    <View style={styles.headerContainer}>
      {/* Barra de Navegação Superior */}
      <View style={styles.navBar}>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Favorites')}>
          <Ionicons name="heart" size={20} color="#e74c3c" />
          <Text style={styles.navButtonText}> Favoritos</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person" size={20} color="#3498db" />
          <Text style={styles.navButtonText}> Perfil</Text>
        </TouchableOpacity>
      </View>

      {/* Barra de Pesquisa */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#7f8c8d" style={styles.searchIcon} />
        <TextInput 
          style={styles.searchBar} 
          placeholder="Pesquisar país..." 
          value={search} 
          onChangeText={setSearch} 
        />
      </View>
    </View>
  );

  // Componente de cada Card de País
  const renderCountryItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => navigation.navigate('Detail', { countryCode: item.cca3 })}
    >
      <View style={styles.cardLeft}>
        <Image 
          source={{ uri: item.flags?.png }} 
          style={styles.flagImage} 
          resizeMode="cover"
        />
        <View style={styles.textContainer}>
          <Text style={styles.countryName}>{item.translations?.por?.common || item.name.common}</Text>
          <Text style={styles.countryCapital}>Capital: {item.capital?.[0] || 'N/D'}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color="#b2bec3" />
    </TouchableOpacity>
  );

  if (loading) {
    return <ActivityIndicator size="large" color="#0052cc" style={{ flex: 1 }} />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={filteredCountries}
        renderItem={renderCountryItem}
        keyExtractor={(item) => item.cca3}
        ListHeaderComponent={renderHeader} // Fixa o topo dentro do fluxo de scroll
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={true}
        
        // --- PROPRIEDADES ULTRA OTIMIZADAS PARA NÃO TRAVAR ---
        initialNumToRender={10} 
        maxToRenderPerBatch={10} 
        windowSize={5} 
        removeClippedSubviews={true} 
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa' },
  scrollContent: { padding: 15, paddingBottom: 40 },
  headerContainer: { marginBottom: 10 },
  navBar: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  navButton: { flexDirection: 'row', backgroundColor: '#fff', padding: 10, borderRadius: 8, alignItems: 'center', elevation: 2 },
  navButtonText: { fontWeight: 'bold', color: '#2c3e50', marginLeft: 5 },
  searchContainer: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 8, alignItems: 'center', paddingHorizontal: 12, marginBottom: 15, borderWidth: 1, borderColor: '#dcdde1' },
  searchIcon: { marginRight: 8 },
  searchBar: { flex: 1, paddingVertical: 10, color: '#2c3e50' },
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10, alignItems: 'center', justifyContent: 'space-between', elevation: 1 },
  cardLeft: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  flagImage: { width: 55, height: 38, borderRadius: 4, marginRight: 15, borderWidth: 0.5, borderColor: '#dcdde1' },
  textContainer: { flex: 1 },
  countryName: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
  countryCapital: { color: '#7f8c8d', fontSize: 13, marginTop: 2 }
});