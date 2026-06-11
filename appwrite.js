import { Client, Databases, ID, Query } from "react-native-appwrite";
const DB_ID = process.env.EXPO_PUBLIC_APPWRITE_DATABASE;
const T_ID = process.env.EXPO_PUBLIC_APPWRITE_TABLE_ID;
const client = new Client()
  .setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT)
  .setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID);

const database = new Databases(client);

export const updateSearchCount = async (query, movie) => {
  try {
    const result = await database.listDocuments(DB_ID, T_ID, [
      Query.equal("title", movie.Title),
    ]);

    console.log(result);

    if (result.total > 0) {
      const existingMovie = result.documents[0];

      await database.updateDocument(DB_ID, T_ID, existingMovie.$id, {
        count: existingMovie.count + 1,
      });
    } else {
      await database.createDocument(DB_ID, T_ID, ID.unique(), {
        search: query,
        movieId: movie.imdbID,
        count: 1,
        posterUrl: movie.Poster,
        title: movie.Title,
      });
    }
  } catch (e) {
    console.log(e);
  }
};

export const trendingMovie = async () => {
  try {
    const result = await database.listDocuments(DB_ID, T_ID, [
      Query.limit(5),
      Query.orderDesc("count"),
    ]);
    return result.documents;
  } catch (e) {
    console.log(e);
  }
};
