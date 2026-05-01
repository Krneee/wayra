import { View, Text, Image } from "react-native";
import React, { useEffect, useState } from 'react';

export default function DetailHome() {
  const [isLoading, setLoading] = useState(true);
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch('https://restcountries.com/v3.1/all?fields=name,capital,flags,currencies,languages,region')
    .then((response) => response.json())
    .then((json) => setData(json))
    .catch((error) => console.error(error))
    .finally(() => setLoading(false));
  }, []);

  return (
    <View>
      <Text>Explore the World</Text>
      <View>
        {isLoading ? <Text>Loading...</Text> : (
          data.map((country) => (
            <View key={country.name.common}>
                <Image source={{ uri: country.flags.png }} style={{ width: 50, height: 30 }} />
                <Text>{country.name.common}</Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
