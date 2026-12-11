import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";

import { Box, SimpleGrid, Text } from "@chakra-ui/react";
import GameCard from "../components/partials/GameCard";
import GameCardSkeleton from "../components/partials/GameCardSkeleton";

import { BackendGameData, FullGame, Games, Genre } from "../types/Game";
import { resetFilters } from "@/store/Slices/genreSlice";
import { RootState } from "@/store/store";
import { gamesError, gamesReceived } from "@/store/Slices/gamesSlice";
import useGet from "@/hooks/useGet";
import Pagination from "@/components/Pagination";

// Skeletons for loading
const Skeletons = [1, 2, 3, 4, 5, 6];

const GameGrid = () => {
  const dispatch = useDispatch();

  // Get the parts of the Redux state that we need

  const { status, games, error, onSearchText } = useSelector(
    (state: RootState) => state.games
  );
  const selectedGenreId = useSelector(
    (state: RootState) => state.genre.selectedGenreId
  );
  const selectedRelevance = useSelector(
    (state: RootState) => state.genre.selectedRelevance
  );
  const selectedPlatformId = useSelector(
    (state: RootState) => state.genre.selectedPlatformId
  );

  const GAMES_PER_PAGE = 8;
  const [currentPage, setCurrentPage] = useState(1);
  const API_URL = import.meta.env.VITE_API_URL;
  const API_KEY = import.meta.env.VITE_API_KEY;
  const DATABASE_URL = import.meta.env.VITE_DATABASE_API_URL;

  // Get games from the database
  const {
    data: backendGames,
    error: backendError,
    loading: backendLoading,
  } = useGet<BackendGameData[]>(`${DATABASE_URL}/api/games`, false);

  const [rawgData, setRawgData] = useState<FullGame[]>([]);
  const [rawgLoading, setRawgLoading] = useState(false);
  const [rawgError, setRawgError] = useState<string | null>(null);

  // Reset the filters when the component loads
  useEffect(() => {
    dispatch(resetFilters());
  }, [dispatch]);

  // Get RAWG data for each game from the backend
  useEffect(() => {
    const fetchRawgGames = async () => {
      if (!backendGames?.length || rawgData.length >= backendGames.length) return;


      setRawgLoading(true);
      setRawgError(null);

      try {
        // Get the RAWG data for each backend game
        const rawgResponses = await Promise.all(
          backendGames.map((game) =>
            fetch(`${API_URL}/games/${game.rawgId}?key=${API_KEY}`).then(
              (res) => res.json()
            )
          )
        );

        // Join the backend game data with the RAWG data
        const combined: FullGame[] = backendGames.map((b, i) => ({
          ...b, // Backend data
          ...rawgResponses[i], // RAWG data
          id: b._id, // Add the id from backendGames
        }));

        // Update the status with the joined game data
        setRawgData(combined);
      } catch (err) {
        console.error("RAWG fetch error:", err);
        setRawgError("Could not fetch RAWG games");
      } finally {
        setRawgLoading(false);
      }
    };

    fetchRawgGames();
  }, [backendGames]);

  useEffect(() => {
    if (rawgData.length) {
      let filtered = [...rawgData];
      if (selectedGenreId) {
        filtered = filtered.filter((game) =>
          game.genres?.some(
            (g: Genre) => g.id.toString() === selectedGenreId.toString()
          )
        );
      }

      // Filter by platform
      if (selectedPlatformId) {
        filtered = filtered.filter((game) =>
          game.parent_platforms?.some(
            (p) => p.platform?.id === selectedPlatformId
          )
        );
      }

      // Search
      if (onSearchText) {
        const search = onSearchText.toLowerCase();
        filtered = filtered.filter((g) =>
          g.name?.toLowerCase().includes(search)
        );
      }

      // Sort
      if (selectedRelevance) {
        const key = selectedRelevance.replace("-", "") as keyof Games;
        const reverse = selectedRelevance.startsWith("-");

        filtered.sort((a, b) => {
          const aValue = a[key];
          const bValue = b[key];

          if (typeof aValue === "number" && typeof bValue === "number") {
            return reverse ? bValue - aValue : aValue - bValue;
          }

          if (typeof aValue === "string" && typeof bValue === "string") {
            return reverse
              ? bValue.localeCompare(aValue)
              : aValue.localeCompare(bValue);
          }

          return 0;
        });
      }
      dispatch(gamesReceived(filtered));
    }

    // If there is an error, update the error status in Redux
    if (backendError || rawgError) {
      dispatch(gamesError(backendError || rawgError || "Error fetching games"));
    }
  }, [
    rawgData,
    backendError,
    rawgError,
    selectedGenreId,
    onSearchText,
    selectedPlatformId,
    selectedRelevance,
  ]);

  const renderError = error && !games.length;
  const isLoading = backendLoading || rawgLoading;

  // Make a list of games for the current page
  const paginatedGames = games.slice(
    (currentPage - 1) * GAMES_PER_PAGE,
    currentPage * GAMES_PER_PAGE
  );

  return (
    <>
      {renderError && (
        <Box p={4} bg="red.100" borderRadius="md">
          <Text color="red.800" fontWeight="bold">
            Failed to load games: {error}
          </Text>
        </Box>
      )}

      <SimpleGrid columns={{ sm: 1, md: 2, lg: 3, xl: 4 }} p="10px" gap={4}>
        {isLoading && Skeletons.map((s) => <GameCardSkeleton key={s} />)}
        {status === "succeeded" &&
          paginatedGames.map((g) => <GameCard key={g.id} game={g} />)}
      </SimpleGrid>
      {!isLoading && games.length > GAMES_PER_PAGE && (
        <Pagination
          currentPage={currentPage}
          totalPages={Math.ceil(games.length / GAMES_PER_PAGE)}
          onChange={(page) => setCurrentPage(page)}
        />
      )}
    </>
  );
};

export default GameGrid;
