import { configureStore } from '@reduxjs/toolkit';
import authReducer from './Slices/authSlice';
import gamesReducer from './Slices/gamesSlice';
import ordersReducer from './Slices/ordersSlice';
import genreReducer from './Slices/genreSlice';
import cartReducer from '../store/Slices/cartSlice'
import messageReducer from './Slices/messageSlice'


export const store = configureStore({
  reducer: {
    auth: authReducer,  // Handles user login and auth
    games: gamesReducer,  // Handles the game data
    orders: ordersReducer, // Handles order history and details
    genre: genreReducer, // Handles genres
    cart: cartReducer,   // Handles the cart
    message: messageReducer,
  }
});
// Type definitions to use in the whole app
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;