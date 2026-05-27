import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

export default function FavoritesScreen({ navigation }) {
  const [favs, setFavs] = useState([]);

  const loadFavorites = async () => {
    try {
      const storedFavs = await AsyncStorage.getItem('@favoritos_paises');
      if (storedFavs !== null) {
        setFavs(JSON.parse(storedFavs));
      } else {
        setFavs([]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadFavorites();
    }, [])
  );

  const removeFavoriteDirectly = async (countryCode) => {
    try {
      const updated = favs.filter(item => item.cca3 !== countryCode);
      setFavs(updated);
      await AsyncStorage.setItem('@favoritos_paises', JSON.stringify(updated));
    } catch (error) {
      console.log(error);
    }
  };

  if (favs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="heart-dislike-outline" size={50} color="#b2bec3" />
        <Text style={styles.emptyText}>Nenhum destino favoritado ainda. ❤️</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favs}
        keyExtractor={(item) => item.cca3}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity 
              style={styles.cardClickableArea} 
              onPress={() => navigation.navigate('Detail', { countryCode: item.cca3 })}
            >
              {/* Imagem real da bandeira nos favoritos */}
              <Image 
                source={{ uri: item.flags?.png }} 
                style={styles.flagImage} 
                resizeMode="cover"
              />
              <View style={styles.textContainer}>
                <Text style={styles.countryName}>{item.translations?.por?.common || item.name?.common}</Text>
                <Text style={styles.countryCapital}>Capital: {item.capital?.[0] || 'N/D'}</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.heartAction} onPress={() => removeFavoriteDirectly(item.cca3)}>
              <Ionicons name="heart" size={24} color="#e74c3c" />
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#f5f6fa' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f5f6fa' },
  emptyText: { fontSize: 16, color: '#7f8c8d', marginTop: 10 },
  card: { flexDirection: 'row', backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10, alignItems: 'center', justifyContent: 'space-between', elevation: 1 },
  cardClickableArea: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  flagImage: { width: 55, height: 38, borderRadius: 4, marginRight: 15, borderWidth: 0.5, borderColor: '#dcdde1' },
  textContainer: { flex: 1 },
  countryName: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
  countryCapital: { color: '#7f8c8d', fontSize: 13, marginTop: 2 },
  heartAction: { paddingLeft: 10, paddingVertical: 5 }
});