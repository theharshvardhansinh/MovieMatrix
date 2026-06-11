import React from "react";
import {
    View,
    Text,
    Image,
    ActivityIndicator,
    ScrollView,
    TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { icons } from "@/constants/icons";

// ✅ Fetch movie details using OMDb API
const fetchMovieDetails = async (id) => {
    try {
        const API_KEY = process.env.EXPO_PUBLIC_MOVIE_API;
        const response = await fetch(`https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error("Fetch movie details error:", error);
        return null;
    }
};

// ✅ Custom hook for fetching data
const useFetch = (fetchFunc) => {
    const [data, setData] = React.useState(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        const loadData = async () => {
            try {
                const result = await fetchFunc();
                setData(result);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    return { data, loading };
};

// ✅ Subcomponent for displaying info rows
const MovieInfo = ({ label, value }) => (
    <View className="flex-col items-start justify-center mt-5">
        <Text className="text-light-200 font-normal text-sm">{label}</Text>
        <Text className="text-white font-bold text-sm mt-2" selectable>
            {value || "N/A"}
        </Text>
    </View>
);

const Details = () => {
    const router = useRouter();
    const { id } = useLocalSearchParams(); // OMDb movie ID like tt4154796 (Avengers: Endgame)

    const { data, loading } = useFetch(() => fetchMovieDetails(id));

    if (loading)
        return (
            <SafeAreaView className="bg-primary flex-1 justify-center items-center">
                <ActivityIndicator color="#fff" />
            </SafeAreaView>
        );

    if (!data || data.Response === "False")
        return (
            <SafeAreaView className="bg-primary flex-1 justify-center items-center">
                <Text className="text-white">No movie found.</Text>
            </SafeAreaView>
        );

    return (
        <View className="bg-primary flex-1">
            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                {/* Poster */}
                <View>
                    <Image
                        source={{
                            uri:
                                data.Poster && data.Poster !== "N/A"
                                    ? data.Poster
                                    : "https://via.placeholder.com/400x600?text=No+Image",
                        }}
                        className="w-full h-[500px]"
                        resizeMode="cover"
                    />

                    <TouchableOpacity className="absolute bottom-5 right-5 rounded-full size-14 bg-white flex items-center justify-center">
                        <Image source={icons.play} className="w-6 h-7 ml-1" resizeMode="stretch" />
                    </TouchableOpacity>
                </View>

                {/* Movie Info */}
                <View className="flex-col items-start justify-center mt-5 px-5">
                    <Text className="text-white font-bold text-xl">{data.Title}</Text>

                    <View className="flex-row items-center gap-x-1 mt-2">
                        <Text className="text-light-200 text-sm">{data.Year} • </Text>
                        <Text className="text-light-200 text-sm">{data.Runtime}</Text>
                    </View>

                    <View className="flex-row items-center bg-dark-100 px-2 py-1 rounded-md gap-x-1 mt-2">
                        <Image source={icons.star} className="size-4" />
                        <Text className="text-white font-bold text-sm">{data.imdbRating}/10</Text>
                        <Text className="text-light-200 text-sm"> ({data.imdbVotes})</Text>
                    </View>

                    {/* Details */}
                    <MovieInfo label="Genre" value={data.Genre} />
                    <MovieInfo label="Director" value={data.Director} />
                    <MovieInfo label="Actors" value={data.Actors} />
                    <MovieInfo label="Language" value={data.Language} />
                    <MovieInfo label="Plot" value={data.Plot} />
                </View>
            </ScrollView>

            {/* Go Back Button */}
            <TouchableOpacity
                className="absolute bottom-5 left-0 right-0 mx-5 bg-accent rounded-lg py-3.5 flex flex-row items-center justify-center z-50"
                onPress={router.back}
            >
                <Image
                    source={icons.arrow}
                    className="size-5 mr-1 mt-0.5 rotate-180"
                    tintColor="#fff"
                />
                <Text className="text-white font-semibold text-base">Go Back</Text>
            </TouchableOpacity>
        </View>
    );
};

export default Details;
