import { View, Text, Image, FlatList, StyleSheet } from "react-native";
import React, { useEffect, useState } from 'react';

export default function DetailHome() {
  const [isLoading, setLoading] = useState(true);
  const [data, setData] = useState([]);

  // Fetching data from the API for the Country name and flag
  useEffect(() => {
    fetch('https://restcountries.com/v3.1/all?fields=name,capital,flags,currencies,languages,region')
    .then((response) => response.json())
    .then((json) => setData(json))
    .catch((error) => console.error(error))
    .finally(() => setLoading(false));
  }, []);

  if (isLoading) {
    return <Text style={styles.loading}>Loading...</Text>;
  }

  return (

    <FlatList
      data={data}
      keyExtractor={(item) => item.name.common}
      numColumns={2}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Image source={{ uri: item.flags.png }} style={styles.flag} resizeMode="cover" />
          <Text style={styles.name}>{item.name.common}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: 16,
    gap: 16,
  },
  row: {
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 16,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#fff",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
  },
  flag: {
    width: "100%",
    aspectRatio: 3 / 2,
  },
  name: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontWeight: "600",
    color: "#222",
  },
  loading: {
    marginTop: 40,
    textAlign: "center",
    fontSize: 16,
  },
});
