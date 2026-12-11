import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import useGet from "../hooks/useGet";
import usePut from "../hooks/usePut";
import useDelete from "../hooks/useDelete";
import ItemSearch from "../components/ItemSearch";
import ShowMoreButton from "../components/ShowMoreButton";
import GameTable from "../components/GameTable";
import type { RootState } from "../redux/store";
import type { GameDataForm } from "../types/Game";

// Component for the admin to edit and delete games
const AdminEditGamePage = () => {
  // Get users and games from the redux store
  const { user } = useSelector((state: RootState) => state.auth);
  const { games: gamesdetails } = useSelector((state: RootState) => state.game);
  const navigate = useNavigate();

  // State for the game being edited, form data, search text and number of visible games
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Partial<GameDataForm>>({});
  const [searchTerm, setSearchTerm] = useState("");
  const [visibleCount, setVisibleCount] = useState(10);

  // Token from localStorage
  const token = localStorage.getItem("token") ?? "";
  // Base url for the api
  const Database_API_URL = import.meta.env.VITE_DATABASE_API_URL;

  // Get games from the database api
  const {
    data: games,
    error: fetchError,
    loading: fetchLoading,
    fetchData: refetchGames,
  } = useGet<GameDataForm[]>(`${Database_API_URL}/api/games`, true, "", token);

  // Hook to update a game with PUT
  const {
    error: updateError,
    loading: updateLoading,
    updateData,
  } = usePut<GameDataForm>(`${Database_API_URL}/api/games/${editingId}`);

  // Hook to delete a game with DELETE
  const {
    error: deleteError,
    loading: deleteLoading,
    deleteData,
  } = useDelete<GameDataForm>(`${Database_API_URL}/api/games`);

  // Go away from the page if the user is not admin
  useEffect(() => {
    if (!user || user.role !== "admin") {
      navigate("/login");
    }
  }, [user, navigate]);

  // Start editing the chosen game and fill the form
  const handleEditClick = (game: GameDataForm) => {
    setEditingId(game._id);
    setForm({
      name: game.name,
      price: game.price,
      rentalPrice: game.rentalPrice,
      stock: game.stock,
      availableForRent: game.availableForRent,
    });
  };

  // Cancel editing and clear the form
  const handleCancelEdit = () => {
    setEditingId(null);
    setForm({});
  };

  // Update the form field when it changes
  const handleFormChange = (
    field: keyof GameDataForm,
    value: number | boolean
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  // Save the game to the api, get the list again and stop editing
  const handleUpdate = async () => {
    if (!editingId) return;

    try {
      await updateData(form);
      refetchGames();
      handleCancelEdit();
    } catch (err) {
      console.error("Update failed:", err);
    }
  };

  // Delete the game after confirm and get the list again
  const handleDelete = async (gameId: string) => {
    const confirm = window.confirm("Delete this game?");
    if (!confirm) return;

    try {
      await deleteData(gameId);
      refetchGames();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  // Find the RAWG game by rawgId
  const getGameDetailsByRawgId = (rawgId: number) => {
    return gamesdetails.find((g) => g.id === rawgId);
  };

  // Filter games by the search text in the RAWG game name
  const filteredGames = games.filter((game) => {
    const rawgName = getGameDetailsByRawgId(game.rawgId)?.name || "";
    return rawgName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  // For pagination
  const visibleGames = filteredGames.slice(0, visibleCount);

  return (
    <div className="container mt-5">
      <h2>Manage Games</h2>
      <ItemSearch searchTerm={searchTerm} onChange={setSearchTerm} />
      {fetchLoading && <div className="container mt-5">Loading games...</div>}
      {fetchError && (
        <div className="container mt-5">Error loading games: {fetchError}</div>
      )}
      {!games ||
        (games.length === 0 && (
          <div className="container mt-5">No games found...</div>
        ))}
      {updateError && (
        <div className="alert alert-danger">Update error: {updateError}</div>
      )}
      {deleteError && (
        <div className="alert alert-danger">Delete error: {deleteError}</div>
      )}

      <GameTable
        games={visibleGames}
        editingId={editingId}
        form={form}
        updateLoading={updateLoading}
        deleteLoading={deleteLoading}
        getGameDetailsByRawgId={getGameDetailsByRawgId}
        handleEditClick={handleEditClick}
        handleCancelEdit={handleCancelEdit}
        handleFormChange={handleFormChange}
        handleUpdate={handleUpdate}
        handleDelete={handleDelete}
      />

      {visibleCount < filteredGames.length && (
        <ShowMoreButton onClick={() => setVisibleCount((prev) => prev + 10)} />
      )}
    </div>
  );
};

export default AdminEditGamePage;
