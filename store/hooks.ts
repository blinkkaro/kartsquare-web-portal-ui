import { useDispatch, useSelector, useStore } from "react-redux";
import type { AppDispatch, RootState } from "./store";
import type { TypedUseSelectorHook } from "react-redux";

// Use throughout your app instead of plain `useDispatch`, `useSelector` and `useStore`
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
/** The store itself, for reading the latest state inside event handlers without re-rendering. */
export const useAppStore = () => useStore<RootState>();
