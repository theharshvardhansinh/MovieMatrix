import { useState, useEffect } from "react";
import { View, Text, ActivityIndicator, FlatList, Image, TouchableOpacity } from "react-native";
import { icons } from "@/constants/icons";
import { images } from "@/constants/images";
import SearchBar from "@/components/searchBar";
import { updateSearchCount } from "../../appwrite";
import { useRouter } from "expo-router";
// OMDb API key
const API_KEY = process.env.EXPO_PUBLIC_MOVIE_API;

// Fetch movies from OMDb by search keyword
const fetchMoviesBySearch = async (query) => {
    try {
        const res = await fetch(
            `https://www.omdbapi.com/?apikey=${API_KEY}&s=${encodeURIComponent(query)}`
        );
        const data = await res.json();
        return data.Search || [];
    } catch (err) {
        console.error(err);
        return [];
    }
};

const Search = () => {
    const [searchQuery, setSearchQuery] = useState("");
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const router = useRouter();
    // Debounced search effect
    useEffect(() => {
        const timeoutId = setTimeout(async () => {
            if (searchQuery.trim()) {
                setLoading(true);
                setError(null);
                const result = await fetchMoviesBySearch(searchQuery);
                if (result.length === 0) {
                    setError("No movies found");
                }
                setMovies(result);
                if (result?.[0]) {
                    updateSearchCount(searchQuery, result[0]);
                }
                setLoading(false);
            } else {
                setMovies([]);
                setError(null);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [searchQuery]);

    return (
        <View className="flex-1 bg-primary">
            {/* Background */}
            <Image
                source={images.bg}
                className="absolute w-full h-full z-0"
                resizeMode="cover"
            />

            <FlatList
                data={movies}
                keyExtractor={(item) => item.imdbID}
                renderItem={({ item }) => <View className="w-[32%] px-2">
                    <TouchableOpacity onPress={() => router.push(`/movie/${item.imdbID}`)}>
                        <Image
                            source={{ uri: item.Poster }}
                            className="w-full h-48 rounded-lg mb-2"
                            resizeMode="cover"
                        />
                        <Text className="text-white font-bold">{item.Title}</Text>
                        <Text className="text-gray-300 text-sm">{item.Year}</Text>
                        <Text className="text-gray-400 text-xs mt-1">{item.Actors}</Text>
                    </TouchableOpacity> </View>}
                numColumns={3}
                columnWrapperStyle={{
                    justifyContent: "flex-start",
                    gap: 16,
                    marginVertical: 16,
                }}
                contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 16 }}
                ListHeaderComponent={
                    <>
                        <View className="w-full flex-row justify-center mt-20 items-center">
                            <Image source={icons.logo} className="w-12 h-10" />
                        </View>

                        <View className="my-5">
                            <SearchBar
                                placeholder="Search for a movie"
                                value={searchQuery}
                                onChangeText={(e) => setSearchQuery(e)}
                            />
                        </View>

                        {loading && (
                            <ActivityIndicator
                                size="large"
                                color="#AB8BFF"
                                className="my-3"
                            />
                        )}

                        {error && (
                            <Text className="text-red-500 px-5 my-3">{error}</Text>
                        )}

                        {!loading && !error && movies.length > 0 && (
                            <Text className="text-xl text-white font-bold px-1 mb-2">
                                Search Results for <Text className="text-accent">{searchQuery}</Text>
                            </Text>
                        )}
                    </>
                }
                ListEmptyComponent={
                    !loading && !error ? (
                        <View className="mt-10 px-5">
                            <Text className="text-center text-gray-500">
                                {searchQuery.trim()
                                    ? "No movies found"
                                    : "Start typing to search for movies"}
                            </Text>
                        </View>
                    ) : null
                }
            />
        </View>
    );
};

export default Search;
