import type { IUser, Order } from "@/App";
import type { Product } from "@/components/product/types";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface publicState {
  allPublicPartners: IUser[];
  allPublicProduct: Product[];
  allOrders: Order[];
}

const initialState: publicState = {
  allPublicPartners: [],
  allPublicProduct: [],
  allOrders: [],
};

const publicSlice = createSlice({
  name: "public",
  initialState,
  reducers: {
    setAllPublicPartner: (state, action: PayloadAction<IUser[]>) => {
      state.allPublicPartners = action.payload;
    },
    setAllPublicProducts: (state, action: PayloadAction<Product[]>) => {
      state.allPublicProduct = action.payload;
    },
    setAllOrders: (state, action: PayloadAction<Order[]>) => {
      state.allOrders = action.payload;
    },
  },
});

export const { setAllPublicPartner, setAllPublicProducts, setAllOrders } =
  publicSlice.actions;

export default publicSlice.reducer;
