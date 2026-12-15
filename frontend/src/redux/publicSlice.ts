import type { IUser } from "@/App";
import type { Product } from "@/components/product/types";
import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface publicState {
  allPublicPartners: IUser[];
  allPublicProduct: Product[];
}

const initialState: publicState = {
  allPublicPartners: [],
  allPublicProduct: [],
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
  },
});

export const { setAllPublicPartner, setAllPublicProducts } =
  publicSlice.actions;

export default publicSlice.reducer;
