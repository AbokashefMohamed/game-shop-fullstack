import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Games } from "../../types/Game";


// Type for the state of the game list
interface GameState {
  games: Games[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}
// Start state with an empty game list
const initialState: GameState = {
  games: [],
  status: "idle",
  error: null,
};
// Make the slice with reducers and actions for games
const gameSlice = createSlice({
  name: "game",
  initialState,
  reducers: {
     // Set the whole game list and mark status as success
    setGames(state, action: PayloadAction<Games[]>) {
      state.games = action.payload;
      state.status = "succeeded";
    },
    // Add a new game, set status to loading
    addGame(state) {
      state.status = "loading";
      state.error = null;
    },
    // Add a game to the list and set status to success
    addGameSuccess(state, action: PayloadAction<Games>) {
      state.games.push(action.payload);
      state.status = "succeeded";
    },
    // Set status to failed and save the error message
    addGameFailure(state, action: PayloadAction<string>) {
      state.status = "failed";
      state.error = action.payload;
    },
    // Reset the status and error message
    resetGameState(state) {
      state.status = "idle";
      state.error = null;
    },
  },
});

export const {
  setGames,
  addGame,
  addGameSuccess,
  addGameFailure,
  resetGameState,
} = gameSlice.actions;

export default gameSlice.reducer;
