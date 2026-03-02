import { configureStore } from '@reduxjs/toolkit';
import CustomizerReducer from './customizer/CustomizerSlice';

export const store = configureStore({
  reducer: {
    customizer: CustomizerReducer,
    // Aquí puedes agregar más reducers específicos para tu sistema médico
    // Por ejemplo:
    // auth: AuthReducer,
    // medical: MedicalReducer,
  },
});

export default store;