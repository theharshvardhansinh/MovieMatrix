import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  Image,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";

import { icons } from "@/constants/icons";
import { images } from "@/constants/images";
import SearchBar from "@/components/searchBar";
import { trendingMovie } from "@/appwrite"
// OMDb API key
const API_KEY = process.env.EXPO_PUBLIC_MOVIE_API;

// Latest movie titles
const latestTitles = [
  "The Matrix",
  "Star Wars",
  "Fight Club",
  "The Shawshank Redemption",
  "Inception",
  "F1",
  "Harry Potter",
  "Mission: Impossible",
  "The Dark Knight",
];

// Fetch movie by title from OMDb
const fetchMovieByTitle = async (title) => {
  try {
    const res = await fetch(
      `https://www.omdbapi.com/?apikey=${API_KEY}&t=${encodeURIComponent(title)}`
    );
    const data = await res.json();
    return data;
  } catch (err) {
    console.error(err);
    return null;
  }
};

// Fetch array of movies from a title list
const fetchMoviesFromList = async (titles) => {
  const movies = await Promise.all(titles.map((t) => fetchMovieByTitle(t)));
  return movies.filter((m) => m && m.Response !== "False");
};

const Index = () => {
  const router = useRouter();
  const [latestMovies, setLatestMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMovies = async () => {
      setLoading(true);

      // Load latest movies from OMDb
      const latest = await fetchMoviesFromList(latestTitles);
      setLatestMovies(latest);

      // Load trending movies from Appwrite
      const trending = await trendingMovie();
      setTrendingMovies(trending);

      setLoading(false);
    };

    loadMovies();
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-black">
        <ActivityIndicator size="large" color="#AB8BFF" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-black">
      {/* Background */}
      <Image
        source={images.bg}
        className="absolute w-full h-full z-0"
        resizeMode="cover"
      />

      <FlatList
        data={latestMovies}
        numColumns={3}
        keyExtractor={(item) => item.imdbID}
        columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 15 }}
        ListHeaderComponent={
          <>
            <Image
              source={icons.logo}
              className="w-12 h-10 mt-20 mb-5 mx-auto"
            />

            <SearchBar
              placeholder={"Search for movie"}
              onPress={() => router.push("/search")}
            />

            {/* Trending Movies */}
            {trendingMovies?.length > 0 && (
              <View className="mt-5 px-5">
                <Text className="text-lg text-white font-bold mb-3">Trending</Text>
                <FlatList
                  data={trendingMovies}
                  horizontal
                  keyExtractor={(item) => item.$id}
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <View className="w-40 mr-3">
                      <TouchableOpacity onPress={() => router.push(`/movie/${item.movieId}`)}>
                        <Image
                          source={{ uri: item.posterUrl }}
                          className="w-full h-48 rounded-lg mb-2"
                          resizeMode="cover"
                        />
                        <Text className="text-white font-bold">{item.title}</Text>
                      </TouchableOpacity></View>
                  )}
                />
              </View>
            )}

            <Text className="text-lg text-white font-bold mb-3 mt-10 px-5">
              Popular Movies
            </Text>
          </>
        }
        renderItem={({ item }) => (

          <View className="w-[32%] px-2">
            <TouchableOpacity onPress={() => router.push(`/movie/${item.imdbID}`)}>
              <Image
                source={{ uri: item.Poster }}
                className="w-full h-48 rounded-lg mb-2"
                resizeMode="cover"
              />
              <Text className="text-white font-bold">{item.Title}</Text>
              <Text className="text-gray-300 text-sm">{item.Year}</Text>
              <Text className="text-gray-400 text-xs mt-1">{item.Actors}</Text>
            </TouchableOpacity> </View>
        )}
        contentContainerStyle={{ paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
};

export default Index;
