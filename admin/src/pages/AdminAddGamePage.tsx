import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import usePost from "../hooks/usePost";
import useGet from "../hooks/useGet";
import {
  addGame,
  addGameSuccess,
  addGameFailure,
} from "../redux/slices/gameSlice";
import GameList from "../components/GameList";
import GameForm from "../components/GameForm";
import ShowMoreButton from "../components/ShowMoreButton";
import type { GameFromDB, Games } from "../types/Game";


interface RawgApiResponse {
  count: number;
  results: Games[];
}

const AdminAddGamePage = () => {
  // State for search text, chosen game, api trigger, current page, total pages and results
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Games | null>(null);
  const [trigger, setTrigger] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [results, setResults] = useState<Games[]>([]);
  
  // Ref to the form, used to scroll to it
  const formRef = useRef<HTMLDivElement | null>(null);

  // Redux dispatch to send actions
  const dispatch = useDispatch();

  // Get the api key and url from the environment variables
  const apiKey = import.meta.env.VITE_API_KEY;
  const game_API_URL = import.meta.env.VITE_API_URL;
  const Database_API_URL = import.meta.env.VITE_DATABASE_API_URL;

  // Hook to post data to the database api
  const {
    error: postError,
    loading,
    postData,
  } = usePost(`${Database_API_URL}/api/games`);

  // Hook to get game data from the RAWG api, runs when the trigger changes
  const {
    data,
    error: getError,
    loading: getLoading,
  } = useGet<RawgApiResponse>(
    `${game_API_URL}/games?key=${apiKey}&search=${search}&page=${currentPage}`,
    trigger
  );

  // When data comes in, update the results and total pages
  useEffect(() => {
    if (data?.results) {
      if (currentPage === 1) {
        setResults(data.results); // Replace the results on the first page
      } else {
        setResults((prev) => [...prev, ...data.results]); // Add more results when loading the next page
      }

      const count = data.count || 0;
      setTotalPages(Math.ceil(count / 20)); // RAWG gives 20 results per page
    }
  }, [data]);

  // Scroll to the form when a game is chosen
  useEffect(() => {
    if (selected && formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [selected]);

  // When the user searches, go to page 1 and call the api again
  const handleSearch = () => {
    setCurrentPage(1);
    setTrigger((prev) => !prev);
  };

  // Load the next page when the user clicks show more
  const handleShowMore = () => {
    if (currentPage < totalPages) {
      setCurrentPage((prev) => prev + 1);
      setTrigger((prev) => !prev);
    }
  };

  // Save the chosen game in the database, dispatch redux actions and handle errors
  const handleSave = async (gameData: GameFromDB) => {
    dispatch(addGame());

    try {
      const result = await postData(gameData);

      if (!result || !selected) {
        dispatch(addGameFailure("Error saving game"));
        alert("Error: " + (postError));
        return;
      }

      // Make a new game object with the values from the form
      const newGame: Games = {
        ...selected,
        price: gameData.price,
        rentalPrice: gameData.rentalPrice,
        stock: gameData.stock,
        availableForRent: gameData.availableForRent,
      };

      dispatch(addGameSuccess(newGame));
      alert("Game saved");
      setSelected(null);
    } catch (error) {
      dispatch(addGameFailure("Error saving game"));
      alert("Error: " + (postError || error));
    }
  };

 
  return (
    <div className="container mt-4">
      <h2 className="mb-4">Add Game</h2>

      <div className="input-group mb-3">
        <input
          type="text"
          className="form-control"
          placeholder="Search RAWG..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="btn btn-primary" onClick={handleSearch}>
          Search
        </button>
      </div>

      {getLoading && <p>Loading games...</p>}
      {getError && <p>Error: {getError}</p>}

      <GameList results={results} setSelected={setSelected} />

      {results.length > 0 && currentPage < totalPages && (
        <ShowMoreButton onClick={handleShowMore} />
      )}

      {selected && (
        <div ref={formRef}>
          <GameForm
            selected={selected}
            onSave={handleSave}
            loading={loading}
            postError={postError}
          />
        </div>
      )}
    </div>
  );
};

export default AdminAddGamePage;
