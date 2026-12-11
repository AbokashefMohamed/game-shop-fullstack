import { useDispatch, useSelector } from "react-redux";
import { Box, Heading, HStack, Text, Image } from "@chakra-ui/react";
import { RootState } from "@/store/store";
import {
  setSelectedGenre,
  setGenreName,
} from "@/store/Slices/genreSlice";
import { gamesReceived } from "@/store/Slices/gamesSlice";
import GenreListSkelton from "./GenreListSkelton";
import CroppedImageUrl from "../../utils/croppedImageUrl";
import genres from "../../data/genres"; 
import { useEffect, useState } from "react";
const Skeletons = [1, 2, 3, 4, 5, 6];


const GenreList = () => {
  const dispatch = useDispatch();
  const { selectedGenreId } = useSelector((state: RootState) => state.genre);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Runs on the first render to fake loading
  useEffect(() => {
    const loadGenres = async () => {
      try {
        setLoading(true); // Start loading

        // Fake a network delay
        await new Promise((resolve) => setTimeout(resolve, 500));

        if (!genres || genres.length === 0) {
          throw new Error("No genres available");
        }

        setError("");
      } catch (err) {
        setError((err as Error).message || "Failed to load genres");
      } finally {
        setLoading(false); // Stop loading
      }
    };

    loadGenres();
  }, []);

  // Handle a click on a genre
  const handleGenreClick = (id: number) => {
    if (id === selectedGenreId) {
      dispatch(setSelectedGenre(0));
      dispatch(setGenreName(""));
      return;
    }
    dispatch(setSelectedGenre(id));
    dispatch(gamesReceived([])); // Clear the game list
    const genreName = genres.find((g) => g.id === id); // Get the name of the chosen genre
    dispatch(setGenreName(genreName?.name || ""));
  };

  return (
    <>
      <Heading fontSize="2xl" mb={3}>
        Genres
      </Heading>

      {loading && Skeletons.map((s) => <GenreListSkelton key={s} />)}
      {error && !loading && (
        <Text color="red.500" mb={3}>
          Error: {error}
        </Text>
      )}
      <Box as="ul">
        {!loading &&
        !error && genres.map((genre) => (
          <Box as="li" key={genre.id} py="5px">
            <HStack>
              <Image
                boxSize="36px"
                borderRadius={8}
                objectFit="cover"
                src={CroppedImageUrl(genre.image_background)}
              />
              <Box
                as="button"
                onClick={() => handleGenreClick(genre.id)}
                fontSize="lg"
                fontWeight={genre.id === selectedGenreId ? "bold" : "normal"}
                color={genre.id === selectedGenreId ? "red.500" : ""}
                _hover={{ color: "red.500" }}
                textAlign="left"
                whiteSpace="normal"
                wordBreak="break-word"
                cursor="pointer"
              >
                {genre.name}
              </Box>
            </HStack>
          </Box>
        ))}
      </Box>
    </>
  );
};

export default GenreList;
