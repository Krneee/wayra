import React, { useEffect, useState } from "react";
import Header from "../../components/Header";
import Flag from "../../components/Flag";
import { useLocalSearchParams, useRouter } from "expo-router";
import { View, Text, ScrollView, StyleSheet, ActivityIndicator, Pressable } from "react-native";

export default function CountryDetail() {
	const { id } = useLocalSearchParams();
	const router = useRouter();
	const [country, setCountry] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		if (!id) return;
		const q = encodeURIComponent(id);
		setLoading(true);
		fetch(
			`https://restcountries.com/v3.1/name/${q}?fullText=true&fields=name,capital,flags,currencies,languages,region,population,cca2,cca3`,
		)
			.then((res) => res.json())
			.then((json) => {
				if (Array.isArray(json) && json.length) setCountry(json[0]);
				else setCountry(null);
			})
			.catch((err) => {
				console.error(err);
				setCountry(null);
			})
			.finally(() => setLoading(false));
	}, [id]);

	if (loading) {
		return (
			<View style={styles.center}>
				<ActivityIndicator size="large" />
			</View>
		);
	}

	if (!country) {
		return (
			<View style={styles.container}>
				<Header title={id || "Country"} />
				<Text style={styles.notFound}>Country not found: {id}</Text>
			</View>
		);
	}

	return (
		<ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
			<Header title="Detail" />

			<Flag pngUrl={country.flags?.png} svgUrl={country.flags?.svg} style={{ width: "100%", height: 200 }} />

			<Text style={styles.title}>{country.name.common}</Text>
			<Text style={styles.official}>{country.name.official}</Text>

			<Text style={styles.field}>Region: {country.region}</Text>
			<Text style={styles.field}>Capital: {country.capital?.[0] ?? '—'}</Text>
			<Text style={styles.field}>Population: {country.population ? country.population.toLocaleString() : '—'}</Text>
			<Text style={styles.field}>Currencies: {country.currencies ? Object.keys(country.currencies).join(', ') : '—'}</Text>
			<Text style={styles.field}>Languages: {country.languages ? Object.values(country.languages).join(', ') : '—'}</Text>

			<Pressable style={styles.backButton} onPress={() => router.push('/home')}>
				<Text style={styles.backText}>← Back</Text>
			</Pressable>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: '#fff' },
	center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
	title: { fontSize: 22, fontWeight: '700', marginTop: 12, marginHorizontal: 16 },
	official: { fontSize: 14, color: '#666', marginHorizontal: 16, marginBottom: 8 },
	field: { fontSize: 14, marginHorizontal: 16, marginTop: 6 },
	notFound: { padding: 16, fontSize: 16, color: '#b00' },
	backButton: { padding: 10, backgroundColor: '#ddd', borderRadius: 5, margin: 10 },
	backText: { fontSize: 16, color: '#000' },
});
